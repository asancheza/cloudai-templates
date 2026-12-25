# Datacenter foundational-services triage

Review DNS, DHCP, time, certificates, and directory dependencies together.

## Confirm scope

Record the affected service/client population, time window, resolver path,
addressing domain, time sources, certificate chain, and identity-service
owner. Use existing authorized evidence, not secret retrieval or broad scans.

## Separate failure boundaries

Compare DNS resolution failures with connectivity failures and negative-cache
behavior. Identify authoritative versus recursive dependencies and split-horizon
views. A successful lookup from one host does not prove every client path.

For DHCP, examine known lease history, relay dependencies, scope utilization,
and duplicate-address evidence. Distinguish allocation failure from an
application outage; do not release leases or alter scopes during review.

Correlate clock offset and synchronization state with authentication, TLS,
and log timestamps. NTP and PTP require different topology and accuracy
assumptions; never assume clock synchronization from process availability.

For PKI and LDAP/AD, review expiry, chain validation, trust, directory
availability, replication evidence, and account-policy errors. Do not ask for
private keys, bind passwords, session tokens, or personal directory records.

## Handoff

Return a dependency map, affected/unaffected comparisons, timestamp caveats,
observed failure boundary, and service-owner escalation. Identify missing
evidence rather than inventing a single cause.

No DNS/DHCP edits, time jumps, certificate issuance, trust changes, account
unlock, directory repair, or credential rotation is authorized.
