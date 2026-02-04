# Variables
$CLUSTER_NAME = "shopease-eks"
$ACCOUNT_ID = "927709485530"

Write-Host "Installing AWS Load Balancer Controller..." -ForegroundColor Green

# Download IAM policy
Write-Host "Downloading IAM policy..." -ForegroundColor Yellow
Invoke-WebRequest -Uri "https://raw.githubusercontent.com/kubernetes-sigs/aws-load-balancer-controller/v2.4.4/docs/install/iam_policy.json" -OutFile "iam_policy.json"

# Create service account
Write-Host "Creating service account..." -ForegroundColor Yellow
eksctl create iamserviceaccount `
  --cluster=$CLUSTER_NAME `
  --namespace=kube-system `
  --name=aws-load-balancer-controller `
  --role-name "AmazonEKSLoadBalancerControllerRole" `
  --attach-policy-arn="arn:aws:iam::$ACCOUNT_ID`:policy/AWSLoadBalancerControllerIAMPolicy" `
  --approve `
  --override-existing-serviceaccounts

# Add helm repo
Write-Host "Adding Helm repository..." -ForegroundColor Yellow
helm repo add eks https://aws.github.io/eks-charts
helm repo update

# Install controller
Write-Host "Installing Load Balancer Controller..." -ForegroundColor Yellow
helm install aws-load-balancer-controller eks/aws-load-balancer-controller `
  -n kube-system `
  --set clusterName=$CLUSTER_NAME `
  --set serviceAccount.create=false `
  --set serviceAccount.name=aws-load-balancer-controller

Write-Host "AWS Load Balancer Controller installed!" -ForegroundColor Green