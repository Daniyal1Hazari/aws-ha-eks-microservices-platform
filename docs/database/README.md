# DynamoDB Database Documentation

## 1. Overview

This project uses Amazon DynamoDB as its managed NoSQL database service.

Three independent DynamoDB tables provide persistent storage for the User, Product, and Order microservices.

Each microservice accesses its corresponding table using AWS permissions provided through Amazon EKS Pod Identity.

This architecture separates database responsibilities and avoids using a shared application database identity across all three services.

## 2. Database Technology

| Configuration | Value |
|---|---|
| Database Service | Amazon DynamoDB |
| AWS Region | ap-south-1 |
| Database Model | NoSQL |
| Application Platform | Amazon EKS |
| Workload Authentication | EKS Pod Identity |
| Backend Framework | Java and Spring Boot |

## 3. DynamoDB Tables

The project uses the following three DynamoDB tables:

| Table Name | Microservice | Purpose |
|---|---|---|
| HAUsers | User Service | Stores user records |
| HAProducts | Product Service | Stores product records |
| HAOrders | Order Service | Stores order records |

Each microservice is responsible for its corresponding table.

## 4. Database Integration Architecture

The database request flow is:

1. A user submits a request through the Vite frontend.
2. The frontend sends the request to the Backend API.
3. The Backend API communicates with the appropriate microservice.
4. The microservice obtains AWS credentials through its EKS Pod Identity association.
5. The microservice uses its assigned IAM role to access DynamoDB.
6. DynamoDB processes the requested operation.
7. The microservice returns the result.
8. The Backend API returns the response to the frontend.

## 5. Table Responsibilities

### HAUsers

The HAUsers table stores user-related records.

The User Service performs user-related database operations against this table.

A verified example record is:

| Attribute | Value |
|---|---|
| User ID | user-1003 |
| Email | pipeline-test-1003@example.com |

### HAProducts

The HAProducts table stores product-related records.

The Product Service is responsible for accessing this table.

### HAOrders

The HAOrders table stores order-related records.

The Order Service is responsible for accessing this table.

A verified order response included:

| Attribute | Value |
|---|---|
| Order ID | ORD-1001 |
| Product ID | PROD-1001 |
| User ID | USER-1001 |
| Total Amount | 4998.0 |
| Status | PLACED |

**Note:** Exact table key attributes, secondary indexes, and complete item schemas should be documented from the actual DynamoDB table configuration and application source code rather than assumed.

## 6. EKS Pod Identity Integration

EKS Pod Identity provides AWS credentials to the microservice workloads.

The project uses separate workload identities for database access.

| Workload | Database Access |
|---|---|
| User Service | HAUsers |
| Product Service | HAProducts |
| Order Service | HAOrders |

The associated IAM policies should grant only the DynamoDB operations and table resources required by each service.

This approach supports workload-level access separation and least-privilege permissions.

## 7. Database Operations

The microservices integrate with DynamoDB to perform their respective data operations.

The application workflows cover:

- Creating records.
- Reading records.
- Updating records.
- Deleting records, where implemented.

The exact supported operations should be verified against each microservice's API implementation.

## 8. DynamoDB Data-Change CI/CD Workflow

The project demonstrates an end-to-end data-change workflow involving GitHub Actions, ECR, GitOps, EKS, and DynamoDB.

### Workflow

1. A backend application change is committed to GitHub.
2. GitHub Actions executes the CI/CD workflow.
3. The application is built and validated.
4. A new Docker image is published to Amazon ECR.
5. The GitOps repository deployment reference is updated.
6. Argo CD synchronization deploys the updated application to EKS.
7. The updated user record is verified in DynamoDB.
8. The Backend API returns the record.
9. The frontend displays the returned data.

### Verified Test Record

| Attribute | Value |
|---|---|
| User ID | user-1003 |
| Email | pipeline-test-1003@example.com |
| DynamoDB Table | HAUsers |
| Verification | AWS CLI, Backend API, Frontend |

The workflow was successfully verified end to end.

## 9. Database Verification

Database integration can be verified using the following checks:

- Confirm the three DynamoDB tables exist in ap-south-1.
- Inspect the table items using the AWS Console or AWS CLI.
- Verify the corresponding EKS Pod Identity associations.
- Verify that each microservice has the expected IAM permissions.
- Submit requests through the frontend.
- Confirm that the Backend API returns database-backed responses.
- Compare the returned records with DynamoDB data.

## 10. Operational and Security Considerations

- Use separate IAM roles for database-integrated microservices.
- Apply least-privilege DynamoDB permissions.
- Avoid embedding AWS access keys in application code.
- Use EKS Pod Identity for workload authentication.
- Keep database configuration separate from application source logic.
- Monitor DynamoDB access errors through application logs.
- Avoid storing sensitive information in screenshots or public documentation.

## 11. Evidence and Screenshots

Practical database integration evidence is maintained in the repository's `screenshots/` directory.

Relevant evidence includes:

- DynamoDB table configuration.
- DynamoDB records.
- Pod Identity associations.
- Successful CI/CD workflow execution.
- AWS CLI verification of user-1003.
- Backend API response.
- Frontend display of the verified record.

## 12. Related Documentation

- [Architecture](../architecture/README.md)
- [Deployment](../deployment/README.md)
- [CI/CD and GitOps](../ci-cd/README.md)
- [High Availability](../high-availability/README.md)
- [Monitoring](../monitoring/README.md)
- [Security](../security/README.md)
- [Testing](../testing/README.md)
