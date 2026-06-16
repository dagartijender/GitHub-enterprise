# GitHub Enterprise to AKS GitOps Automation Pipeline

This project provides a complete, enterprise-grade GitOps automation pipeline combining **Terraform** for infrastructure, **GitHub Enterprise Actions** for CI/CD, **JFrog Artifactory** for Docker image registries, and **Argo CD** on **Azure Kubernetes Service (AKS)** for continuous deployment.

---

## Architecture Diagram

```mermaid
graph TD
    Developer[Developer] -->|Push Code| GHE[GitHub Enterprise Repo]
    GHE -->|Trigger Action| GHA[GitHub Actions Runner]
    GHA -->|Build & Tag| Docker[Docker Image]
    Docker -->|Push Image| JFrog[JFrog Artifactory Registry]
    
    Terraform[Terraform] -->|Provision| AKS[Azure Kubernetes Service]
    Terraform -->|Install| ArgoCD[Argo CD]
    
    ArgoCD -->|Sync & Deploy| App[AKS App Namespace]
    ArgoCD -->|Read Manifests| GHE
    AKS -->|Pull Image using Secret| JFrog
```

---

## Folder Structure

```
├── .github/
│   └── workflows/
│       └── ci-cd.yml             # GitHub Actions pipeline
├── terraform/
│   ├── main.tf                   # AKS, Resource Group, Network definition
│   ├── variables.tf              # Input variables
│   ├── outputs.tf                # Cluster outputs (kubeconfig, host, etc.)
│   ├── providers.tf              # Azure, Helm, Kubernetes providers
│   └── argocd.tf                 # Bootstrap Argo CD & Helm releases
├── helm/
│   └── sample-app/               # Application Helm Chart
│       ├── Chart.yaml
│       ├── values.yaml
│       └── templates/
│           ├── deployment.yaml
│           ├── service.yaml
│           └── _helpers.tpl
├── gitops/
│   ├── application.yaml          # Argo CD Application manifest
│   └── project.yaml              # Argo CD AppProject definition
├── app/
│   ├── src/
│   │   └── server.js             # Sample Node.js web application
│   ├── package.json
│   └── Dockerfile                # Docker image build instructions
└── README.md                     # Setup and operating guide
```

---

## Step-by-Step Setup Guide

### 1. Prerequisites
Ensure you have the following installed and configured:
- [Azure CLI](https://docs.microsoft.com/en-us/cli/azure/install-azure-cli) logged in (`az login`) with a subscription.
- [Terraform](https://www.terraform.io/downloads.html) (version `>= 1.3.0`).
- [kubectl](https://kubernetes.io/docs/tasks/tools/) to interact with the AKS cluster.
- A **JFrog Artifactory** account with a Docker registry repository setup (e.g. `your-jfrog-instance.jfrog.io/docker-local`).

---

### 2. Provision Infrastructure using Terraform

1. Navigate to the `terraform/` directory:
   ```bash
   cd terraform
   ```
2. Initialize Terraform:
   ```bash
   terraform init
   ```
3. Create a `terraform.tfvars` file to store your private JFrog credentials securely:
   ```hcl
   jfrog_url         = "your-jfrog-instance.jfrog.io"
   jfrog_username    = "your-jfrog-username"
   jfrog_password    = "your-jfrog-api-key-or-token"
   jfrog_docker_repo = "docker-local"
   git_repo_url      = "https://github.com/your-org/your-repo.git"
   ```
4. Run a dry-run plan to verify resources:
   ```bash
   terraform plan
   ```
5. Apply configuration to provision the AKS cluster, namespaces, Argo CD, and secrets:
   ```bash
   terraform apply -auto-approve
   ```

---

### 3. Configure Kubernetes Credentials & Access Argo CD

1. Connect `kubectl` to your newly created AKS cluster:
   ```bash
   # Retrieve the exact command from Terraform outputs:
   $(terraform output -raw kubeconfig_export_cmd)
   ```
2. Retrieve the password for the Argo CD `admin` user:
   ```bash
   $(terraform output -raw argocd_get_password_cmd)
   ```
3. Fetch the public IP address of the Argo CD Server LoadBalancer:
   ```bash
   kubectl get svc argocd-server -n argocd
   ```
4. Open your browser, navigate to `http://<ARGOCD_SERVER_IP>` (since `--insecure` is enabled in Helm config for fast configuration, HTTP is accessible), and log in with username `admin` and the password retrieved in Step 2.

---

### 4. Configure GitHub Enterprise Secrets

Before pushing to GHE, navigate to your repository settings -> **Secrets and variables** -> **Actions** and add the following repository secrets:

| Secret Name | Description | Example Value |
| :--- | :--- | :--- |
| `JFROG_URL` | Your JFrog Artifactory URL (without http/https) | `yourinstance.jfrog.io` |
| `JFROG_USERNAME` | Your JFrog username | `admin` |
| `JFROG_PASSWORD` | JFrog API Key or Identity Token | `AKCp8...` |
| `JFROG_DOCKER_REPO` | Target Docker repository name in JFrog | `docker-local` |

---

### 5. Deploy Argo CD Manifests

Once Argo CD is running, deploy the GitOps Application definition so it starts tracking your Git repository:

1. Update `gitops/application.yaml` to point `repoURL` to your GitHub Enterprise repository.
2. Apply the Project and Application manifests to the cluster:
   ```bash
   kubectl apply -f gitops/project.yaml
   kubectl apply -f gitops/application.yaml
   ```
   *Alternatively, register this application directly in the Argo CD UI by selecting "New App" and uploading the YAML.*

---

### 6. Test the Pipeline

1. Make a small code change to `app/src/server.js` (e.g., customize page styling or headers).
2. Commit and push the changes:
   ```bash
   git add app/src/server.js
   git commit -m "style: enhance application look"
   git push origin main
   ```
3. Navigate to **Actions** in your GitHub repository to monitor the run.
4. Once the build finishes:
   - Verify the image is present under the package repository inside **JFrog Artifactory**.
   - Check the git logs; you will see a commit from `github-actions[bot]` bumping the tag inside `helm/sample-app/values.yaml`.
5. Open your Argo CD UI dashboard. You will see the `sample-app` automatically synchronize, terminate old pods, pull the new image using the private `jfrog-registry-credentials` secret, and launch the updated pods.
