# Infrastructure - GCP Deployment

This folder contains Terraform/OpenTofu configuration to deploy the prompt-library application on Google Cloud Platform using the free tier.

## Architecture

```
┌─────────────────┐     ┌──────────────────────────────────────────────┐
│   Cloudflare    │     │              GCP e2-micro VM                 │
│   (DNS only)    │────▶│  ┌─────────┐    ┌─────────────────────────┐  │
│                 │     │  │  Caddy  │───▶│  Next.js (Docker)       │  │
└─────────────────┘     │  │  :443   │    │  prompt-library:latest  │  │
                        │  └─────────┘    └─────────────────────────┘  │
                        └──────────────────────────────────────────────┘
                                              │
                                              ▼
                        ┌──────────────────────────────────────────────┐
                        │              Supabase (External)             │
                        │              PostgreSQL Database             │
                        └──────────────────────────────────────────────┘
```

## Cost Estimate

| Resource | Monthly Cost |
|----------|--------------|
| e2-micro VM (us-central1) | $0 (free tier) |
| 30GB standard disk | $0 (free tier) |
| Egress < 1GB | $0 (free tier) |
| Supabase | $0 (free tier) |
| **Total** | **$0** |

## Prerequisites

1. **GCP Account** with billing enabled (required even for free tier)
2. **gcloud CLI** installed and authenticated
3. **Terraform** (>= 1.0) or **OpenTofu** installed
4. **Domain** managed by Cloudflare
5. **GitHub OAuth App** for authentication

---

## Step 1: Supabase Setup

1. Go to [supabase.com](https://supabase.com) and create an account
2. Click **New Project**
3. Fill in:
   - **Name**: `prompt-library`
   - **Database Password**: Generate a strong password (save this!)
   - **Region**: Choose closest to `us-central1` (e.g., US East)
4. Wait for the project to be created (~2 minutes)
5. Go to **Settings** → **Database**
6. Scroll to **Connection string** section
7. Copy both connection strings:

   **For `DATABASE_URL`** (Transaction pooler - port 6543):
   ```
   postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true
   ```

   **For `DIRECT_URL`** (Direct connection - port 5432):
   ```
   postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-us-east-1.pooler.supabase.com:5432/postgres
   ```

   > **Important**: Replace `[PASSWORD]` with your database password in both URLs.

---

## Step 2: GCP Setup

### 2.1 Create or Select a Project

```bash
# List existing projects
gcloud projects list

# Create a new project (optional)
gcloud projects create prompt-library-prod --name="Prompt Library"

# Set the active project
gcloud config set project YOUR_PROJECT_ID
```

### 2.2 Enable Required APIs

```bash
gcloud services enable compute.googleapis.com
```

### 2.3 Authenticate (if not already)

```bash
gcloud auth application-default login
```

---

## Step 3: Configure Terraform

```bash
cd infrastructure

# Copy the example tfvars file
cp terraform.tfvars.example terraform.tfvars
```

Edit `terraform.tfvars` with your values:

```hcl
project_id     = "your-gcp-project-id"
domain         = "prompts.yourdomain.com"
email          = "you@example.com"
ssh_public_key = "ssh-rsa AAAA... your-email@example.com"
```

To get your SSH public key:
```bash
cat ~/.ssh/id_rsa.pub
# or
cat ~/.ssh/id_ed25519.pub
```

---

## Step 4: Deploy Infrastructure

```bash
# Initialize Terraform
terraform init

# Preview changes
terraform plan

# Apply (creates the VM)
terraform apply
```

After successful apply, note the outputs:
- `vm_external_ip` - Use this for Cloudflare DNS
- `ssh_command` - Use this to connect to the VM

---

## Step 5: Configure Cloudflare DNS

1. Go to your Cloudflare dashboard
2. Select your domain
3. Go to **DNS** → **Records**
4. Add a new record:
   - **Type**: A
   - **Name**: `prompts` (or your subdomain)
   - **IPv4 address**: `<vm_external_ip from terraform output>`
   - **Proxy status**: **DNS only** (grey cloud) - Caddy manages TLS
   - **TTL**: Auto
5. Click **Save**

---

## Step 6: First Deployment

### 6.1 SSH into the VM

```bash
# Use the ssh_command from terraform output
ssh deploy@<VM_IP>

# Or via gcloud (uses IAP, more secure)
gcloud compute ssh prompt-library --zone=us-central1-a
```

### 6.2 Prepare the Application Directory

```bash
# The startup script already created /opt/prompt-library
cd /opt/prompt-library

# Create the docker-compose and Caddyfile
# You can either SCP them or create them manually
```

### 6.3 Copy Files to the VM

From your local machine:

```bash
# Copy docker-compose and Caddyfile
scp docker-compose.prod.yml deploy@<VM_IP>:/opt/prompt-library/docker-compose.yml
scp Caddyfile deploy@<VM_IP>:/opt/prompt-library/Caddyfile
```

### 6.4 Update the Caddyfile

On the VM, edit `/opt/prompt-library/Caddyfile`:

```
{
    email your-email@example.com
}

prompts.yourdomain.com {
    encode gzip
    reverse_proxy app:3000
}
```

### 6.5 Create Environment File

On the VM, create `/opt/prompt-library/.env.production`:

```bash
cat > .env.production << 'EOF'
# Supabase Database URLs
DATABASE_URL=postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true
DIRECT_URL=postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-us-east-1.pooler.supabase.com:5432/postgres

# NextAuth
NEXTAUTH_URL=https://prompts.yourdomain.com
NEXTAUTH_SECRET=generate-a-32-char-secret-here

# GitHub OAuth
GITHUB_ID=your-github-oauth-app-id
GITHUB_SECRET=your-github-oauth-app-secret

# Admin
ADMIN_EMAIL=your-admin-email@example.com
EOF
```

Generate a secure NEXTAUTH_SECRET:
```bash
openssl rand -base64 32
```

### 6.6 Run Database Migrations

Before starting the app, run Prisma migrations against Supabase:

```bash
# From your local machine (with the Supabase URLs set)
export DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
export DIRECT_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-us-east-1.pooler.supabase.com:5432/postgres"

npx prisma migrate deploy
```

### 6.7 Start the Application

On the VM:

```bash
cd /opt/prompt-library

# Pull and start the containers
docker compose pull
docker compose up -d

# Check status
docker compose ps

# View logs
docker compose logs -f
```

---

## Step 7: Update GitHub Actions (CI/CD)

Update your GitHub repository secrets:

| Secret | Value |
|--------|-------|
| `SSH_HOST` | VM external IP |
| `SSH_USER` | `deploy` |
| `SSH_KEY` | Your private SSH key |
| `SSH_PORT` | `22` |

The existing `.github/workflows/deploy.yml` will now deploy to your GCP VM.

---

## Useful Commands

### VM Management

```bash
# SSH into VM
ssh deploy@<VM_IP>

# Or via gcloud
gcloud compute ssh prompt-library --zone=us-central1-a

# View startup script logs (first boot only)
sudo journalctl -u google-startup-scripts.service

# Check Docker status
sudo systemctl status docker
```

### Application Management

```bash
# On the VM
cd /opt/prompt-library

# View running containers
docker compose ps

# View logs
docker compose logs -f app
docker compose logs -f caddy

# Restart application
docker compose restart app

# Pull latest image and restart
docker compose pull app
docker compose up -d app

# Full restart
docker compose down
docker compose up -d
```

### Terraform Management

```bash
cd infrastructure

# View current state
terraform show

# View outputs
terraform output

# Plan changes
terraform plan

# Apply changes
terraform apply

# Destroy everything (careful!)
terraform destroy
```

---

## Troubleshooting

### Caddy can't get TLS certificate

- Ensure Cloudflare proxy is **OFF** (grey cloud, DNS only)
- Check that port 80 is open: `sudo ufw status` or check GCP firewall
- Check Caddy logs: `docker compose logs caddy`

### Application won't connect to Supabase

- Verify `DATABASE_URL` and `DIRECT_URL` are correct
- Test connection: `psql $DATABASE_URL -c "SELECT 1"`
- Check if Supabase project is paused (free tier pauses after 1 week of inactivity)

### Out of memory on e2-micro

The e2-micro has 1GB RAM. If you see OOM errors:
- Check memory: `free -h`
- Consider adding swap:
  ```bash
  sudo fallocate -l 1G /swapfile
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
  ```

### SSH connection refused

- Check firewall rules in GCP Console
- Verify your IP isn't blocked
- Try gcloud SSH: `gcloud compute ssh prompt-library --zone=us-central1-a`

---

## Free Tier Limits to Monitor

| Service | Free Tier Limit | How to Check |
|---------|-----------------|--------------|
| e2-micro | 1 instance in us-west1/us-central1/us-east1 | GCP Console → Compute Engine |
| Egress | 1 GB/month | GCP Console → Billing |
| Supabase DB | 500 MB storage | Supabase Dashboard |
| Supabase bandwidth | 2 GB/month | Supabase Dashboard |

---

## Migrating Terraform State to GCS (Optional)

If you want to store state remotely:

1. Create a GCS bucket:
   ```bash
   gsutil mb -l us-central1 gs://your-terraform-state-bucket
   gsutil versioning set on gs://your-terraform-state-bucket
   ```

2. Update `main.tf`:
   ```hcl
   terraform {
     backend "gcs" {
       bucket = "your-terraform-state-bucket"
       prefix = "prompt-library"
     }
   }
   ```

3. Migrate state:
   ```bash
   terraform init -migrate-state
   ```
