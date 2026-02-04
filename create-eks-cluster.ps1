# Variables
$CLUSTER_NAME = "shopease-eks"
$REGION = "us-west-2"
$NODE_GROUP_NAME = "shopease-nodes"

Write-Host "Creating EKS cluster..." -ForegroundColor Green

# Check if cluster exists
$clusterExists = $false
try {
    aws eks describe-cluster --name $CLUSTER_NAME --region $REGION --query "cluster.status" --output text
    $clusterExists = $true
    Write-Host "Cluster already exists!" -ForegroundColor Yellow
} catch {
    Write-Host "Creating new cluster..." -ForegroundColor Cyan
}

if (-not $clusterExists) {
    # Create EKS cluster with simpler configuration
    eksctl create cluster `
      --name $CLUSTER_NAME `
      --region $REGION `
      --node-type t3.medium `
      --nodes 2 `
      --nodes-min 1 `
      --nodes-max 4 `
      --managed `
      --with-oidc `
      --ssh-access `
      --ssh-public-key default
}

# Update kubeconfig
Write-Host "Updating kubeconfig..." -ForegroundColor Yellow
aws eks update-kubeconfig --region $REGION --name $CLUSTER_NAME

# Verify cluster
Write-Host "Verifying cluster..." -ForegroundColor Yellow
kubectl get nodes

Write-Host "EKS cluster setup completed!" -ForegroundColor Green
Write-Host "Cluster: $CLUSTER_NAME" -ForegroundColor Cyan
Write-Host "Region: $REGION" -ForegroundColor Cyan