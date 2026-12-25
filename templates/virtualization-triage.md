# Hypervisor and VM incident triage

Read-first investigation, not approval to operate a guest or host.

## Confirm scope

Record the platform/version, cluster, host and guest identifiers, affected
services, time window, storage backend, recent changes, and maintenance owner.
Cross-check inventory against current observations; names and IDs can differ
between management systems.

## Separate failure boundaries

Distinguish an unreachable management API from lost guest connectivity or
application failure. Compare unaffected hosts and guests. Check monitoring
freshness, cluster membership/quorum, host resource pressure, storage latency,
and network reachability through existing approved evidence.

Review selected task/event histories for failed starts, migrations, host
maintenance, storage operations, and HA actions. Do not infer that a guest is
safe to reset because its console or management agent is unavailable.

## Identify recovery constraints

Determine whether disks are local, shared, replicated, or volume-backed.
Record CPU compatibility, destination capacity, passthrough devices, network
dependencies, and current HA/fencing state. Migration support and restart
semantics are platform-specific; do not generalize between products.

A snapshot is not automatically an independent backup. Verify restore evidence
and data-consistency requirements before suggesting an intervention.

## Handoff before intervention

Return observed impact, affected/unaffected comparisons, the likely failure
boundary, missing evidence, and an owner for the next approved check.
If proposing recovery, describe risks to storage consistency, guest identity,
duplicate workloads, and management reachability.

No power/reset action, fencing, evacuation, migration, host reboot, guest-agent
command, HA reconfiguration, or snapshot operation is authorized here.
Use installed-version vendor procedures and a separately approved change.

## Primary references

- https://pve.proxmox.com/pve-docs/chapter-ha-manager.html
- https://docs.openstack.org/nova/latest/admin/live-migration-usage.html
