---
name: infrastructure-plan-review
description: Review Terraform or OpenTofu plans for blast radius and missing evidence before any apply.
---

# Infrastructure plan review

Use this skill when reviewing an infrastructure plan. It supplies review guidance,
not authorization to run Terraform, OpenTofu, or cloud API mutations.

1. Establish the requested outcome, environment, provider accounts, workspaces,
   backend, and scope. Stop if the plan targets a different environment.
2. Ask for an existing sanitized plan. Do not generate a plan, refresh state,
   read raw state, or contact a provider without explicit authorization.
   Plan files and JSON can contain secrets even when console output hides them.
3. Inventory creates, updates, deletes, replacements, and unknown values.
   Identify which replacements affect persistent data or public endpoints.
   Distinguish configuration changes, detected drift, and computed attributes.
4. Trace effects on networking, identity, encryption settings, backups,
   persistent volumes, availability zones, scaling, and dependent services.
   Check for widened permissions, public exposure, and removed safeguards.
5. Inspect available module/provider constraints, lock-file changes, validation,
   policy checks, and relevant tests. State missing evidence explicitly.
   Passing syntax checks does not prove deployment safety.
6. Describe a staged rollout, observable success criteria, and rollback limits.
   Restoring configuration may not restore deleted data or prior provider state.
7. Produce a concise review: intended outcome; material changes; findings with
   resource addresses and evidence; unknowns; and proposed approval gates.
   Separate verified findings from hypotheses. Do not invent savings or impact.

Never apply, import, destroy, force-unlock, edit state, or approve a deployment
as part of this review. A human must review the final plan and authorize action.
