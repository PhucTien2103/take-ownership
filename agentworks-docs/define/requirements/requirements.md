# Requirements — Take Ownership Web Shop (Lean)

## Intent

Build a local web shop for a refurbished-device seller.  
Customers browse and buy; the shop owner manages products and orders.  
Every device shows its condition grade and battery health so customers know what they are buying.

## Scope (required only — extras excluded)

### Store

| # | Requirement |
|---|-------------|
| R-01 | Home page shows all products in a grid: photo, name, price, grade badge, battery % as a number. Sold-out devices show "Sold out". |
| R-02 | Home page supports case-insensitive name search, filter by category, filter by grade. |
| R-03 | Product page shows photo, description, price, grade with meaning, battery bar, stock, quantity picker and Add to Cart. |
| R-04 | Cart count in header = total units across all lines. |
| R-05 | Cart page: change quantities, remove lines, see subtotal, shipping, total. |
| R-06 | Checkout: name, phone, email, address are all required; empty field shows inline error and no order is created. |
| R-07 | Confirmation page shows order code and total after successful checkout. |

### Admin

| # | Requirement |
|---|-------------|
| R-08 | Admin products table: all products with grade and battery; add and edit products. |
| R-09 | Admin orders table: newest first, columns order code, customer, total, status. |

### Business rules

| # | Rule |
|---|------|
| BR-01 | Grades: A = Like new, B = Light wear, C = Visible wear, Parts = For parts. Each grade has a distinct badge color. |
| BR-02 | Battery is an integer 0–100. Required for Laptop/Phone/Tablet; null for Accessory. |
| BR-03 | Money in VND. Display format: `190.000 ₫`. Shipping = 30 000 ₫ when subtotal < 500 000 ₫, else free. Total = subtotal + shipping. |
| BR-04 | Cannot add to cart or place order when stock = 0 or quantity > stock. Placing an order reduces stock. |
| BR-05 | Order status starts as New. Available statuses: New, Shipping, Completed, Cancelled. |
| BR-06 | On first run (empty DB) the app auto-seeds from `seed/seed-products.json`. `npm run seed` resets to that data and deletes all orders. |

### Non-functional

- Runs locally: `npm run dev`  
- Data persists across restarts (SQLite file)  
- `npm test` passes (Vitest + pytest + Playwright)  
- Brand: Instrument Sans/Serif/JetBrains Mono fonts; Sea Green primary `#06D6A0`; page background `#F0F4F5`; Midnight ink `#073B4C`
