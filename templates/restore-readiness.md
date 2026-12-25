# Backup and restore readiness review

A review runbook, not permission to restore or fail over. Use sanitized
metadata and existing exercise results; do not retrieve keys or backup data.

## Define the recovery contract

Identify the service, owners, data stores, workload dependencies, and failure
scenario. Record the agreed recovery point objective (RPO), recovery time
objective (RTO), and the business event that starts the recovery clock.
If objectives are missing, report them as unknown rather than inventing targets.

## Check actual backup coverage

Separate configuration, application data, persistent volumes, database logs,
and required identities or encryption dependencies. Record backup timestamp,
retention, location, method, and reported completion state for each component.
A green scheduled job does not prove that every dependency was captured.

Check application consistency requirements. Filesystem snapshots, Kubernetes
objects, and database-native backups are not interchangeable. For point-in-time
database recovery, confirm that the required base backup and log chain are
available according to the product's own procedure.

## Review evidence of recoverability

Request the latest approved restore-exercise report: exact backup used,
isolated target, restoration duration, recovered data point, errors, and
application-level checks. Do not equate backup age with achieved RPO or job
duration with achieved RTO.

Record gaps such as missing keys, unavailable operators/CRDs, incompatible
versions, absent volume coverage, or undocumented external dependencies.
Do not read secrets to prove that an encryption dependency exists.

## Specify a separately approved exercise

Propose a target isolated from production writes, notifications, schedulers,
and outbound side effects. Confirm capacity, network restrictions, product
versions, responsible owners, access controls, and a cleanup/retention plan.
Preserve source backups; never use a production overwrite as a restore test.

Define checks before execution: database consistency, representative record
counts or checksums where appropriate, application reads, dependency behavior,
and measured recovery timestamps. Avoid exposing customer data in evidence.

## Report the result honestly

For each objective, state observed evidence, measured result, uncertainty, and
the owner of the next approved action. If no restore was exercised, report
recoverability as unverified. Never claim RPO/RTO compliance from backup-job
success alone.

No restore, failover, traffic cutover, deletion, retention change, or production
connection is authorized by viewing or exporting this runbook.

## Primary references

- https://www.postgresql.org/docs/current/backup.html
- https://velero.io/docs/v1.19/disaster-case/
- https://github.com/google/skills/tree/main/skills/cloud/gke-backup-dr
