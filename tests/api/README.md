# API Testing — AWS HA EKS Microservices

## 1. Overview

This directory documents the API verification approach for the AWS HA EKS Microservices application.

The application contains four API components:

- Backend API
- User Service
- Product Service
- Order Service

The purpose of API testing is to verify that the services are reachable, respond to requests, and participate in the expected application workflows.

## 2. API Components and Local Ports

The following localhost ports were used during project verification.

| Component | Localhost URL |
|---|---|
| Backend API | http://localhost:8080 |
| User Service | http://localhost:8081 |
| Product Service | http://localhost:8082 |
| Order Service | http://localhost:8083 |

These localhost addresses are used with Kubernetes port-forwarding.

They are not separate public application URLs.

## 3. Kubernetes Port-Forwarding

Port-forwarding allows API services inside the EKS cluster to be accessed locally for testing.

The following commands can be used from separate PowerShell windows.

### Backend API

```powershell
kubectl port-forward -n microservices svc/backend-api 8080:8080
```

### User Service

```powershell
kubectl port-forward -n microservices svc/user-service 8081:8081
```

### Product Service

```powershell
kubectl port-forward -n microservices svc/product-service 8082:8082
```

### Order Service

```powershell
kubectl port-forward -n microservices svc/order-service 8083:8083
```

Keep each PowerShell window open while testing its corresponding service.

## 4. Verify API Connectivity

After starting port-forwarding, verify that the local TCP ports are reachable.

```powershell
Test-NetConnection localhost -Port 8080
```

```powershell
Test-NetConnection localhost -Port 8081
```

```powershell
Test-NetConnection localhost -Port 8082
```

```powershell
Test-NetConnection localhost -Port 8083
```

Expected result:

```text
TcpTestSucceeded : True
```

The project verification confirmed that all four localhost API endpoints were working.

## 5. Backend API Request Verification

The deployed Backend API exposes the following verified application endpoint:

```text
/api/users
```

The public application endpoint is:

```text
http://k8s-microser-frontend-081e0ba122-1715877626.ap-south-1.elb.amazonaws.com/api/users
```

Example PowerShell request:

```powershell
Invoke-RestMethod -Uri "http://localhost:8080/api/users" -Method Get
```

This localhost command assumes Backend API port-forwarding is active.

The response should be inspected to verify that the API returns the expected application data.

## 6. Microservice Verification

The three business microservices are tested through the application workflow.

| Service | Database | Verification Objective |
|---|---|---|
| User Service | HAUsers | Verify user-related data |
| Product Service | HAProducts | Verify product-related data |
| Order Service | HAOrders | Verify order-related data |

The exact business API paths and request payloads should be taken from the corresponding application source code.

Do not assume that the internal microservice endpoints are identical to the Backend API endpoints.

## 7. Frontend Integration

The deployed frontend communicates with the Backend API.

Verification procedure:

1. Open the deployed frontend.
2. Submit a user-related request.
3. Verify the displayed response.
4. Submit a product-related request.
5. Verify the displayed response.
6. Submit an order-related request.
7. Verify the displayed response.

The application integration workflow was successfully verified with DynamoDB-backed responses.

Frontend URL:

http://k8s-microser-frontend-081e0ba122-1715877626.ap-south-1.elb.amazonaws.com/

## 8. API Resilience Verification

The Backend API was also tested after Kubernetes pod self-healing.

Recorded verification results:

| Test | Result |
|---|---|
| Backend API pod replacement | PASSED |
| Both Backend API replicas Ready | PASSED |
| Post-recovery HTTP requests | 45/45 HTTP 200 |
| Backend API Service requests | 50/50 HTTP 200 |

These results demonstrate successful API responses during the recorded verification tests.

They do not constitute a formal zero-downtime guarantee.

## 9. Test Evidence

Related screenshots are maintained in the repository's `screenshots/` directory.

Relevant evidence includes:

- `192-ha-eks-backend-api-pod-self-healing.png`
- `194-ha-eks-api-traffic-45-requests-after-recovery.png`
- `198-ha-eks-backend-api-load-balancing-test-success.png`

## 10. Testing Scope

This directory documents API connectivity and integration verification.

The documented tests do not claim comprehensive automated unit testing, API contract testing, or security penetration testing.

Additional automated API test scripts can be added here when implemented and verified.

## 11. Related Documentation

- [Project Architecture](../../docs/architecture/README.md)
- [Deployment Guide](../../docs/deployment/README.md)
- [Database Documentation](../../docs/database/README.md)
- [Testing and Verification](../../docs/testing/README.md)
