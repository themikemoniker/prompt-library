# Firewall rules for the VM
# Using the default VPC network to keep things simple

resource "google_compute_firewall" "allow_ssh" {
  name    = "prompt-library-allow-ssh"
  network = "default"

  allow {
    protocol = "tcp"
    ports    = ["22"]
  }

  source_ranges = ["0.0.0.0/0"]
  target_tags   = ["prompt-library"]

  description = "Allow SSH access to prompt-library VM"
}

resource "google_compute_firewall" "allow_http" {
  name    = "prompt-library-allow-http"
  network = "default"

  allow {
    protocol = "tcp"
    ports    = ["80"]
  }

  source_ranges = ["0.0.0.0/0"]
  target_tags   = ["prompt-library"]

  description = "Allow HTTP traffic (for Let's Encrypt ACME challenge)"
}

resource "google_compute_firewall" "allow_https" {
  name    = "prompt-library-allow-https"
  network = "default"

  allow {
    protocol = "tcp"
    ports    = ["443"]
  }

  source_ranges = ["0.0.0.0/0"]
  target_tags   = ["prompt-library"]

  description = "Allow HTTPS traffic"
}
