# AWS Monitoring and Alerting Documentation

## 1. Overview

This project implements infrastructure monitoring and alert notifications using Amazon CloudWatch and Amazon Simple Notification Service (Amazon SNS).

CloudWatch monitors CPU utilization for the EKS worker nodes through their underlying EC2 instances.

CloudWatch alarms evaluate CPU utilization and trigger notifications through an SNS topic when configured alarm conditions are met.

The project also demonstrates alarm recovery after CPU utilization returns to a normal state.

## 2. Monitoring Technology Stack

| Component | Technology | Purpose |
|---|---|---|
| Metrics Collection | Amazon CloudWatch | Collect and monitor infrastructure metrics |
| Compute Monitoring | Amazon EC2 | Monitor EKS worker-node instances |
| Alert Evaluation | CloudWatch Alarms | Evaluate configured CPU thresholds |
| Notifications | Amazon SNS | Deliver alarm notifications |
| Notification Channel | Email | Receive monitoring alerts |
| Workload Platform | Amazon EKS | Host application workloads |

## 3. Monitoring Architecture

The monitoring workflow follows these stages:

1. EKS worker nodes run as EC2 instances.
2. Amazon CloudWatch receives EC2 CPU utilization metrics.
3. CloudWatch alarms evaluate the configured CPU threshold and evaluation periods.
4. When an alarm condition is met, the alarm enters the ALARM state.
5. The configured SNS action publishes a notification.
6. The subscribed email address receives the alert.
7. When CPU utilization returns to the configured normal condition, the alarm transitions back to OK.

## 4. Worker Node CPU Monitoring

The project monitors both EKS worker nodes.

The monitoring implementation includes:

- Worker node CPU utilization metrics.
- Separate CloudWatch CPU alarms.
- Alarm state verification.
- CPU load generation for testing.
- Alarm recovery verification.

Two worker-node CPU alarms were successfully created.

## 5. CloudWatch Alarm Configuration

Separate CPU alarms were configured for the two worker nodes.

| Monitoring Target | Alarm |
|---|---|
| EKS Worker Node 1 | Worker 1 CPU alarm |
| EKS Worker Node 2 | Worker 2 CPU alarm |

The alarms evaluate CPU utilization using their configured threshold and evaluation settings.

The exact alarm names, thresholds, periods, and evaluation counts should be maintained from the actual CloudWatch configuration.

## 6. Amazon SNS Notifications

An SNS topic was created to distribute CloudWatch alarm notifications.

The notification setup includes:

1. Creating an SNS topic.
2. Adding an email subscription.
3. Confirming the subscription through email.
4. Connecting CloudWatch alarm actions to the SNS topic.
5. Verifying that alarm notifications are received.

**Result: PASSED**

The SNS email subscription was confirmed and notifications were successfully received during testing.

## 7. Worker Node 1 CPU Alarm Test

### Objective

Verify that increased CPU utilization on the first worker node triggers the corresponding CloudWatch alarm and SNS notification.

### Test Procedure

1. Generate CPU load on worker node 1.
2. Observe the CPU utilization metric.
3. Monitor the associated CloudWatch alarm.
4. Verify that the alarm enters the ALARM state.
5. Check the subscribed email inbox for the SNS notification.
6. Stop CPU load generation.
7. Verify that the alarm returns to OK.

### Result

**Status: PASSED**

The worker node 1 alarm was triggered, an SNS email notification was received, and the alarm subsequently recovered to OK.

### Evidence

- `215-ha-eks-worker1-cpu-load-generated.png`
- `216-ha-eks-worker1-cloudwatch-alarm-triggered.png`
- `217-ha-eks-worker1-sns-email-received.png`
- `218-ha-eks-worker1-cloudwatch-alarm-recovered.png`

## 8. Worker Node 2 CPU Alarm Test

### Objective

Verify that increased CPU utilization on the second worker node triggers the corresponding CloudWatch alarm and SNS notification.

### Test Procedure

1. Generate CPU load on worker node 2.
2. Observe the CPU utilization metric.
3. Monitor the associated CloudWatch alarm.
4. Verify that the alarm enters the ALARM state.
5. Check the subscribed email inbox for the SNS notification.
6. Stop CPU load generation.
7. Verify that the alarm returns to OK.

### Result

**Status: PASSED**

The worker node 2 alarm was triggered, an SNS email notification was received, and the alarm subsequently recovered to OK.

### Evidence

- `221-ha-eks-worker2-cpu-load-generated.png`
- `222-ha-eks-worker2-cloudwatch-alarm-triggered.png`
- `220-ha-eks-worker2-sns-email-received.png`
- `223-ha-eks-worker2-cloudwatch-alarm-recovered.png`

## 9. Monitoring Test Summary

| Test | Result |
|---|---|
| CloudWatch metrics availability | Verified |
| Worker node 1 CPU alarm creation | PASSED |
| Worker node 2 CPU alarm creation | PASSED |
| SNS topic creation | PASSED |
| SNS email subscription confirmation | PASSED |
| Worker node 1 alarm triggering | PASSED |
| Worker node 1 SNS email notification | PASSED |
| Worker node 1 alarm recovery | PASSED |
| Worker node 2 alarm triggering | PASSED |
| Worker node 2 SNS email notification | PASSED |
| Worker node 2 alarm recovery | PASSED |

## 10. Screenshot Evidence

The monitoring implementation evidence is maintained in:

`screenshots/`

Relevant screenshots:

- `200-ha-eks-metrics-server-node-pod-metrics.png`
- `208-ha-eks-sns-alert-topic-created.png`
- `209-ha-eks-sns-email-subscription-confirmed.png`
- `212-ha-eks-worker1-cpu-alarm-created.png`
- `213-ha-eks-worker2-cpu-alarm-created.png`
- `214-ha-eks-cloudwatch-two-worker-cpu-alarms.png`
- `215-ha-eks-worker1-cpu-load-generated.png`
- `216-ha-eks-worker1-cloudwatch-alarm-triggered.png`
- `217-ha-eks-worker1-sns-email-received.png`
- `218-ha-eks-worker1-cloudwatch-alarm-recovered.png`
- `219-ha-eks-worker2-cpu-alarm-triggered.png`
- `220-ha-eks-worker2-sns-email-received.png`
- `221-ha-eks-worker2-cpu-load-generated.png`
- `222-ha-eks-worker2-cloudwatch-alarm-triggered.png`
- `223-ha-eks-worker2-cloudwatch-alarm-recovered.png`

## 11. Operational Benefits

The monitoring implementation provides:

- Visibility into worker-node CPU utilization.
- Automated evaluation of infrastructure metrics.
- Email notifications when configured alarm conditions occur.
- Visibility into alarm recovery.
- A practical foundation for infrastructure monitoring and operational alerting.

## 12. Related Documentation

- [Architecture](../architecture/README.md)
- [Deployment](../deployment/README.md)
- [CI/CD and GitOps](../ci-cd/README.md)
- [Database](../database/README.md)
- [High Availability](../high-availability/README.md)
- [Security](../security/README.md)
- [Testing](../testing/README.md)
