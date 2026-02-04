# ShopEase Production Deployment Guide

## Architecture Overview
- **Frontend**: Nginx serving static files
- **API**: Node.js Express server
- **Infrastructure**: AWS EKS with ALB
- **Deployment**: Blue-Green strategy via Bitbucket Pipelines

## Prerequisites
1. AWS Account with appropriate permissions
2. Bitbucket repository
3. `eksctl`, `kubectl`, `aws-cli`, `helm` installed locally

## Setup Instructions

### 1. AWS Infrastructure Setup
```bash
# Make script executable
chmod +x setup-aws-infrastructure.sh

# Run infrastructure setup
./setup-aws-infrastructure.sh
```

### 2. Configure Bitbucket Repository Variables
Add these environment variables in Bitbucket Repository Settings > Pipelines > Repository variables:

```
AWS_ACCOUNT_ID=<your-aws-account-id>
AWS_DEFAULT_REGION=us-west-2
EKS_CLUSTER_NAME=shopease-eks
AWS_ACCESS_KEY_ID=<your-access-key>
AWS_SECRET_ACCESS_KEY=<your-secret-key>
```

### 3. Initial Deployment
```bash
# Update kubeconfig
aws eks update-kubeconfig --region us-west-2 --name shopease-eks

# Deploy blue-green infrastructure
kubectl apply -f k8s/blue-green-frontend.yaml
kubectl apply -f k8s/blue-green-api.yaml

# Deploy ingress (update with your domain)
kubectl apply -f k8s/ingress.yaml
```

### 4. Domain Setup (Optional)
Since you don't have a domain:
- Use ALB DNS name from ingress
- Or set up Route53 hosted zone for a domain
- Update ingress.yaml with your domain

### 5. SSL Certificate (Optional)
```bash
# Request ACM certificate
aws acm request-certificate \
  --domain-name shopease.yourdomain.com \
  --validation-method DNS \
  --region us-west-2

# Update ingress.yaml with certificate ARN
```

## Deployment Process

### Automatic Deployment (Bitbucket)
1. Push code to `main` branch
2. Bitbucket Pipelines automatically:
   - Builds Docker images
   - Pushes to ECR
   - Performs blue-green deployment

### Manual Deployment
```bash
# Build and push images
docker build -f Dockerfile.frontend -t $AWS_ACCOUNT_ID.dkr.ecr.us-west-2.amazonaws.com/shopease-frontend:latest .
docker build -f Dockerfile.api -t $AWS_ACCOUNT_ID.dkr.ecr.us-west-2.amazonaws.com/shopease-api:latest .

# Push to ECR
aws ecr get-login-password --region us-west-2 | docker login --username AWS --password-stdin $AWS_ACCOUNT_ID.dkr.ecr.us-west-2.amazonaws.com
docker push $AWS_ACCOUNT_ID.dkr.ecr.us-west-2.amazonaws.com/shopease-frontend:latest
docker push $AWS_ACCOUNT_ID.dkr.ecr.us-west-2.amazonaws.com/shopease-api:latest

# Deploy
./bitbucket-pipelines/blue-green-deploy.sh latest
```

## Accessing the Application
```bash
# Get ALB DNS name
kubectl get ingress shopease-ingress -o jsonpath='{.status.loadBalancer.ingress[0].hostname}'
```

## Monitoring & Troubleshooting
```bash
# Check pod status
kubectl get pods

# Check service endpoints
kubectl get svc

# View logs
kubectl logs -l app=frontend
kubectl logs -l app=api

# Check ingress
kubectl describe ingress shopease-ingress
```

## Cost Optimization
- EKS cluster: ~$73/month
- t3.medium nodes (2): ~$60/month
- ALB: ~$20/month
- ECR storage: ~$1/month

Total estimated cost: ~$154/month

## Scaling
```bash
# Scale deployments
kubectl scale deployment frontend-blue --replicas=5
kubectl scale deployment api-blue --replicas=3

# Auto-scaling (optional)
kubectl autoscale deployment frontend-blue --cpu-percent=70 --min=2 --max=10
```