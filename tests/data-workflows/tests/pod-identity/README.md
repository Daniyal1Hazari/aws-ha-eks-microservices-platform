# EKS Pod Identity Testing — AWS HA EKS Microservices

## 1. Overview

This directory documents the EKS Pod Identity architecture and verification approach used by the AWS HA EKS Microservices project.

EKS Pod Identity allows Kubernetes workloads to obtain AWS credentials associated with IAM roles without embedding long-term AWS credentials in application containers.

The project uses separate IAM roles for the User, Product, and Order microservices.

## 2. Pod Identity Architecture

Each business microservice accesses its own DynamoDB table using a dedicated IAM role.

| Microservice | DynamoDB Table | IAM Role |
|---|---|---|
| User Service | HAUsers | Dedicated User Service Pod Identity role |
| Product Service | HAProducts | Dedicated Product Service Pod Identity role |
| Order Service | HAOrders | Dedicated Order Service Pod Identity role |

The role permissions should follow least-privilege principles and provide access only to the resources required by the corresponding service.

## 3. Authentication Flow

1. A request reaches the application microservice.
2. The microservice runs inside an EKS pod.
3. EKS Pod Identity provides the workload's AWS credential association.
4. The workload obtains temporary AWS credentials.
5. The microservice uses its credentials to access its DynamoDB table.
6. DynamoDB returns the requested application data.

## 4. Configuration Components

| Component | Purpose |
|---|---|
| Amazon EKS | Kubernetes workload platform |
| EKS Pod Identity Agent | Provides Pod Identity credential delivery |
| IAM Role | Defines AWS permissions for a workload |
| Pod Identity Association | Connects a Kubernetes service account to an IAM role |
| DynamoDB | Stores application data |

## 5. Verification Approach

The following checks can be used when reviewing the configuration.

### Check Pod Identity Agent

```powershell
kubectl get pods -n kube-system -o wide
```

Inspect the output for the EKS Pod Identity Agent.

### Check Application Pods

```powershell
kubectl get pods -n microservices -o wide
```

Confirm that the User, Product, and Order service pods are running.

### Check Kubernetes Service Accounts

```powershell
kubectl get serviceaccounts -n microservices
```

Identify the service accounts configured for the business microservices.

### Inspect Pod Identity Associations

Use AWS CLI to inspect the associations configured for the EKS cluster.

```powershell
aws eks list-pod-identity-associations --cluster-name ha-eks-microservices-cluster --region ap-south-1
```

Inspect the association details using the returned association IDs.

### Inspect IAM Roles

Review the IAM roles associated with the three business microservices.

Confirm that their trust policies and permissions match the intended Pod Identity configuration.

## 6. DynamoDB Integration

The three services use separate DynamoDB tables.

| Service | Table |
|---|---|
| User Service | HAUsers |
| Product Service | HAProducts |
| Order Service | HAOrders |

The application integration tests demonstrated database-backed requests through the microservices.

## 7. Security Considerations

- Avoid storing AWS access keys in application source code.
- Avoid embedding AWS credentials in Docker images.
- Use dedicated IAM roles for separate workloads.
- Apply least-privilege IAM permissions.
- Review trust policies and Pod Identity associations.
- Avoid granting unnecessary DynamoDB permissions.
- Rotate or remove unused access configurations.
- Review CloudTrail and relevant AWS audit logs where enabled.

## 8. Verification Scope

The project uses separate Pod Identity roles for its three business microservices.

The application workflows demonstrated DynamoDB-backed operations.

For a formal security review, independently inspect each IAM role, trust policy, policy attachment, service account, and Pod Identity association. Do not interpret successful database access alone as proof that every IAM permission is least-privilege.

## 9. Related Documentation

- [Security Documentation](../../docs/security/README.md)
- [Database Documentation](../../docs/database/README.md)
- [Architecture Documentation](../../docs/architecture/README.md)
- [Testing Documentation](../../docs/testing/README.md)
