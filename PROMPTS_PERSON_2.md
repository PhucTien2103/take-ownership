# Prompts cho Người 2 — Frontend

Dán từng prompt vào Kiro Crew theo đúng thứ tự. Chờ agent xong bước nào thì mới dán bước tiếp theo.

---

## BƯỚC 1 — Phút 0: Tạo branch (chạy trong terminal)

```bash
git switch main
git pull origin main
git switch -c feature/frontend
```

Trong khi chờ Người 1 dựng skeleton (phút 0–15): đọc `docs/requirements.md` và `docs/BRAND.md`.

---

## BƯỚC 2 — Phút 15: Lấy skeleton từ Người 1

Khi Người 1 báo "skeleton xong", chạy trong terminal:

```bash
git fetch origin
git pull origin feature/backend
```

---

## BƯỚC 3 — Phút 15–25: App shell + Brand

Dán vào Kiro Crew chat:

```
Set up the React frontend inside frontend/ using the existing Vite + React + TypeScript scaffold.

1. Install dependencies inside frontend/:
   - react-router-dom (v6+)
   - @tanstack/react-query
   - Dev: vitest, @testing-library/react, @testing-library/jest-dom, jsdom

2. frontend/src/index.css — add Google Fonts import and CSS variables:
   @import url for Instrument Sans (400,600,700), Instrument Serif (italic), JetBrains Mono from Google Fonts
   CSS variables: --color-primary #06D6A0, --color-primary-dark #04A87D, --color-secondary #FFC145, --color-secondary-dark #CC9A36, --color-tertiary #F78C6B, --color-info #118AB2, --color-alert #EF476F, --color-midnight #073B4C, --color-sea-mist #CDD8DB, --color-bg #F0F4F5
   body: font Instrument Sans, background var(--color-bg), color var(--color-midnight)

3. frontend/src/api.ts — API client with base URL http://localhost:8000:
   - getProducts(params?: { search?, category?, grade? }): GET /api/products with query string
   - getProduct(id: string): GET /api/products/{id}
   - createProduct(data): POST /api/products
   - updateProduct(id, data): PUT /api/products/{id}
   - getOrders(): GET /api/orders
   - createOrder(data): POST /api/orders, reject promise on non-ok response
   - imageUrl(imagePath: string): return "http://localhost:8000/images/" + filename stripped of "images/" prefix

4. frontend/src/utils.ts:
   export function formatVND(amount: number): string — use toLocaleString('vi-VN') + ' ₫'
   export function calcShipping(subtotal: number): number — return 0 if >= 500000, else 30000

5. frontend/src/CartContext.tsx — React context with localStorage persistence (key "cart"):
   CartItem: { product: Product, quantity: number }
   Provide: items, addItem(product, qty), updateQty(productId, qty), removeItem(productId), clearCart(), totalItems (sum of all quantities)

6. frontend/src/main.tsx — wrap app in QueryClientProvider and CartProvider, set up React Router with these routes:
   / → Home
   /products/:id → ProductDetail
   /cart → Cart
   /checkout → Checkout
   /confirmation → Confirmation
   /admin/products → AdminProducts
   /admin/orders → AdminOrders

7. frontend/src/components/Header.tsx — always visible header:
   - Shop name "Take Ownership" linking to /
   - Cart icon showing totalItems from CartContext
   - Nav: Store (/) and Admin (/admin/products)

Do not touch backend/, docs/, seed/, .kiro/, agentworks-docs/.

After done:
  git add frontend
  git commit -m "Build: app shell, routing, brand"
  git push -u origin feature/frontend
```

---

## BƯỚC 4 — Phút 25–45: Trang chủ + Trang chi tiết

Dán vào Kiro Crew chat:

```
Build the Home page and Product Detail page.

1. frontend/src/components/GradeBadge.tsx:
   Pill badge showing grade letter. Colors: A → #04A87D (dark text), B → #CC9A36 (dark text), C → #F78C6B (dark text), Parts → #EF476F (white text).
   Show full label on detail page: A="Like new", B="Light wear", C="Visible wear", Parts="For parts"

2. frontend/src/pages/Home.tsx:
   - Fetch getProducts({ search, category, grade }) using React Query
   - Search input: filter by name, case-insensitive, debounced
   - Category filter buttons: All | Laptop | Phone | Tablet | Accessory (map to: all | laptop | dien-thoai | may-tinh-bang | phu-kien)
   - Grade filter buttons: All | A | B | C | Parts
   - Product grid (3-4 columns): each card shows image (via api.imageUrl), name, GradeBadge, battery as "92%" number (hide if null), price via formatVND
   - Show "Sold out" badge when stock === 0
   - Click card → navigate to /products/:id
   - Panels: white background, rounded corners, no border

3. frontend/src/pages/ProductDetail.tsx:
   - Fetch getProduct(id) using React Query
   - Show: large image, name, GradeBadge with meaning, battery bar (div width = battery%, show percentage number), price formatVND, stock ("X in stock" or "Sold out")
   - Quantity picker: number input min=1 max=product.stock, disabled when sold out
   - "Thêm vào giỏ" button: calls addItem(product, quantity) then navigates to /cart
   - Button disabled + shows "Sold out" when stock === 0
   - Hide battery section entirely when battery is null

Do not touch backend/, docs/, seed/, .kiro/, agentworks-docs/.

After done:
  git add frontend
  git commit -m "Build: home page and product detail"
  git push origin feature/frontend
```

---

## BƯỚC 5 — Phút 45–62: Giỏ hàng + Checkout

Dán vào Kiro Crew chat:

```
Build the Cart, Checkout and Confirmation pages.

1. frontend/src/pages/Cart.tsx:
   - Read from CartContext
   - For each item: small image (api.imageUrl), name, unit price (formatVND), quantity input (min 1, max product.stock), remove button
   - Quantity change calls updateQty, remove calls removeItem
   - Summary: subtotal = sum(price * qty), shipping = calcShipping(subtotal) shown as formatVND or "Free" if 0, total = subtotal + shipping shown as formatVND
   - "Tiến hành đặt hàng" button → navigate to /checkout
   - Empty cart: show "Giỏ hàng trống" and link back to /

2. frontend/src/pages/Checkout.tsx:
   - Form with 4 required fields: Họ tên (customer_name), Số điện thoại (customer_phone), Email (customer_email), Địa chỉ (customer_address)
   - On submit: validate all fields are non-empty; show inline error below each empty field; do NOT call API if any field is empty
   - On valid submit: call createOrder({ customer_name, customer_phone, customer_email, customer_address, lines: items.map(i => ({ product_id: i.product.id, quantity: i.quantity })) })
   - On success: call clearCart(), navigate to /confirmation with state { order_code, total }
   - On API error: show error message from response.detail

3. frontend/src/pages/Confirmation.tsx:
   - Read order_code and total from router location state
   - Show: "Đặt hàng thành công!", order code in JetBrains Mono font, total via formatVND, link back to /

Do not touch backend/, docs/, seed/, .kiro/, agentworks-docs/.

After done:
  git add frontend
  git commit -m "Build: cart and checkout"
  git push origin feature/frontend
```

---

## BƯỚC 6 — Phút 62–75: Admin

Dán vào Kiro Crew chat:

```
Build the Admin pages.

1. frontend/src/pages/AdminProducts.tsx:
   - Fetch all products with getProducts()
   - Table columns: small image, name, category, GradeBadge, battery (show number or "—" if null), price (formatVND), stock, Edit button
   - "Thêm sản phẩm" button opens a modal form
   - Edit button opens the same form pre-filled with product data
   - Form fields:
     * name (text, required)
     * category (select): Laptop → laptop, Phone → dien-thoai, Tablet → may-tinh-bang, Accessory → phu-kien
     * grade (select): A, B, C, Parts
     * battery (number 0–100): hide this field when category is phu-kien
     * price (number, required, VND)
     * stock (number, required)
     * description (textarea)
     * image (text, optional — filename like "images/macbook-air-m1.jpg")
   - Add: call createProduct(data), refresh list
   - Edit: call updateProduct(id, data), refresh list

2. frontend/src/pages/AdminOrders.tsx:
   - Fetch getOrders()
   - Table columns: order code (JetBrains Mono), customer name, phone, total (formatVND), status, created date
   - Newest orders first

Do not touch backend/, docs/, seed/, .kiro/, agentworks-docs/.

After done:
  git add frontend
  git commit -m "Build: admin products and orders"
  git push origin feature/frontend
```

---

## BƯỚC 7 — Phút 75–83: Tests

Dán vào Kiro Crew chat:

```
Write Vitest unit tests in frontend/tests/.

1. frontend/tests/utils.test.ts:
   import { formatVND, calcShipping } from '../src/utils'

   test: formatVND(190000) === '190.000 ₫'
   test: formatVND(14900000) === '14.900.000 ₫'
   test: calcShipping(500_000) === 0
   test: calcShipping(1_000_000) === 0
   test: calcShipping(499_999) === 30_000
   test: calcShipping(0) === 30_000

2. frontend/tests/cart.test.ts:
   Test that totalItems correctly sums units: e.g. 2 items with qty 3 and qty 2 → totalItems === 5

Also update frontend/package.json to have:
  "test": "vitest run"
and configure vitest with jsdom environment.

Then run: npm run test:frontend
Fix any failures until all tests pass.

After passing:
  git add frontend
  git commit -m "Test: frontend unit tests"
  git push origin feature/frontend
```

---

## BƯỚC 8 — Phút 83–90: Merge

Chờ Người 1 báo "merge feature/backend vào main xong". Sau đó chạy trong terminal:

```bash
git fetch origin
git rebase origin/main
git push --force-with-lease origin feature/frontend
```

Vào GitHub, tạo PR `feature/frontend` → `main`, merge vào.
