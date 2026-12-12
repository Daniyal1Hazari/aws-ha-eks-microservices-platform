# AWS High Availability EKS Microservices — Architecture

## 1. Overview

This project demonstrates a cloud-native, highly available microservices application deployed on Amazon Elastic Kubernetes Service (Amazon EKS).

The solution uses AWS managed services, containerization, Kubernetes orchestration, automated CI/CD, GitOps-based deployment, DynamoDB persistence, autoscaling, and centralized monitoring.

The application provides three independent business microservices:

- User Service
- Product Service
- Order Service

A Backend API connects the frontend application with the microservices.

## 2. Technology Stack

| Category | Technology |
|---|---|
| Cloud Provider | Amazon Web Services |
| Container Orchestration | Amazon EKS |
| Container Runtime | Docker |
| Container Registry | Amazon ECR |
| Backend | Java and Spring Boot |
| Frontend | Vite |
| Database | Amazon DynamoDB |
| Infrastructure Networking | Amazon VPC |
| Application Load Balancing | AWS Load Balancer Controller and ALB |
| CI/CD | GitHub Actions |
| GitOps | Argo CD |
| Deployment Configuration | Kubernetes manifests |
| Workload Identity | EKS Pod Identity |
| CI/CD Authentication | GitHub OIDC |
| Monitoring | Amazon CloudWatch |
| Notifications | Amazon SNS |

## 3. High-Level Architecture

The application follows this request and deployment architecture:

### Application Request Flow

1. Users access the frontend through an Application Load Balancer.
2. The frontend communicates with the Backend API.
3. The Backend API communicates with the User, Product, and Order microservices.
4. Each microservice accesses its corresponding DynamoDB table.
5. EKS Pod Identity provides AWS permissions to the respective workloads.
6. Microservices return responses through the Backend API to the frontend.

### CI/CD and GitOps Flow

1. Developers push application changes to the application GitHub repository.
2. GitHub Actions validates and builds the Java application.
3. Docker images are built and pushed to Amazon ECR.
4. The pipeline updates the corresponding deployment image reference in the GitOps repository.
5. Argo CD reconciles the GitOps configuration with the Kubernetes cluster.
6. Kubernetes deploys the updated application workloads.

**Note:** Argo CD synchronization is currently performed manually in this project configuration.

## 4. AWS Infrastructure Components

### Networking

- Amazon VPC
- Public and private subnets
- Kubernetes worker-node networking
- Security groups and routing

### Compute and Container Platform

- Amazon EKS cluster
- Managed worker nodes
- Kubernetes deployments and services
- Horizontal Pod Autoscaler

### Storage and Database

- Amazon ECR repositories
- DynamoDB table HAUsers
- DynamoDB table HAProducts
- DynamoDB table HAOrders

### Traffic Management

- AWS Load Balancer Controller
- Application Load Balancer
- Kubernetes Services

### Monitoring and Notifications

- Amazon CloudWatch metrics
- CloudWatch CPU alarms
- Amazon SNS notifications

## 5. Microservices Architecture

| Component | Responsibility | Database |
|---|---|---|
| User Service | User operations | HAUsers |
| Product Service | Product operations | HAProducts |
| Order Service | Order operations | HAOrders |
| Backend API | Frontend-facing API and service integration | No dedicated table |
| Frontend | User interface | Communicates through Backend API |

Each database-integrated microservice uses its own EKS Pod Identity IAM role to access its corresponding DynamoDB table.

## 6. High Availability and Scalability

The project demonstrates:

- Multiple EKS worker nodes.
- Multiple application pod replicas.
- Kubernetes pod self-healing.
- Backend API recovery verification.
- Horizontal Pod Autoscaler scale-out.
- Horizontal Pod Autoscaler scale-in.
- CloudWatch worker-node CPU monitoring.
- SNS email notifications for alarm events.

Pod self-healing and autoscaling were practically tested.

Whole worker-node failure recovery was not included in the demonstrated acceptance tests.

## 7. Security Architecture

The project incorporates:

- GitHub Actions authentication using OpenID Connect.
- IAM roles for CI/CD access.
- EKS Pod Identity for application workloads.
- Separate IAM roles for database-integrated microservices.
- Restricted EKS public API endpoint access.
- EKS control-plane logging.
- Amazon ECR private container repositories.

## 8. Architecture Evidence

The architecture and implementation evidence will be maintained in:

- `screenshots/` — practical implementation and verification screenshots.
- `docs/` — architecture and technical documentation.
- `kubernetes/` — existing Kubernetes configuration, if maintained in this repository.

## 9. Related Documentation

- [Deployment Documentation](../deployment/README.md)
- [CI/CD and GitOps Documentation](../ci-cd/README.md)
- [Database Documentation](../database/README.md)
- [High Availability Documentation](../high-availability/README.md)
- [Monitoring Documentation](../monitoring/README.md)
- [Security Documentation](../security/README.md)
- [Testing Documentation](../testing/README.md)

## 10. Project Objective

The objective is to demonstrate practical AWS DevOps and cloud-native engineering skills through a production-style microservices architecture, including automated delivery, workload identity, database integration, high availability, autoscaling, and monitoring.
