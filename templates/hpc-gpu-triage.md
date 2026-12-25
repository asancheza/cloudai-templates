# HPC and GPU workload triage

Correlate scheduler, host, accelerator, and fabric evidence before intervention.

## Establish scope

Record the scheduler/version, job and node IDs, allocation, accelerator
model, driver/runtime versions, time window, and workload owner.
Use sanitized job metadata; exclude proprietary datasets and job secrets.

## Separate boundaries

Distinguish queued/pending jobs from failed allocations or runtime failures.
For Slurm, compare recorded job reasons, node state, accounting evidence,
resource requests, and scheduler-policy context. Do not infer hardware failure
from a scheduling delay.

Compare host CPU/memory/I/O pressure with accelerator utilization, memory
pressure, error events, thermal/power state, and device visibility.
Record MIG or other partitioning and passthrough context where applicable.
Device error codes require the matching vendor/version documentation.

## Correlate communication and performance

Identify whether the workload uses local NVLink, Ethernet, or InfiniBand/RDMA.
Compare known topology, link state, counters, and workload placement.
Record benchmark inputs and baselines; do not launch stress tests or assert
performance regressions from unmatched runs.

## Handoff

Return impact, reproducible observations, likely boundary, missing evidence,
and scheduler/platform/vendor escalation ownership.

No job cancellation/requeue, node drain, GPU reset, partition change, driver
reload, fabric reconfiguration, firmware update, or benchmark execution is
authorized by this checklist.
