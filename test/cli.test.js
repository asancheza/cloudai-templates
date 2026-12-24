import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, readdir, rm, stat, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("../bin/cloudai.mjs", import.meta.url));
const run = (args, cwd) => spawnSync(process.execPath, [cli, ...args], { encoding: "utf8", cwd });
async function fixture(t) {
  const directory = await mkdtemp(join(tmpdir(), "cloudai-test-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  return directory;
}

test("CLI works outside the checkout and default config writes no files", async t => {
  const directory = await fixture(t);
  const result = run(["config", "terraform,cloudflare-docs", "--client", "vscode"], directory);
  assert.equal(result.status, 0, result.stderr);
  assert.ok(JSON.parse(result.stdout).servers.terraform);
  assert.match(result.stderr, /Review-only/);
  assert.deepEqual(await readdir(directory), []);
});

test("CLI search returns machine-readable filtered resources and handles zero results", () => {
  const found = run(["search", "--provider", "aws", "--category", "finops", "--json"]);
  assert.equal(found.status, 0, found.stderr);
  assert.deepEqual(JSON.parse(found.stdout).map(resource => resource.id).sort(),
    ["aws-billing", "aws-billing-skill", "aws-cost-operations-community", "aws-pricing", "aws-well-architected-skill"]);
  const skills = run(["search", "--provider", "aws", "--category", "finops", "--type", "skill", "--json"]);
  assert.equal(skills.status, 0, skills.stderr);
  assert.deepEqual(JSON.parse(skills.stdout).map(resource => resource.id).sort(),
    ["aws-billing-skill", "aws-cost-operations-community", "aws-well-architected-skill"]);
  const empty = run(["search", "no-such-resource-xyz", "--json"]);
  assert.equal(empty.status, 0);
  assert.deepEqual(JSON.parse(empty.stdout), []);
});

test("CLI collection filter is applied with config readiness", () => {
  const result = run(["search", "--collection", "infrastructure-review", "--config-ready", "--json"]);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout).map(item => item.id), ["terraform"]);
});

test("CLI rejects typos, irrelevant options, unsupported resources, and duplicate selections", () => {
  for (const args of [
    ["search", "--provider", "awz"], ["search", "--collection", "missing"],
    ["config", "aws-iam"], ["config", "terraform,terraform"], ["config", "terraform", "--client", "missing"],
    ["config", "terraform", "--json"], ["export", "aws-docs"],
    ["show", "missing"], ["show", "terraform", "extra"], ["collections", "extra"],
    ["search", "--typo"], ["toString"]
  ]) {
    const result = run(args);
    assert.notEqual(result.status, 0, args.join(" "));
    assert.match(result.stderr, /^cloudai:/);
    assert.equal(result.stdout, "");
  }
});

test("explicit output creates private files and refuses to overwrite", async t => {
  const directory = await fixture(t);
  const path = join(directory, "preview.json");
  const created = run(["config", "terraform", "--output", path]);
  assert.equal(created.status, 0, created.stderr);
  const original = await readFile(path, "utf8");
  assert.ok(JSON.parse(original).mcpServers.terraform);
  if (process.platform !== "win32") assert.equal((await stat(path)).mode & 0o777, 0o600);
  const refused = run(["config", "grafana", "--output", path]);
  assert.notEqual(refused.status, 0);
  assert.match(refused.stderr, /EEXIST/);
  assert.equal(await readFile(path, "utf8"), original);
});

test("output refuses symlinks and missing parents without modifying targets", async t => {
  const directory = await fixture(t);
  const target = join(directory, "existing.txt");
  const link = join(directory, "link.json");
  await writeFile(target, "keep me");
  await symlink(target, link);
  assert.notEqual(run(["config", "terraform", "--output", link]).status, 0);
  assert.equal(await readFile(target, "utf8"), "keep me");
  assert.notEqual(run(["config", "terraform", "--output", join(directory, "missing", "config.json")]).status, 0);
});

test("original template export preserves complete content", async t => {
  const directory = await fixture(t);
  const result = run(["export", "terraform-plan-review"], directory);
  assert.equal(result.status, 0, result.stderr);
  const original = await readFile(new URL("../templates/terraform-plan-review.md", import.meta.url), "utf8");
  assert.equal(result.stdout, original);
  assert.deepEqual(await readdir(directory), []);
});
