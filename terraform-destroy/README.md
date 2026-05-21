# Terraform Destroy Configuration

This Terraform configuration destroys all AWS resources created by the end-to-end installation guide in the **correct sequence order**.

## Resources Destroyed (in order)

| Step | Resource | What Gets Deleted |
|------|----------|-------------------|
| 1 | K8s Services | DEV + PROD services, releases NLBs |
| 2 | K8s Deployments | DEV + PROD deployments, stops pods |
| 3 | K8s Namespaces | DEV + PROD namespaces |
| 4 | AWS LB Controller | Helm release |
| 5 | IAM Service Account | LB Controller service account |
| 6 | EKS Cluster | Control plane, VPC, subnets, NAT, EC2 nodes |
| 7 | ECR Repository | All images + repository |
| 8 | IAM Policy | LB Controller policy |
| 9 | IAM Role | GitHub Actions role |
| 10 | ACM Certificates | TLS certificates (if specified) |

## Prerequisites

- Terraform >= 1.0.0
- AWS CLI configured with profile
- kubectl configured
- eksctl installed
- helm installed

## Usage

### Step 1: Configure Variables

```bash
# Copy the example file
cp terraform.tfvars.example terraform.tfvars

# Edit with your values
vi terraform.tfvars
```

### Step 2: Initialize Terraform

```bash
terraform init
```

### Step 3: Preview Destruction (Dry Run)

```bash
terraform plan
```

### Step 4: Execute Destruction

```bash
# One-shot destroy command
terraform apply -auto-approve
```

## Execution Time

- **Total time:** ~15-20 minutes
- Most time is spent on EKS cluster deletion (~10-15 min)

## ⚠️ Warning

This configuration **PERMANENTLY DELETES** all resources. There is **NO UNDO**.

Make sure to:
1. Back up any data you need
2. Verify the variable values match your environment
3. Review the plan output before applying

## Cleanup After Terraform

After running, you can clean up Terraform state:

```bash
rm -rf .terraform terraform.tfstate terraform.tfstate.backup
```

## Alternative: Shell Script

If you prefer not to use Terraform, use the shell script instead:

```bash
chmod +x ../rollback-destroy.sh
../rollback-destroy.sh
```
