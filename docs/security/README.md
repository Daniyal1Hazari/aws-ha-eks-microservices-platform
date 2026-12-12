# AWS HA EKS Microservices — Security Documentation

## 1. Overview

This document describes the security architecture and access-control mechanisms implemented in the AWS High Availability EKS Microservices project.

The solution uses AWS IAM, GitHub OpenID Connect (OIDC), Amazon EKS Pod Identity, Kubernetes access controls, private container repositories, and EKS control-plane logging.

The security design aims to minimize long-lived credentials, separate workload permissions, restrict cluster access, and improve audit visibility.

## 2. Security Technology Stack

| Component | Technology | Purpose |
|---|---|---|
| Identity and Access Management | AWS IAM | Manage AWS permissions |
| CI/CD Authentication | GitHub OIDC | Obtain temporary AWS credentials |
| Workload Authentication | EKS Pod Identity | Provide AWS credentials to application pods |
| Kubernetes Platform | Amazon EKS | Orchestrate application workloads |
| Container Registry | Amazon ECR | Store private container images |
| Cluster Access | EKS Access Entries | Configure IAM principal access |
| Audit and Logging | EKS Control Plane Logging | Capture cluster control-plane logs |
| Network Security | VPC and Security Groups | Control network communication |

## 3. GitHub Actions Authentication Using OIDC

### Overview

GitHub Actions uses OpenID Connect federation to authenticate with AWS.

This avoids the need to store long-lived AWS access keys in GitHub repository secrets for AWS authentication.

### Configured IAM Role

`GitHubActions-EKS-ECR-Role`

### Authentication Flow

1. A GitHub Actions workflow starts.
2. GitHub provides an OIDC identity token.
3. AWS STS validates the token against the configured IAM identity provider and role trust policy.
4. The workflow assumes the configured IAM role.
5. AWS returns temporary credentials.
6. The workflow uses the credentials for its permitted AWS operations.

### Security Benefits

- No long-lived AWS access keys required for this workflow.
- Temporary credentials.
- IAM-controlled access.
- Repository and workflow-based trust restrictions.
- Better credential management.

## 4. EKS Pod Identity

### Overview

The project uses Amazon EKS Pod Identity to provide AWS permissions to database-integrated microservices.

Each microservice uses a dedicated workload IAM role.

| Microservice | DynamoDB Resource |
|---|---|
| User Service | HAUsers |
| Product Service | HAProducts |
| Order Service | HAOrders |

### Authentication Flow

1. A microservice pod runs in the EKS cluster.
2. Its Kubernetes service account is associated with an EKS Pod Identity configuration.
3. The Pod Identity Agent supports credential delivery.
4. The workload receives temporary AWS credentials.
5. The microservice uses its IAM role to access its permitted DynamoDB table.

### Security Benefits

- Separate workload identities.
- Reduced dependency on static credentials.
- Better permission isolation.
- Support for least-privilege IAM policies.

## 5. IAM Roles and Permissions

IAM roles are used for different operational responsibilities.

| Role | Responsibility |
|---|---|
| GitHubActions-EKS-ECR-Role | GitHub Actions AWS authentication and permitted pipeline operations |
| User Service workload role | Access to HAUsers |
| Product Service workload role | Access to HAProducts |
| Order Service workload role | Access to HAOrders |
| EKS worker-node role | Required worker-node AWS permissions |
| EKS cluster role | EKS control-plane AWS permissions |

The actual permissions attached to each role should be reviewed against the IAM policies configured in AWS.

### Least-Privilege Principle

Each identity should receive only the permissions required for its specific responsibility.

Application workloads should not share unnecessary administrative permissions.

## 6. EKS Cluster Access Control

The EKS cluster uses IAM-based access entries to associate AWS IAM principals with Kubernetes access.

The project includes access entries for:

- AWS service-linked EKS access.
- EKS worker-node role.
- Project administrator IAM principal.

The administrator access policy assignment should be documented using the actual access policy configuration.

### Security Considerations

- Limit administrator access to trusted principals.
- Avoid unnecessarily broad access policies.
- Review access entries periodically.
- Remove unused IAM access paths.
- Protect administrative credentials.

## 7. EKS API Endpoint Security

The cluster has both public and private API endpoint access enabled.

The public endpoint is restricted using an allowed CIDR configuration.

Recorded configuration:

`103.104.181.15/32`

This restricts public API access to the configured source IP address.

### Security Benefits

- Reduced public API exposure.
- Restricted source network access.
- Private endpoint availability for supported network paths.

The allowed public CIDR should be reviewed if the administrator's public IP changes.

## 8. EKS Control-Plane Logging

The project has the following EKS control-plane logging categories enabled:

- API
- Audit
- Authenticator
- Controller Manager
- Scheduler

These logs support visibility into cluster activity and operational events.

### Logging Benefits

- API request visibility.
- Authentication event visibility.
- Audit investigation.
- Controller troubleshooting.
- Scheduler troubleshooting.

## 9. Container Security

Application containers are stored in private Amazon ECR repositories.

The deployment architecture uses ECR image references in Kubernetes configuration.

Security practices include:

- Use private image repositories.
- Restrict image publishing permissions.
- Avoid embedding credentials in container images.
- Use identifiable image tags.
- Review container image access permissions.

## 10. Security Verification Checklist

| Security Area | Verification |
|---|---|
| GitHub OIDC | IAM role trust and workflow authentication |
| EKS Pod Identity | Workload-to-role associations |
| DynamoDB IAM permissions | Table-level permission review |
| EKS access entries | IAM principal and access policy review |
| EKS API endpoint | Public and private endpoint configuration |
| Public CIDR restriction | Allowed source CIDR review |
| Control-plane logging | Logging category verification |
| ECR access | Private repository and IAM permission review |
| Credential handling | No static AWS credentials committed to source code |

Some configuration reviews remain separate from the functional application acceptance tests. A checklist item should be marked verified only after its actual AWS configuration has been inspected.

## 11. Security Limitations and Review Notes

The project demonstrates several AWS identity and access-control mechanisms.

However, the existence of a configured IAM role or security feature does not automatically prove that every attached permission is least-privilege.

The following should be reviewed before describing the environment as fully security-audited:

- Complete IAM role trust policies.
- Attached IAM permission policies.
- EKS Pod Identity associations.
- Administrator access policy assignments.
- DynamoDB resource-level restrictions.
- ECR repository permissions.
- Current public API endpoint CIDR.

## 12. Security Evidence

Relevant screenshots and configuration evidence should be maintained in the repository's `screenshots/` directory.

Evidence may include:

- GitHub Actions OIDC role configuration.
- IAM role trust relationships.
- EKS Pod Identity associations.
- IAM access entries.
- EKS API endpoint configuration.
- EKS control-plane logging settings.
- Private ECR repository configuration.

Do not publish access keys, secret values, authentication tokens, or other credentials in screenshots or documentation.

## 13. Related Documentation

- [Architecture](../architecture/README.md)
- [Deployment](../deployment/README.md)
- [CI/CD and GitOps](../ci-cd/README.md)
- [Database](../database/README.md)
- [High Availability](../high-availability/README.md)
- [Monitoring](../monitoring/README.md)
- [Testing](../testing/README.md)
