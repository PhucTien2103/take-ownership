# Execution Plan — Take Ownership Web Shop

## Approach

Single unit of work. Greenfield project (only docs and seed data exist).  
Lean detail level, addons off, extras out of scope.

## Stages

| Stage | Decision | Status |
|-------|----------|--------|
| Workspace Scan | Always | Done |
| Codebase Analysis | Skip — greenfield | Skipped |
| Requirements Analysis | Lean | Done |
| Delivery Planning | Always | Done |
| User Stories | Skip — full spec provided | Skipped |
| Solution Design | Skip — no new components needed | Skipped |
| Work Breakdown | Skip — single unit | Skipped |
| Implementation | One unit | Done |
| Build and Verify | Always | Pending |

## File layout

```
package.json                     root npm scripts (dev, seed, test)
pyproject.toml                   Python project config
backend/
  app/
    main.py                      FastAPI + CORS + static images
    db.py                        SQLAlchemy Core, tables, auto-seed
    rules/
      shipping.py                calculate_shipping(subtotal) -> int
      stock.py                   check_stock(stock, qty) -> None|raises
    routes/
      products.py                GET/POST/PUT /api/products
      orders.py                  GET/POST /api/orders
  seed.py                        reset script
  tests/
    test_shipping.py
    test_stock.py
frontend/
  src/
    main.tsx                     entry point
    App.tsx                      routes
    api.ts                       axios calls
    cart.tsx                     CartContext
    index.css                    brand styles
    components/
      Header.tsx
      GradeBadge.tsx
      BatteryBar.tsx
      Money.tsx
    pages/
      Home.tsx
      Product.tsx
      Cart.tsx
      Checkout.tsx
      Confirmation.tsx
      AdminProducts.tsx
      AdminOrders.tsx
    tests/
      setup.ts
      money.test.ts
      shipping.test.ts
e2e/
  playwright.config.ts
  order.spec.ts
```

## Key decisions

- Cart: in-memory React Context (no persistence — extra out of scope)
- Backend is source of truth for prices and stock
- Images: served by FastAPI at `/images/{filename}`, proxied by Vite
- Auto-seed: `db.py` checks product count on startup; inserts seed data if 0
- Shipping and stock logic live only in `backend/app/rules/`
- Playwright e2e uses `channel: 'chrome'`, starts its own servers via `webServer`
