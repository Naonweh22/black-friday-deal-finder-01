// Rendering for the deal board: cards, the detail view and the compare strip.
// Builds DOM nodes (no innerHTML for deal data) so a deal's text is never
// parsed as markup.

import { discountPct, money, verdict } from "./filters.js";
import { CHECKED_LABEL } from "./data.js";

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function storeBadge(store) {
  const colors = {
    Amazon: "st-amazon",
    "Best Buy": "st-bestbuy",
    Walmart: "st-walmart",
    Target: "st-target",
    "B&H Photo": "st-bh",
  };
  return el("span", `store ${colors[store] ?? ""}`, store);
}

export function dealCard(deal) {
  const pct = discountPct(deal);
  const v = verdict(deal);
  const card = el("article", "card");
  const top = el("div", "card-top");
  top.append(storeBadge(deal.store), el("span", "cat", deal.category));
  const title = el("h3", "title");
  const link = document.createElement("a");
  link.href = `#/deal/${deal.id}`;
  link.textContent = deal.title;
  title.append(link);
  const prices = el("div", "prices");
  prices.append(el("span", "sale", money(deal.price)));
  const was = el("span", "was", money(deal.was));
  const off = el("span", "off", `−${pct}%`);
  prices.append(was, off);
  const chip = el("span", `verdict ${v.cls}`, v.label);
  const meta = el("p", "meta", `Checked ${CHECKED_LABEL}`);
  const src = el("p", "src", `Source: ${deal.source}`);
  const buy = document.createElement("a");
  buy.className = "buy";
  buy.href = deal.url;
  buy.target = "_blank";
  buy.rel = "noopener";
  buy.textContent = `View at ${deal.store} →`;
  card.append(top, title, prices, chip, meta, src, buy);
  return card;
}

export function renderBoard(list, host) {
  host.replaceChildren();
  if (list.length === 0) {
    host.append(el("p", "empty", "No deals match those filters. Loosen the search or the discount filter."));
    return;
  }
  for (const d of list) host.append(dealCard(d));
}

export function renderDetail(deal, host) {
  const pct = discountPct(deal);
  const v = verdict(deal);
  host.replaceChildren();
  const back = document.createElement("a");
  back.className = "back";
  back.href = "#/";
  back.textContent = "← All deals";
  const wrap = el("article", "detail");
  const top = el("div", "card-top");
  top.append(storeBadge(deal.store), el("span", "cat", deal.category));
  wrap.append(top, el("h2", "detail-title", deal.title));
  const prices = el("div", "prices big");
  prices.append(el("span", "sale", money(deal.price)));
  prices.append(el("span", "was", money(deal.was)));
  prices.append(el("span", "off", `−${pct}% · you save ${money(deal.was - deal.price)}`));
  wrap.append(prices, el("span", `verdict ${v.cls}`, v.label));
  wrap.append(el("p", "why", deal.why));
  const facts = el("dl", "facts");
  const addFact = (k, val) => {
    facts.append(el("dt", null, k), el("dd", null, val));
  };
  addFact("Store", deal.store);
  addFact("Sale price", money(deal.price));
  addFact("Usual price", money(deal.was));
  addFact("Discount", `${pct}% (${money(deal.was - deal.price)} off)`);
  addFact("Price checked", `${CHECKED_LABEL} (UTC 27 Nov 20:30)`);
  addFact("Where the price was read", deal.source);
  wrap.append(facts);
  const buy = document.createElement("a");
  buy.className = "buy big";
  buy.href = deal.url;
  buy.target = "_blank";
  buy.rel = "noopener";
  buy.textContent = `Buy at ${deal.store} →`;
  wrap.append(buy);
  host.append(back, wrap);
}

export function renderCompare(pairs, host) {
  host.replaceChildren();
  for (const p of pairs) {
    const box = el("div", "compare-box");
    box.append(el("h3", null, p.product));
    const row = el("div", "compare-row");
    for (const side of [p.a, p.b]) {
      const cell = el("div", "compare-cell");
      cell.append(el("span", "compare-store", side.store), el("span", "compare-price", money(side.price)));
      row.append(cell);
    }
    const cheaper = p.a.price <= p.b.price ? p.a : p.b;
    row.append(el("span", "compare-win", `${cheaper.store} wins`));
    box.append(row, el("p", "compare-note", p.note));
    host.append(box);
  }
}
