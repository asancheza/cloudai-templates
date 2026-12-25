# Datacenter operational-access review

Review access boundaries and evidence without probing or changing systems.

## Define assets and actors

Record service owners and the approved access paths to BMCs, hypervisors,
switches, storage, backup systems, and directory infrastructure.
Use role and asset identifiers; do not include passwords, tokens, private
keys, personal access records, or physical-access details in AI prompts.

## Review management isolation

Compare the intended segmentation with authorized diagrams and configuration
evidence. Review bastion dependencies, AAA/command authorization, TLS
validation, privileged-role scope, and emergency-access ownership.
Network reachability and an MCP read-only setting are not authorization controls.

## Review operational safeguards

Identify approval boundaries for changes, separation of duties, session/audit
logging, evidence retention, and alerts for privileged operations.
Check whether backup and management identities share a failure or compromise
domain. Record unresolved exceptions and their accountable owners.

## Review retirement and emergency paths

Verify documented access revocation and approved sanitization evidence for
retired equipment. Review the existence and ownership of emergency procedures
without retrieving emergency credentials or testing them.

## Handoff

Return observed control gaps, supporting evidence, uncertainty, service
dependencies, and owners for a separately approved remediation review.

No scanning, exploitation, credential access, firewall/AAA changes, account
disablement, log deletion, data wiping, or emergency-access activation is
authorized here. This checklist is not a penetration test or compliance audit.
