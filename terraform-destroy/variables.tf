# ═══════════════════════════════════════════════════════════════════════════════
# TERRAFORM VARIABLES — EDIT THESE VALUES
# ═══════════════════════════════════════════════════════════════════════════════

# ───────────────────────────────────────────────────────────────────────────────
# AWS Configuration
# ───────────────────────────────────────────────────────────────────────────────
variable "aws_account_id" {
  description = "AWS Account ID"
  type        = string
  default     = "933412994300"  # ← CHANGE THIS
}

variable "aws_region" {
  description = "AWS Region"
  type        = string
  default     = "us-east-1"
}

variable "aws_profile" {
  description = "AWS CLI Profile name"
  type        = string
  default     = "ako-tek-dev"  # ← CHANGE THIS
}

# ───────────────────────────────────────────────────────────────────────────────
# EKS Cluster
# ───────────────────────────────────────────────────────────────────────────────
variable "cluster_name" {
  description = "EKS Cluster name"
  type        = string
  default     = "my-new-eks"  # ← CHANGE THIS
}

# ───────────────────────────────────────────────────────────────────────────────
# DEV Environment
# ───────────────────────────────────────────────────────────────────────────────
variable "dev_namespace" {
  description = "DEV Kubernetes namespace"
  type        = string
  default     = "ns-my-dev"  # ← CHANGE THIS
}

variable "dev_deployment" {
  description = "DEV deployment name"
  type        = string
  default     = "my-app-dev"  # ← CHANGE THIS
}

variable "dev_service" {
  description = "DEV service name"
  type        = string
  default     = "my-app-dev-svc"  # ← CHANGE THIS
}

variable "dev_nlb_name" {
  description = "DEV NLB name"
  type        = string
  default     = "my-app-dev"  # ← CHANGE THIS
}

# ───────────────────────────────────────────────────────────────────────────────
# PROD Environment
# ───────────────────────────────────────────────────────────────────────────────
variable "prod_namespace" {
  description = "PROD Kubernetes namespace"
  type        = string
  default     = "ns-my-prod"  # ← CHANGE THIS
}

variable "prod_deployment" {
  description = "PROD deployment name"
  type        = string
  default     = "my-app-prod"  # ← CHANGE THIS
}

variable "prod_service" {
  description = "PROD service name"
  type        = string
  default     = "my-app-prod-svc"  # ← CHANGE THIS
}

variable "prod_nlb_name" {
  description = "PROD NLB name"
  type        = string
  default     = "my-app-prod"  # ← CHANGE THIS
}

# ───────────────────────────────────────────────────────────────────────────────
# ECR Repository
# ───────────────────────────────────────────────────────────────────────────────
variable "ecr_repo_name" {
  description = "ECR Repository name"
  type        = string
  default     = "my-app"  # ← CHANGE THIS
}

# ───────────────────────────────────────────────────────────────────────────────
# ACM Certificates (optional - leave empty if not created)
# ───────────────────────────────────────────────────────────────────────────────
variable "dev_cert_arn" {
  description = "DEV ACM Certificate ARN (leave empty if not created)"
  type        = string
  default     = ""  # ← ADD IF YOU CREATED CERTIFICATES
}

variable "prod_cert_arn" {
  description = "PROD ACM Certificate ARN (leave empty if not created)"
  type        = string
  default     = ""  # ← ADD IF YOU CREATED CERTIFICATES
}
