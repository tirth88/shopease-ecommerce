# Variables
$CLUSTER_NAME = "shopease-eks"
$REGION = "us-west-2"
$NODE_GROUP_NAME = "shopease-nodes"

Write-Host "Setting up AWS infrastructure for ShopEase..." -ForegroundColor Green

# Create ECR repositories
Write-Host "Creating ECR repositories..." -ForegroundColor Yellow
try {
    aws ecr create-repository --repository-name shopease-frontend --region $REGION
} catch {
    Write-Host "Frontend repository may already exist" -ForegroundColor Gray
}

try {
    aws ecr create-repository --repository-name shopease-api --region $REGION
} catch {
    Write-Host "API repository may already exist" -ForegroundColor Gray
}

# Create EKS cluster
Write-Host "Creating EKS cluster..." -ForegroundColor Yellow
eksctl create cluster `
  --name $CLUSTER_NAME `
  --region $REGION `
  --nodegroup-name $NODE_GROUP_NAME `
  --node-type t3.medium `
  --nodes 2 `
  --nodes-min 1 `
  --nodes-max 4 `
  --managed

# Install AWS Load Balancer Controller
Write-Host "Installing AWS Load Balancer Controller..." -ForegroundColor Yellow
Invoke-WebRequest -Uri "https://raw.githubusercontent.com/kubernetes-sigs/aws-load-balancer-controller/v2.4.4/docs/install/iam_policy.json" -OutFile "iam_policy.json"

$accountId = (aws sts get-caller-identity --query Account --output text)

try {
    aws iam create-policy `
        --policy-name AWSLoadBalancerControllerIAMPolicy `
        --policy-document file://iam_policy.json
} catch {
    Write-Host "IAM policy may already exist" -ForegroundColor Gray
}

eksctl create iamserviceaccount `
  --cluster=$CLUSTER_NAME `
  --namespace=kube-system `
  --name=aws-load-balancer-controller `
  --role-name "AmazonEKSLoadBalancerControllerRole" `
  --attach-policy-arn="arn:aws:iam::$accountId:policy/AWSLoadBalancerControllerIAMPolicy" `
  --approve

helm repo add eks https://aws.github.io/eks-charts
helm repo update

helm install aws-load-balancer-controller eks/aws-load-balancer-controller `
  -n kube-system `
  --set clusterName=$CLUSTER_NAME `
  --set serviceAccount.create=false `
  --set serviceAccount.name=aws-load-balancer-controller

Write-Host "Infrastructure setup completed!" -ForegroundColor Green
Write-Host "EKS Cluster: $CLUSTER_NAME" -ForegroundColor Cyan
Write-Host "Region: $REGION" -ForegroundColor Cyan
Write-Host "ECR Repositories created for frontend and API" -ForegroundColor Cyan