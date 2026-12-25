# Hardware and remote-management triage

Review existing evidence before touching a server or its BMC.

## Establish the asset and access boundary

Record the inventory ID, chassis/slot, rack, hardware model, BMC and firmware
versions, service owner, and affected time window. Distinguish Redfish, IPMI,
iDRAC/iLO, operating-system telemetry, and physical console observations.
Confirm authorized management access; never request passwords or private keys.

## Correlate observations

Compare timestamped sensor readings and hardware event logs with OS errors,
service impact, and recent maintenance. Check clock alignment and stale
telemetry. Separate a management-interface outage from a host outage.
Record ECC events, disk/controller status, RAID degradation, PSU/fan alarms,
and temperature trends without treating one sensor as proof of a failed part.

## Check intervention constraints

Identify redundant power and storage paths, shared chassis dependencies,
warranty/support ownership, and evidence retention requirements. A BMC reset
and a host reset are different operations; neither is authorized here.
Firmware compatibility, dependencies, and upgrade order require the exact
vendor matrix and a separately approved maintenance plan.

## Handoff

Return the confirmed asset, observed impact, correlated evidence, likely
component boundary, missing checks, and escalation owner. Include the risk of
losing logs or redundancy during replacement.

No power cycling, BMC reset, firmware update, RAID rebuild, disk replacement,
event-log clearing, or physical intervention is authorized. Use the installed
platform's vendor procedures and qualified personnel.
