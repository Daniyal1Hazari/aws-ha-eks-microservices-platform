# High Availability and Resilience Documentation

## 1. Overview

This project demonstrates high availability and workload resilience using Amazon Elastic Kubernetes Service (Amazon EKS) and Kubernetes.

The application is deployed across multiple worker nodes with multiple pod replicas for supported workloads.

Kubernetes manages workload availability through deployment controllers, while the Horizontal Pod Autoscaler (HPA) adjusts pod replica counts based on resource utilization.

The project includes practical pod self-healing, API recovery, traffic verification, and autoscaling tests.

## 2. High Availability Architecture

The high availability implementation uses:

- Amazon EKS managed Kubernetes cluster.
- Multiple worker nodes.
- Kubernetes Deployments.
- Multiple application pod replicas.
- Kubernetes Services.
- Application Load Balancer.
- Horizontal Pod Autoscaler.
- Amazon CloudWatch monitoring.

The architecture is designed to reduce dependence on individual application pod instances.

## 3. Pod Self-Healing

### Objective

Verify that Kubernetes automatically recreates an application pod when an existing pod is deleted.

### Test Procedure

1. Identify a running Backend API pod.
2. Delete the selected pod.
3. Observe the Kubernetes Deployment controller.
4. Verify that Kubernetes creates a replacement pod.
5. Confirm that the required replicas become Ready again.

### Result

**Status: PASSED**

The Backend API pod self-healing test was successfully verified.

After deleting a Backend API pod, Kubernetes created a replacement.

Both Backend API replicas were subsequently verified as Running and Ready on separate worker nodes.

### Evidence

Screenshot:

`192-ha-eks-backend-api-pod-self-healing.png`

## 4. Backend API Recovery Verification

### Objective

Verify that the Backend API continues responding after the pod self-healing event.

### Test Procedure

1. Trigger Backend API pod deletion.
2. Wait for Kubernetes to recreate the pod.
3. Send repeated requests to the Backend API.
4. Check HTTP response codes.
5. Confirm successful API responses.

### Result

**Status: PASSED**

A recovery verification test recorded 45 successful HTTP 200 responses after the recovery event.

This confirms successful API responses during the recorded post-recovery test.

It does not establish uninterrupted zero-downtime behavior during the entire pod replacement event.

### Evidence

Screenshot:

`194-ha-eks-api-traffic-45-requests-after-recovery.png`

## 5. Backend API Service Traffic Verification

### Objective

Verify that requests sent through the Kubernetes Backend API Service are successfully handled.

### Test Procedure

1. Access the Backend API through its Kubernetes Service.
2. Send multiple HTTP requests.
3. Record the response status codes.
4. Verify that requests return successful responses.

### Result

**Status: PASSED**

A test involving 50 Backend API requests recorded successful HTTP 200 responses for all requests.

This validates successful service responses during the test.

It does not independently prove equal traffic distribution across all backend pods.

### Evidence

Screenshot:

`198-ha-eks-backend-api-load-balancing-test-success.png`

## 6. Horizontal Pod Autoscaler

### Objective

Demonstrate automatic adjustment of application pod replicas based on CPU utilization.

### Configuration

The Backend API uses Kubernetes Horizontal Pod Autoscaler.

The HPA monitors resource utilization and adjusts the number of replicas within its configured minimum and maximum limits.

### Baseline Verification

Before generating CPU load:

- Inspect the HPA status.
- Verify current replicas.
- Inspect CPU utilization.
- Confirm that metrics are available.

### Scale-Out Test

1. Generate CPU load against the selected application workload.
2. Observe CPU utilization.
3. Monitor the HPA.
4. Verify that the desired replica count increases.
5. Confirm that new pods become Ready.

**Result: PASSED**

Automatic scale-out was successfully demonstrated.

Evidence:

- `202-ha-eks-hpa-baseline-before-cpu-load.png`
- `203-ha-eks-hpa-automatic-scale-out.png`

### Scale-In Test

1. Stop generating CPU load.
2. Allow CPU utilization to decrease.
3. Observe the HPA.
4. Verify that the desired replica count decreases.
5. Confirm that the remaining replicas are healthy.

**Result: PASSED**

Automatic scale-in was successfully demonstrated.

Evidence:

`204-ha-eks-hpa-automatic-scale-in.png`

## 7. High Availability Test Summary

| Test | Result |
|---|---|
| Backend API pod self-healing | PASSED |
| Replacement pod readiness | PASSED |
| Post-recovery API verification | PASSED |
| 45 successful post-recovery requests | PASSED |
| 50 successful Backend API Service requests | PASSED |
| HPA baseline verification | PASSED |
| Automatic scale-out | PASSED |
| Automatic scale-in | PASSED |

## 8. Testing Scope and Limitations

The project demonstrates Kubernetes pod-level self-healing and horizontal application scaling.

The following tests were not included in the demonstrated acceptance scope:

- Complete worker-node failure recovery.
- Explicit Pod Disruption Budget validation.
- A formal zero-downtime guarantee during pod replacement.

These capabilities should not be interpreted as verified solely from the successful pod-level tests.

## 9. Operational Benefits

The demonstrated implementation provides:

- Automatic replacement of failed application pods.
- Multiple application replicas.
- Recovery verification through HTTP requests.
- Automatic workload scale-out under CPU load.
- Automatic scale-in after CPU load decreases.
- Visibility into application and worker-node metrics.

## 10. Evidence Location

All project screenshots are maintained in:

`screenshots/`

Use the screenshot filenames listed in this document to locate the relevant test evidence.

## 11. Related Documentation

- [Architecture](../architecture/README.md)
- [Deployment](../deployment/README.md)
- [CI/CD and GitOps](../ci-cd/README.md)
- [Database](../database/README.md)
- [Monitoring](../monitoring/README.md)
- [Security](../security/README.md)
- [Testing](../testing/README.md)
