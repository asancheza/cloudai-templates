# Linux network triage

A manual, passive-first runbook. Confirm the host, application network namespace,
destination, protocol, port, UTC failure time, and permission to inspect.

## Classify the symptom

Distinguish name-resolution failure, route failure, timeout, refusal, TLS error,
and application authorization. Record the actual error rather than summarizing
everything as "the network is down."

## Inspect existing local state

Approved examples, with destination substituted:

```sh
ip -brief address
ip route get DESTINATION_IP
ss -tn dst DESTINATION_IP
```

Check the chosen source address, interface, route/table, established connections,
and socket state. A route lookup describes kernel routing; it does not prove
delivery. Inspect resolver configuration using the host's appropriate tooling,
such as `resolvectl status` on a systemd-resolved host.

For a container or pod, do not assume the host's namespace, resolver, routes,
proxy settings, or policy are identical. Namespace entry or exec is a separate
action requiring authorization.

## Correlate before probing

Use existing logs, connection counters, and approved flow telemetry. Check the
intended listener and backend state where access is already authorized. Account
for source/destination policy and the return path.

DNS lookups and connection tests generate traffic; packet capture can collect
payloads and credentials. Obtain separate approval with scope, duration, and
data-handling rules before running probes, captures, or traces.

Never flush routes, reset interfaces, disable firewalls, weaken TLS validation,
or change sysctls to test a theory. Report the first unverified hop and the next
smallest authorized diagnostic.

## Primary references

- https://man7.org/linux/man-pages/man8/ip-route.8.html
- https://man7.org/linux/man-pages/man8/ss.8.html
- https://www.freedesktop.org/software/systemd/man/latest/resolvectl.html
