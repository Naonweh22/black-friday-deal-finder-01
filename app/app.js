// Wiring for the PriceHawk board: reads the filters from the page and the
// URL (?q=&cat=&store=&min=&sort=), renders the board, and routes
// #/deal/<id> to the detail view. No network requests: everything renders
// from data.js.

import { deals, comparePairs, CHECKED_LABEL } from "./data.js";
import { categories, stores, applyFilters, applySort } from "./filters.js";
import { renderBoard, renderDetail, renderCompare } from "./render.js";

const $ = (id) => document.getElementById(id);
const board = $("board");
const detailHost = $("detail");
const count = $("count");
const searchInput = $("q");
const catSelect = $("cat");
const storeSelect = $("store");
const minSelect = $("min");
const sortSelect = $("sort");

function fillSelect(select, values, label) {
  select.replaceChildren();
  const all = document.createElement("option");
  all.value = "All";
  all.textContent = label;
  select.append(all);
  for (const v of values) {
    const o = document.createElement("option");
    o.value = v;
    o.textContent = v;
    select.append(o);
  }
}

function readState() {
  const params = new URLSearchParams(location.search);
  return {
    q: params.get("q") ?? "",
    category: params.get("cat") ?? "All",
    store: params.get("store") ?? "All",
    minPct: Number(params.get("min") ?? 0),
    sort: params.get("sort") ?? "best",
  };
}

function state() {
  return {
    q: searchInput.value,
    category: catSelect.value,
    store: storeSelect.value,
    minPct: Number(minSelect.value),
    sort: sortSelect.value,
  };
}

function render() {
  const s = state();
  const filtered = applySort(applyFilters(deals, s), s.sort);
  renderBoard(filtered, board);
  count.textContent = `${filtered.length} of ${deals.length} deals · checked ${CHECKED_LABEL}`;
}

function route() {
  const m = location.hash.match(/^#\/deal\/([\w-]+)$/);
  if (m) {
    const deal = deals.find((d) => d.id === m[1]);
    if (deal) {
      $("controls").hidden = true;
      $("compare").hidden = true;
      board.hidden = true;
      detailHost.hidden = false;
      renderDetail(deal, detailHost);
      window.scrollTo(0, 0);
      return;
    }
  }
  $("controls").hidden = false;
  $("compare").hidden = false;
  board.hidden = false;
  detailHost.hidden = true;
  render();
}

fillSelect(catSelect, categories(deals), "All categories");
fillSelect(storeSelect, stores(deals), "All stores");
renderCompare(comparePairs, $("compare-list"));

const initial = readState();
searchInput.value = initial.q;
catSelect.value = initial.category;
storeSelect.value = initial.store;
minSelect.value = String(initial.minPct);
sortSelect.value = initial.sort;

for (const input of [searchInput, catSelect, storeSelect, minSelect, sortSelect]) {
  input.addEventListener("input", () => {
    const s = state();
    const params = new URLSearchParams();
    if (s.q) params.set("q", s.q);
    if (s.category !== "All") params.set("cat", s.category);
    if (s.store !== "All") params.set("store", s.store);
    if (s.minPct) params.set("min", String(s.minPct));
    if (s.sort !== "best") params.set("sort", s.sort);
    history.replaceState(null, "", `${location.pathname}?${params}${location.hash}`);
    render();
  });
}

window.addEventListener("hashchange", route);
route();
