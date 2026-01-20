# Terraform configuration for GCP e2-micro VM
# Compatible with both Terraform and OpenTofu

terraform {
  required_version = ">= 1.0"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
  }

  # Local backend - state stored in ./terraform.tfstate
  # To migrate to GCS later, uncomment and configure:
  # backend "gcs" {
  #   bucket = "your-terraform-state-bucket"
  #   prefix = "prompt-library"
  # }
}

provider "google" {
  project = var.project_id
  region  = var.region
  zone    = var.zone
}
