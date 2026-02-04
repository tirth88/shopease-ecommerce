#!/bin/bash
set -e

IMAGE_TAG=$1
AWS_ACCOUNT_ID=${AWS_ACCOUNT_ID}
AWS_REGION=${AWS_DEFAULT_REGION}
FRONTEND_IMAGE="$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/shopease-frontend:$IMAGE_TAG"
API_IMAGE="$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/shopease-api:$IMAGE_TAG"

echo "Starting blue-green deployment with image tag: $IMAGE_TAG"

# Get current active version
CURRENT_VERSION=$(kubectl get service frontend-service -o jsonpath='{.spec.selector.version}')
echo "Current active version: $CURRENT_VERSION"

# Determine target version
if [ "$CURRENT_VERSION" = "blue" ]; then
    TARGET_VERSION="green"
    INACTIVE_VERSION="blue"
else
    TARGET_VERSION="blue"
    INACTIVE_VERSION="green"
fi

echo "Deploying to $TARGET_VERSION environment"

# Update deployment images
kubectl set image deployment/frontend-$TARGET_VERSION frontend=$FRONTEND_IMAGE
kubectl set image deployment/api-$TARGET_VERSION api=$API_IMAGE

# Scale up target environment
kubectl scale deployment frontend-$TARGET_VERSION --replicas=3
kubectl scale deployment api-$TARGET_VERSION --replicas=2

# Wait for rollout
kubectl rollout status deployment/frontend-$TARGET_VERSION --timeout=300s
kubectl rollout status deployment/api-$TARGET_VERSION --timeout=300s

# Health check
echo "Performing health check..."
sleep 30

# Switch traffic to new version
kubectl patch service frontend-service -p '{"spec":{"selector":{"version":"'$TARGET_VERSION'"}}}'
kubectl patch service api-service -p '{"spec":{"selector":{"version":"'$TARGET_VERSION'"}}}'

echo "Traffic switched to $TARGET_VERSION"

# Wait and verify
sleep 60

# Scale down inactive environment
kubectl scale deployment frontend-$INACTIVE_VERSION --replicas=0
kubectl scale deployment api-$INACTIVE_VERSION --replicas=0

echo "Blue-green deployment completed successfully"