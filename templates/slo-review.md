---
name: slo-error-budget-review
description: Review user-visible SLIs, SLO windows, error-budget policy, and actionable reliability alerts.
---

# SLO and error-budget review

Confirm the service, users, critical journeys, ownership, objective, measurement
window, and incident/change context. Request existing sanitized definitions and
measurements, not invented availability or latency estimates.

## Check what is measured

Identify eligible events, successful events, latency boundaries, exclusions,
data source, aggregation, and missing-data behavior. Distinguish user-visible
outcomes from internal resource health. A low CPU graph does not establish
reliable requests, and a healthy backend may coexist with a failing edge.

Check whether retries, synthetic traffic, low traffic, partial failures,
maintenance exclusions, and inconsistent labels distort the indicator.
Document any mismatch between the SLO window and the available data window.

## Check operational usefulness

Review objective rationale and stakeholder agreement. Inspect alert windows,
minimum traffic, urgency, burn behavior, runbook, routing, and ownership.
Do not infer a healthy error budget from a short quiet interval or treat missing
data as success. Separate a fast-moving incident alert from a slower ticket.

## Check the policy, not only the graph

What happens when the budget is at risk or exhausted? Review release constraints,
exception ownership, reliability work, and recovery criteria. A recommendation
must preserve the agreed user contract rather than improve a chart by excluding
unhealthy traffic or relaxing the objective.

Return the current definition, evidence-backed gaps, proposed indicator/alert
improvements, tradeoffs, and an evaluation plan using historical data if available.
Do not modify dashboards, silence alerts, change objectives, or approve releases.

## Primary references

- https://sre.google/workbook/implementing-slos/
- https://sre.google/workbook/alerting-on-slos/
