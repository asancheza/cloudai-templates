# CloudAI Templates

**[Discover resources](https://alejandrosanchezacosta.com/cloudai-templates/)** ·
**[Review the full catalog](https://alejandrosanchezacosta.com/cloudai-templates/catalog.html)**

A field kit for **DevOps, SRE, and infrastructure engineers**: AI skills, MCP
servers, agents, and runbooks for Linux, troubleshooting, datacenter and bare
metal, Ansible, reliability, networking, Kubernetes, IaC, observability, FinOps,
security, databases, delivery, and AWS/Azure/Google Cloud. "Cloud" in the name
does not limit the catalog to public-cloud providers.

A static, responsive website and a local CLI share **one catalog and one MCP
configuration generator**. A Linear-inspired dark default and optional light
theme, URL-shareable filters and resource
details, curated collections, multi-server configuration previews, and original
downloadable templates. No backend, telemetry, account creation, or cloud access.

The **Discover** homepage keeps the curated cards and collections. The **Catalog**
tab shows every resource in a searchable, sortable table with areas, primary
sources, licenses, and source-review dates. It starts unfiltered in alphabetical
order, shows all matches without pagination, and supports shareable filters and
resource details. On small screens, the table scrolls horizontally.

## Run locally

Requires Node.js 22+. There are no third-party package dependencies.

```sh
npm test
npm start
# http://127.0.0.1:4173
```

`npm start` builds `dist/` and serves it on loopback. The server serves a built
snapshot; rebuild after editing source. Set `PORT` to choose another port.

```sh
node bin/cloudai.mjs search kubernetes
node bin/cloudai.mjs search --category linux --type skill
node bin/cloudai.mjs search --category datacenter
node bin/cloudai.mjs search --provider aws --category finops --json
node bin/cloudai.mjs search --collection kubernetes-oncall
node bin/cloudai.mjs show terraform
node bin/cloudai.mjs collections
node bin/cloudai.mjs config terraform,cloudflare-docs --client vscode
node bin/cloudai.mjs config grafana --client codex --output review.toml
node bin/cloudai.mjs export terraform-plan-review --output SKILL.md
```

Optionally run `npm link` in this checkout to expose the `cloudai` command
locally. **The package has not been published**; do not assume an npm package
with the same name is this project.

## Review before connecting

CLI output goes to stdout unless `--output` is supplied. Explicit file output
uses exclusive creation and owner-only permissions; existing files and symlinks
are refused. Parent directories must already exist. Web exports use preview
filenames. Neither interface merges active settings, installs catalog resources,
reads credentials, signs in, or starts an MCP server.

Supported MCP output formats:

| Client | Intended project file | Format |
|---|---|---|
| Claude Code | `.mcp.json` | JSON `mcpServers` |
| Cursor | `.cursor/mcp.json` | JSON `mcpServers` |
| VS Code / GitHub Copilot | `.vscode/mcp.json` | JSON `servers` |
| Codex | `.codex/config.toml` | TOML `mcp_servers` |

These are **configuration format adapters, not live-integration certifications**.
Review client-specific authentication and upstream requirements. Templates may
use unpinned package references from upstream examples: enabling them in a client
can download and execute third-party code. Pin reviewed versions/digests, use a
least-privilege identity, and never commit real tokens.

Some resources intentionally link to upstream setup rather than generating
incomplete authentication or unsafe default configurations. External skills are
not downloaded or repackaged; use the complete upstream bundles and licenses.
The incident commander is a Markdown agent brief, not a universal executable
agent configuration. Original runbooks are manual checklists, not permission
boundaries.

## Catalog and provenance

- `data/catalog.json`: original metadata, source URLs, licenses, source-check
  dates, prerequisites, permission implications, and collections.
- `lib/`: search, catalog validation, and shared configuration generation.
- `site/`: original static HTML/CSS/JavaScript website.
- `bin/cloudai.mjs`: offline, dependency-free CLI.
- `templates/`: original skills, agent briefs, and runbooks, readable and exportable.
- `test/`: catalog invariants, client formats, filtering, and CLI/file behavior.

Source checked means the primary source was inspected on the recorded date.
It is **not a security audit, execution test, trust rating, or freshness promise**.
The catalog is a maintained snapshot, not an automatically synchronized index.
No fake stars, download counters, or rankings are used.
The default view uses an explicit editorial `featuredOrder` to surface all AI
component types rather than putting every MCP ahead of skills and runbooks.

### AWS skills, not only MCPs

The catalog includes individual skills from the official AWS toolkit,
[zxkane/aws-skills](https://github.com/zxkane/aws-skills), and Awesome Copilot.
Filter by `--provider aws --type skill`, or use the website's **AWS skills**
shortcut. Official and community entries stay distinct, with source links,
licenses, companion-skill requirements, and account/write-impact caveats.
The AWS IaC and incident collections combine relevant skills with existing tools.

Coverage includes CDK, CloudFormation, SST, cost operations, serverless,
AgentCore, networking, IAM, Well-Architected review, Systems Manager, EFS,
S3 Files, and Lambda timeout investigation. This is a reviewed subset, not an
exhaustive AWS registry. The official toolkit remains one bundle entry alongside
its selected individual skills; mirrored plugin copies are not additional skills.
No upstream skill content is repackaged, installed, or executed.

### Broader infrastructure coverage and remaining gaps

The catalog also includes distribution-specific Linux triage, PostgreSQL query
guidance, container-image review, Azure deployment and health workflows, Packer
image builds, Terraform refactoring/import, and Google storage, maintenance,
database, and recovery skills. Filter with `--category storage` or
`--category recovery` for the new operational areas. The recovery collection
includes an original review runbook that separates backup success from tested
recoverability and measured RPO/RTO.

The **Virtualization & private cloud** filter now includes community
Proxmox and OpenStack MCPs and an original hypervisor incident runbook.
Ceph has an original health/capacity checklist, not a claimed MCP integration.
The network-device collection combines change-review guidance, NetBox, and a
community Arista EOS MCP. SimpleBackups has a hosted HTTP recipe with separate
OAuth sign-in; it does not install anything or authorize backup changes.

The homepage's **Datacenter** area groups ten subareas: hardware/remote
management, power/cooling, networks, SAN/NAS, virtualization/private cloud,
foundational services, backup/continuity, lifecycle/capacity, HPC/GPU, and
operational security. Each card opens a full-catalog collection and distinguishes
original review documents from MCP integrations. Seven original runbooks fill
the previously missing review areas; existing hypervisor, network-change, and
restore documents complete the set. Cross-cutting workflow tags remain intact.

Use `cloudai search --collection datacenter-hardware`, or
`cloudai search --collection datacenter-operations` for the complete desk.
Every subarea has review coverage, not complete executable integration coverage.
Physical work, electrical interventions, resets, wiping, and configuration
changes require separate qualified ownership and approved procedures.

Coverage is still partial: dedicated BMC/facilities/array/directory connectors,
VMware/Hyper-V/Nutanix integrations, scheduler/GPU tooling, broader network
vendors, additional backup products, vendor-specific recovery, and deeper
database incident response need review. Community integrations are not vendor-certified;
source verification is not live testing. A diagnosis runbook is not an
executable platform integration. The catalog does not claim completeness.

Discovery included [GitHub Agent Finder](https://agentfinder.github.com), web
search, and primary sources including [AWS Labs](https://github.com/awslabs/mcp),
[AWS](https://github.com/aws/agent-toolkit-for-aws),
[Microsoft](https://github.com/microsoft/mcp),
[Google](https://github.com/google/skills),
[HashiCorp](https://github.com/hashicorp/agent-skills),
[Grafana](https://github.com/grafana/mcp-grafana), and
[Cloudflare](https://github.com/cloudflare/mcp-server-cloudflare).
All per-resource sources are in the catalog.

## Contributing

Add a stable ID and original summary to the catalog, with a direct primary
source, the actual upstream license, the real review date, and explicit
authentication, data-access, and mutation caveats. Only add an MCP recipe after
checking the current upstream setup. Never include real credentials, assumed
read-only flags, or automatic approval lists. Collections reference existing
resource IDs. Run:

```sh
npm run check
```

Catalog validation runs in tests and on build. New original template paths must
be inside `templates/`. Add focused tests for new output formats or behavior.

## GitHub Pages or another static host

```sh
npm run build
# Upload dist/ to a static host.
```

Assets, catalog fetches, imports, and template links are relative, so the build
works at `/` or `/cloudai-templates/`. To check the project path locally:

```sh
BASE_PATH=/cloudai-templates/ PORT=4174 npm run preview
# http://127.0.0.1:4174/cloudai-templates/
```

The included `pages.yml` workflow is **manual-only**. After creating a GitHub
repository, enable Settings > Pages > GitHub Actions and dispatch the workflow.
This project does not create a repository, publish an npm package, or deploy
anything during local setup.

## Design and licenses

The visual direction takes inspiration from the restrained, terminal-oriented
[Kube Commander site](https://github.com/asancheza/kube-commander); the catalog
concept was informed by [Claude Code Templates](https://github.com/davila7/claude-code-templates)
and [aitmpl.com](https://www.aitmpl.com/). This implementation, copy, and original
templates were written for CloudAI rather than copying those projects.

CloudAI code and original templates are MIT-licensed. Linked resources retain
their own licenses or service terms, recorded in the catalog; this license does
not cover third-party code. Product names identify their respective projects.
CloudAI is independent and not affiliated with listed providers.

The self-hosted Inter variable font is distributed under the SIL Open Font
License 1.1; its copyright notice and license are in `site/Inter-LICENSE.txt`.
