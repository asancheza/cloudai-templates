import { searchResources, validateCatalog, providers, categories, types } from "./lib/catalog.js";
import { generateConfig, clients } from "./lib/config.js";

const $ = selector => document.querySelector(selector);
const escape = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const providerLabels = { aws: "AWS", azure: "Azure", gcp: "Google Cloud", cloudflare: "Cloudflare", agnostic: "Cross-platform", onprem: "On-prem / datacenter" };
const categoryLabels = { linux: "Linux & systemd", troubleshooting: "Troubleshooting", datacenter: "Datacenter & bare metal", virtualization: "Virtualization & private cloud", automation: "Ansible & automation", reliability: "SRE & reliability", storage: "Storage & volumes", recovery: "Backup & recovery", kubernetes: "Kubernetes", iac: "Infrastructure as code", observability: "Observability", finops: "FinOps & costs", networking: "Networking", security: "Security & identity", delivery: "CI/CD & GitOps", databases: "Databases" };
const typeLabels = { mcp: "MCP servers", skill: "Skills", agent: "Agents", runbook: "Runbooks", toolkit: "Toolkits" };
const typeBadges = { mcp: "MCP", skill: "SKILL", agent: "AGENT BRIEF", runbook: "RUNBOOK", toolkit: "TOOLKIT" };
const componentInfo = {
  skill: ["Reusable operational expertise", "Prompt with context, not guesswork.", "✳"],
  mcp: ["Connect your AI to your stack", "Real tools. Explicit permissions.", "⌘"],
  agent: ["Focused investigation briefs", "A role, a scope, and a handoff.", "◇"],
  runbook: ["Repeatable operational steps", "Read-first workflows for your shift.", "≡"],
  toolkit: ["Provider-curated building blocks", "Skills and integrations, together.", "{ }"]
};
const originLabels = { vendor: "Vendor-maintained", project: "Project-maintained", original: "CloudAI original" };
const symbols = { linux: ">_", troubleshooting: "?", datacenter: "▤", virtualization: "◇", automation: "⚙", reliability: "↗", storage: "▤", recovery: "⤴", kubernetes: "⎈", iac: "{ }", observability: "↗", finops: "$", networking: "⌘", security: "◇", delivery: "⤴", databases: "▤" };
const reviewMode = document.body.dataset.page === "catalog";
const defaultSort = reviewMode ? "name" : "curated";
const state = { query: "", type: "", provider: "", category: "", collection: "", configReady: false, sort: defaultSort, limit: 12, detailId: "" };
let catalog;
const selected = new Set();
let toastTimer;

function toast(message) {
  clearTimeout(toastTimer);
  $("#toast").textContent = message;
  $("#toast").hidden = false;
  toastTimer = setTimeout(() => { $("#toast").hidden = true; }, 5500);
}

function syncURL() {
  const url = new URL(location.href);
  for (const key of ["q", "type", "provider", "category", "collection", "ready", "sort", "resource"]) url.searchParams.delete(key);
  for (const [key, value] of Object.entries({
    q: state.query, type: state.type, provider: state.provider, category: state.category,
    collection: state.collection, ready: state.configReady ? "1" : "", sort: state.sort !== defaultSort ? state.sort : "",
    resource: state.detailId
  })) if (value) url.searchParams.set(key, value);
  history.replaceState(null, "", url);
}

function loadURL() {
  const params = new URLSearchParams(location.search);
  state.query = params.get("q") || "";
  const filters = {
    type: types, provider: providers, category: categories,
    collection: catalog.collections.map(item => item.id), sort: ["curated", "name", "type"]
  };
  for (const [key, options] of Object.entries(filters)) {
    const value = params.get(key);
    if (value && options.includes(value)) state[key] = value;
    else if (value) toast(`Unknown ${key} filter ignored.`);
  }
  state.configReady = params.get("ready") === "1";
  $("#search").value = state.query;
  $("#sort").value = state.sort;
  $("#config-ready").checked = state.configReady;
}

function resourceIcon(resource) {
  const glyph = resource.id === "terraform" || resource.id.startsWith("terraform-") ? "{ }"
    : resource.id === "grafana" ? "↗" : symbols[resource.categories[0]];
  return `<span class="resource-icon" data-tone="${escape(resource.providers[0])}" aria-hidden="true">${glyph}</span>`;
}

function renderFilters() {
  const button = (key, value, label, glyph, count) => `<button class="filter-button" data-filter="${key}" data-value="${value}" aria-pressed="${state[key] === value}"><span aria-hidden="true">${glyph}</span>${label}<span class="filter-count">${count}</span></button>`;
  $("#provider-filters").innerHTML = button("provider", "", "All platforms", "◎", catalog.resources.length)
    + providers.map(provider => button("provider", provider, providerLabels[provider], { aws: "a", azure: "A", gcp: "G", cloudflare: "C", agnostic: "◇", onprem: "▤" }[provider], catalog.resources.filter(resource => resource.providers.includes(provider)).length)).join("");
  $("#category-filters").innerHTML = button("category", "", "All workflows", "▦", catalog.resources.length)
    + categories.map(category => button("category", category, categoryLabels[category], symbols[category], catalog.resources.filter(resource => resource.categories.includes(category)).length)).join("");
  $("#type-filters").innerHTML = [["", "All resources"], ...types.map(type => [type, typeLabels[type]])]
    .map(([type, label]) => `<button class="type-button" data-filter="type" data-value="${type}" aria-pressed="${state.type === type}">${label}<span>${type ? catalog.resources.filter(resource => resource.type === type).length : catalog.resources.length}</span></button>`).join("");
  if ($("#component-types")) $("#component-types").innerHTML = types.map(type => {
    const [title, description, glyph] = componentInfo[type];
    const count = catalog.resources.filter(resource => resource.type === type).length;
    return `<button class="component-card" data-browse-type="${type}"><span class="component-icon" aria-hidden="true">${glyph}</span><strong>${typeLabels[type]}<span>${count}</span></strong><span>${title}</span><small>${description}</small><span class="component-arrow" aria-hidden="true">↗</span></button>`;
  }).join("");
}

function resourceTable(resources) {
  return `<table class="catalog-table">
    <caption class="sr-only">All matching resources, with their type, areas, primary source, license, and source-review date.</caption>
    <thead><tr><th scope="col">Resource</th><th scope="col">Type</th><th scope="col">Areas</th><th scope="col">Source</th><th scope="col">License</th><th scope="col">Source checked</th></tr></thead>
    <tbody>${resources.map(resource => `<tr data-id="${resource.id}">
      <th scope="row"><button class="card-title" data-resource="${resource.id}">${escape(resource.name)}</button><p>${escape(resource.description)}</p><div class="table-actions"><button class="card-details" data-resource="${resource.id}" aria-label="View ${escape(resource.name)} details">View details ↗</button>${resource.mcp ? `<button class="card-add" data-add="${resource.id}" aria-pressed="${selected.has(resource.id)}" aria-label="${selected.has(resource.id) ? "Remove" : "Add"} ${escape(resource.name)} ${selected.has(resource.id) ? "from" : "to"} configuration">${selected.has(resource.id) ? "✓ Added" : "+ Add"}</button>` : ""}</div></th>
      <td><span class="type-badge" data-kind="${resource.type}">${typeBadges[resource.type]}</span></td>
      <td><div class="table-areas">${resource.categories.map(category => `<span>${escape(categoryLabels[category])}</span>`).join("")}</div></td>
      <td><a class="table-source" href="${escape(resource.source || `./${resource.contentPath}`)}" ${resource.source ? 'target="_blank" rel="noopener noreferrer"' : ""}>${escape(resource.publisher)} ↗</a><small>${escape(originLabels[resource.origin])}</small></td>
      <td>${escape(resource.license)}</td>
      <td><time datetime="${resource.checkedAt}">${resource.checkedAt}</time></td>
    </tr>`).join("")}</tbody>
  </table>`;
}

function renderCatalog() {
  const collection = catalog.collections.find(item => item.id === state.collection);
  const result = searchResources(catalog.resources, { ...state, ids: collection?.resources });
  const shown = reviewMode ? result : result.slice(0, state.limit);
  $("#result-count").textContent = shown.length < result.length
    ? `Showing ${shown.length} of ${result.length} resources`
    : `${result.length} resource${result.length === 1 ? "" : "s"}`;
  $("#clear-collection").hidden = !collection;
  $("#clear-collection").textContent = collection ? `${collection.name} ×` : "";
  $("#clear-collection").setAttribute("aria-label", collection ? `Clear ${collection.name} collection filter` : "Clear collection filter");
  $("#resources").innerHTML = result.length ? reviewMode ? resourceTable(shown) : shown.map(resource => `
    <article class="resource-card" data-id="${resource.id}">
      <div class="card-top">${resourceIcon(resource)}<span class="type-badge" data-kind="${resource.type}">${typeBadges[resource.type]}</span></div>
      <h3><button class="card-title" data-resource="${resource.id}">${escape(resource.name)}</button></h3>
      <div class="publisher"><span class="publisher-check" aria-hidden="true">◇</span>${escape(resource.publisher)}<span class="sr-only">, ${originLabels[resource.origin]}</span></div>
      <p class="card-description">${escape(resource.description)}</p>
      <div class="tags">${resource.categories.slice(0, 2).map(category => `<span class="tag">${escape(categoryLabels[category])}</span>`).join("")}</div>
      <div class="card-bottom"><button class="card-details" data-resource="${resource.id}" aria-label="View ${escape(resource.name)} details">${resource.type === "skill" ? "Read skill" : resource.type === "agent" ? "Read agent brief" : resource.type === "runbook" ? "Read runbook" : "View details"} ↗</button>${resource.mcp
        ? `<button class="card-add" data-add="${resource.id}" aria-pressed="${selected.has(resource.id)}" aria-label="${selected.has(resource.id) ? "Remove" : "Add"} ${escape(resource.name)} ${selected.has(resource.id) ? "from" : "to"} configuration">${selected.has(resource.id) ? "✓ Added" : "+ Add"}</button>`
        : `<span class="upstream-label">${resource.contentPath ? "LOCAL TEMPLATE" : "UPSTREAM SETUP"}</span>`}</div>
    </article>`).join("") : `<div class="empty-state"><strong>No tools in this orbit.</strong>Try another search or remove a filter.<button class="button secondary" data-reset>Clear all filters</button></div>`;
  if (shown.length < result.length) {
    $("#resources").insertAdjacentHTML("beforeend", `<button class="button secondary load-more" id="load-more">Show more resources <span aria-hidden="true">↓</span></button>`);
  }
  $("#resources").setAttribute("aria-busy", "false");
  document.querySelectorAll("[data-filter]").forEach(button => button.setAttribute("aria-pressed", String(state[button.dataset.filter] === button.dataset.value)));
  syncURL();
}

function renderCollections() {
  $("#collection-label").textContent = `${catalog.collections.length} CURATED WORKFLOWS`;
  $("#collections-grid").innerHTML = catalog.collections.map((collection, index) => {
    const resources = collection.resources.map(id => catalog.resources.find(resource => resource.id === id));
    return `<button class="collection-card" data-collection="${collection.id}">
      <div class="collection-art" aria-hidden="true">${resources.slice(0, 3).map(resourceIcon).join("")}</div>
      <h3>${escape(collection.name)}</h3><p>${escape(collection.description)}</p>
      <footer><span>${resources.length} resources / ${String(index + 1).padStart(2, "0")}</span><span>Explore collection ↗</span></footer>
    </button>`;
  }).join("");
}

function renderDatacenter() {
  const subareas = catalog.collections.filter(collection => collection.id.startsWith("datacenter-") && collection.id !== "datacenter-operations");
  $("#datacenter-grid").innerHTML = subareas.map(collection => {
    const resources = collection.resources.map(id => catalog.resources.find(resource => resource.id === id));
    const originals = resources.filter(resource => resource.origin === "original").length;
    const integrations = resources.filter(resource => resource.type === "mcp").length;
    return `<a class="collection-card" data-datacenter-area="${collection.id}" href="./catalog.html?collection=${collection.id}">
      <h3>${escape(collection.name)}</h3><p>${escape(collection.description)}</p>
      <footer><span>${resources.length} resources · ${originals} original · ${integrations} MCP</span><span>Review ↗</span></footer>
    </a>`;
  }).join("");
}

function renderSelection() {
  $("#selection-tray").hidden = !selected.size;
  $("#selection-count").textContent = `${selected.size} server${selected.size === 1 ? "" : "s"} selected`;
  document.querySelectorAll("[data-add]").forEach(button => {
    const active = selected.has(button.dataset.add);
    const resource = catalog.resources.find(item => item.id === button.dataset.add);
    button.textContent = active ? "✓ Added" : "+ Add";
    button.setAttribute("aria-pressed", String(active));
    button.setAttribute("aria-label", `${active ? "Remove" : "Add"} ${resource.name} ${active ? "from" : "to"} configuration`);
  });
}

function resetFilters() {
  Object.assign(state, { query: "", type: "", provider: "", category: "", collection: "", configReady: false, sort: defaultSort, limit: 12 });
  $("#search").value = "";
  $("#sort").value = defaultSort;
  $("#config-ready").checked = false;
  renderCatalog();
}

async function showResource(id) {
  const resource = catalog.resources.find(item => item.id === id);
  if (!resource) { toast("That resource is not in this catalog."); return; }
  state.detailId = id;
  const source = resource.source || `./${resource.contentPath}`;
  $("#resource-dialog").classList.toggle("has-template", Boolean(resource.contentPath));
  $("#detail-content").innerHTML = `
    <form method="dialog" class="dialog-close"><button class="icon-button" aria-label="Close resource details">×</button></form>
    <div class="resource-detail-layout"><div class="resource-detail-info">
    <div class="dialog-eyebrow">${escape(originLabels[resource.origin].toUpperCase())} / ${typeBadges[resource.type]}</div>
    ${resourceIcon(resource)}<h2 id="detail-title">${escape(resource.name)}</h2>
    <p class="dialog-description">${escape(resource.description)}</p>
    <div class="detail-meta"><span>${escape(resource.publisher)}</span><span>${escape(resource.license)}</span>${resource.providers.map(provider => `<span>${providerLabels[provider]}</span>`).join("")}</div>
    <dl class="detail-facts"><dt>What you'll need</dt><dd>${escape(resource.requirements)}</dd><dt>Permissions &amp; impact</dt><dd>${escape(resource.permissions)}</dd><dt>Read before using</dt><dd>${escape(resource.notes)}</dd></dl>
    <a class="detail-source" href="${escape(source)}" ${resource.source ? 'target="_blank" rel="noopener noreferrer"' : ""}>${escape(resource.source || resource.contentPath)} ↗</a>
    <p class="source-date">Source checked ${resource.checkedAt}. This records a source review, not a live-service test, security audit, or compatibility guarantee.</p>
    <div class="dialog-actions">${resource.mcp ? `<button class="button primary" data-add="${resource.id}" aria-pressed="${selected.has(resource.id)}">+ Add to configuration</button>`
      : resource.contentPath ? `<a class="button primary" href="./${resource.contentPath}" download="${resource.id}.md">Download template ↓</a>`
        : `<a class="button primary" href="${escape(source)}" target="_blank" rel="noopener noreferrer">Read upstream setup ↗</a>`}
      <button class="button secondary" id="copy-resource-link">Copy link</button></div>
    </div>${resource.contentPath ? '<section class="template-pane" aria-labelledby="template-title"><h3 id="template-title">Complete template</h3><pre id="template-content" tabindex="0" aria-label="Complete template content" aria-busy="true">Loading template...</pre></section>' : ""}</div>`;
  $("#resource-dialog").showModal();
  renderSelection();
  syncURL();
  $("#copy-resource-link").addEventListener("click", () => copy(location.href));
  if (resource.contentPath) {
    try {
      const response = await fetch(`./${resource.contentPath}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const text = await response.text();
      if (state.detailId === id && $("#template-content")) {
        $("#template-content").textContent = text;
        $("#template-content").setAttribute("aria-busy", "false");
      }
    } catch (error) {
      console.error("CloudAI: template loading failed.", error);
      if (state.detailId === id && $("#template-content")) {
        $("#template-content").textContent = `Unable to load template: ${error.message}`;
        $("#template-content").setAttribute("aria-busy", "false");
        toast(`Unable to load template: ${error.message}`);
      }
    }
  }
}

function selectedResources() {
  return [...selected].map(id => catalog.resources.find(resource => resource.id === id));
}

function renderConfig() {
  const client = $("#client").value;
  const resources = selectedResources();
  $("#config-code").textContent = generateConfig(resources, client);
  $("#config-target").textContent = `Review and manually merge into ${clients[client].filename}`;
  $("#config-permissions").innerHTML = resources.map(resource => `<li><strong>${escape(resource.name)}:</strong> ${escape(resource.permissions)}</li>`).join("");
  $("#cli-command").textContent = `node bin/cloudai.mjs config ${[...selected].join(",")} --client ${client}`;
}

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("Copied to clipboard.");
  } catch (error) {
    console.error("CloudAI: clipboard write failed.", error);
    toast("Could not access the clipboard. Select the text manually or download the preview.");
  }
}

function bindEvents() {
  document.addEventListener("click", event => {
    const resourceButton = event.target.closest("[data-resource]");
    if (resourceButton) { showResource(resourceButton.dataset.resource).catch(error => toast(error.message)); return; }
    const add = event.target.closest("[data-add]");
    if (add) {
      const id = add.dataset.add;
      if (selected.has(id)) selected.delete(id); else selected.add(id);
      renderSelection();
      return;
    }
    const filter = event.target.closest("[data-filter]");
    if (filter) { state[filter.dataset.filter] = filter.dataset.value; state.limit = 12; renderCatalog(); return; }
    const component = event.target.closest("[data-browse-type]");
    if (component) {
      resetFilters();
      state.type = component.dataset.browseType;
      renderCatalog();
      $("#catalog").scrollIntoView();
      $("#search").focus({ preventScroll: true });
      return;
    }
    const collection = event.target.closest("[data-collection]");
    if (collection) {
      resetFilters();
      state.collection = collection.dataset.collection;
      renderCatalog();
      $("#catalog").scrollIntoView();
      $("#search").focus({ preventScroll: true });
      return;
    }
    if (event.target.closest("[data-reset]")) resetFilters();
    if (event.target.closest("#load-more")) {
      const firstNewId = [...$("#resources").querySelectorAll(".resource-card")].length;
      state.limit += 12;
      renderCatalog();
      $("#resources").querySelectorAll(".card-title")[firstNewId]?.focus({ preventScroll: true });
    }
  });
  $("#search").addEventListener("input", event => { state.query = event.target.value; state.limit = 12; renderCatalog(); });
  $("#sort").addEventListener("change", event => { state.sort = event.target.value; state.limit = 12; renderCatalog(); });
  $("#config-ready").addEventListener("change", event => { state.configReady = event.target.checked; state.limit = 12; renderCatalog(); });
  $("#reset-filters").addEventListener("click", resetFilters);
  $("#clear-collection").addEventListener("click", () => { state.collection = ""; renderCatalog(); });
  $("#clear-selection").addEventListener("click", () => { selected.clear(); renderSelection(); });
  $("#build-config").addEventListener("click", () => { renderConfig(); $("#config-dialog").showModal(); });
  $("#client").addEventListener("change", renderConfig);
  $("#copy-config").addEventListener("click", () => copy($("#config-code").textContent));
  $("#download-config").addEventListener("click", () => {
    const client = $("#client").value;
    const url = URL.createObjectURL(new Blob([$("#config-code").textContent], { type: client === "codex" ? "application/toml" : "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `cloudai-${client}.preview.${client === "codex" ? "toml" : "json"}`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  });
  $("#resource-dialog").addEventListener("close", () => { state.detailId = ""; syncURL(); });
  for (const dialog of document.querySelectorAll("dialog")) {
    dialog.addEventListener("click", event => {
      const rect = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
    });
  }
  document.addEventListener("keydown", event => {
    if (event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey
      && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)
      && !document.querySelector("dialog[open]")) {
      event.preventDefault();
      $("#search").focus();
    }
  });
}

async function init() {
  try {
    const response = await fetch("./data/catalog.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    catalog = validateCatalog(await response.json());
    const initialResource = new URLSearchParams(location.search).get("resource");
    loadURL();
    renderFilters();
    renderCatalog();
    if ($("#collections-grid")) renderCollections();
    if ($("#datacenter-grid")) renderDatacenter();
    bindEvents();
    if (initialResource) await showResource(initialResource);
  } catch (error) {
    console.error("CloudAI: catalog loading failed.", error);
    $("#result-count").textContent = "The catalog could not be loaded.";
    $("#resources").setAttribute("aria-busy", "false");
    $("#resources").innerHTML = `<div class="empty-state"><strong>Couldn't load the toolkit.</strong>${escape(error.message)}<br>Serve the built site over HTTP, then reload.<button class="button secondary" id="retry">Try again</button></div>`;
    $("#retry").addEventListener("click", () => location.reload());
  }
}

init();
