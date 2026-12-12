# AWS High Availability EKS Microservices Platform

A production-style cloud-native microservices platform built on **Amazon EKS**, **Amazon DynamoDB**, **Amazon ECR**, **GitHub Actions**, and **Argo CD**. The project demonstrates containerized microservices, automated CI/CD, GitOps-based deployments, workload identity, high availability, autoscaling, and monitoring on AWS.

## Project Overview

This project implements a distributed application consisting of a frontend, a Backend API, and three independent business microservices:

- **User Service** – manages user records.
- **Product Service** – manages product records.
- **Order Service** – manages order records.
- **Backend API** – receives frontend requests and communicates with the business microservices.
- **Frontend** – provides the user interface for interacting with the application.

Each business microservice accesses its own DynamoDB table using a dedicated Amazon EKS Pod Identity IAM role.

The application runs on Amazon EKS with multiple worker nodes and Kubernetes-managed replicas.

## Architecture

```text
                 Developer
                     |
                     v
              GitHub Application Repo
                     |
                     v
              GitHub Actions CI/CD
                     |
              Build and Test
                     |
                     v
                Amazon ECR
                     |
                     v
             GitOps Repository
                     |
               Manual Argo CD Sync
                     |
                     v
              Amazon EKS Cluster
                     |
             Kubernetes Services
                     |
              Frontend (ALB)
                     |
                     v
                 Backend API
                     |
          +----------+----------+
          |          |          |
          v          v          v
      User Svc   Product Svc  Order Svc
          |          |          |
          v          v          v
       HAUsers   HAProducts  HAOrders
          |          |          |
          +----------+----------+
                     |
                 DynamoDB
```

## Technology Stack

| Category | Technologies |
|---|---|
| Cloud Platform | Amazon Web Services |
| Container Orchestration | Amazon EKS, Kubernetes |
| Containerization | Docker |
| Container Registry | Amazon ECR |
| Database | Amazon DynamoDB |
| Workload Identity | EKS Pod Identity, IAM |
| CI/CD | GitHub Actions |
| GitOps | Argo CD |
| Infrastructure Monitoring | Amazon CloudWatch |
| Notifications | Amazon SNS |
| Autoscaling | Kubernetes Horizontal Pod Autoscaler |
| Application Interface | Vite-based Frontend |
| Source Control | Git, GitHub |

## Key Features

### 1. Microservices Architecture
- Independent User, Product, and Order services.
- Separate DynamoDB tables for each business service.
- Backend API integration with all three services.
- Frontend-based application interaction.

### 2. Automated CI/CD
- GitHub Actions workflows for application build and deployment automation.
- Container image builds and publishing to Amazon ECR.
- GitOps repository updates following successful application builds.
- Argo CD-based deployment synchronization.

### 3. GitOps Deployment
- Separate application and GitOps repositories.
- Kubernetes deployment manifests maintained in the GitOps repository.
- Argo CD monitors the GitOps repository.
- Manual synchronization is used to apply GitOps changes.

### 4. Secure AWS Access
- Dedicated IAM roles for business microservices.
- Amazon EKS Pod Identity for workload-level AWS access.
- DynamoDB permissions assigned to the corresponding service roles.
- No need to distribute long-lived AWS access keys to application containers.

### 5. High Availability and Self-Healing
- Multiple EKS worker nodes.
- Multiple application replicas.
- Kubernetes automatically replaces deleted application pods.
- Application availability verified after pod recovery.
- Backend API requests tested after recovery.

### 6. Autoscaling
- Kubernetes Horizontal Pod Autoscaler configured for workload scaling.
- CPU-based scale-out and scale-in tested.
- Replica changes verified during load testing.

### 7. Monitoring and Alerting
- Amazon CloudWatch monitoring for worker-node CPU utilization.
- CloudWatch alarms configured for both worker nodes.
- Amazon SNS email notifications.
- Alarm-triggered and recovery notifications verified.

## DynamoDB Data Model

Each business microservice uses its own DynamoDB table.

| Microservice | DynamoDB Table | Responsibility |
|---|---|---|
| User Service | `HAUsers` | User records |
| Product Service | `HAProducts` | Product records |
| Order Service | `HAOrders` | Order records |

The application demonstrates data retrieval through the frontend and Backend API, with the corresponding microservices accessing their DynamoDB tables.

## Repository Structure

```text
aws-ha-eks-microservices/
│
├── .github/
│   └── workflows/
│       ├── dynamodb-data-change.yml
│       └── microservices-cicd.yml
│
├── application/
│
├── data-change-requests/
│   └── users/
│       └── user-1003.json
│
├── docs/
│   ├── architecture/
│   ├── ci-cd/
│   ├── database/
│   ├── deployment/
│   ├── high-availability/
│   ├── monitoring/
│   ├── security/
│   └── testing/
│
├── kubernetes/
│
├── tests/
│   ├── api/
│   ├── data-workflows/
│   └── pod-identity/
│
├── .gitignore
└── README.md
```

## Practical Validation and Testing

The following project workflows have been practically demonstrated:

| Test | Result |
|---|---|
| Frontend to Backend API to microservices to DynamoDB | Verified |
| GitHub Actions data-change workflow | Verified |
| DynamoDB record retrieval and frontend display | Verified |
| Backend API pod self-healing | Verified |
| API requests following pod recovery | Verified |
| Backend API load test with successful HTTP responses | Verified |
| HPA automatic scale-out | Verified |
| HPA automatic scale-in | Verified |
| CloudWatch worker-node CPU alarms | Verified |
| SNS email alert delivery | Verified |
| CloudWatch alarm recovery notifications | Verified |

**Testing scope:** These results demonstrate the listed application and infrastructure workflows. They should not be interpreted as a formal zero-downtime certification, penetration test, or worker-node failure recovery test.

## Application Access

The deployed frontend is accessible through the AWS Application Load Balancer:

[Open the deployed application](http://k8s-microser-frontend-081e0ba122-1715877626.ap-south-1.elb.amazonaws.com/)

## Documentation

Detailed project documentation is organized under `docs/`:

- `docs/architecture/` – system architecture.
- `docs/deployment/` – deployment documentation.
- `docs/ci-cd/` – CI/CD workflow.
- `docs/database/` – DynamoDB architecture and data.
- `docs/high-availability/` – high-availability implementation.
- `docs/monitoring/` – CloudWatch and SNS monitoring.
- `docs/security/` – IAM and security documentation.
- `docs/testing/` – testing and validation.

The `tests/` directory contains API, data workflow, and Pod Identity test resources.

## AWS Region

`ap-south-1` (Asia Pacific – Mumbai)

## Project Objectives

This project was developed to demonstrate practical knowledge of:

- AWS cloud infrastructure and managed Kubernetes.
- Containerized application deployment.
- Kubernetes workload management.
- Microservices architecture.
- CI/CD pipeline automation.
- GitOps deployment practices.
- IAM and workload identity.
- DynamoDB integration.
- Kubernetes autoscaling and self-healing.
- CloudWatch monitoring and SNS alerting.

## Author

**Daniyal Hazari**

GitHub: [Daniyal1Hazari](https://github.com/Daniyal1Hazari)

---

*This repository is part of a hands-on AWS Cloud, DevOps, Kubernetes, and CI/CD engineering portfolio.*
