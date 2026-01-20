#!/bin/bash
# Startup script for prompt-library VM
# This runs once when the VM is first created

set -e

echo "=== Starting prompt-library VM setup ==="

# Update system packages
apt-get update
apt-get upgrade -y

# Install required packages
apt-get install -y \
    ca-certificates \
    curl \
    gnupg \
    lsb-release

# Add Docker's official GPG key
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg
chmod a+r /etc/apt/keyrings/docker.gpg

# Add Docker repository
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null

# Install Docker Engine and Docker Compose plugin
apt-get update
apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Enable and start Docker
systemctl enable docker
systemctl start docker

# Create application directory
mkdir -p /opt/prompt-library
chown -R 1000:1000 /opt/prompt-library

# Add deploy user to docker group (if user exists)
if id "deploy" &>/dev/null; then
    usermod -aG docker deploy
fi

echo "=== Setup complete ==="
echo "Docker version: $(docker --version)"
echo "Docker Compose version: $(docker compose version)"
