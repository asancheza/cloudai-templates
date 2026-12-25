# Power and cooling incident review

Use existing facilities telemetry; this is not electrical-work guidance.

## Confirm scope and ownership

Record the affected site, room/rack, time window, facilities incident owner,
and service impact. Obtain an authorized current dependency diagram for
utility, UPS, PDU, rack feeds, and cooling zones. Keep precise facility
locations and physical-access details out of public reports.

## Correlate alarms and topology

Compare timestamped UPS/PDU status, temperature/humidity trends, and server PSU
alarms. Check telemetry freshness, maintenance state, and clock alignment.
Verify whether A/B feeds actually belong to independent upstream fault
domains; labels alone do not establish redundancy.

Distinguish loss of one feed from loss of the whole rack, and localized inlet
temperature alarms from cooling-zone or facility-wide events. Compare
unaffected equipment and correlate service failures without asserting cause
from temporal coincidence.

## Review capacity evidence

Ask the facilities owner for approved limits, current loads, redundancy
assumptions, and expected behavior after a component loss. Do not invent
temperature thresholds, electrical limits, or runtime estimates.
Missing telemetry is uncertainty, not proof of available capacity.

## Escalate safely

Return affected dependencies, observations, monitoring gaps, remaining
redundancy, and the facilities escalation owner. Physical hazards must follow
the site's emergency procedures and qualified-personnel response.

No switching, breaker operation, battery work, wiring, load transfer, cooling
setpoint change, bypass, or shutdown is authorized by this document.
