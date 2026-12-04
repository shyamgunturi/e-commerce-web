import { CATEGORIES, PRODUCTS } from "./products.js";
import {
  addToCart, cartCount, compareRows, filterProducts, formatPostcode, gbp, PROMOS, setQty, totals, validateCheckout,
} from "./store.js";

const $ = (id) => document.getElementById(id);
const byId = new Map(PRODUCTS.map((p) => [p.id, p]));
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } },
};

const state = {
  q: "", categories: [], maxPrice: 2400, minRam: 0, sort: "featured", wishlistOnly: false,
  cart: store.get("volt-cart", []).filter((l) => byId.has(l.id)),
  wishlist: store.get("volt-wish", []).filter((id) => byId.has(id)),
  compare: [], promo: store.get("volt-promo", ""), delivery: "standard",
};

/* Original laptop illustration, tinted per product. */
function laptopArt(colour, size = "card") {
  const dark = ["#1b1d22", "#20262e", "#2f3a4a", "#3b3f47", "#4b5563", "#c2271b"].includes(colour);
  return `<svg viewBox="0 0 240 150" role="img" aria-label="${size} illustration">
    <rect x="38" y="10" width="164" height="104" rx="8" fill="${colour}" stroke="#111" stroke-width="3"/>
    <rect x="48" y="20" width="144" height="84" rx="3" fill="#111"/>
    <path d="M58 92 L96 58 L120 76 L150 44 L182 92 Z" fill="${dark ? "#ff5a1f" : colour}" opacity="0.9"/>
    <circle cx="160" cy="38" r="8" fill="#f4f1ea" opacity="0.85"/>
    <path d="M18 116 H222 L210 134 H30 Z" fill="${colour}" stroke="#111" stroke-width="3" stroke-linejoin="round"/>
    <rect x="104" y="118" width="32" height="5" rx="2" fill="#111" opacity="0.5"/>
  </svg>`;
}

function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove("show"), 1800);
}

function save() {
  store.set("volt-cart", state.cart);
  store.set("volt-wish", state.wishlist);
  store.set("volt-promo", state.promo);
}

/* ---------- Catalogue ---------- */
function renderFilters() {
  $("cats").innerHTML = CATEGORIES.map((c) => {
    const n = PRODUCTS.filter((p) => p.category === c).length;
    return `<label><input type="checkbox" value="${c}" ${state.categories.includes(c) ? "checked" : ""}> ${c} <span class="muted">(${n})</span></label>`;
  }).join("");
}

function renderGrid() {
  let list = filterProducts(PRODUCTS, state);
  if (state.wishlistOnly) list = list.filter((p) => state.wishlist.includes(p.id));
  $("results").textContent = `${list.length} of ${PRODUCTS.length} laptops${state.wishlistOnly ? " in your wishlist" : ""}`;
  $("grid").innerHTML = list.length ? list.map((p) => `
    <article class="card">
      <button class="card-art" data-view="${p.id}" aria-label="View ${p.name} details">
        ${p.isNew ? '<span class="tag">NEW</span>' : ""}
        ${laptopArt(p.colour)}
      </button>
      <button class="heart" data-wish="${p.id}" aria-pressed="${state.wishlist.includes(p.id)}" aria-label="Add ${p.name} to wishlist" style="position:relative;margin:-48px 10px 0 auto">♥</button>
      <div class="card-body">
        <span class="cat">${p.category}</span>
        <h3>${p.name}</h3>
        <p class="tagline">${p.tagline}</p>
        <ul class="specs"><li>${p.ram} GB RAM</li><li>${p.storage >= 1024 ? p.storage / 1024 + " TB" : p.storage + " GB"}</li><li>${p.screen}"</li><li>${p.weight} kg</li><li>${p.battery} h</li></ul>
        <label class="cmp"><input type="checkbox" data-compare="${p.id}" ${state.compare.includes(p.id) ? "checked" : ""}> Compare</label>
        <div class="buy"><span class="price">${gbp(p.price)}</span><button class="add" data-add="${p.id}">Add to cart</button></div>
      </div>
    </article>`).join("")
    : `<div class="empty"><h3>No laptops match.</h3><p class="muted">Try raising the price limit or clearing filters.</p></div>`;
}

function render() {
  renderGrid();
  $("cart-count").textContent = cartCount(state.cart);
  $("wish-count").textContent = state.wishlist.length;
  $("wish-btn").setAttribute("aria-pressed", state.wishlistOnly);
  $("compare-bar").hidden = state.compare.length === 0;
  $("compare-text").textContent = `${state.compare.length}/3 selected`;
  $("compare-open").disabled = state.compare.length < 2;
  if ($("cart").classList.contains("open")) renderCart();
}

/* ---------- Cart ---------- */
function renderCart() {
  const t = totals(state.cart, PRODUCTS, { promo: state.promo || null, delivery: state.delivery });
  if (!state.cart.length) {
    $("cart-body").innerHTML = `<div class="empty"><h3>Your cart is empty</h3><p class="muted">Add a laptop to get started.</p></div>`;
    return;
  }
  const shipPct = Math.min(100, ((500 - t.toFreeShipping) / 500) * 100);
  $("cart-body").innerHTML = `
    ${state.cart.map((l) => { const p = byId.get(l.id); return `
      <div class="line">${laptopArt(p.colour, "small")}
        <div><h4>${p.name}</h4><span class="muted">${gbp(p.price)} each</span><br>
          <span class="qty"><button data-dec="${p.id}" aria-label="Decrease quantity">−</button><span>${l.qty}</span><button data-inc="${p.id}" aria-label="Increase quantity">+</button></span>
        </div>
        <strong>${gbp(p.price * l.qty)}</strong>
      </div>`; }).join("")}
    <div>${t.toFreeShipping > 0 && state.delivery === "standard"
      ? `<p class="muted">Add <b>${gbp(t.toFreeShipping)}</b> more for free standard delivery.</p>`
      : `<p class="ok">✓ ${state.delivery === "express" ? "Express delivery selected" : "Free standard delivery"}</p>`}
      <div class="ship-meter"><i style="width:${shipPct}%"></i></div></div>
    <form class="promo" id="promo-form"><input id="promo" placeholder="Promo code" value="${state.promo}" aria-label="Promo code"><button class="pill">Apply</button></form>
    ${t.promoError ? `<p class="err">${t.promoError}</p>` : t.promoLabel ? `<p class="ok">✓ ${t.promoLabel}</p>` : `<p class="muted">Try ${Object.keys(PROMOS).join(" or ")}.</p>`}
    <fieldset class="delivery"><legend>Delivery</legend>
      <label><input type="radio" name="del" value="standard" ${state.delivery === "standard" ? "checked" : ""}> Standard, 3–5 days (£9.99, free over £500)</label>
      <label><input type="radio" name="del" value="express" ${state.delivery === "express" ? "checked" : ""}> Express, next day (£19.99)</label>
    </fieldset>
    <div class="sum">
      <div><span>Subtotal</span><span>${gbp(t.subtotal)}</span></div>
      ${t.discount ? `<div><span>Discount</span><span>−${gbp(t.discount)}</span></div>` : ""}
      <div><span>Delivery</span><span>${t.shipping ? gbp(t.shipping) : "Free"}</span></div>
      <div class="total"><span>Total</span><span>${gbp(t.total)}</span></div>
      <div class="muted"><span>Includes VAT (20%)</span><span>${gbp(t.vatIncluded)}</span></div>
    </div>
    <button class="checkout" id="checkout">Checkout · ${gbp(t.total)}</button>`;
}

function openCart() {
  renderCart();
  $("cart").classList.add("open");
  $("cart").setAttribute("aria-hidden", "false");
  $("scrim").hidden = false;
  $("cart").querySelector("[data-close]").focus();
}
function closeCart() {
  $("cart").classList.remove("open");
  $("cart").setAttribute("aria-hidden", "true");
  $("scrim").hidden = true;
}

/* ---------- Dialogs ---------- */
function openModal(title, html) {
  $("modal-body").innerHTML = `<div class="m-head"><h2>${title}</h2><button class="x" data-modal-close aria-label="Close">✕</button></div><div class="m-body">${html}</div>`;
  $("modal").showModal();
}

function viewProduct(id) {
  const p = byId.get(id);
  openModal(p.name, `<div class="detail">${laptopArt(p.colour)}
    <div><span class="cat">${p.category}</span><p>${p.tagline}.</p>
      <dl><dt>Processor</dt><dd>${p.cpu}</dd><dt>Memory</dt><dd>${p.ram} GB</dd><dt>Storage</dt><dd>${p.storage >= 1024 ? p.storage / 1024 + " TB" : p.storage + " GB"} SSD</dd>
        <dt>Display</dt><dd>${p.screen}-inch</dd><dt>Weight</dt><dd>${p.weight} kg</dd><dt>Battery</dt><dd>up to ${p.battery} hours</dd></dl>
      <div class="buy"><span class="price">${gbp(p.price)}</span><button class="add" data-add="${p.id}">Add to cart</button></div>
    </div></div>`);
}

function openCompare() {
  const items = state.compare.map((id) => byId.get(id));
  const rows = compareRows(items);
  openModal("Compare", `<div style="overflow-x:auto"><table>
    <thead><tr><th></th>${items.map((p) => `<th>${laptopArt(p.colour, "small").replace("<svg", '<svg width="120"')}<br>${p.name}</th>`).join("")}</tr></thead>
    <tbody>${rows.map((r) => `<tr><th>${r.label}</th>${r.cells.map((c) => `<td class="${c.best ? "best" : ""}">${c.text}</td>`).join("")}</tr>`).join("")}
      <tr><th></th>${items.map((p) => `<td><button class="add" data-add="${p.id}">Add to cart</button></td>`).join("")}</tr></tbody>
  </table></div><p class="muted">✓ marks the best value in each row.</p>`);
}

function openCheckout() {
  const t = totals(state.cart, PRODUCTS, { promo: state.promo || null, delivery: state.delivery });
  closeCart();
  openModal("Checkout", `<form id="checkout-form" class="form" novalidate>
    <label class="full">Full name<input name="name" autocomplete="name"></label>
    <label class="full">Email<input name="email" type="email" autocomplete="email"></label>
    <label class="full">Street address<input name="address" autocomplete="street-address"></label>
    <label>Town / city<input name="city" autocomplete="address-level2"></label>
    <label>Postcode<input name="postcode" autocomplete="postal-code"></label>
    <p class="muted full" style="grid-column:1/-1">Demo store: no payment is taken and no data leaves your browser. Order total ${gbp(t.total)} (incl. ${gbp(t.vatIncluded)} VAT).</p>
    <button class="checkout full" style="grid-column:1/-1">Place demo order</button>
  </form>`);
  $("checkout-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    const errors = validateCheckout(data);
    e.target.querySelectorAll(".err").forEach((n) => n.remove());
    e.target.querySelectorAll("input").forEach((inp) => {
      const msg = errors[inp.name];
      inp.setAttribute("aria-invalid", msg ? "true" : "false");
      if (msg) inp.insertAdjacentHTML("afterend", `<span class="err">${msg}</span>`);
    });
    if (Object.keys(errors).length) { e.target.querySelector("[aria-invalid=true]").focus(); return; }
    const order = `VLT-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const name = data.name.trim().split(" ")[0];
    state.cart = []; state.promo = ""; save(); render();
    $("modal-body").querySelector(".m-body").innerHTML = `<div class="confirm"><div class="big">⚡</div><h2>Thanks, ${name.replace(/[<>&"]/g, "")}!</h2>
      <p>Demo order <b>${order}</b> for ${gbp(t.total)} would ship to ${formatPostcode(data.postcode).replace(/[<>&"]/g, "")}.</p>
      <p class="muted">Nothing was charged: this is a portfolio demo.</p><button class="pill dark" data-modal-close>Back to shop</button></div>`;
  });
}

/* ---------- Events ---------- */
document.addEventListener("click", (e) => {
  const el = e.target.closest("button, input");
  if (!el) return;
  const d = el.dataset;
  if (d.add) {
    state.cart = addToCart(state.cart, d.add);
    save(); render();
    const c = $("cart-count"); c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump");
    toast(`${byId.get(d.add).name} added to cart`);
  } else if (d.wish) {
    state.wishlist = state.wishlist.includes(d.wish) ? state.wishlist.filter((x) => x !== d.wish) : [...state.wishlist, d.wish];
    save(); render();
  } else if (d.view) viewProduct(d.view);
  else if (d.compare) {
    if (el.checked && state.compare.length >= 3) { el.checked = false; toast("Compare up to 3 laptops"); return; }
    state.compare = el.checked ? [...state.compare, d.compare] : state.compare.filter((x) => x !== d.compare);
    render();
  } else if (d.inc || d.dec) {
    const id = d.inc || d.dec;
    const line = state.cart.find((l) => l.id === id);
    state.cart = setQty(state.cart, id, line.qty + (d.inc ? 1 : -1));
    save(); render();
  } else if (d.ram !== undefined) {
    state.minRam = Number(d.ram);
    document.querySelectorAll("#ram .chip").forEach((c) => c.classList.toggle("on", c === el));
    render();
  } else if ("close" in d) closeCart();
  else if ("modalClose" in d) $("modal").close();
  else if (el.id === "checkout") openCheckout();
});

$("cart-body").addEventListener("submit", (e) => {
  if (e.target.id !== "promo-form") return;
  e.preventDefault();
  state.promo = $("promo").value.trim().toUpperCase();
  save(); renderCart();
});
$("cart-body").addEventListener("change", (e) => {
  if (e.target.name === "del") { state.delivery = e.target.value; renderCart(); }
});
$("cats").addEventListener("change", () => {
  state.categories = [...document.querySelectorAll("#cats input:checked")].map((i) => i.value);
  render();
});
$("q").addEventListener("input", (e) => { state.q = e.target.value; render(); });
$("price").addEventListener("input", (e) => {
  state.maxPrice = Number(e.target.value);
  $("price-out").textContent = gbp(state.maxPrice).replace(".00", "");
  render();
});
$("sort").addEventListener("change", (e) => { state.sort = e.target.value; render(); });
$("reset").addEventListener("click", () => {
  Object.assign(state, { q: "", categories: [], maxPrice: 2400, minRam: 0, sort: "featured", wishlistOnly: false });
  $("q").value = ""; $("price").value = 2400; $("price-out").textContent = "£2,400"; $("sort").value = "featured";
  document.querySelectorAll("#ram .chip").forEach((c, i) => c.classList.toggle("on", i === 0));
  renderFilters(); render();
});
$("wish-btn").addEventListener("click", () => {
  state.wishlistOnly = !state.wishlistOnly;
  render();
  toast(state.wishlistOnly ? "Showing your wishlist" : "Showing all laptops");
});
$("cart-btn").addEventListener("click", openCart);
$("scrim").addEventListener("click", closeCart);
$("compare-open").addEventListener("click", openCompare);
$("compare-clear").addEventListener("click", () => { state.compare = []; render(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCart(); });

$("hero-art").innerHTML = laptopArt("#ff5a1f", "hero");
renderFilters();
render();
