// Filter, sort and verdict logic for the deal board. Pure functions only —
// no DOM here, so the board's behavior is easy to test and to read.

export function discountPct(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function money(n) {
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;
}

// The "is it really a deal" signal. A new low the source names, or a cut of
// 40% or more, is a genuine bargain; 25%+ is strong; 10%+ is decent; anything
// less is a routine sale dressed up for Black Friday.
export function verdict(deal) {
  const pct = discountPct(deal);
  if (deal.low || pct >= 40) return { label: "NEW LOW", cls: "v-low", rank: 3 };
  if (pct >= 25) return { label: "STRONG PRICE", cls: "v-strong", rank: 2 };
  if (pct >= 10) return { label: "DECENT", cls: "v-decent", rank: 1 };
  return { label: "ROUTINE SALE", cls: "v-routine", rank: 0 };
}

export function categories(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function stores(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

export function applyFilters(deals, { q, category, store, minPct }) {
  const needle = (q ?? "").trim().toLowerCase();
  return deals.filter((d) => {
    if (needle && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(needle)) return false;
    if (category && category !== "All" && d.category !== category) return false;
    if (store && store !== "All" && d.store !== store) return false;
    if (minPct && discountPct(d) < minPct) return false;
    return true;
  });
}

export function applySort(deals, sort) {
  const list = [...deals];
  if (sort === "discount") list.sort((a, b) => discountPct(b) - discountPct(a));
  else if (sort === "price-low") list.sort((a, b) => a.price - b.price);
  else if (sort === "price-high") list.sort((a, b) => b.price - a.price);
  else if (sort === "saving") list.sort((a, b) => b.was - b.price - (a.was - a.price));
  else list.sort((a, b) => verdict(b).rank - verdict(a).rank || discountPct(b) - discountPct(a));
  return list;
}
