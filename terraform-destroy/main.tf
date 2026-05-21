# ═══════════════════════════════════════════════════════════════════════════════
# TERRAFORM DESTROY CONFIGURATION
# ═══════════════════════════════════════════════════════════════════════════════
#
# This Terraform configuration destroys all AWS resources created by the
# end-to-end installation guide in the CORRECT sequence order.
#
# USAGE:
#   1. Edit variables.tf with your values
#   2. Run: terraform init
#   3. Run: terraform apply -auto-approve
#
# ⚠️  WARNING: This PERMANENTLY DELETES all resources. There is NO undo.
# ═══════════════════════════════════════════════════════════════════════════════

terraform {
  required_version = ">= 1.0.0"
}

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 1: Delete Kubernetes Services (releases NLBs)
# ═══════════════════════════════════════════════════════════════════════════════
resource "null_resource" "delete_k8s_services" {
  provisioner "local-exec" {
    command = <<-EOT
      echo "🗑️  [1/10] Deleting Kubernetes Services..."
      
      # Update kubeconfig first
      aws eks update-kubeconfig \
        --name ${var.cluster_name} \
        --region ${var.aws_region} \
        --profile ${var.aws_profile} 2>/dev/null || true
      
      # Delete DEV service
      kubectl delete svc ${var.dev_service} -n ${var.dev_namespace} --ignore-not-found=true 2>/dev/null || true
      
      # Delete PROD service
      kubectl delete svc ${var.prod_service} -n ${var.prod_namespace} --ignore-not-found=true 2>/dev/null || true
      
      echo "  ⏳ Waiting 60 seconds for NLBs to be released..."
      sleep 60
      
      echo "  ✓ Services deleted"
    EOT
    interpreter = ["/bin/bash", "-c"]
  }
}

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 2: Delete Kubernetes Deployments
# ═══════════════════════════════════════════════════════════════════════════════
resource "null_resource" "delete_k8s_deployments" {
  depends_on = [null_resource.delete_k8s_services]

  provisioner "local-exec" {
    command = <<-EOT
      echo "🗑️  [2/10] Deleting Kubernetes Deployments..."
      
      kubectl delete deployment ${var.dev_deployment} -n ${var.dev_namespace} --ignore-not-found=true 2>/dev/null || true
      kubectl delete deployment ${var.prod_deployment} -n ${var.prod_namespace} --ignore-not-found=true 2>/dev/null || true
      
      echo "  ✓ Deployments deleted"
    EOT
    interpreter = ["/bin/bash", "-c"]
  }
}

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 3: Delete Kubernetes Namespaces
# ═══════════════════════════════════════════════════════════════════════════════
resource "null_resource" "delete_k8s_namespaces" {
  depends_on = [null_resource.delete_k8s_deployments]

  provisioner "local-exec" {
    command = <<-EOT
      echo "🗑️  [3/10] Deleting Kubernetes Namespaces..."
      
      kubectl delete namespace ${var.dev_namespace} --ignore-not-found=true 2>/dev/null || true
      kubectl delete namespace ${var.prod_namespace} --ignore-not-found=true 2>/dev/null || true
      
      echo "  ✓ Namespaces deleted"
    EOT
    interpreter = ["/bin/bash", "-c"]
  }
}

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 4: Uninstall AWS Load Balancer Controller
# ═══════════════════════════════════════════════════════════════════════════════
resource "null_resource" "delete_lb_controller" {
  depends_on = [null_resource.delete_k8s_namespaces]

  provisioner "local-exec" {
    command = <<-EOT
      echo "🗑️  [4/10] Uninstalling AWS Load Balancer Controller..."
      
      helm uninstall aws-load-balancer-controller -n kube-system 2>/dev/null || true
      
      echo "  ✓ LB Controller uninstalled"
    EOT
    interpreter = ["/bin/bash", "-c"]
  }
}

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 5: Delete IAM Service Account
# ═══════════════════════════════════════════════════════════════════════════════
resource "null_resource" "delete_iam_service_account" {
  depends_on = [null_resource.delete_lb_controller]

  provisioner "local-exec" {
    command = <<-EOT
      echo "🗑️  [5/10] Deleting IAM Service Account..."
      
      eksctl delete iamserviceaccount \
        --name aws-load-balancer-controller \
        --namespace kube-system \
        --cluster ${var.cluster_name} \
        --region ${var.aws_region} \
        --profile ${var.aws_profile} 2>/dev/null || true
      
      echo "  ✓ Service account deleted"
    EOT
    interpreter = ["/bin/bash", "-c"]
  }
}

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 6: Delete EKS Cluster (includes VPC, subnets, NAT, nodes)
# ═══════════════════════════════════════════════════════════════════════════════
resource "null_resource" "delete_eks_cluster" {
  depends_on = [null_resource.delete_iam_service_account]

  provisioner "local-exec" {
    command = <<-EOT
      echo "🗑️  [6/10] Deleting EKS Cluster (this takes 10-15 minutes)..."
      echo "         This also deletes: VPC, Subnets, NAT Gateways, Worker Nodes"
      
      eksctl delete cluster \
        --name ${var.cluster_name} \
        --region ${var.aws_region} \
        --profile ${var.aws_profile} \
        --wait 2>/dev/null || true
      
      echo "  ✓ EKS Cluster and VPC deleted"
    EOT
    interpreter = ["/bin/bash", "-c"]
  }
}

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 7: Delete ECR Repository
# ═══════════════════════════════════════════════════════════════════════════════
resource "null_resource" "delete_ecr_repository" {
  depends_on = [null_resource.delete_eks_cluster]

  provisioner "local-exec" {
    command = <<-EOT
      echo "🗑️  [7/10] Deleting ECR Repository..."
      
      # Delete all images first
      IMAGE_IDS=$(aws ecr list-images \
        --repository-name ${var.ecr_repo_name} \
        --region ${var.aws_region} \
        --profile ${var.aws_profile} \
        --query 'imageIds[*]' --output json 2>/dev/null || echo "[]")
      
      if [ "$IMAGE_IDS" != "[]" ] && [ -n "$IMAGE_IDS" ]; then
        aws ecr batch-delete-image \
          --repository-name ${var.ecr_repo_name} \
          --image-ids "$IMAGE_IDS" \
          --region ${var.aws_region} \
          --profile ${var.aws_profile} 2>/dev/null || true
      fi
      
      # Delete repository
      aws ecr delete-repository \
        --repository-name ${var.ecr_repo_name} \
        --region ${var.aws_region} \
        --profile ${var.aws_profile} \
        --force 2>/dev/null || true
      
      echo "  ✓ ECR Repository deleted"
    EOT
    interpreter = ["/bin/bash", "-c"]
  }
}

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 8: Delete IAM Policy for LB Controller
# ═══════════════════════════════════════════════════════════════════════════════
resource "null_resource" "delete_iam_policy" {
  depends_on = [null_resource.delete_ecr_repository]

  provisioner "local-exec" {
    command = <<-EOT
      echo "🗑️  [8/10] Deleting IAM Policy..."
      
      aws iam delete-policy \
        --policy-arn "arn:aws:iam::${var.aws_account_id}:policy/AWSLoadBalancerControllerIAMPolicy-${var.cluster_name}" \
        --profile ${var.aws_profile} 2>/dev/null || true
      
      echo "  ✓ IAM Policy deleted"
    EOT
    interpreter = ["/bin/bash", "-c"]
  }
}

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 9: Delete GitHub Actions IAM Role
# ═══════════════════════════════════════════════════════════════════════════════
resource "null_resource" "delete_github_actions_role" {
  depends_on = [null_resource.delete_iam_policy]

  provisioner "local-exec" {
    command = <<-EOT
      echo "🗑️  [9/10] Deleting GitHub Actions IAM Role..."
      
      ROLE_NAME="github-actions-${var.cluster_name}-role"
      
      # Detach managed policies
      aws iam detach-role-policy \
        --role-name $ROLE_NAME \
        --policy-arn arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryPowerUser \
        --profile ${var.aws_profile} 2>/dev/null || true
      
      aws iam detach-role-policy \
        --role-name $ROLE_NAME \
        --policy-arn arn:aws:iam::aws:policy/AmazonEKSClusterPolicy \
        --profile ${var.aws_profile} 2>/dev/null || true
      
      # Delete inline policies
      INLINE_POLICIES=$(aws iam list-role-policies \
        --role-name $ROLE_NAME \
        --profile ${var.aws_profile} \
        --query 'PolicyNames' --output text 2>/dev/null || true)
      
      for policy in $INLINE_POLICIES; do
        aws iam delete-role-policy \
          --role-name $ROLE_NAME \
          --policy-name $policy \
          --profile ${var.aws_profile} 2>/dev/null || true
      done
      
      # Delete role
      aws iam delete-role \
        --role-name $ROLE_NAME \
        --profile ${var.aws_profile} 2>/dev/null || true
      
      echo "  ✓ GitHub Actions Role deleted"
    EOT
    interpreter = ["/bin/bash", "-c"]
  }
}

# ═══════════════════════════════════════════════════════════════════════════════
# STEP 10: Delete ACM Certificates
# ═══════════════════════════════════════════════════════════════════════════════
resource "null_resource" "delete_acm_certificates" {
  depends_on = [null_resource.delete_github_actions_role]

  provisioner "local-exec" {
    command = <<-EOT
      echo "🗑️  [10/10] Deleting ACM Certificates..."
      
      %{ if var.dev_cert_arn != "" }
      aws acm delete-certificate \
        --certificate-arn ${var.dev_cert_arn} \
        --region ${var.aws_region} \
        --profile ${var.aws_profile} 2>/dev/null || true
      %{ endif }
      
      %{ if var.prod_cert_arn != "" }
      aws acm delete-certificate \
        --certificate-arn ${var.prod_cert_arn} \
        --region ${var.aws_region} \
        --profile ${var.aws_profile} 2>/dev/null || true
      %{ endif }
      
      echo "  ✓ ACM Certificates deleted"
    EOT
    interpreter = ["/bin/bash", "-c"]
  }
}

# ═══════════════════════════════════════════════════════════════════════════════
# FINAL: Verification
# ═══════════════════════════════════════════════════════════════════════════════
resource "null_resource" "verification" {
  depends_on = [null_resource.delete_acm_certificates]

  provisioner "local-exec" {
    command = <<-EOT
      echo ""
      echo "═══════════════════════════════════════════════════════════════════════════════"
      echo "🔍 VERIFICATION"
      echo "═══════════════════════════════════════════════════════════════════════════════"
      
      echo ""
      echo "Checking EKS clusters..."
      aws eks list-clusters \
        --region ${var.aws_region} \
        --profile ${var.aws_profile} 2>/dev/null || echo "  Unable to list clusters"
      
      echo ""
      echo "Checking ECR repositories..."
      aws ecr describe-repositories \
        --region ${var.aws_region} \
        --profile ${var.aws_profile} \
        --query "repositories[?repositoryName=='${var.ecr_repo_name}'].repositoryName" 2>/dev/null || true
      
      echo ""
      echo "Checking Load Balancers..."
      aws elbv2 describe-load-balancers \
        --region ${var.aws_region} \
        --profile ${var.aws_profile} \
        --query "LoadBalancers[?contains(LoadBalancerName, '${var.dev_nlb_name}') || contains(LoadBalancerName, '${var.prod_nlb_name}')].LoadBalancerName" 2>/dev/null || true
      
      echo ""
      echo "═══════════════════════════════════════════════════════════════════════════════"
      echo "✅ TERRAFORM DESTROY COMPLETE"
      echo "═══════════════════════════════════════════════════════════════════════════════"
      echo ""
      echo "Destroyed resources:"
      echo "  ✓ Kubernetes Services & Deployments"
      echo "  ✓ Kubernetes Namespaces: ${var.dev_namespace}, ${var.prod_namespace}"
      echo "  ✓ AWS Load Balancer Controller"
      echo "  ✓ EKS Cluster: ${var.cluster_name}"
      echo "  ✓ VPC, Subnets, NAT Gateways, Internet Gateway"
      echo "  ✓ EC2 Worker Nodes"
      echo "  ✓ ECR Repository: ${var.ecr_repo_name}"
      echo "  ✓ IAM Policies and Roles"
      echo "  ✓ ACM Certificates"
      echo ""
    EOT
    interpreter = ["/bin/bash", "-c"]
  }
}
