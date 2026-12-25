# SAN and NAS path triage

Map the complete data path before proposing storage changes.

## Establish the scope

Record affected applications/hosts, volume or share IDs, protocol, array
model/version, time window, and storage owner. Distinguish Fibre Channel,
iSCSI, NFS, and SMB; their identities and failure semantics differ.
Use sanitized identifiers rather than customer data or credentials.

## Trace dependencies

For block storage, correlate host device identities, multipath state,
initiator/target identities, fabrics, zoning, LUN masking, controller state,
and array evidence. Verify the expected path count against the actual design,
not a universal number. A visible device does not prove safe write access.

For file storage, compare export/share availability, DNS, authentication,
network reachability, server-side capacity, and client mount/session evidence.
Distinguish permission errors, stale handles, timeouts, and application locks.

## Compare health and impact

Use timestamped latency, errors, failovers, queueing, and capacity trends.
Compare affected and unaffected clients and check whether redundant paths
share a failure domain. Separate thin-provisioned logical allocation from
physical capacity and snapshot consumption.

## Handoff before remediation

Return the failing boundary, evidence, impacted data/services, remaining
redundancy, and owner of the next approved diagnostic step.
Require product-specific recovery and consistency procedures.

No zoning/masking changes, rescan, path removal, remount, filesystem repair,
controller failover, snapshot deletion, format, or volume resize is authorized.
