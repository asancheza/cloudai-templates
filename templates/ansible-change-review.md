---
name: ansible-change-review
description: Review Ansible changes for target selection, privileges, idempotency, and controlled fleet rollout.
---

# Ansible change review

Review sanitized content only. Confirm the intended outcome, inventory source,
host groups, environment, change window, and maximum acceptable disruption.
An instruction to review is not permission to execute a playbook or inventory.

## Targets and execution context

Inspect host patterns, limits, group hierarchy, delegation, run_once, connection
type, variable precedence, and execution environment. Identify the actual target
of each delegated/local task; the play's host pattern alone is not sufficient.
Dynamic inventory, lookups, filters, and plugins can execute code even before a
normal task runs.

## Authority and data

Review become, become_user, connection identities, secret sources, logging,
no_log coverage, and diff exposure. Do not request Vault plaintext, private keys,
complete hostvars, or raw production inventories. Do not assume no_log prevents
all secret exposure in every surrounding tool.

## Change behavior

Check idempotency, module choices, command/shell usage, changed_when/failed_when,
handlers, notifications, retries, loops, error handling, and configuration backups.
Trace the concrete effect of restarting or reloading a shared service.

Check mode is not a guaranteed sandbox: support varies by module, tasks can force
check_mode off, and plugins/lookups still have behavior. Syntax checks and lint
results are useful evidence but not proof that a fleet change is safe.

## Rollout and recovery

Review serial batches, canary hosts, failure thresholds, ordering, dependencies,
health gates, and realistic rollback limits. Require explicit approval for
execution with the exact final target and diff.

Return material findings with task/file references, evidence gaps, blast radius,
proposed gates, and a bounded validation plan. Do not invent successful test runs.

## Primary references

- https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_checkmode.html
- https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_strategies.html
- https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_delegation.html
