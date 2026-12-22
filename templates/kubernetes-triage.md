# Kubernetes on-call triage

This is a manual, read-first runbook. No commands run on viewing or export.
Use a read-scoped identity. Replace uppercase placeholders; never guess context.

## 1. Confirm the target

Agree on cluster context, namespace, workload, symptom, and UTC time window.
Do not change the default kubeconfig context.

```sh
kubectl config current-context
kubectl --context CONTEXT --namespace NAMESPACE get deploy,statefulset,pod
```

Confirm the selected context with the operator before further queries.

## 2. Establish workload and scheduling state

```sh
kubectl --context CONTEXT --namespace NAMESPACE get pod POD -o wide
kubectl --context CONTEXT --namespace NAMESPACE describe pod POD
kubectl --context CONTEXT --namespace NAMESPACE get events --sort-by=.metadata.creationTimestamp
```

Look for failed scheduling, image pulls, mount failures, probe failures,
evictions, restarts, and rollout changes. Events are transient; missing events
do not rule out a previous failure. Pod descriptions can expose literal
environment values; inspect locally and redact before sharing.

## 3. Inspect bounded logs, only if authorized

```sh
kubectl --context CONTEXT --namespace NAMESPACE logs POD -c CONTAINER --since=15m --tail=100
```

Choose the time window appropriate to the incident. Logs may contain secrets or
customer data. Do not collect all namespaces, full manifests, Secrets, or raw
environment variables. Query previous-container logs only when relevant.

## 4. Correlate

Compare pod placement, resource requests/limits, recent rollout timing, service
endpoints, and telemetry from approved dashboards. Distinguish correlation from
causation. Do not infer a root cause from a restart count alone.

## 5. Handoff before acting

Report the exact target, observed symptom, evidence timestamps, competing
hypotheses, and the next bounded diagnostic. Propose changes separately with
expected signal and rollback limits.

Stop before any rollout restart, deletion, scale, patch, exec, debug pod,
port-forward, or kubeconfig mutation. Obtain explicit approval first.
