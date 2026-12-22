---
name: linux-performance-triage
description: Diagnose Linux CPU, memory, I/O, and process pressure from bounded evidence before proposing a change.
---

# Linux performance triage

Confirm the authorized host, workload, symptom, UTC time window, and healthy
baseline. Prefer existing telemetry. This skill does not authorize remote login,
sudo, package installation, process signals, tracing, or kernel tuning.

## Establish what is slow

Distinguish request latency, throughput loss, a single process, and whole-host
unresponsiveness. Check recent workload and deployment changes. Record CPU count,
virtualization/container context, and applicable cgroup limits; host capacity is
not the same as a container's allocation.

## Inspect utilization, saturation, and errors

Use the smallest approved sample. Example commands, only when authorized:

```sh
uptime
free -h
vmstat 1 5
cat /proc/pressure/cpu /proc/pressure/memory /proc/pressure/io
```

- CPU: load average includes runnable and uninterruptible tasks; it is not CPU
  utilization. Correlate runnable queue, system/user time, CPU limits, throttling,
  steal time, and the affected process rather than assuming high load means CPU.
- Memory: distinguish available memory from unused memory and page cache.
  Correlate reclaim, sustained swap activity, memory PSI, cgroup limits, and OOM
  evidence. Allocated swap alone is not proof of current memory pressure.
- Storage: correlate I/O latency, queue behavior, workload, and device topology.
  If sysstat is already available, an approved `iostat -xz 1 3` sample can help.
  A utilization percentage alone does not establish saturation on every device.
- Pressure: PSI reports stalled-task time, not the root cause. Missing PSI files
  or tool packages mean missing evidence, not a healthy host.

For vmstat and iostat, distinguish the initial since-boot report from interval
samples. Avoid collecting complete process arguments or environments; these may
contain secrets.

## Return a testable diagnosis

State the affected resource, supporting measurements and timestamps, comparison
to baseline, alternative explanations, and one bounded next check. Keep proposed
mitigation separate from execution and describe its blast radius and limits.
Never reboot, drop caches, kill processes, or tune sysctls to test a guess.

## Primary references

- https://docs.kernel.org/accounting/psi.html
- https://man7.org/linux/man-pages/man8/vmstat.8.html
- https://man7.org/linux/man-pages/man5/proc_loadavg.5.html
