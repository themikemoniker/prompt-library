# GCP Compute Engine VM for prompt-library
# e2-micro is free tier eligible in us-west1, us-central1, us-east1

resource "google_compute_instance" "prompt_library" {
  name         = "prompt-library"
  machine_type = var.machine_type
  zone         = var.zone

  tags = ["prompt-library"]

  boot_disk {
    initialize_params {
      # Ubuntu 22.04 LTS - stable and well-supported
      image = "ubuntu-os-cloud/ubuntu-2204-lts"
      size  = 30  # GB - within free tier
      type  = "pd-standard"  # Standard persistent disk (free tier)
    }
  }

  network_interface {
    network = "default"

    # Ephemeral external IP (free)
    access_config {}
  }

  # SSH key for access
  metadata = {
    ssh-keys = "${var.ssh_username}:${var.ssh_public_key}"
  }

  # Startup script to install Docker and prepare the environment
  metadata_startup_script = file("${path.module}/scripts/startup.sh")

  # Allow the instance to be stopped for cost savings (if needed)
  allow_stopping_for_update = true

  labels = {
    app         = "prompt-library"
    environment = "production"
    managed_by  = "terraform"
  }
}

# Reserve a static external IP (optional - costs ~$3/month if VM is stopped)
# Uncomment if you want a stable IP that persists across VM recreation
# resource "google_compute_address" "prompt_library" {
#   name   = "prompt-library-ip"
#   region = var.region
# }
