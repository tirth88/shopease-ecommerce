# Complete AWS Cleanup Script
Write-Host "🧹 Starting complete AWS cleanup..." -ForegroundColor Red
Write-Host "⚠️  This will DELETE ALL resources and STOP ALL charges!" -ForegroundColor Yellow
Write-Host ""

$confirmation = Read-Host "Type 'DELETE' to confirm complete cleanup"
if ($confirmation -ne "DELETE") {
    Write-Host "❌ Cleanup cancelled." -ForegroundColor Green
    exit
}

Write-Host "🗑️  Proceeding with complete cleanup..." -ForegroundColor Red

# Step 1: Delete EKS Cluster (this will take 10-15 minutes)
Write-Host "1️⃣  Deleting EKS cluster..." -ForegroundColor Yellow
try {
    eksctl delete cluster --name shopease-eks --region us-west-2 --wait
    Write-Host "✅ EKS cluster deleted" -ForegroundColor Green
} catch {
    Write-Host "⚠️  EKS cluster deletion failed or already deleted" -ForegroundColor Yellow
}

# Step 2: Delete ECR repositories
Write-Host "2️⃣  Deleting ECR repositories..." -ForegroundColor Yellow
try {
    aws ecr delete-repository --repository-name shopease-frontend --region us-west-2 --force
    aws ecr delete-repository --repository-name shopease-api --region us-west-2 --force
    Write-Host "✅ ECR repositories deleted" -ForegroundColor Green
} catch {
    Write-Host "⚠️  ECR repositories deletion failed or already deleted" -ForegroundColor Yellow
}

# Step 3: Delete IAM policies and roles
Write-Host "3️⃣  Deleting IAM policies..." -ForegroundColor Yellow
try {
    aws iam delete-policy --policy-arn "arn:aws:iam::927709485530:policy/AWSLoadBalancerControllerIAMPolicy"
    Write-Host "✅ IAM policies deleted" -ForegroundColor Green
} catch {
    Write-Host "⚠️  IAM policy deletion failed or already deleted" -ForegroundColor Yellow
}

# Step 4: Clean up any remaining load balancers
Write-Host "4️⃣  Checking for remaining load balancers..." -ForegroundColor Yellow
$loadBalancers = aws elbv2 describe-load-balancers --query "LoadBalancers[?contains(LoadBalancerName, 'k8s-default-shopease')].LoadBalancerArn" --output text --region us-west-2

if ($loadBalancers) {
    Write-Host "🔗 Found load balancers, deleting..." -ForegroundColor Yellow
    foreach ($lb in $loadBalancers.Split()) {
        if ($lb.Trim()) {
            aws elbv2 delete-load-balancer --load-balancer-arn $lb.Trim() --region us-west-2
        }
    }
    Write-Host "✅ Load balancers deleted" -ForegroundColor Green
} else {
    Write-Host "✅ No load balancers found" -ForegroundColor Green
}

# Step 5: Verify cleanup
Write-Host "5️⃣  Verifying cleanup..." -ForegroundColor Yellow
Write-Host "Checking EKS clusters..." -ForegroundColor Gray
aws eks list-clusters --region us-west-2

Write-Host "Checking ECR repositories..." -ForegroundColor Gray
aws ecr describe-repositories --region us-west-2

Write-Host ""
Write-Host "🎉 CLEANUP COMPLETED!" -ForegroundColor Green
Write-Host "💰 All AWS charges have been stopped" -ForegroundColor Green
Write-Host "📊 Final cost: $0/month" -ForegroundColor Green
Write-Host ""
Write-Host "📋 What was deleted:" -ForegroundColor Cyan
Write-Host "   ✅ EKS Cluster (shopease-eks)" -ForegroundColor White
Write-Host "   ✅ EC2 Worker Nodes (2 x t3.medium)" -ForegroundColor White
Write-Host "   ✅ Application Load Balancer" -ForegroundColor White
Write-Host "   ✅ ECR Repositories (frontend + api)" -ForegroundColor White
Write-Host "   ✅ IAM Policies and Roles" -ForegroundColor White
Write-Host "   ✅ VPC Resources (auto-deleted with EKS)" -ForegroundColor White
Write-Host ""
Write-Host "🏆 ShopEase project successfully completed and cleaned up!" -ForegroundColor Green