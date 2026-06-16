output "resource_group_name" {
  value       = azurerm_resource_group.rg.name
  description = "The name of the Azure Resource Group containing AKS."
}

output "aks_cluster_name" {
  value       = azurerm_kubernetes_cluster.aks.name
  description = "The name of the AKS cluster."
}

output "aks_api_server_uri" {
  value       = azurerm_kubernetes_cluster.aks.kube_config[0].host
  description = "The endpoint URI of the AKS control plane."
}

output "kubeconfig_export_cmd" {
  value       = "az aks get-credentials --resource-group ${azurerm_resource_group.rg.name} --name ${azurerm_kubernetes_cluster.aks.name} --overwrite-existing"
  description = "Run this command to download the kubeconfig file and configure kubectl."
}

output "argocd_get_ip_cmd" {
  value       = "kubectl get svc argocd-server -n argocd -w"
  description = "Run this command to watch and get the public IP of the Argo CD UI."
}

output "argocd_get_password_cmd" {
  value       = "kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath='{.data.password}' | base64 -d; echo"
  description = "Run this command to retrieve the initial admin password for logging into the Argo CD UI."
}
