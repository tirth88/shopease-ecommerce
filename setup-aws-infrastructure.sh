#!/bin/bash
set -e

# Variables
CLUSTER_NAME="shopease-eks"
REGION="us-west-2"
NODE_GROUP_NAME="shopease-nodes"

echo "Setting up AWS infrastructure for ShopEase..."

# Create ECR repositories
echo "Creating ECR repositories..."
aws ecr create-repository --repository-name shopease-frontend --region $REGION || true
aws ecr create-repository --repository-name shopease-api --region $REGION || true

# Create EKS cluster
echo "Creating EKS cluster..."
eksctl create cluster \
  --name $CLUSTER_NAME \
  --region $REGION \
  --nodegroup-name $NODE_GROUP_NAME \chmod +x setup-aws-infrastructure.sh
  ./setup-aws-infrastructure.sh

  --node-type t3.medium \
  --nodes 2 \
  --nodes-min 1 \
  --nodes-max 4 \
  --managed

# Install AWS Load Balancer Controller
echo "Installing AWS Load Balancer Controller..."
curl -o iam_policy.json https://raw.githubusercontent.com/kubernetes-sigs/aws-load-balancer-controller/v2.4.4/docs/install/iam_policy.json

aws iam create-policy \
    --policy-name AWSLoadBalancerControllerIAMPolicy \
    --policy-document file://iam_policy.json || true

eksctl create iamserviceaccount \
  --cluster=$CLUSTER_NAME \
  --namespace=kube-system \
  --name=aws-load-balancer-controller \
  --role-name "AmazonEKSLoadBalancerControllerRole" \
  --attach-policy-arn=arn:aws:iam::$(aws sts get-caller-identity --query Account --output text):policy/AWSLoadBalancerControllerIAMPolicy \
  --approve

helm repo add eks https://aws.github.io/eks-charts
helm repo update

helm install aws-load-balancer-controller eks/aws-load-balancer-controller \
  -n kube-system \
  --set clusterName=$CLUSTER_NAME \
  --set serviceAccount.create=false \
  --set serviceAccount.name=aws-load-balancer-controller

echo "Infrastructure setup completed!"
echo "EKS Cluster: $CLUSTER_NAME"
echo "Region: $REGION"
echo "ECR Repositories created for frontend and API"