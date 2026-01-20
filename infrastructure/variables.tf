variable "project_id" {
  description = "GCP project ID"
  type        = string
}

variable "region" {
  description = "GCP region (use us-west1, us-central1, or us-east1 for free tier)"
  type        = string
  default     = "us-central1"
}

variable "zone" {
  description = "GCP zone"
  type        = string
  default     = "us-central1-a"
}

variable "machine_type" {
  description = "VM machine type (e2-micro is free tier eligible)"
  type        = string
  default     = "e2-micro"
}

variable "domain" {
  description = "Domain name for the application (e.g., prompts.example.com)"
  type        = string
}

variable "email" {
  description = "Email address for Let's Encrypt certificate notifications"
  type        = string
}

variable "ssh_username" {
  description = "Username for SSH access"
  type        = string
  default     = "deploy"
}

variable "ssh_public_key" {
  description = "SSH public key for VM access (contents of your .pub file)"
  type        = string
}
