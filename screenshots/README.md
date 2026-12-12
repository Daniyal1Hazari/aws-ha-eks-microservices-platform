# Application Screenshots and Evidence

This directory contains screenshots demonstrating the functionality and practical validation of the AWS High Availability EKS Microservices application.

The screenshots provide visual evidence of the frontend, backend API, individual microservices, DynamoDB integration, and application data-change workflows.

## Screenshot Index

| No. | Screenshot | Description |
|---|---|---|
| 1 | `001-application-homepage.png` | Main application homepage displaying the frontend interface. |
| 2 | `002-user-service-crud-success.png` | Successful User Service operation through the application. |
| 3 | `003-product-service-crud-success.png` | Successful Product Service operation through the application. |
| 4 | `004-order-service-crud-success.png` | Successful Order Service operation through the application. |
| 5 | `005-backend-api-users-response.png` | Backend API response containing user records. |
| 6 | `006-backend-api-products-response.png` | Backend API response containing product records. |
| 7 | `007-backend-api-orders-response.png` | Backend API response containing order records. |
| 8 | `008-dynamodb-user-record-verified.png` | User record verification in Amazon DynamoDB. |
| 9 | `009-dynamodb-product-order-records.png` | Product and order records verified in their respective DynamoDB tables. |
| 10 | `010-application-data-change-verified.png` | Updated application data displayed after the automated data-change workflow. |

## Application Architecture

The application demonstrates the following request flow:

```text
Frontend
   |
   v
Backend API
   |
   +------ User Service ------ HAUsers
   |
   +------ Product Service --- HAProducts
   |
   +------ Order Service ----- HAOrders
```

## Technologies Demonstrated

- Java and Spring Boot
- React and Vite
- Docker
- Amazon EKS
- Amazon DynamoDB
- Amazon ECR
- GitHub Actions
- Kubernetes

## Related Repository

**GitOps Repository:**  
https://github.com/Daniyal1Hazari/aws-ha-eks-microservices-gitops

The GitOps repository contains Kubernetes deployment manifests, AWS IAM documentation, and infrastructure and deployment validation evidence.

---

**Note:** Screenshot filenames represent the planned evidence index. Only add screenshots after capturing the corresponding actual result. Do not include credentials, access keys, passwords, or other sensitive information in screenshots.
