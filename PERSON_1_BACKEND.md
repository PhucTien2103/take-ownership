# Người 1 — Backend + AgentWorks driver

## Branch

```bash
git switch main
git pull origin main
git switch -c feature/backend
```

## File được sửa

```
backend/
pyproject.toml
uv.lock
agentworks-docs/   ← tạo ra bởi AgentWorks, phải commit
.kiro/             ← commit nguyên, không sửa
```

## Không được sửa

```
frontend/
docs/
seed/
```

---

## Lịch 90 phút

### Phút 0–15 — Lái AgentWorks (bắt buộc theo quy định)

Mở Kiro, dán prompt sau vào chat:

```text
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

Khi AgentWorks hỏi:
- Trả lời bằng **một chữ cái** (A, B, C…) để tiết kiệm thời gian.
- Chọn **Lean** khi nó hỏi mức chi tiết.
- Bỏ qua User Stories, Non-Functional Requirements, Infrastructure Design nếu nó đề xuất.
- Duyệt nhanh Delivery Planning — không cần đọc kỹ từng dòng.

Sau khi `agentworks-docs/requirements.md` và `agentworks-docs/execution-plan.md` xuất hiện:

```bash
git add agentworks-docs .kiro
git commit -m "Define: requirements and plan"
```

> **Quy định bắt buộc:** `agentworks-docs/` phải có `requirements.md`, `execution-plan.md`, `audit.md` khi nộp bài.

---

### Phút 15–25 — Dựng skeleton dự án

Tạo cấu trúc thư mục và các file cấu hình để `npm install` và `npm run dev` chạy được.

Cần có:
- `package.json` ở root (npm workspace, scripts: dev, seed, test)
- `pyproject.toml` và `uv.lock`
- `backend/app/main.py` (FastAPI khởi động được)
- `frontend/` cơ bản (Vite + React, chạy được)

Nói với **Người 2** khi skeleton xong để họ bắt đầu frontend.

```bash
git add .
git commit -m "Build: project skeleton, npm commands working"
```

---

### Phút 25–55 — Build backend API

#### Database (`backend/app/db.py`)
- SQLite qua SQLAlchemy Core, không dùng raw SQL.
- Tự load `seed/seed-products.json` khi database trống.
- Bảng `products`: `id`, `name`, `category`, `grade`, `battery`, `price`, `stock`, `description`, `image`.
- Bảng `orders`: `id`, `order_code`, `customer_name`, `customer_phone`, `customer_email`, `customer_address`, `shipping_fee`, `total`, `status`, `created_at`.
- Bảng `order_lines`: `id`, `order_id`, `product_id`, `quantity`, `unit_price`.

#### Rules (`backend/app/rules/`)
- **shipping.py**: subtotal ≥ 500000 → phí 0; dưới → phí 30000.
- **stock.py**: không cho đặt hàng nếu hết hàng hoặc số lượng > stock.

#### API endpoints (`backend/app/routes/`)

```
GET  /api/products              danh sách, hỗ trợ ?search=&category=&grade=
GET  /api/products/{id}         chi tiết
POST /api/products              thêm sản phẩm (admin)
PUT  /api/products/{id}         sửa sản phẩm (admin)
POST /api/orders                tạo đơn, trừ stock
GET  /api/orders                danh sách đơn, mới nhất trước
```

Backend phục vụ ảnh tại `/images/{filename}` từ `seed/images/`.

```bash
git add backend pyproject.toml uv.lock
git commit -m "Build: product and order API"
```

---

### Phút 55–68 — Tests

Viết trong `backend/tests/`:

- `test_shipping.py`: kiểm tra phí 0 khi subtotal ≥ 500000, phí 30000 khi dưới.
- `test_stock.py`: kiểm tra từ chối khi hết hàng, từ chối khi vượt stock, chấp nhận khi hợp lệ.

Chạy kiểm tra nhanh:

```bash
uv run pytest backend/tests/ -v
```

```bash
git add backend/tests
git commit -m "Test: shipping and stock rules"
```

---

### Phút 68–78 — Chạy npm test và sửa lỗi

```bash
npm test
```

Sửa lỗi backend cho đến khi pass. Báo cho **Người 2** biết backend đã ổn để họ test tích hợp.

---

### Phút 78–85 — Tích hợp

Hỗ trợ Người 2 sửa bug tích hợp frontend–backend nếu có. Kiểm tra success criteria 1, 3, 4, 5, 6, 7.

---

### Phút 85–90 — Nộp bài

Viết `SUBMISSION.md`:

```text
Write SUBMISSION.md at the repo root with: the URL that opens the app (http://localhost:5173),
the extras built, what isn't finished, and any extra setup step.
```

```bash
git add .
git commit -m "Deploy: submission"
git push origin feature/backend
```

Merge `feature/backend` vào `main` **trước** khi Người 2 merge.

---

## API contract — thống nhất với Người 2 trước phút 15

| Field | Kiểu | Ghi chú |
|---|---|---|
| `id` | int | |
| `name` | string | |
| `category` | string | `Laptop`, `Phone`, `Tablet`, `Accessory` |
| `grade` | string | `A`, `B`, `C`, `Parts` |
| `battery` | int hoặc null | null cho Accessory |
| `price` | int | VND nguyên |
| `stock` | int | |
| `description` | string | |
| `image` | string | đường dẫn tương đối từ `seed/` |

Lỗi trả về: `{"detail": "mô tả lỗi"}`

---

## Checklist cuối

- [ ] `npm install` chạy được
- [ ] `npm run dev` chạy được
- [ ] `npm run seed` reset được dữ liệu
- [ ] `npm test` pass (pytest + vitest + playwright)
- [ ] `agentworks-docs/` có `requirements.md`, `execution-plan.md`, `audit.md`
- [ ] Ít nhất 5 commit trải ra 45 phút
- [ ] `docs/` và `seed/` không bị sửa
- [ ] `SUBMISSION.md` có ở thư mục gốc
- [ ] Push lên `main` trước giờ kết thúc
