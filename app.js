"use strict";

const sourceLabels = new Map([["owned", "自有"], ["external", "外源"]]);
const filters = document.querySelector("#filters");
const category = document.querySelector("#category");
const search = document.querySelector("#search");
const count = document.querySelector("#result-count");
const grid = document.querySelector("#skill-grid");
const empty = document.querySelector("#empty-state");
const template = document.querySelector("#skill-card");
const sourceButtons = document.querySelectorAll("button[data-source]");
const directionFilters = document.querySelector("#direction-filters");

let skills = [];
let selectedSource = "";
let selectedDirection = "";

function isWebUrl(value) {
  if (typeof value !== "string") return false;
  try {
    const { protocol } = new URL(value);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

function readEntry(entry) {
  if (!entry || !sourceLabels.has(entry.source) || !isWebUrl(entry.url)) {
    throw new Error("Invalid source or skill URL");
  }
  for (const field of ["name", "description", "category"]) {
    if (typeof entry[field] !== "string" || !entry[field].trim()) {
      throw new Error(`Missing skill field: ${field}`);
    }
  }
  const direction = entry.direction ?? "";
  if (typeof direction !== "string") {
    throw new Error("Invalid skill direction");
  }
  const tags = entry.tags ?? [];
  if (!Array.isArray(tags) || tags.some(tag => typeof tag !== "string" || !tag.trim())) {
    throw new Error("Invalid skill tags");
  }
  if (entry.downloadUrl != null && !isWebUrl(entry.downloadUrl)) {
    throw new Error("Invalid download URL");
  }

  return {
    ...entry,
    name: entry.name.trim(),
    description: entry.description.trim(),
    category: entry.category.trim(),
    direction: direction.trim(),
    tags: [...new Set(tags.map(tag => tag.trim()))],
  };
}

function renderCard(skill) {
  const card = template.content.firstElementChild.cloneNode(true);
  card.dataset.source = skill.source;
  card.querySelector("[data-category]").textContent = skill.category;
  card.querySelector("[data-source-label]").textContent = sourceLabels.get(skill.source);
  const directionBadge = card.querySelector("[data-direction]");
  directionBadge.textContent = skill.direction;
  directionBadge.hidden = !skill.direction;
  card.querySelector("h2").textContent = skill.name;
  card.querySelector(".description").textContent = skill.description;

  const tags = card.querySelector(".tags");
  for (const tag of skill.tags) {
    const item = document.createElement("li");
    item.textContent = tag;
    tags.append(item);
  }
  tags.hidden = skill.tags.length === 0;

  const details = card.querySelector("[data-details]");
  const download = card.querySelector("[data-download]");
  const detailsLabel = skill.source === "owned" ? "查看说明" : "查看来源";
  details.href = skill.url;
  details.textContent = detailsLabel;
  details.setAttribute("aria-label", `${detailsLabel} · ${skill.name}`);

  if (skill.downloadUrl && skill.downloadUrl !== skill.url) {
    const downloadLabel = skill.source === "owned" ? "下载 ZIP" : "前往下载";
    download.href = skill.downloadUrl;
    download.textContent = downloadLabel;
    download.setAttribute("aria-label", `${downloadLabel} · ${skill.name}`);
  } else {
    download.hidden = true;
  }

  return card;
}

function renderResults() {
  const terms = search.value.trim().toLowerCase().split(/\s+/u);
  const matches = skills.filter(skill =>
    (!selectedSource || skill.source === selectedSource) &&
    (!selectedDirection || skill.direction === selectedDirection) &&
    (!category.value || skill.category === category.value) &&
    terms.every(term => skill.searchText.includes(term))
  );

  grid.replaceChildren(...matches.map(renderCard));
  count.textContent = `${matches.length} 个 Skill`;
  empty.hidden = matches.length > 0;
  if (!matches.length) {
    const hasExternal = skills.some(skill => skill.source === "external");
    empty.textContent = selectedSource === "external" && !hasExternal
      ? "还没有外源收藏。"
      : "没有符合当前条件的 Skill。";
  }
}

function connectFilterButtons(buttons, select) {
  for (const button of buttons) {
    button.addEventListener("click", () => {
      select(button);
      for (const choice of buttons) {
        choice.setAttribute("aria-pressed", String(choice === button));
      }
      renderResults();
    });
  }
}

async function loadCatalog() {
  const response = await fetch("./catalog.json", { cache: "no-cache" });
  if (!response.ok) throw new Error("Catalog request failed");
  const entries = await response.json();
  if (!Array.isArray(entries)) throw new Error("Catalog must be a list");
  skills = entries.map(readEntry).map(skill => ({
    ...skill,
    searchText: [skill.name, skill.description, skill.category, skill.direction, ...skill.tags]
      .join(" ").toLowerCase(),
  }));

  const categories = [...new Set(skills.map(skill => skill.category))];
  categories.sort((left, right) => left.localeCompare(right, "zh-CN"));
  for (const name of categories) {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    category.append(option);
  }

  const directions = [...new Set(skills.map(skill => skill.direction).filter(Boolean))];
  directions.sort((left, right) => left.localeCompare(right, "zh-CN"));
  for (const name of directions) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.directionFilter = name;
    button.textContent = name;
    button.setAttribute("aria-pressed", "false");
    directionFilters.append(button);
  }
  directionFilters.hidden = directions.length === 0;

  connectFilterButtons(sourceButtons, button => { selectedSource = button.dataset.source; });
  connectFilterButtons(directionFilters.querySelectorAll("button"), button => {
    selectedDirection = button.dataset.directionFilter;
  });
  category.addEventListener("change", renderResults);
  search.addEventListener("input", renderResults);
  filters.disabled = false;
  renderResults();
}

loadCatalog().catch(() => {
  count.textContent = "目录加载失败";
  empty.textContent = "请刷新页面重试，或直接打开私有仓库。";
  empty.hidden = false;
});
