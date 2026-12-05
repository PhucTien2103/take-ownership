# Prompts cho Người 1 — Backend + AgentWorks

Dán từng prompt vào Kiro Crew theo đúng thứ tự. Chờ agent xong bước nào thì mới dán bước tiếp theo.

---

## BƯỚC 1 — Phút 0: Tạo branch (chạy trong terminal)

```bash
git switch main
git pull origin main
git switch -c feature/backend
```

---

## BƯỚC 2 — Phút 0–15: Lái AgentWorks

Dán vào Kiro Crew chat:

```
Build the Take Ownership web shop described in docs/requirements.md,
with the stack in docs/TECH_STACK.md, the brand in docs/BRAND.md and the
sample data in seed/seed-products.json.

We have 90 minutes in total, so:
- use the Lean level of detail and leave the addons off,
- run Requirements Analysis and Delivery Planning so agentworks-docs/ gets
  requirements.md and execution-plan.md, then only the other stages this needs,
  as one unit of work,
- build the required part first and leave "Extras, if there's time" out of scope.
```

Khi AgentWorks hỏi mức chi tiết → gõ: `Lean`

Khi AgentWorks hỏi có muốn bỏ stage nào → dán:

```
Skip User Stories, Non-Functional Requirements and Infrastructure Design.
Stack is already fixed in docs/TECH_STACK.md.
```

Khi AgentWorks hỏi duyệt Delivery Planning → gõ: `Approved`

Sau khi thấy file `agentworks-docs/requirements.md` và `agentworks-docs/execution-plan.md` xuất hiện, chạy trong terminal:

```bash
git add agentworks-docs .kiro
git commit -m "Define: requirements and plan"
```

---

## BƯỚC 3 — Phút 15–25: Dựng skeleton

Dán vào Kiro Crew chat:

```
Create the project skeleton so all four npm commands work from the repo root.

Requirements:
- package.json at root with npm workspace pointing to frontend/, scripts: dev (runs backend + frontend together with concurrently), seed (runs uv run python backend/seed.py), test (runs pytest + vitest + playwright)
- pyproject.toml at root for Python backend with FastAPI, uvicorn, sqlalchemy, python-multipart dependencies, Python 3.12
- Run uv sync to generate uv.lock
- backend/app/main.py: minimal FastAPI app that starts without error
- frontend/: minimal Vite + React + TypeScript app with package.json that has dev and test scripts

Do not touch docs/ or seed/.
After creating all files, run: npm install
Then commit:
  git add .
  git commit -m "Build: project skeleton, npm commands working"
  git push -u origin feature/backend
```

Khi agent xong → báo cho Người 2: "skeleton xong rồi, pull về đi".

---

## BƯỚC 4 — Phút 25–40: Database + Rules

Dán vào Kiro Crew chat:

```
Create the database layer and business rules for the backend.

1. backend/app/db.py using SQLAlchemy Core (no raw SQL), SQLite at data/shop.db:
   - Table products: id (TEXT PK), name, category, grade, battery (nullable int), price (int), stock (int), description, image
   - Table orders: id (int autoincrement), order_code (unique), customer_name, customer_phone, customer_email, customer_address, shipping_fee (int), total (int), status (default "New"), created_at (ISO 8601 text)
   - Table order_lines: id (int autoincrement), order_id (FK), product_id (FK), quantity (int), unit_price (int)
   - On first startup when products table is empty: load all products from seed/seed-products.json, keep exact ids (d01..d10), names, descriptions

2. backend/app/rules/shipping.py:
   def calculate_shipping(subtotal: int) -> int:
       return 0 if subtotal >= 500_000 else 30_000

3. backend/app/rules/stock.py:
   def check_stock(stock: int, qty: int) -> None:
       raise ValueError("out of stock") if stock == 0
       raise ValueError(f"only {stock} units available") if qty > stock

Do not touch docs/ or seed/.
```

---

## BƯỚC 5 — Phút 40–55: API endpoints

Dán vào Kiro Crew chat:

```
Create the API endpoints for the backend.

1. backend/app/routes/products.py:
   - GET /api/products: return all products, support query params ?search= (name contains, case-insensitive), ?category=, ?grade=
   - GET /api/products/{id}: return one product or 404
   - POST /api/products: create product, body: name, category, grade, battery, price, stock, description, image
   - PUT /api/products/{id}: update product, all fields optional, 404 if not found

2. backend/app/routes/orders.py:
   - POST /api/orders: body is { customer_name, customer_phone, customer_email, customer_address, lines: [{product_id, quantity}] }
     Logic: for each line fetch product (404 if missing), call check_stock (400 on ValueError), calculate subtotal, call calculate_shipping, generate order_code as "TO-" + 6 random uppercase alphanumeric chars, insert order and lines in one transaction, deduct stock per product, return { order_code, total }
   - GET /api/orders: return all orders newest first, include lines with product name and unit price

3. Update backend/app/main.py:
   - Include both routers with prefix /api
   - Mount seed/images/ at /images using StaticFiles
   - Enable CORS for http://localhost:5173

4. Create backend/seed.py: when run, drop and recreate all tables, reload all products from seed/seed-products.json, delete all orders. Print "Seed complete."

After done:
  git add backend pyproject.toml uv.lock
  git commit -m "Build: product and order API"
  git push origin feature/backend
```

---

## BƯỚC 6 — Phút 55–68: Tests

Dán vào Kiro Crew chat:

```
Write pytest tests for the business rules.

1. backend/tests/test_shipping.py — test calculate_shipping:
   - calculate_shipping(500_000) == 0
   - calculate_shipping(1_000_000) == 0
   - calculate_shipping(499_999) == 30_000
   - calculate_shipping(0) == 30_000
   - calculate_shipping(190_000) == 30_000

2. backend/tests/test_stock.py — test check_stock:
   - check_stock(0, 1) raises ValueError containing "out of stock"
   - check_stock(5, 6) raises ValueError
   - check_stock(5, 5) does not raise
   - check_stock(5, 1) does not raise

Then run: uv run pytest backend/tests/ -v
Fix any failures until all tests pass.

After passing:
  git add backend/tests
  git commit -m "Test: shipping and stock rules"
  git push origin feature/backend
```

---

## BƯỚC 7 — Phút 68–78: Chạy toàn bộ test

Dán vào Kiro Crew chat:

```
Run npm test from the repo root.
Fix any backend failures until all pytest tests pass.
Report which tests pass and which fail.
```

---

## BƯỚC 8 — Phút 85–90: SUBMISSION.md

Dán vào Kiro Crew chat:

```
Write SUBMISSION.md at the repo root with:
- URL to open the app: http://localhost:5173
- Extras built: none (only required features)
- What is not finished: list anything incomplete
- Extra setup steps: none beyond npm install and npm run dev

Then run:
  git add SUBMISSION.md
  git commit -m "Deploy: submission"
  git push origin feature/backend
```

Sau đó merge `feature/backend` vào `main` trên GitHub (tạo PR → Merge). Báo Người 2 merge được rồi.
