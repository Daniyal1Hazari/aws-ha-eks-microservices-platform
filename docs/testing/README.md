# AWS HA EKS Microservices — Testing and Verification

## 1. Overview

This document summarizes the functional, integration, deployment, resilience, autoscaling, and monitoring tests performed for the AWS High Availability EKS Microservices project.

The objective is to demonstrate that the application works end to end and that its major AWS and Kubernetes capabilities have been practically verified.

## 2. Testing Environment

| Configuration | Value |
|---|---|
| AWS Region | ap-south-1 |
| EKS Cluster | ha-eks-microservices-cluster |
| Kubernetes Namespace | microservices |
| Backend Runtime | Java 21 and Spring Boot |
| Frontend | Vite |
| Database | Amazon DynamoDB |
| Container Registry | Amazon ECR |
| CI/CD | GitHub Actions |
| GitOps | Argo CD |
| Monitoring | CloudWatch and SNS |

## 3. Application Component Testing

The application contains three independent business microservices, a Backend API, and a frontend.

| Component | Verification |
|---|---|
| User Service | Local API endpoint verification |
| Product Service | Local API endpoint verification |
| Order Service | Local API endpoint verification |
| Backend API | Local API endpoint verification |
| Frontend | Browser-based application verification |

### Localhost Verification Ports

| Component | Localhost Port |
|---|---:|
| Backend API | 8080 |
| User Service | 8081 |
| Product Service | 8082 |
| Order Service | 8083 |

All four localhost API endpoints were confirmed working during the project verification.

The localhost ports are used for local port-forwarding tests and are not the public application endpoints.

## 4. Frontend-to-Backend Integration Testing

### Objective

Verify that the frontend can submit requests through the Backend API and display returned application data.

### Test Procedure

1. Open the deployed Vite frontend.
2. Submit a request through the frontend interface.
3. Allow the Backend API to process the request.
4. Verify communication with the relevant microservice.
5. Verify that the microservice retrieves data from DynamoDB.
6. Confirm that the response is displayed in the frontend.

### Verification

The project successfully demonstrated frontend requests and database-backed responses through the Backend API for the application workflows.

## 5. Microservice and DynamoDB Integration Testing

### Objective

Verify that the business microservices access their corresponding DynamoDB tables.

| Microservice | DynamoDB Table |
|---|---|
| User Service | HAUsers |
| Product Service | HAProducts |
| Order Service | HAOrders |

### Verification

The application was tested with database-backed requests.

A verified order response included:

| Attribute | Value |
|---|---|
| Order ID | ORD-1001 |
| Product ID | PROD-1001 |
| User ID | USER-1001 |
| Total Amount | 4998.0 |
| Status | PLACED |

The response demonstrated that the Order Service workflow returned application data.

## 6. DynamoDB Data-Change Workflow Testing

### Objective

Verify that a backend code change can be delivered through CI/CD and that the updated database record is visible through the application.

### Test Procedure

1. Push a backend code change to GitHub.
2. Trigger the GitHub Actions workflow.
3. Verify successful workflow execution.
4. Build and publish the updated Docker image.
5. Update the GitOps deployment configuration.
6. Synchronize the application through Argo CD.
7. Verify the updated DynamoDB record using AWS CLI.
8. Submit a request through the Backend API.
9. Confirm that the frontend displays the returned record.

### Verified Test Record

| Attribute | Value |
|---|---|
| User ID | user-1003 |
| Email | pipeline-test-1003@example.com |
| DynamoDB Table | HAUsers |

### Result

**Status: PASSED**

The complete data-change workflow was successfully verified through GitHub Actions, DynamoDB, Backend API, and the Vite frontend.

### Evidence

- `180-dynamodb-data-change-github-actions-success.png`
- `182-powershell-dynamodb-user-1003-verified.png`

## 7. Kubernetes Pod Self-Healing Testing

### Objective

Verify that Kubernetes automatically replaces a deleted Backend API pod.

### Test Procedure

1. Identify an existing Backend API pod.
2. Delete the selected pod.
3. Observe the Deployment controller.
4. Verify that Kubernetes creates a replacement pod.
5. Confirm that both replicas return to Running and Ready.

### Result

**Status: PASSED**

The replacement pod was successfully created and both Backend API replicas were verified as Running and Ready on separate worker nodes.

### Evidence

`192-ha-eks-backend-api-pod-self-healing.png`

## 8. Backend API Recovery Testing

### Objective

Verify successful API responses following the pod recovery event.

### Test Procedure

1. Complete the pod self-healing test.
2. Send repeated requests to the Backend API.
3. Record the HTTP response codes.
4. Verify successful responses.

### Result

**Status: PASSED**

A post-recovery test recorded 45 successful HTTP 200 responses.

This confirms successful responses in the recorded recovery verification test. It does not establish uninterrupted zero-downtime operation during pod replacement.

### Evidence

`194-ha-eks-api-traffic-45-requests-after-recovery.png`

## 9. Kubernetes Service Traffic Testing

### Objective

Verify successful requests through the Backend API Kubernetes Service.

### Result

**Status: PASSED**

A test involving 50 requests recorded 50 successful HTTP 200 responses.

This confirms successful responses through the service during the test. It does not independently establish equal traffic distribution across all backend pods.

### Evidence

`198-ha-eks-backend-api-load-balancing-test-success.png`

## 10. Horizontal Pod Autoscaler Testing

### Objective

Verify automatic application scaling in response to CPU utilization.

### Baseline Verification

The HPA baseline was inspected before generating CPU load.

Evidence:

`202-ha-eks-hpa-baseline-before-cpu-load.png`

### Scale-Out Verification

CPU load was generated and the HPA increased the desired replica count.

**Result: PASSED**

Evidence:

`203-ha-eks-hpa-automatic-scale-out.png`

### Scale-In Verification

After CPU load generation stopped, the HPA reduced the replica count.

**Result: PASSED**

Evidence:

`204-ha-eks-hpa-automatic-scale-in.png`

## 11. CloudWatch and SNS Monitoring Testing

### Objective

Verify worker-node CPU alarms, SNS notifications, and alarm recovery.

### Monitoring Setup

- CloudWatch CPU metrics.
- Separate CPU alarms for two EKS worker nodes.
- SNS notification topic.
- Confirmed email subscription.

### Worker Node 1 Test

The first worker node CPU alarm was triggered through CPU load generation.

The alarm entered the ALARM state, an SNS email was received, and the alarm subsequently recovered to OK.

**Result: PASSED**

Evidence:

- `215-ha-eks-worker1-cpu-load-generated.png`
- `216-ha-eks-worker1-cloudwatch-alarm-triggered.png`
- `217-ha-eks-worker1-sns-email-received.png`
- `218-ha-eks-worker1-cloudwatch-alarm-recovered.png`

### Worker Node 2 Test

The second worker node CPU alarm was also triggered and verified.

An SNS email notification was received, and the alarm subsequently recovered to OK.

**Result: PASSED**

Evidence:

- `221-ha-eks-worker2-cpu-load-generated.png`
- `222-ha-eks-worker2-cloudwatch-alarm-triggered.png`
- `220-ha-eks-worker2-sns-email-received.png`
- `223-ha-eks-worker2-cloudwatch-alarm-recovered.png`

## 12. Overall Test Summary

| Test Category | Result |
|---|---|
| Four localhost API endpoints | PASSED |
| Frontend application access | VERIFIED |
| Frontend-to-Backend API integration | PASSED |
| Microservice database integration | VERIFIED |
| DynamoDB data-change workflow | PASSED |
| GitHub Actions execution | PASSED |
| Backend API pod self-healing | PASSED |
| Post-recovery API requests | 45/45 HTTP 200 |
| Backend API Service requests | 50/50 HTTP 200 |
| HPA scale-out | PASSED |
| HPA scale-in | PASSED |
| Worker node 1 CPU alarm | PASSED |
| Worker node 2 CPU alarm | PASSED |
| SNS email notifications | PASSED |
| CloudWatch alarm recovery | PASSED |

## 13. Testing Scope and Limitations

The project demonstrates functional application integration, database-backed workflows, CI/CD delivery, Kubernetes pod self-healing, HPA behavior, and infrastructure monitoring.

The following tests were not included in the demonstrated acceptance scope:

- Complete worker-node failure recovery.
- Explicit Pod Disruption Budget validation.
- Formal zero-downtime verification during pod replacement.
- Comprehensive security penetration testing.

These capabilities should not be described as successfully tested unless separate verification evidence is produced.

## 14. Screenshot Evidence Directory

All practical screenshots are maintained in:

`screenshots/`

The filenames referenced throughout this document should match the committed screenshot files.

## 15. Related Documentation

- [Architecture](../architecture/README.md)
- [Deployment](../deployment/README.md)
- [CI/CD and GitOps](../ci-cd/README.md)
- [Database](../database/README.md)
- [High Availability](../high-availability/README.md)
- [Monitoring](../monitoring/README.md)
- [Security](../security/README.md)
