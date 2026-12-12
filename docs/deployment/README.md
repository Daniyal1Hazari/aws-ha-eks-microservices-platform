# AWS EKS Microservices — Deployment Documentation

## 1. Overview

This document describes the deployment architecture and application deployment process for the AWS High Availability EKS Microservices project.

The application runs on Amazon Elastic Kubernetes Service (Amazon EKS), with container images stored in Amazon Elastic Container Registry (Amazon ECR).

Kubernetes manages application deployments, pod replicas, service discovery, and workload availability.

## 2. Deployment Environment

| Configuration | Value |
|---|---|
| AWS Region | ap-south-1 |
| EKS Cluster | ha-eks-microservices-cluster |
| Kubernetes Namespace | microservices |
| Container Registry | Amazon ECR |
| Orchestration | Kubernetes |
| Deployment Management | Argo CD |
| External Access | Application Load Balancer |

## 3. Application Components

The deployed application consists of:

| Component | Description |
|---|---|
| Frontend | Vite-based web application |
| Backend API | Spring Boot API for frontend requests |
| User Service | User-related operations |
| Product Service | Product-related operations |
| Order Service | Order-related operations |

Each backend microservice runs as a Kubernetes workload.

## 4. Deployment Architecture

The deployment process follows these stages:

1. Application source code is maintained in GitHub.
2. GitHub Actions builds and validates the application.
3. Docker images are created for the application components.
4. Images are pushed to private Amazon ECR repositories.
5. Deployment manifests are maintained in the separate GitOps repository.
6. Argo CD monitors the configured GitOps source.
7. Argo CD synchronization applies the Kubernetes configuration.
8. Kubernetes schedules and manages the application pods.
9. The AWS Load Balancer Controller manages external application traffic through an Application Load Balancer.

**Synchronization note:** Argo CD automated synchronization is currently disabled. GitOps changes require manual synchronization.

## 5. Kubernetes Deployment Components

The Kubernetes deployment configuration manages:

- Deployments
- Replica counts
- Container images
- Container ports
- Resource requests and limits
- Environment configuration
- Kubernetes Services
- Application routing

The application workloads are deployed in the `microservices` namespace.

## 6. Kubernetes Services and Local Verification

The following service ports are used by the application components.

| Service | Kubernetes Service Port | Localhost Verification Port |
|---|---:|---:|
| Backend API | 8080 | 8080 |
| User Service | 8081 | 8081 |
| Product Service | 8082 | 8082 |
| Order Service | 8083 | 8083 |
| Frontend | 80 | Not included in the four API port checks |

The localhost ports are used for local port-forwarding verification. They are not the public application endpoints.

## 7. External Application Access

The frontend is exposed through an AWS Application Load Balancer managed by the AWS Load Balancer Controller.

**Frontend URL:**

http://k8s-microser-frontend-081e0ba122-1715877626.ap-south-1.elb.amazonaws.com/

**Backend API endpoint:**

http://k8s-microser-frontend-081e0ba122-1715877626.ap-south-1.elb.amazonaws.com/api/users

These endpoints demonstrate external access to the deployed frontend and Backend API.

## 8. Deployment Verification

The following checks are used to verify deployment health:

- Confirm that the EKS cluster is accessible.
- Verify the Kubernetes namespace.
- Check deployment replica availability.
- Verify that application pods are Running and Ready.
- Verify Kubernetes Services.
- Confirm that the frontend loads through the ALB.
- Submit frontend requests and verify API responses.
- Verify DynamoDB-backed responses.
- Confirm Argo CD application synchronization and health status.

## 9. Useful Kubernetes Commands

Check cluster connectivity:

```bash
kubectl get nodes
```

List application pods:

```bash
kubectl get pods -n microservices -o wide
```

List application deployments:

```bash
kubectl get deployments -n microservices
```

List application services:

```bash
kubectl get services -n microservices
```

Inspect a deployment:

```bash
kubectl describe deployment <deployment-name> -n microservices
```

Inspect application logs:

```bash
kubectl logs deployment/<deployment-name> -n microservices
```

## 10. Deployment Evidence

Practical deployment and verification screenshots are maintained in the repository's `screenshots/` directory.

Relevant evidence includes:

- EKS cluster and worker-node status.
- Kubernetes pod and deployment status.
- Kubernetes service configuration.
- Frontend access through the ALB.
- Backend API response verification.
- Argo CD synchronization and application health.

## 11. Related Documentation

- [Architecture](../architecture/README.md)
- [CI/CD and GitOps](../ci-cd/README.md)
- [Database](../database/README.md)
- [High Availability](../high-availability/README.md)
- [Monitoring](../monitoring/README.md)
- [Security](../security/README.md)
- [Testing](../testing/README.md)
