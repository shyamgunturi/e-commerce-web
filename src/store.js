// Pure store logic (catalogue queries, cart maths, validation). No DOM, fully unit tested.

export const VAT_RATE = 0.2;              // UK standard rate; shelf prices include VAT
export const FREE_SHIPPING_FROM = 500;    // £
export const SHIPPING = { standard: 9.99, express: 19.99 };
export const PROMOS = {
  STUDENT10: { label: "Student discount 10%", type: "percent", value: 10, min: 0 },
  SAVE50: { label: "£50 off orders over £800", type: "fixed", value: 50, min: 800 },
};

const round2 = (n) => Math.round(n * 100) / 100;
export const gbp = (n) => `£${n.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function filterProducts(products, { q = "", categories = [], maxPrice = Infinity, minRam = 0, sort = "featured" } = {}) {
  const query = q.trim().toLowerCase();
  const list = products.filter((p) =>
    (!query || `${p.name} ${p.tagline} ${p.category} ${p.cpu}`.toLowerCase().includes(query)) &&
    (!categories.length || categories.includes(p.category)) &&
    p.price <= maxPrice && p.ram >= minRam);
  const sorters = {
    featured: (a, b) => a.featured - b.featured,
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    weight: (a, b) => a.weight - b.weight,
    battery: (a, b) => b.battery - a.battery,
  };
  return [...list].sort(sorters[sort] ?? sorters.featured);
}

export function addToCart(cart, id, qty = 1, maxQty = 5) {
  const existing = cart.find((l) => l.id === id);
  if (existing) return cart.map((l) => (l.id === id ? { ...l, qty: Math.min(l.qty + qty, maxQty) } : l));
  return [...cart, { id, qty: Math.min(qty, maxQty) }];
}

export function setQty(cart, id, qty, maxQty = 5) {
  if (qty <= 0) return cart.filter((l) => l.id !== id);
  return cart.map((l) => (l.id === id ? { ...l, qty: Math.min(qty, maxQty) } : l));
}

export function cartCount(cart) {
  return cart.reduce((n, l) => n + l.qty, 0);
}

/** All money maths in one place. Shelf prices include VAT, as in UK retail. */
export function totals(cart, products, { promo = null, delivery = "standard" } = {}) {
  const byId = new Map(products.map((p) => [p.id, p]));
  const subtotal = round2(cart.reduce((s, l) => s + (byId.get(l.id)?.price ?? 0) * l.qty, 0));
  const code = promo ? PROMOS[promo.toUpperCase()] : null;
  let discount = 0;
  let promoError = null;
  if (promo && !code) promoError = "That code isn't valid.";
  else if (code && subtotal < code.min) promoError = `Spend ${gbp(code.min)} to use this code.`;
  else if (code) discount = round2(code.type === "percent" ? subtotal * code.value / 100 : Math.min(code.value, subtotal));
  const afterDiscount = round2(subtotal - discount);
  const shipping = cart.length === 0 ? 0
    : delivery === "express" ? SHIPPING.express
    : afterDiscount >= FREE_SHIPPING_FROM ? 0 : SHIPPING.standard;
  const total = round2(afterDiscount + shipping);
  const vatIncluded = round2(total - total / (1 + VAT_RATE));
  return { subtotal, discount, shipping, total, vatIncluded, promoError, promoLabel: discount ? code.label : null,
    toFreeShipping: Math.max(0, round2(FREE_SHIPPING_FROM - afterDiscount)) };
}

const UK_POSTCODE = /^([A-Z]{1,2}\d[A-Z\d]?)\s*(\d[A-Z]{2})$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateCheckout(f) {
  const errors = {};
  if (!f.name || f.name.trim().length < 2) errors.name = "Enter your full name.";
  if (!EMAIL.test(f.email ?? "")) errors.email = "Enter a valid email address.";
  if (!f.address || f.address.trim().length < 5) errors.address = "Enter your street address.";
  if (!f.city || f.city.trim().length < 2) errors.city = "Enter your town or city.";
  if (!UK_POSTCODE.test((f.postcode ?? "").trim())) errors.postcode = "Enter a valid UK postcode, e.g. TS1 3BA.";
  return errors;
}

export function formatPostcode(pc) {
  const m = (pc ?? "").trim().match(UK_POSTCODE);
  return m ? `${m[1]} ${m[2]}`.toUpperCase() : pc;
}

/** Up to 3 products side by side; marks the best value in each row. */
export function compareRows(items) {
  const rows = [
    ["Price", "price", "min", (v) => gbp(v)], ["Memory", "ram", "max", (v) => `${v} GB`],
    ["Storage", "storage", "max", (v) => (v >= 1024 ? `${v / 1024} TB` : `${v} GB`)],
    ["Screen", "screen", null, (v) => `${v}"`], ["Weight", "weight", "min", (v) => `${v} kg`],
    ["Battery", "battery", "max", (v) => `${v} h`], ["Processor", "cpu", null, (v) => v],
  ];
  return rows.map(([label, key, best, fmt]) => {
    const vals = items.map((p) => p[key]);
    const target = best === "min" ? Math.min(...vals) : best === "max" ? Math.max(...vals) : null;
    return { label, cells: items.map((p) => ({ text: fmt(p[key]), best: target !== null && items.length > 1 && p[key] === target })) };
  });
}
