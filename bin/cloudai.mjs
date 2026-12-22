#!/usr/bin/env node
import { readFile, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { searchResources, validateCatalog, types, providers, categories } from "../lib/catalog.js";
import { generateConfig, clients } from "../lib/config.js";

const help = `cloudai - AI tooling for DevOps, SRE and infrastructure (offline catalog)

  cloudai search [terms] [--provider aws] [--type mcp] [--category finops]
  cloudai search --category linux --type skill
  cloudai search --category datacenter
  cloudai show <id> [--json]
  cloudai collections [--json]
  cloudai config <id[,id...]> [--client claude|cursor|vscode|codex] [--output file]
  cloudai export <original-template-id> [--output file]

Search also supports --collection <id>, --config-ready, and --json.
Config and export print to stdout unless --output is explicitly supplied.
Existing files are NEVER overwritten. Parent directories must already exist.
No packages are installed, credentials read, or MCP servers started.
Recipes may resolve unpinned packages when YOU enable them in a client.
`;

async function output(content, file) {
  if (!file) return process.stdout.write(content);
  await writeFile(file, content, { flag: "wx", mode: 0o600 });
  process.stderr.write(`Created ${file}. Review before use; no client configuration was merged.\n`);
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      help: { type: "boolean", short: "h" },
      json: { type: "boolean" },
      "config-ready": { type: "boolean" },
      provider: { type: "string" }, type: { type: "string" }, category: { type: "string" },
      collection: { type: "string" }, client: { type: "string" }, output: { type: "string" }
    }
  });
  if (values.help || !positionals.length) return process.stdout.write(help);
  const [command, ...args] = positionals;
  const allowed = {
    search: ["provider", "type", "category", "collection", "config-ready", "json"],
    show: ["json"], collections: ["json"], config: ["client", "output"], export: ["output"]
  };
  if (!Object.hasOwn(allowed, command)) throw new Error(`Unknown command "${command}". Run cloudai --help.`);
  for (const key of Object.keys(values)) {
    if (!allowed[command].includes(key)) throw new Error(`--${key} is not valid for ${command}.`);
  }
  const catalog = validateCatalog(JSON.parse(await readFile(new URL("../data/catalog.json", import.meta.url), "utf8")));
  const find = id => {
    const resource = catalog.resources.find(item => item.id === id);
    if (!resource) throw new Error(`Unknown resource "${id}". Run cloudai search.`);
    return resource;
  };
  if (command === "search") {
    for (const [key, options] of [["type", types], ["provider", providers], ["category", categories]]) {
      if (values[key] && !options.includes(values[key])) throw new Error(`Unknown ${key} "${values[key]}". Choose ${options.join(", ")}.`);
    }
    const collection = values.collection && catalog.collections.find(item => item.id === values.collection);
    if (values.collection && !collection) throw new Error(`Unknown collection "${values.collection}".`);
    const result = searchResources(catalog.resources, {
      ...values, query: args.join(" "), configReady: values["config-ready"], ids: collection?.resources
    });
    if (values.json) return output(JSON.stringify(result, null, 2) + "\n");
    return output(result.length
      ? result.map(resource => `${resource.id.padEnd(27)} ${resource.type.padEnd(8)} ${resource.name}`).join("\n") + `\n\n${result.length} resources. Use "cloudai show <id>" for source and permissions.\n`
      : "No matching resources. Try fewer filters.\n");
  }
  if (command === "collections") {
    if (args.length) throw new Error("collections takes no positional arguments.");
    return output(values.json ? JSON.stringify(catalog.collections, null, 2) + "\n"
      : catalog.collections.map(item => `${item.id.padEnd(24)} ${item.name} (${item.resources.length})`).join("\n") + "\n");
  }
  if (args.length !== 1) throw new Error(`${command} requires exactly one ${command === "config" ? "comma-separated list of resource IDs" : "resource ID"}.`);
  if (command === "config") {
    const resources = args[0].split(",").map(find);
    const client = values.client || "claude";
    const config = generateConfig(resources, client);
    process.stderr.write(`Review-only ${clients[client].label} configuration. Intended location: ${clients[client].filename}.\n`);
    process.stderr.write("Not integration-tested against your services. Keep credentials out of version control; pin package versions before production use.\n");
    for (const resource of resources) process.stderr.write(`${resource.name}: ${resource.permissions}\n`);
    return output(config, values.output);
  }
  const resource = find(args[0]);
  if (command === "export") {
    if (!resource.contentPath) throw new Error(`${resource.id} is an upstream resource; follow ${resource.source}. No third-party content is downloaded.`);
    return output(await readFile(new URL(`../${resource.contentPath}`, import.meta.url), "utf8"), values.output);
  }
  return output(values.json ? JSON.stringify(resource, null, 2) + "\n" : [
    resource.name, `${resource.type} | ${resource.publisher} | ${resource.license}`, "",
    resource.description, "", `Source: ${resource.source || resource.contentPath}`,
    `Source checked: ${resource.checkedAt} (not an execution audit)`,
    `Requirements: ${resource.requirements}`, `Permissions: ${resource.permissions}`,
    `Notes: ${resource.notes}`, "", resource.mcp ? `Preview config: cloudai config ${resource.id}` : "Setup: follow the source documentation."
  ].join("\n") + "\n");
}

main().catch(error => {
  process.stderr.write(`cloudai: ${error.message}\n`);
  process.exitCode = 1;
});
