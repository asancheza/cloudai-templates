# Ceph health and capacity triage

Use existing sanitized observations and the installed release's documentation.
This runbook does not authorize cluster commands or remediation.

## Establish context

Record cluster identity, Ceph release, affected clients/pools, incident window,
recent maintenance, and the timestamps of health, status, capacity, and latency
evidence. Preserve exact health-check identifiers instead of paraphrasing them.

## Correlate health and client impact

Separate monitor quorum, OSD availability, placement-group availability,
capacity thresholds, slow operations, and CephFS-specific findings.
Compare affected pools and clients with unaffected ones.

Do not equate recovery/backfill progress with restored application health.
Correlate degraded or unavailable placement groups with the relevant pools,
failure domains, and actual client errors.

## Review capacity and fault domains

Check existing per-OSD and pool capacity evidence rather than only total free
space. Distribution, replication/erasure coding, and placement rules determine
where data can recover. Account for disk, host, rack, and network failures.

If evidence is insufficient, specify the smallest authorized read needed and
its expected operational cost. Do not request full configuration or keyrings.

## Keep remediation separate

Identify ownership, data-loss exposure, workload impact, and the next approved
check. Reweighting, removing OSDs, repairing PGs, changing pools or flags, and
restarting daemons can worsen an incident.

Do not mute health checks to produce a green result. Do not lower safety
thresholds or remove replicas merely to clear capacity warnings. Recovery
requires installed-version procedures and an approved change.

Report uncertainty explicitly; health status alone is not proof of application
integrity or recoverability.

## Primary references

- https://docs.ceph.com/en/reef/rados/operations/health-checks/
- https://docs.ceph.com/en/reef/rados/operations/monitoring/
