import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { searchResources, validateCatalog } from "../lib/catalog.js";
import { generateConfig, clients } from "../lib/config.js";

const catalog = JSON.parse(await readFile(new URL("../data/catalog.json", import.meta.url), "utf8"));
const get = id => catalog.resources.find(resource => resource.id === id);

test("catalog provenance, recipes, and collection references are valid", async () => {
  assert.equal(validateCatalog(catalog), catalog);
  for (const resource of catalog.resources.filter(item => item.contentPath)) {
    const text = await readFile(new URL(`../${resource.contentPath}`, import.meta.url), "utf8");
    assert.ok(text.length > 200, resource.id);
  }
});

test("search intersects terms, provider, resource type, and workflow", () => {
  assert.deepEqual(searchResources(catalog.resources, {
    query: "  AWS   pricing ", type: "mcp", provider: "aws", category: "finops"
  }).map(item => item.id), ["aws-pricing"]);
  assert.equal(searchResources(catalog.resources, { query: "gke", provider: "azure" }).length, 0);
});

test("collection and config-ready filters never include link-only skills", () => {
  const collection = catalog.collections.find(item => item.id === "infrastructure-review");
  assert.deepEqual(searchResources(catalog.resources, { ids: collection.resources, configReady: true }).map(item => item.id), ["terraform"]);
});

test("AWS skills are discoverable by operational task without becoming MCP recipes", () => {
  for (const [query, category, id] of [
    ["sst", "iac", "aws-sst-community"],
    ["efs", "troubleshooting", "aws-efs-troubleshooting"],
    ["lambda timeout", "observability", "aws-lambda-timeouts"],
    ["agentcore", "delivery", "aws-agentcore-community"]
  ]) {
    const filters = { query, category, provider: "aws", type: "skill" };
    assert.deepEqual(searchResources(catalog.resources, filters).map(resource => resource.id), [id]);
    assert.deepEqual(searchResources(catalog.resources, { ...filters, configReady: true }), []);
  }
  for (const collectionId of ["aws-iac-skills", "aws-troubleshooting", "finops"]) {
    const collection = catalog.collections.find(item => item.id === collectionId);
    const skills = searchResources(catalog.resources, { ids: collection.resources, provider: "aws", type: "skill" });
    assert.ok(skills.some(resource => resource.origin === "vendor"), collectionId);
    assert.ok(skills.every(resource => !resource.mcp && resource.source.includes("/skills/")), collectionId);
  }
});

test("storage, recovery, and non-AWS operations are independently discoverable", () => {
  for (const [filters, id] of [
    [{ provider: "gcp", category: "recovery", query: "gke" }, "gke-backup-dr"],
    [{ provider: "gcp", category: "storage", query: "troubleshooting" }, "gke-storage-troubleshooting"],
    [{ provider: "azure", category: "troubleshooting", query: "health" }, "azure-resource-health"],
    [{ provider: "onprem", category: "linux", query: "centos" }, "centos-linux-triage"],
    [{ category: "databases", query: "postgresql query" }, "postgresql-optimization"]
  ]) {
    assert.deepEqual(searchResources(catalog.resources, filters).map(resource => resource.id), [id]);
    assert.deepEqual(searchResources(catalog.resources, { ...filters, configReady: true }), []);
  }
  const collection = catalog.collections.find(item => item.id === "recovery-readiness");
  const resources = searchResources(catalog.resources, { ids: collection.resources });
  assert.ok(resources.some(resource => resource.id === "restore-readiness" && resource.type === "runbook"));
  assert.ok(resources.some(resource => resource.id === "gke-backup-dr" && resource.origin === "vendor"));
});

test("private-cloud integrations and manual runbooks preserve distinct configuration behavior", () => {
  const resources = searchResources(catalog.resources, { provider: "onprem", category: "virtualization" });
  assert.deepEqual(resources.map(resource => resource.id).sort(),
    ["openstack-mcp", "proxmox-mcp", "virtualization-triage"]);
  assert.deepEqual(searchResources(catalog.resources,
    { provider: "onprem", category: "virtualization", configReady: true }), []);
  const network = searchResources(catalog.resources, { query: "arista", category: "networking" });
  assert.deepEqual(network.map(resource => resource.id), ["arista-eos-mcp"]);
  const backup = searchResources(catalog.resources, { query: "simplebackups", category: "recovery", configReady: true });
  assert.deepEqual(backup.map(resource => resource.id), ["simplebackups"]);
  for (const client of ["claude", "cursor", "vscode"]) {
    const config = JSON.parse(generateConfig(backup, client));
    const servers = config[client === "vscode" ? "servers" : "mcpServers"];
    assert.deepEqual(Object.keys(servers), ["simplebackups"]);
    assert.equal(servers.simplebackups.url, "https://mcp.simplebackups.ai/mcp");
    assert.equal(servers.simplebackups.env, undefined);
  }
});

test("all ten datacenter subareas retain real review resources and transverse discovery", () => {
  const subareas = catalog.collections.filter(collection => collection.id.startsWith("datacenter-")
    && collection.id !== "datacenter-operations");
  assert.deepEqual(subareas.map(collection => collection.id).sort(), [
    "datacenter-facilities", "datacenter-hardware", "datacenter-hpc", "datacenter-lifecycle",
    "datacenter-networks", "datacenter-recovery", "datacenter-security", "datacenter-services",
    "datacenter-storage", "datacenter-virtualization"
  ]);
  const desk = catalog.collections.find(collection => collection.id === "datacenter-operations");
  for (const subarea of subareas) {
    const resources = searchResources(catalog.resources, { ids: subarea.resources, category: "datacenter" });
    assert.equal(resources.length, subarea.resources.length, subarea.id);
    assert.ok(resources.some(resource => resource.origin === "original" && resource.contentPath), subarea.id);
    assert.ok(resources.every(resource => desk.resources.includes(resource.id)), subarea.id);
    assert.ok(resources.filter(resource => resource.origin === "original").every(resource => !resource.mcp), subarea.id);
  }
  for (const [id, category] of [
    ["san-nas-triage", "storage"], ["restore-readiness", "recovery"],
    ["network-change-review", "networking"], ["datacenter-access-review", "security"]
  ]) {
    assert.ok(searchResources(catalog.resources, { category, ids: desk.resources })
      .some(resource => resource.id === id));
  }
});

test("the first catalog page exposes all AI component types, beginning with a readable skill", () => {
  const firstPage = searchResources(catalog.resources).slice(0, 12);
  assert.equal(firstPage[0].id, "linux-performance");
  assert.deepEqual([...new Set(firstPage.map(resource => resource.type))].sort(), ["agent", "mcp", "runbook", "skill", "toolkit"]);
  for (const category of ["linux", "datacenter", "troubleshooting"]) {
    assert.ok(firstPage.some(resource => resource.categories.includes(category)), category);
  }
  assert.ok(firstPage.some(resource => resource.type === "skill" && resource.providers.includes("aws")));
});

test("review sorting includes all matches and preserves the curated catalog order", () => {
  const originalIds = catalog.resources.map(resource => resource.id);
  const alphabetical = searchResources(catalog.resources, { sort: "name" });
  assert.equal(alphabetical.length, catalog.resources.length);
  assert.deepEqual(alphabetical.map(resource => resource.name),
    catalog.resources.map(resource => resource.name).sort((a, b) => a.localeCompare(b)));
  assert.deepEqual(searchResources(catalog.resources, { sort: "type" }).map(resource => resource.type),
    catalog.resources.map(resource => resource.type).sort());
  const filtered = searchResources(catalog.resources, { type: "skill", category: "linux", sort: "type" });
  assert.ok(filtered.length > 1);
  assert.ok(filtered.every(resource => resource.type === "skill" && resource.categories.includes("linux")));
  assert.deepEqual(filtered.map(resource => resource.name),
    filtered.map(resource => resource.name).sort((a, b) => a.localeCompare(b)));
  assert.deepEqual(catalog.resources.map(resource => resource.id), originalIds);
  assert.equal(searchResources(catalog.resources)[0].id, "linux-performance");
});

test("catalog validation rejects duplicate IDs, broken references, unsafe paths, and invalid recipes", () => {
  for (const mutate of [
    copy => copy.resources.push(copy.resources[0]),
    copy => copy.collections[0].resources.push("missing"),
    copy => { copy.resources.find(item => item.contentPath).contentPath = "../private.md"; },
    copy => { copy.resources[0].source = "javascript:alert(1)"; },
    copy => { copy.resources[0].mcp.args = "shell command"; },
    copy => { copy.resources[0].checkedAt = "2026-02-31"; },
    copy => { copy.resources[0].featuredOrder = copy.resources[1].featuredOrder; }
  ]) {
    const copy = structuredClone(catalog);
    mutate(copy);
    assert.throws(() => validateCatalog(copy), /Invalid catalog/);
  }
});

test("JSON adapters use the right client roots and transport fields", () => {
  for (const client of ["claude", "cursor", "vscode"]) {
    const config = JSON.parse(generateConfig([get("terraform"), get("cloudflare-docs")], client));
    const root = client === "vscode" ? "servers" : "mcpServers";
    assert.deepEqual(Object.keys(config), [root]);
    assert.deepEqual(config[root].terraform.args, ["run", "-i", "--rm", "hashicorp/terraform-mcp-server:1.5.0"]);
    assert.equal(config[root]["cloudflare-docs"].url, "https://docs.mcp.cloudflare.com/mcp");
    assert.equal(config[root].terraform.type, client === "cursor" ? undefined : "stdio");
    assert.equal(config[root]["cloudflare-docs"].type, client === "cursor" ? undefined : "http");
  }
});

test("Codex preserves stdio arguments, literal environment placeholders, and remote URLs", () => {
  const config = generateConfig([get("grafana"), get("cloudflare-docs")], "codex");
  assert.match(config, /\[mcp_servers\."grafana"\]\ncommand = "uvx"\nargs = \["mcp-grafana"\]/);
  assert.match(config, /\[mcp_servers\."grafana"\.env\]/);
  assert.match(config, /"GRAFANA_SERVICE_ACCOUNT_TOKEN" = "REPLACE_WITH_SCOPED_TOKEN"/);
  assert.match(config, /\[mcp_servers\."cloudflare-docs"\]\nurl = "https:\/\/docs\.mcp\.cloudflare\.com\/mcp"/);
  assert.doesNotMatch(config, /mcpServers/);
});

test("all recipes export to all supported formats without changing catalog data", () => {
  const before = JSON.stringify(catalog);
  const recipes = catalog.resources.filter(resource => resource.mcp);
  for (const client of Object.keys(clients)) {
    const config = generateConfig(recipes, client);
    assert.ok(config.endsWith("\n"));
    if (client !== "codex") {
      const servers = JSON.parse(config)[client === "vscode" ? "servers" : "mcpServers"];
      assert.equal(Object.keys(servers).length, recipes.length);
    }
  }
  assert.equal(JSON.stringify(catalog), before);
});

test("configuration generation fails explicitly for unsupported or ambiguous requests", () => {
  assert.throws(() => generateConfig([], "claude"), /at least one/);
  assert.throws(() => generateConfig([get("terraform-style")]), /no configuration recipe/);
  assert.throws(() => generateConfig([get("terraform")], "unknown"), /Unknown client/);
  assert.throws(() => generateConfig([get("terraform"), get("terraform")]), /Duplicate/);
  assert.throws(() => generateConfig([get("terraform")], "toString"), /Unknown client/);
});
