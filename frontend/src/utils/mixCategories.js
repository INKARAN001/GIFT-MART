/** Take products from each category in turn so a row shows the range of the shop. */
export function mixCategories(products, count = products.length) {
  const groups = new Map();
  products.forEach((p) => groups.set(p.category, [...(groups.get(p.category) || []), p]));
  const lists = [...groups.values()];
  const out = [];
  for (let i = 0; out.length < count && lists.some((l) => l[i]); i += 1) {
    lists.forEach((l) => { if (l[i] && out.length < count) out.push(l[i]); });
  }
  return out;
}
