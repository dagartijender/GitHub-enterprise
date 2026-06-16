resource "kubernetes_namespace" "argocd_ns" {
  metadata {
    name = "argocd"
  }
}

resource "kubernetes_namespace" "app_ns" {
  metadata {
    name = "sample-app"
  }
}

# Install Argo CD via Helm
resource "helm_release" "argocd" {
  name       = "argocd"
  repository = "https://argoproj.github.io/argo-helm"
  chart      = "argo-cd"
  version    = "7.1.3"
  namespace  = kubernetes_namespace.argocd_ns.metadata[0].name

  set {
    name  = "server.service.type"
    value = "LoadBalancer"
  }

  # Insecure server argument allows easy access to UI via HTTP behind LoadBalancer/Ingress
  set {
    name  = "server.extraArgs[0]"
    value = "--insecure"
  }

  depends_on = [
    azurerm_kubernetes_cluster.aks
  ]
}

# Create Image Pull Secret for private JFrog Artifactory registry
resource "kubernetes_secret" "jfrog_creds" {
  metadata {
    name      = "jfrog-registry-credentials"
    namespace = kubernetes_namespace.app_ns.metadata[0].name
  }

  type = "kubernetes.io/dockerconfigjson"

  data = {
    ".dockerconfigjson" = jsonencode({
      auths = {
        "${var.jfrog_url}" = {
          username = var.jfrog_username
          password = var.jfrog_password
          auth     = base64encode("${var.jfrog_username}:${var.jfrog_password}")
        }
      }
    })
  }

  depends_on = [
    kubernetes_namespace.app_ns
  ]
}
