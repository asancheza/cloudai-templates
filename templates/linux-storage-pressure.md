---
name: linux-storage-pressure
description: Diagnose Linux filesystem capacity, inode exhaustion, and storage latency without deleting data or modifying storage.
---

# Linux storage pressure

Confirm host, mount, workload, symptom, and incident window. Establish whether
the issue is capacity, inode exhaustion, latency, a read-only mount, or device
errors. Do not assume all "disk full" symptoms have the same cause.

## Map the storage boundary

Approved read-only examples with the actual mount substituted:

```sh
findmnt --target MOUNTPOINT
df -h -- MOUNTPOINT
df -i -- MOUNTPOINT
```

Identify the filesystem, mount options, backing volume/device, container overlay
or quota, and shared-storage dependencies. A full host filesystem and an exhausted
container writable layer need different evidence. Check user/project quotas if
relevant and authorized; free filesystem space does not rule out a quota limit.

## Compare the evidence

- Capacity versus inodes: inspect both rather than inferring one from the other.
- df versus du: disagreement may involve open-deleted files, reserved space,
  snapshots, permissions, mount boundaries, or concurrent changes. It is not
  proof that an application is leaking files.
- Latency versus capacity: correlate approved device telemetry, workload, and
  kernel error evidence. Do not use a benchmark against production storage.
- Read-only state: investigate existing filesystem/device errors before proposing
  a remount. A protective read-only state must not be bypassed casually.

Prefer existing telemetry and known application paths. Broad directory walks,
recursive size scans, and open-file enumeration can be expensive and expose
filenames or credentials. Obtain approval for a bounded scan if needed.

## Preserve data and recovery options

Do not delete or truncate logs, restart a process to release files, run fsck on a
mounted filesystem, repartition, resize volumes, change RAID/controller settings,
or remount storage without a separate approved recovery plan.

Return the affected boundary, measured condition, likely contributors, uncertainty,
and options with data-retention and availability consequences.

## Primary references

- https://www.gnu.org/software/coreutils/manual/html_node/df-invocation.html
- https://www.gnu.org/software/coreutils/manual/html_node/du-invocation.html
- https://man7.org/linux/man-pages/man8/findmnt.8.html
