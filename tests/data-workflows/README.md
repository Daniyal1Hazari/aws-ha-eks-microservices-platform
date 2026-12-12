# Data Workflow Testing — AWS HA EKS Microservices

## 1. Overview

This directory documents the end-to-end data-change workflow tested in the AWS HA EKS Microservices project.

The objective is to verify that a backend code change can pass through the automated CI/CD pipeline, reach the EKS environment through the GitOps deployment process, and return updated DynamoDB-backed data to the application frontend.

## 2. Workflow Architecture

The verified workflow follows this sequence:

1. Developer updates backend application code.
2. Code is pushed to the application GitHub repository.
3. GitHub Actions starts the CI/CD workflow.
4. The application is built and tested.
5. Docker image is built and pushed to Amazon ECR.
6. The GitOps repository deployment configuration is updated.
7. Argo CD is manually synchronized.
8. EKS runs the updated application.
9. The Backend API receives a request.
10. The relevant microservice retrieves data from DynamoDB.
11. The API returns the response to the frontend.

## 3. AWS and GitHub Components

| Component | Purpose |
|---|---|
| GitHub Actions | CI/CD automation |
| Amazon ECR | Container image storage |
| Amazon EKS | Application deployment |
| Argo CD | GitOps synchronization |
| Amazon DynamoDB | Application data storage |
| AWS IAM OIDC | GitHub Actions AWS authentication |
| Backend API | Application request routing |
| Vite Frontend | User-facing application |

## 4. Repositories

### Application Repository

https://github.com/Daniyal1Hazari/aws-ha-eks-microservices

Contains application source code and CI/CD workflow configuration.

### GitOps Repository

https://github.com/Daniyal1Hazari/aws-ha-eks-microservices-gitops

Contains Kubernetes deployment configuration used by Argo CD.

## 5. Verified Data-Change Test

### Test Objective

Verify that a backend code change can be deployed and that the updated user record can be retrieved from DynamoDB and returned by the application.

### Test Record

| Attribute | Verified Value |
|---|---|
| User ID | user-1003 |
| Email | pipeline-test-1003@example.com |
| DynamoDB Table | HAUsers |
| AWS Region | ap-south-1 |

### Verification Procedure

1. Make the backend code change.
2. Push the change to GitHub.
3. Open the GitHub Actions workflow.
4. Confirm successful workflow execution.
5. Verify that the updated container image was published to ECR.
6. Verify the updated image reference in the GitOps repository.
7. Manually synchronize the Argo CD application.
8. Verify the updated DynamoDB record using AWS CLI.
9. Send a request through the Backend API.
10. Confirm the returned data in the frontend.

### Result

**Status: PASSED**

The complete data-change workflow was successfully verified through GitHub Actions, DynamoDB, Backend API, and the Vite frontend.

## 6. DynamoDB Verification

The updated user record was checked using AWS CLI.

Table:

`HAUsers`

Verified record:

- User ID: `user-1003`
- Email: `pipeline-test-1003@example.com`

The AWS CLI verification confirmed that the expected record was available in DynamoDB.

## 7. Backend API Verification

The Backend API was used to retrieve application data after deployment.

Verified public endpoint:

`/api/users`

The returned response was checked against the expected user record.

## 8. Frontend Verification

The deployed Vite frontend was opened after the deployment and database verification.

The user record was successfully retrieved through the application workflow and displayed in the frontend.

## 9. Screenshot Evidence

The following screenshots document the verified data-change workflow:

- `180-dynamodb-data-change-github-actions-success.png`
- `182-powershell-dynamodb-user-1003-verified.png`

All screenshots are maintained in the repository's `screenshots/` directory.

## 10. Deployment Synchronization Note

Argo CD automated synchronization is disabled for this project.

The GitOps repository update is followed by a manual Argo CD synchronization.

This distinction is important when describing the actual deployment process.

## 11. Testing Scope

This test demonstrates the verified data-change delivery workflow.

It does not independently establish production-grade database backup recovery, multi-region replication, or disaster recovery.

## 12. Related Documentation

- [CI/CD Documentation](../../docs/ci-cd/README.md)
- [Database Documentation](../../docs/database/README.md)
- [Deployment Documentation](../../docs/deployment/README.md)
- [Testing Documentation](../../docs/testing/README.md)
