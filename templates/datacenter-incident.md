# Datacenter incident triage

A coordination and evidence runbook, not permission to operate hardware.
Physical work belongs to qualified staff following facility procedures.

## Confirm identity and impact

Record site, room, rack, asset identifiers, service ownership, failure time,
customer impact, and recent changes. Cross-check inventory against monitoring;
a source-of-truth record can be stale and is not proof of current cabling or
power state.

## Build the fault-domain map

Use authorized inventory/telemetry to correlate affected and unaffected devices
by rack, power feed, network device/uplink, storage domain, hypervisor, and
provisioning group. Check timestamps and monitoring freshness before concluding
that a group of unreachable devices has lost power.

## Prefer existing observations

Review selected switch/uplink status, host alerts, storage health, environmental
alarms, and existing BMC event summaries through approved read-only systems.
Distinguish a management-plane failure from a workload/data-plane outage.

NetBox IPAM/DCIM can explain intended topology; monitoring and on-site
confirmation establish observations. Do not expose management addresses,
credentials, serial numbers, or full topology outside the approved audience.

## Coordinate the next check

State the exact device and the observation needed. Let on-site staff use their
approved verification and safety process. Check redundancy, dependency impact,
maintenance ownership, and recovery capacity before proposing intervention.

Do not power-cycle, change BMC settings, flash firmware, alter switch/storage
configuration, move cables, or trigger MAAS/PXE/reinstallation without a
separately approved change. A seemingly idle machine may still hold live data.

## Handoff

Return the verified asset list, impact, fault-domain evidence, unaffected
comparators, recent changes, uncertainty, owners, and the next approved check.
Preserve event evidence before any intervention.

## Primary references

- https://netboxlabs.com/docs/netbox/
- https://www.dmtf.org/standards/redfish
