export const types = ["skill", "mcp", "agent", "runbook", "toolkit"];
export const providers = ["agnostic", "onprem", "aws", "azure", "gcp", "cloudflare"];
export const categories = ["linux", "troubleshooting", "datacenter", "virtualization", "automation", "reliability", "storage", "recovery", "kubernetes", "iac", "observability", "finops", "networking", "security", "delivery", "databases"];

export function searchResources(resources, filters = {}) {
  const terms = (filters.query || "").toLowerCase().trim().split(/\s+/).filter(Boolean);
  return resources.filter(resource => {
    const text = [
      resource.id, resource.name, resource.description, resource.publisher,
      resource.type, ...resource.providers, ...resource.categories, ...resource.tags
    ].join(" ").toLowerCase();
    return terms.every(term => text.includes(term))
      && (!filters.type || resource.type === filters.type)
      && (!filters.provider || resource.providers.includes(filters.provider))
      && (!filters.category || resource.categories.includes(filters.category))
      && (!filters.configReady || Boolean(resource.mcp))
      && (!filters.ids || filters.ids.includes(resource.id));
  }).sort((a, b) => {
    if (filters.sort === "name") return a.name.localeCompare(b.name);
    if (filters.sort === "type") return a.type.localeCompare(b.type) || a.name.localeCompare(b.name);
    return (a.featuredOrder ?? Number.MAX_SAFE_INTEGER) - (b.featuredOrder ?? Number.MAX_SAFE_INTEGER);
  });
}

export function validateCatalog(catalog) {
  const fail = message => { throw new Error(`Invalid catalog: ${message}`); };
  if (!Array.isArray(catalog.resources) || !catalog.resources.length) fail("resources are required");
  if (!Array.isArray(catalog.collections)) fail("collections are required");
  const ids = new Set();
  const featuredOrders = new Set();
  for (const resource of catalog.resources) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(resource.id)) fail(`invalid ID ${resource.id}`);
    if (ids.has(resource.id)) fail(`duplicate ID ${resource.id}`);
    ids.add(resource.id);
    if (resource.featuredOrder !== undefined) {
      if (!Number.isSafeInteger(resource.featuredOrder) || resource.featuredOrder < 0
        || featuredOrders.has(resource.featuredOrder)) fail(`${resource.id}: invalid or duplicate featured order`);
      featuredOrders.add(resource.featuredOrder);
    }
    for (const key of ["name", "description", "publisher", "license", "permissions", "requirements", "notes"]) {
      if (typeof resource[key] !== "string" || !resource[key].trim()) fail(`${resource.id}: missing ${key}`);
    }
    if (!types.includes(resource.type)) fail(`${resource.id}: unknown type`);
    if (!["vendor", "project", "original"].includes(resource.origin)) fail(`${resource.id}: unknown origin`);
    for (const [key, values] of [["providers", providers], ["categories", categories]]) {
      if (!Array.isArray(resource[key]) || !resource[key].length || resource[key].some(value => !values.includes(value))) {
        fail(`${resource.id}: invalid ${key}`);
      }
    }
    if (!Array.isArray(resource.tags) || resource.tags.some(tag => typeof tag !== "string")) fail(`${resource.id}: invalid tags`);
    const date = new Date(resource.checkedAt);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(resource.checkedAt) || !Number.isFinite(date.valueOf())
      || date.toISOString().slice(0, 10) !== resource.checkedAt) fail(`${resource.id}: invalid review date`);
    if (resource.origin === "original") {
      if (!/^templates\/[a-z0-9-]+\.md$/.test(resource.contentPath)) fail(`${resource.id}: invalid content path`);
    } else {
      let url;
      try { url = new URL(resource.source); } catch { fail(`${resource.id}: invalid source URL`); }
      if (url.protocol !== "https:") fail(`${resource.id}: source must use HTTPS`);
    }
    if (resource.mcp) {
      if (resource.type !== "mcp") fail(`${resource.id}: only MCPs may have a config recipe`);
      const recipe = resource.mcp;
      if (recipe.transport === "stdio") {
        if (typeof recipe.command !== "string" || !recipe.command
          || !Array.isArray(recipe.args) || recipe.args.some(arg => typeof arg !== "string")) {
          fail(`${resource.id}: invalid stdio recipe`);
        }
        if (recipe.env && (typeof recipe.env !== "object" || Array.isArray(recipe.env)
          || Object.values(recipe.env).some(value => typeof value !== "string"))) fail(`${resource.id}: invalid environment`);
      } else if (recipe.transport === "http") {
        let url;
        try { url = new URL(recipe.url); } catch { fail(`${resource.id}: invalid MCP URL`); }
        if (url.protocol !== "https:") fail(`${resource.id}: remote MCP must use HTTPS`);
      } else fail(`${resource.id}: unsupported transport`);
    }
  }
  const collectionIds = new Set();
  for (const collection of catalog.collections) {
    if (!/^[a-z0-9-]+$/.test(collection.id) || collectionIds.has(collection.id)) fail("invalid collection ID");
    collectionIds.add(collection.id);
    if (!collection.name || !collection.description || !Array.isArray(collection.resources)
      || !collection.resources.length || new Set(collection.resources).size !== collection.resources.length
      || collection.resources.some(id => !ids.has(id))) fail(`${collection.id}: invalid collection`);
  }
  return catalog;
}
