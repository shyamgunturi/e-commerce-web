# VOLT. — Demo Laptop Store

**Live demo:** https://shyamgunturi.github.io/e-commerce-web/

A complete shopping experience for a fictional laptop brand, built with plain HTML, CSS and JavaScript modules (no framework, no build step). All the money maths and validation live in a small, pure module that is unit tested.

> **Version 2 (December 2026).** The first version (2024) was a static product grid with images copied from other sites and inconsistent prices. I rebuilt it from scratch with original artwork, a consistent catalogue and real shop features.

![Store home](docs/home.png)

## Features

- **Search and filters:** free-text search, category checkboxes with counts, max-price slider, minimum memory, and sorting by price, weight or battery life
- **Compare up to 3 laptops** side by side, with the best value in each row highlighted
- **Product detail** dialog with full specifications
- **Wishlist** (♥) with a "show wishlist only" view
- **Cart drawer:** quantity controls (max 5 each), live totals, and a progress bar towards free delivery
- **Promo codes:** `STUDENT10` (10% off) and `SAVE50` (£50 off orders over £800), with clear error messages
- **UK-correct pricing:** shelf prices include 20% VAT, and the VAT portion is shown at checkout. Standard delivery is £9.99, free from £500 *after* discounts; express is £19.99
- **Checkout form** with validation (email, UK postcode format) and an order confirmation. It's a demo, so no payment is taken and nothing leaves the browser
- Cart, wishlist and promo are remembered between visits (localStorage)
- Accessible: keyboard friendly, focus styles, labelled controls, `<dialog>` modals, reduced-motion support

| Compare | Cart with promo |
|---|---|
| ![Compare](docs/compare.png) | ![Cart](docs/cart.png) |

## How it's built

| File | Role |
|---|---|
| `src/products.js` | Catalogue of 12 fictional laptops (GBP, incl. VAT) |
| `src/store.js` | Pure logic: filtering and sorting, cart operations, totals (discounts, delivery, VAT), checkout validation, comparison |
| `src/app.js` | UI rendering and events; original SVG laptop artwork tinted per product |
| `tests/store.test.mjs` | 8 test groups covering filters, cart limits, VAT, the free-delivery threshold, promo rules and postcode validation |

## Run it

```bash
npx serve .     # or any static server
npm test        # node:test, no dependencies
```

VOLT. is a fictional brand created for this portfolio project.
