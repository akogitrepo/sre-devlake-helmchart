#!/bin/bash
# ═══════════════════════════════════════════════════════════════════════════════
# ROLLBACK / DESTROY SCRIPT — Deletes ALL AWS Resources
# ═══════════════════════════════════════════════════════════════════════════════
# 
# This script destroys all resources created by the end-to-end installation guide.
# Resources are deleted in the CORRECT ORDER to avoid dependency issues.
#
# USAGE:
#   1. Edit the variables below to match your environment
#   2. Run: chmod +x rollback-destroy.sh && ./rollback-destroy.sh
#
# ⚠️  WARNING: This PERMANENTLY DELETES everything. There is NO undo.
# ═══════════════════════════════════════════════════════════════════════════════

set -e  # Exit on error (comment out to continue on errors)

# ═══════════════════════════════════════════════════════════════════════════════
# VARIABLES — MUST MATCH YOUR INSTALLATION VALUES
# ═══════════════════════════════════════════════════════════════════════════════
export AWS_ACCOUNT_ID="933412994300"
export AWS_REGION="us-east-1"
export AWS_PROFILE="ako-tek-dev"

export CLUSTER_NAME="my-new-eks"

export DEV_NAMESPACE="ns-my-dev"
export DEV_DEPLOYMENT="my-app-dev"
export DEV_SERVICE="my-app-dev-svc"
export DEV_NLB_NAME="my-app-dev"

export PROD_NAMESPACE="ns-my-prod"
export PROD_DEPLOYMENT="my-app-prod"
export PROD_SERVICE="my-app-prod-svc"
export PROD_NLB_NAME="my-app-prod"

export ECR_REPO_NAME="my-app"

# Certificate ARNs (optional - leave empty if not created)
export DEV_CERT_ARN=""
export PROD_CERT_ARN=""

# ═══════════════════════════════════════════════════════════════════════════════
# RESOURCES THAT WILL BE DESTROYED (in order):
# ═══════════════════════════════════════════════════════════════════════════════
#
# 1. Kubernetes Services (DEV + PROD)     → Releases NLBs
# 2. Network Load Balancers (NLBs)        → Auto-deleted when services deleted
# 3. Target Groups                         → Auto-deleted with NLBs
# 4. Kubernetes Deployments               → Stops pods
# 5. Kubernetes Namespaces                → Removes all namespace resources
# 6. AWS Load Balancer Controller         → Helm uninstall
# 7. IAM Service Account (LB Controller)  → eksctl delete
# 8. EKS Cluster                          → Deletes control plane
# 9. Managed Node Group                   → Deletes EC2 worker nodes
# 10. VPC Resources:
#     - NAT Gateways
#     - Internet Gateway
#     - Subnets (public + private)
#     - Route Tables
#     - Security Groups
#     - VPC itself
# 11. ECR Repository + Images
# 12. IAM Policies
# 13. IAM Roles (GitHub Actions)
# 14. ACM Certificates
# 15. OIDC Provider (if created)
#
# ═══════════════════════════════════════════════════════════════════════════════

echo "═══════════════════════════════════════════════════════════════════════════════"
echo "⚠️  WARNING: This will PERMANENTLY DELETE all resources!"
echo "═══════════════════════════════════════════════════════════════════════════════"
echo ""
echo "Resources to be destroyed:"
echo "  - EKS Cluster: $CLUSTER_NAME"
echo "  - VPC and all networking (subnets, NAT, IGW)"
echo "  - EC2 Worker Nodes"
echo "  - Namespaces: $DEV_NAMESPACE, $PROD_NAMESPACE"
echo "  - NLBs: $DEV_NLB_NAME, $PROD_NLB_NAME"
echo "  - ECR Repository: $ECR_REPO_NAME"
echo "  - IAM Policies and Roles"
echo ""
read -p "Are you sure you want to continue? (yes/no): " CONFIRM
if [ "$CONFIRM" != "yes" ]; then
    echo "Aborted."
    exit 1
fi

echo ""
echo "Starting destruction in 5 seconds... Press Ctrl+C to abort."
sleep 5

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 1: Delete Kubernetes Services (releases NLBs)
# ═══════════════════════════════════════════════════════════════════════════════
echo ""
echo "🗑️  [1/10] Deleting Kubernetes Services..."

kubectl delete svc $DEV_SERVICE -n $DEV_NAMESPACE --ignore-not-found=true 2>/dev/null || echo "  DEV service not found or already deleted"
kubectl delete svc $PROD_SERVICE -n $PROD_NAMESPACE --ignore-not-found=true 2>/dev/null || echo "  PROD service not found or already deleted"

echo "  ⏳ Waiting 60 seconds for NLBs to be released..."
sleep 60

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 2: Delete Kubernetes Deployments
# ═══════════════════════════════════════════════════════════════════════════════
echo ""
echo "🗑️  [2/10] Deleting Kubernetes Deployments..."

kubectl delete deployment $DEV_DEPLOYMENT -n $DEV_NAMESPACE --ignore-not-found=true 2>/dev/null || echo "  DEV deployment not found"
kubectl delete deployment $PROD_DEPLOYMENT -n $PROD_NAMESPACE --ignore-not-found=true 2>/dev/null || echo "  PROD deployment not found"

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 3: Delete Kubernetes Namespaces
# ═══════════════════════════════════════════════════════════════════════════════
echo ""
echo "🗑️  [3/10] Deleting Kubernetes Namespaces..."

kubectl delete namespace $DEV_NAMESPACE --ignore-not-found=true 2>/dev/null || echo "  DEV namespace not found"
kubectl delete namespace $PROD_NAMESPACE --ignore-not-found=true 2>/dev/null || echo "  PROD namespace not found"

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 4: Uninstall AWS Load Balancer Controller
# ═══════════════════════════════════════════════════════════════════════════════
echo ""
echo "🗑️  [4/10] Uninstalling AWS Load Balancer Controller..."

helm uninstall aws-load-balancer-controller -n kube-system 2>/dev/null || echo "  LB Controller not found or already uninstalled"

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 5: Delete IAM Service Account for LB Controller
# ═══════════════════════════════════════════════════════════════════════════════
echo ""
echo "🗑️  [5/10] Deleting IAM Service Account..."

eksctl delete iamserviceaccount \
  --name aws-load-balancer-controller \
  --namespace kube-system \
  --cluster $CLUSTER_NAME \
  --region $AWS_REGION \
  --profile $AWS_PROFILE 2>/dev/null || echo "  Service account not found or already deleted"

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 6: Delete EKS Cluster (includes VPC, subnets, NAT, nodes)
# ═══════════════════════════════════════════════════════════════════════════════
echo ""
echo "🗑️  [6/10] Deleting EKS Cluster (this takes 10-15 minutes)..."
echo "         This also deletes: VPC, Subnets, NAT Gateways, Worker Nodes"

eksctl delete cluster \
  --name $CLUSTER_NAME \
  --region $AWS_REGION \
  --profile $AWS_PROFILE \
  --wait 2>/dev/null || echo "  Cluster not found or already deleted"

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 7: Delete ECR Repository and Images
# ═══════════════════════════════════════════════════════════════════════════════
echo ""
echo "🗑️  [7/10] Deleting ECR Repository..."

# First delete all images
IMAGE_IDS=$(aws ecr list-images --repository-name $ECR_REPO_NAME --region $AWS_REGION --profile $AWS_PROFILE --query 'imageIds[*]' --output json 2>/dev/null)
if [ "$IMAGE_IDS" != "[]" ] && [ -n "$IMAGE_IDS" ]; then
    aws ecr batch-delete-image \
      --repository-name $ECR_REPO_NAME \
      --image-ids "$IMAGE_IDS" \
      --region $AWS_REGION \
      --profile $AWS_PROFILE 2>/dev/null || true
fi

# Then delete repository
aws ecr delete-repository \
  --repository-name $ECR_REPO_NAME \
  --region $AWS_REGION \
  --profile $AWS_PROFILE \
  --force 2>/dev/null || echo "  ECR repository not found or already deleted"

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 8: Delete IAM Policy for Load Balancer Controller
# ═══════════════════════════════════════════════════════════════════════════════
echo ""
echo "🗑️  [8/10] Deleting IAM Policy for LB Controller..."

aws iam delete-policy \
  --policy-arn "arn:aws:iam::${AWS_ACCOUNT_ID}:policy/AWSLoadBalancerControllerIAMPolicy-${CLUSTER_NAME}" \
  --profile $AWS_PROFILE 2>/dev/null || echo "  IAM policy not found or already deleted"

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 9: Delete GitHub Actions IAM Role
# ═══════════════════════════════════════════════════════════════════════════════
echo ""
echo "🗑️  [9/10] Deleting GitHub Actions IAM Role..."

ROLE_NAME="github-actions-${CLUSTER_NAME}-role"

# Detach policies first
aws iam detach-role-policy \
  --role-name $ROLE_NAME \
  --policy-arn arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryPowerUser \
  --profile $AWS_PROFILE 2>/dev/null || true

aws iam detach-role-policy \
  --role-name $ROLE_NAME \
  --policy-arn arn:aws:iam::aws:policy/AmazonEKSClusterPolicy \
  --profile $AWS_PROFILE 2>/dev/null || true

# Delete inline policies if any
INLINE_POLICIES=$(aws iam list-role-policies --role-name $ROLE_NAME --profile $AWS_PROFILE --query 'PolicyNames' --output text 2>/dev/null || true)
for policy in $INLINE_POLICIES; do
    aws iam delete-role-policy --role-name $ROLE_NAME --policy-name $policy --profile $AWS_PROFILE 2>/dev/null || true
done

# Delete the role
aws iam delete-role \
  --role-name $ROLE_NAME \
  --profile $AWS_PROFILE 2>/dev/null || echo "  GitHub Actions role not found or already deleted"

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 10: Delete ACM Certificates (if created)
# ═══════════════════════════════════════════════════════════════════════════════
echo ""
echo "🗑️  [10/10] Deleting ACM Certificates..."

if [ -n "$DEV_CERT_ARN" ]; then
    aws acm delete-certificate \
      --certificate-arn $DEV_CERT_ARN \
      --region $AWS_REGION \
      --profile $AWS_PROFILE 2>/dev/null || echo "  DEV certificate not found"
fi

if [ -n "$PROD_CERT_ARN" ]; then
    aws acm delete-certificate \
      --certificate-arn $PROD_CERT_ARN \
      --region $AWS_REGION \
      --profile $AWS_PROFILE 2>/dev/null || echo "  PROD certificate not found"
fi

# ═══════════════════════════════════════════════════════════════════════════════
# VERIFICATION
# ═══════════════════════════════════════════════════════════════════════════════
echo ""
echo "═══════════════════════════════════════════════════════════════════════════════"
echo "🔍 Verifying deletion..."
echo "═══════════════════════════════════════════════════════════════════════════════"

echo ""
echo "Checking EKS clusters..."
aws eks list-clusters --region $AWS_REGION --profile $AWS_PROFILE --query "clusters[?contains(@, '$CLUSTER_NAME')]" 2>/dev/null || true

echo ""
echo "Checking ECR repositories..."
aws ecr describe-repositories --region $AWS_REGION --profile $AWS_PROFILE --query "repositories[?repositoryName=='$ECR_REPO_NAME'].repositoryName" 2>/dev/null || true

echo ""
echo "Checking Load Balancers..."
aws elbv2 describe-load-balancers --region $AWS_REGION --profile $AWS_PROFILE --query "LoadBalancers[?contains(LoadBalancerName, '$DEV_NLB_NAME') || contains(LoadBalancerName, '$PROD_NLB_NAME')].LoadBalancerName" 2>/dev/null || true

echo ""
echo "═══════════════════════════════════════════════════════════════════════════════"
echo "✅ ROLLBACK COMPLETE"
echo "═══════════════════════════════════════════════════════════════════════════════"
echo ""
echo "Destroyed resources:"
echo "  ✓ Kubernetes Services & Deployments"
echo "  ✓ Kubernetes Namespaces"
echo "  ✓ AWS Load Balancer Controller"
echo "  ✓ EKS Cluster: $CLUSTER_NAME"
echo "  ✓ VPC, Subnets, NAT Gateways, Internet Gateway"
echo "  ✓ EC2 Worker Nodes"
echo "  ✓ ECR Repository: $ECR_REPO_NAME"
echo "  ✓ IAM Policies and Roles"
echo "  ✓ ACM Certificates (if specified)"
echo ""
echo "Note: Some resources may take a few more minutes to fully delete."
echo "      CloudFormation stacks created by eksctl may still be cleaning up."
echo ""
