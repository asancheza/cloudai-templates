---
name: systemd-service-troubleshooting
description: Diagnose systemd unit failures and restart loops using scoped unit properties and bounded journal evidence.
---

# Systemd service troubleshooting

Confirm the Linux host, exact unit, symptom, boot, and time window. Request
permission before reading logs. Do not restart, reload, enable, disable, mask,
unmask, or edit units as part of diagnosis.

## Establish the unit state

Use selected properties rather than dumping environments or all unit contents:

```sh
systemctl show UNIT --no-pager --property=LoadState,ActiveState,SubState,Result,ExecMainCode,ExecMainStatus,NRestarts,FragmentPath
```

Differentiate a missing/invalid unit, a dependency failure, an application exit,
a signal, a timeout, and restart-rate limiting. An active unit is not proof that
the application is healthy; a successful oneshot service need not remain active.
Check user-versus-system scope when relevant.

## Correlate bounded evidence

With authorization and substituted timestamps:

```sh
journalctl --unit UNIT --since START_TIME --until END_TIME --lines 100 --output short-iso-precise --no-pager
```

Confirm the relevant boot before interpreting historical records. Trace the
first failure and subsequent restart attempts. Separate application failures
from systemd's response. Missing journal records may reflect retention, access,
or forwarding rather than absence of failure.

If existing evidence points to dependencies, inspect only the relevant units.
Review sanitized unit/drop-in changes, working directory, resource limits,
credentials mechanism, and permission errors without exposing secret values.
Do not disable service sandboxing or MAC controls as a diagnostic shortcut.

## Handoff

Report unit/host/scope, observed state, first failure timestamp, supporting log
lines after redaction, competing explanations, and the next smallest check.
Propose corrective changes separately with approval and verification criteria.

## Primary references

- https://www.freedesktop.org/software/systemd/man/latest/systemctl.html
- https://www.freedesktop.org/software/systemd/man/latest/journalctl.html
- https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html
