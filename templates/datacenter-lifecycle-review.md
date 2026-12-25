# Datacenter lifecycle and capacity review

Review installation, maintenance, and retirement plans without executing them.

## Reconcile inventory

Record asset IDs, owners, rack and dependency assignments, warranty/support,
firmware baselines, and the source/date of each observation. Reconcile
inventory discrepancies explicitly; do not silently overwrite NetBox or
another source of truth.

## Review admission and maintenance

Check approved rack-space, power/cooling, network-port, storage, address,
licensing, and workload-capacity evidence with the responsible owners.
Identify shared chassis and fabric dependencies and compare current demand
with the intended single-failure scenario. N+1 is a design assumption that
needs evidence, not a badge inferred from spare hardware.

For maintenance, identify service evacuation constraints, remaining
redundancy, maintenance windows, replacement/spare availability, support
ownership, and rollback checkpoints. Validate compatibility against the exact
platform; do not prescribe a generic firmware sequence.

## Review retirement

Confirm workload/data ownership, retention obligations, backup/restore
dependencies, and an approved sanitization standard and evidence process.
Distinguish inventory removal from securely retiring data and access.
Require authorized sign-off before disconnecting or disposing of equipment.

## Handoff

Return unresolved dependencies, capacity gaps, approvals, acceptance evidence,
and named owners for each lifecycle stage.

No provisioning, evacuation, firmware change, unplugging, inventory mutation,
data wiping, key destruction, or disposal is authorized here.
