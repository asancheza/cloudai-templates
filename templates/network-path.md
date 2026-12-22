# Cloud network path investigation

A manual checklist, not a scanning script or an authorization to change policy.

## Bound the connection

Record source identity, source network/namespace, destination hostname/IP,
protocol, port, UTC failure time, and the exact error. Confirm that inspecting
both ends is authorized. Distinguish timeout, refusal, DNS, and TLS failures.

## Trace one hop at a time

1. DNS: inspect the resolver used by the actual source, answer, record type,
   private/public split, and relevant TTL. A laptop lookup does not prove what
   a pod or instance resolved.
2. Source: identify the workload interface, subnet, egress proxy/NAT, effective
   route, and any identity-aware egress controls.
3. Transit: inspect peering, transit gateways, private endpoints/PrivateLink,
   route propagation, address overlap, and return-path routes.
4. Policy: compare security groups, NSGs, NACLs, firewall rules, Kubernetes
   NetworkPolicies, and service-mesh policy against the exact connection.
   Determine which controls are stateful and which need explicit return rules.
5. Destination: inspect listener configuration, load-balancer health, service
   selectors, EndpointSlices, and backend readiness where applicable.
6. Application: distinguish a working TCP path from a successful TLS handshake
   and an authorized application request. Check hostname and certificate validity
   using existing approved diagnostics; do not disable certificate validation.

## Evidence and boundaries

Use existing, time-bounded flow logs and approved telemetry where available.
Configuration predicts a path; it does not prove a packet traversed that path.
Preserve uncertainty when logs are absent or sampled.

Do not open broad CIDRs, disable policy, expose a private service, capture
payloads, run active probes, or create debug workloads without separate explicit
approval. Queries and diagnostics can have cost and privacy implications.

Return a hop-by-hop observation table, first unsupported assumption, likely
failure boundary, contrary evidence, and the next smallest authorized check.
