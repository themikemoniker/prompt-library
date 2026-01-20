output "vm_external_ip" {
  description = "External IP address of the VM - use this for your Cloudflare DNS A record"
  value       = google_compute_instance.prompt_library.network_interface[0].access_config[0].nat_ip
}

output "vm_name" {
  description = "Name of the VM instance"
  value       = google_compute_instance.prompt_library.name
}

output "ssh_command" {
  description = "SSH command to connect to the VM"
  value       = "ssh ${var.ssh_username}@${google_compute_instance.prompt_library.network_interface[0].access_config[0].nat_ip}"
}

output "gcloud_ssh_command" {
  description = "Alternative: SSH via gcloud (uses IAP, no direct SSH needed)"
  value       = "gcloud compute ssh ${google_compute_instance.prompt_library.name} --zone=${var.zone}"
}
