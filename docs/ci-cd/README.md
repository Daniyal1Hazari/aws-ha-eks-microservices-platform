# CI/CD and GitOps Documentation

## 1. Overview

This project implements an automated CI/CD pipeline using GitHub Actions, Docker, Amazon Elastic Container Registry (Amazon ECR), and Argo CD.

The pipeline automates application validation, build, testing, container image creation, image publishing, and GitOps repository updates.

Deployment configuration is maintained separately from application source code using a dedicated GitOps repository.

## 2. CI/CD Technology Stack

| Component | Technology | Purpose |
|---|---|---|
| Source Control | GitHub | Application source management |
| CI/CD | GitHub Actions | Automated pipeline execution |
| Build | Maven | Java application build |
| Runtime | Java 21 | Java application execution |
| Testing | JUnit | Automated application tests |
| Containerization | Docker | Container image creation |
| Container Registry | Amazon ECR | Private image storage |
| Authentication | GitHub OIDC | AWS role authentication |
| Deployment Configuration | GitOps repository | Kubernetes manifest management |
| Continuous Delivery | Argo CD | GitOps reconciliation |
| Orchestration | Amazon EKS | Application deployment |

## 3. Repository Architecture

The project uses two separate GitHub repositories.

### Application Repository

Repository:

https://github.com/Daniyal1Hazari/aws-ha-eks-microservices

Responsibilities:

- Maintain application source code.
- Maintain GitHub Actions workflows.
- Build and test application components.
- Build Docker images.
- Publish images to Amazon ECR.
- Update deployment references in the GitOps repository.

### GitOps Repository

Repository:

https://github.com/Daniyal1Hazari/aws-ha-eks-microservices-gitops

Responsibilities:

- Maintain Kubernetes deployment manifests.
- Maintain container image references.
- Store Kubernetes application configuration.
- Provide the desired deployment state consumed by Argo CD.

## 4. CI/CD Workflow

The application delivery pipeline follows these stages:

### Stage 1 — Source Code Push

A developer pushes application changes to the application repository.

GitHub Actions starts the configured workflow based on its trigger conditions.

### Stage 2 — Application Validation

The pipeline validates the Java application.

Typical activities include:

- Checking out source code.
- Configuring Java 21.
- Installing dependencies.
- Compiling application code.
- Executing automated tests.

### Stage 3 — Docker Image Build

Docker builds container images using the application source and Dockerfiles.

The resulting images package the application and its runtime requirements.

### Stage 4 — AWS Authentication

GitHub Actions authenticates with AWS using OpenID Connect.

The workflow assumes the configured IAM role without requiring long-lived AWS access keys in GitHub repository secrets.

### Stage 5 — Amazon ECR Publishing

The workflow authenticates with Amazon ECR and pushes the built images to their corresponding private repositories.

The pipeline uses commit-based image tags to identify application versions.

### Stage 6 — GitOps Repository Update

After successful image publishing, the pipeline updates the corresponding image reference in the GitOps repository.

This keeps deployment configuration separate from application source code.

### Stage 7 — Argo CD Synchronization

Argo CD monitors the configured GitOps repository and compares the desired configuration with the live Kubernetes resources.

**Current project configuration:** Automated synchronization is disabled. Changes are applied through manual Argo CD synchronization.

### Stage 8 — Application Verification

After synchronization, the deployment is verified by checking:

- Kubernetes deployment status.
- Pod readiness.
- Container image version.
- Application API responses.
- Frontend behavior.
- Database-backed operations.

## 5. GitHub Actions Workflow

The application repository contains GitHub Actions workflow definitions under:

`.github/workflows/`

The workflow is responsible for coordinating application validation, container image publishing, and GitOps updates.

The exact job names and trigger conditions should be verified against the committed workflow YAML files.

## 6. AWS Authentication Using GitHub OIDC

The pipeline uses OpenID Connect federation to authenticate with AWS.

Configured IAM role:

`GitHubActions-EKS-ECR-Role`

Benefits:

- Avoids storing long-lived AWS access keys.
- Uses temporary AWS credentials.
- Supports repository-based trust restrictions.
- Enables controlled access to Amazon ECR.
- Supports least-privilege IAM permissions.

The IAM trust policy and permissions are maintained as part of the project's security configuration.

## 7. Container Image Management

Amazon ECR stores the Docker images used by the EKS workloads.

The CI/CD pipeline publishes updated images after successful validation and build stages.

Image identification uses commit-based tags to support traceability between application source changes and deployed container versions.

## 8. GitOps Deployment Management

The GitOps repository contains the Kubernetes configuration used by Argo CD.

The application repository and GitOps repository have separate responsibilities:

| Repository | Responsibility |
|---|---|
| aws-ha-eks-microservices | Application code and CI/CD |
| aws-ha-eks-microservices-gitops | Kubernetes desired state |

This separation improves deployment traceability and configuration management.

## 9. DynamoDB Data-Change Workflow

The project also demonstrates an end-to-end data-change workflow.

The verified process includes:

1. A backend code change is pushed to GitHub.
2. GitHub Actions executes successfully.
3. The updated container image is published.
4. The GitOps deployment reference is updated.
5. The application is deployed to EKS.
6. The updated DynamoDB record is verified using AWS CLI.
7. The Backend API returns the updated record.
8. The Vite frontend displays the returned data.

A practical verification used the record:

- User ID: `user-1003`
- Email: `pipeline-test-1003@example.com`
- DynamoDB table: `HAUsers`

## 10. Pipeline Verification

The following checks demonstrate successful CI/CD execution:

- GitHub Actions workflow completed successfully.
- Java application build and tests passed.
- Docker image publishing completed.
- GitOps repository image reference was updated.
- Argo CD synchronization was completed.
- EKS application pods became Ready.
- Updated application behavior was verified.

## 11. Security Considerations

The CI/CD implementation follows these principles:

- Use GitHub OIDC instead of long-lived AWS access keys.
- Restrict IAM trust to the intended repository and workflow context.
- Apply least-privilege IAM permissions.
- Keep
