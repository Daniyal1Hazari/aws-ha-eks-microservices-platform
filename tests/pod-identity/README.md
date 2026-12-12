# EKS Pod Identity Tests

This directory documents the AWS EKS Pod Identity configuration and verification tests for the microservices.

## Purpose

Verify that each microservice can securely access its designated DynamoDB table using its dedicated EKS Pod Identity IAM role.

## Microservice Identity Mapping

| Microservice | DynamoDB Table |
|---|---|
| User Service | HAUsers |
| Product Service | HAProducts |
| Order Service | HAOrders |

## Test Coverage

The Pod Identity test manifests cover:

- Pod Identity access validation.
- DynamoDB connectivity.
- DynamoDB read operations.
- DynamoDB write operations.
- Identity verification and cleanup.

## Security

Each microservice uses a dedicated IAM role with permissions intended for its respective DynamoDB table. This follows the principle of least privilege.

## AWS Environment

- Region: `ap-south-1`
- EKS namespace: `microservices`
- EKS cluster: `ha-eks-microservices-cluster`

## Notes

These manifests are test and verification resources. They are separate from the production Kubernetes application deployment manifests.
