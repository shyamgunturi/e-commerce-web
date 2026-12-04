import { test } from "node:test";
import assert from "node:assert/strict";
import { addToCart, cartCount, compareRows, filterProducts, formatPostcode, setQty, totals, validateCheckout } from "../src/store.js";
import { PRODUCTS } from "../src/products.js";

test("search, category, price and RAM filters combine", () => {
  const r = filterProducts(PRODUCTS, { q: "gaming", maxPrice: 1500 });
  assert.deepEqual(r.map((p) => p.id), ["flux-15"]);
  const s = filterProducts(PRODUCTS, { categories: ["Student"], minRam: 16 });
  assert.deepEqual(s.map((p) => p.id), ["edu-15"]);
});

test("sorting by price and battery", () => {
  const asc = filterProducts(PRODUCTS, { sort: "price-asc" });
  assert.equal(asc[0].id, "edu-14");
  assert.ok(asc.every((p, i) => i === 0 || asc[i - 1].price <= p.price));
  assert.equal(filterProducts(PRODUCTS, { sort: "battery" })[0].id, "air-13");
});

test("cart add, merge, cap and remove", () => {
  let c = addToCart([], "air-13");
  c = addToCart(c, "air-13", 2);
  assert.deepEqual(c, [{ id: "air-13", qty: 3 }]);
  c = addToCart(c, "air-13", 10);
  assert.equal(c[0].qty, 5);
  c = setQty(c, "air-13", 0);
  assert.equal(cartCount(c), 0);
});

test("totals: free shipping threshold and VAT included", () => {
  const small = totals([{ id: "edu-14", qty: 1 }], PRODUCTS);
  assert.equal(small.subtotal, 449);
  assert.equal(small.shipping, 9.99);
  assert.equal(small.total, 458.99);
  assert.equal(small.vatIncluded, 76.5); // 458.99 - 458.99/1.2
  assert.equal(small.toFreeShipping, 51);
  const big = totals([{ id: "air-13", qty: 1 }], PRODUCTS);
  assert.equal(big.shipping, 0);
  assert.equal(big.total, 849);
});

test("totals: promo codes and their rules", () => {
  const pct = totals([{ id: "air-13", qty: 1 }], PRODUCTS, { promo: "student10" });
  assert.equal(pct.discount, 84.9);
  assert.equal(pct.total, 764.1);
  const tooSmall = totals([{ id: "edu-14", qty: 1 }], PRODUCTS, { promo: "SAVE50" });
  assert.equal(tooSmall.discount, 0);
  assert.match(tooSmall.promoError, /Spend £800/);
  assert.equal(totals([{ id: "pro-14", qty: 1 }], PRODUCTS, { promo: "SAVE50" }).total, 1649);
  assert.equal(totals([], PRODUCTS, { promo: "NOPE" }).promoError, "That code isn't valid.");
});

test("discount can push an order below the free shipping threshold", () => {
  const t = totals([{ id: "edu-15", qty: 1 }], PRODUCTS, { promo: "STUDENT10" }); // 649 -> 584.10
  assert.equal(t.shipping, 0);
  const e = totals([{ id: "edu-14", qty: 1 }, { id: "flip-13", qty: 0 }], PRODUCTS, { delivery: "express" });
  assert.equal(e.shipping, 19.99);
});

test("checkout validation and UK postcodes", () => {
  const errs = validateCheckout({ name: "S", email: "bad", address: "", city: "", postcode: "123" });
  assert.deepEqual(Object.keys(errs).sort(), ["address", "city", "email", "name", "postcode"]);
  assert.deepEqual(validateCheckout({ name: "Shyam Gunturi", email: "s@example.com", address: "1 High Street", city: "Middlesbrough", postcode: "ts13ba" }), {});
  assert.equal(formatPostcode("ts13ba"), "TS1 3BA");
});

test("compare marks the best value per row", () => {
  const rows = compareRows(PRODUCTS.filter((p) => ["air-13", "pro-14"].includes(p.id)));
  const weight = rows.find((r) => r.label === "Weight");
  assert.equal(weight.cells[0].best, true);
  assert.equal(weight.cells[1].best, false);
  const ram = rows.find((r) => r.label === "Memory");
  assert.equal(ram.cells[1].best, true);
});
