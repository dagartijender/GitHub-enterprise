variable "resource_group_name" {
  type        = string
  description = "The name of the Azure Resource Group."
  default     = "rg-github-aks-pipeline"
}

variable "location" {
  type        = string
  description = "Azure region where resources will be provisioned."
  default     = "eastus"
}

variable "cluster_name" {
  type        = string
  description = "The name of the AKS cluster."
  default     = "aks-pipeline-cluster"
}

variable "dns_prefix" {
  type        = string
  description = "DNS prefix for the AKS cluster."
  default     = "akspipeline"
}

variable "node_count" {
  type        = number
  description = "Number of worker nodes for the default node pool."
  default     = 2
}

variable "vm_size" {
  type        = string
  description = "VM size for AKS agent nodes."
  default     = "Standard_DS2_v2" # 2 vCPUs, 7 GB RAM
}

# JFrog Artifactory registry inputs
variable "jfrog_url" {
  type        = string
  description = "The JFrog Artifactory URL, e.g., myinstance.jfrog.io."
  default     = "your-jfrog-instance.jfrog.io"
}

variable "jfrog_username" {
  type        = string
  description = "Username for logging into the JFrog Registry."
  default     = "admin"
}

variable "jfrog_password" {
  type        = string
  description = "Password or API Key/Identity Token for the JFrog Registry."
  default     = "password-or-token"
  sensitive   = true
}

variable "jfrog_docker_repo" {
  type        = string
  description = "The docker repository key in JFrog, e.g. docker-local."
  default     = "docker-local"
}

variable "git_repo_url" {
  type        = string
  description = "The URL of the GitHub repository containing the GitOps manifests (Helm chart)."
  default     = "https://github.com/your-org/your-repo.git"
}
