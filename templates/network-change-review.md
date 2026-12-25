---
name: network-change-review
description: Review switch and router configuration changes for reachability, fault-domain impact, validation, and rollback without executing them.
---

# Network-device change review

Review sanitized configuration and topology evidence only. Do not connect to
devices, retrieve credentials, or execute a proposed command.

## Required context

Confirm devices, vendor/OS versions, intended configuration diff, traffic
scope, dependencies, maintenance window, and approved owner. Separate candidate,
running, and startup configuration; commit/save semantics are vendor-specific.

## Assess blast radius

Trace management reachability, AAA, routing adjacencies, VLAN/VRF membership,
uplinks, redundancy groups, and storage/cluster traffic affected by the diff.
Flag shared fault domains and changes that can remove out-of-band access.

For routing policies, review affected prefixes, direction, ordering, defaults,
and unintended redistribution or filtering. For ACLs, review both permitted
and denied flows, including management and control-plane dependencies.

For leaf-spine fabrics, distinguish underlay reachability from EVPN/VXLAN
overlay state. Review tenant/VNI mapping, route advertisement, and MTU across
the full path. Correlate loss/error counters with optics and link observations;
do not infer a faulty transceiver from a single counter.

For MLAG or equivalent redundancy, identify peer-link and keepalive fault
domains, consistency evidence, and behavior during a peer loss. Vendor-specific
semantics and storage/cluster dependencies must be confirmed before changes.

## Define bounded verification

Require pre/post observations for the intended traffic and unaffected
comparators. Review passive telemetry first; active tests need their own scope.
Avoid full configuration dumps containing secrets or unnecessary topology.

Check actual platform support for candidate validation, commit-confirmed, and
rollback. Do not assume those features exist or that they prevent every outage.
Define measurable stop criteria, an independent management path, and who can
restore reachability if the normal channel is lost.

## Return a review, not a deployment

Report findings, evidence, uncertain assumptions, impact, validation steps,
rollback limitations, and required approvals. Keep proposed commands clearly
separate from executed actions.

No commit/save, reload, interface shutdown, route policy change, credential
access, or bulk automation run is authorized by this skill.

## Primary references

- https://ansible.github.io/vscode-ansible/ai/mcp-server/
- https://github.com/clearminds/clr-arista-mcp
