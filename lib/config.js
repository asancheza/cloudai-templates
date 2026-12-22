export const clients = {
  claude: { label: "Claude Code", filename: ".mcp.json" },
  cursor: { label: "Cursor", filename: ".cursor/mcp.json" },
  vscode: { label: "VS Code / Copilot", filename: ".vscode/mcp.json" },
  codex: { label: "Codex", filename: ".codex/config.toml" }
};

export function generateConfig(resources, client = "claude") {
  if (!Object.hasOwn(clients, client)) throw new Error(`Unknown client "${client}". Choose ${Object.keys(clients).join(", ")}.`);
  if (!resources.length) throw new Error("Select at least one MCP server.");
  if (new Set(resources.map(resource => resource.id)).size !== resources.length) throw new Error("Duplicate resource IDs.");
  for (const resource of resources) {
    if (!resource.mcp) throw new Error(`${resource.id} has no configuration recipe. Read its upstream setup guide.`);
  }
  if (client === "codex") {
    return resources.map(({ id, mcp }) => {
      const lines = [`[mcp_servers.${JSON.stringify(id)}]`];
      if (mcp.transport === "http") lines.push(`url = ${JSON.stringify(mcp.url)}`);
      else {
        lines.push(`command = ${JSON.stringify(mcp.command)}`, `args = ${JSON.stringify(mcp.args)}`);
        if (mcp.env && Object.keys(mcp.env).length) {
          lines.push("", `[mcp_servers.${JSON.stringify(id)}.env]`);
          for (const [key, value] of Object.entries(mcp.env)) lines.push(`${JSON.stringify(key)} = ${JSON.stringify(value)}`);
        }
      }
      return lines.join("\n");
    }).join("\n\n") + "\n";
  }
  const servers = {};
  for (const { id, mcp } of resources) {
    const server = mcp.transport === "http"
      ? { ...(client !== "cursor" ? { type: "http" } : {}), url: mcp.url }
      : { ...(client !== "cursor" ? { type: "stdio" } : {}), command: mcp.command, args: [...mcp.args], ...(mcp.env ? { env: { ...mcp.env } } : {}) };
    servers[id] = server;
  }
  return JSON.stringify({ [client === "vscode" ? "servers" : "mcpServers"]: servers }, null, 2) + "\n";
}
