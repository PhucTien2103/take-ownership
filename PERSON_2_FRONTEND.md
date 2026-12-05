# Người 2 — Frontend

## Branch

```bash
git switch main
git pull origin main
git switch -c feature/frontend
```

## File được sửa

```
frontend/
```

## Không được sửa

```
backend/
pyproject.toml
uv.lock
docs/
seed/
.kiro/
agentworks-docs/
```

---

## Lịch 90 phút

### Phút 0–15 — Chuẩn bị

Trong khi Người 1 lái AgentWorks, bạn:
1. Đọc `docs/requirements.md` và `docs/BRAND.md`.
2. Thống nhất API contract với Người 1 (xem bảng cuối file).
3. Chờ Người 1 báo skeleton xong rồi `git pull` về.

---

### Phút 15–25 — App shell

Sau khi có skeleton từ Người 1:

```bash
git pull origin feature/backend
```

Dựng:
- React Router: routes cho `/`, `/products/:id`, `/cart`, `/checkout`, `/confirmation`, `/admin/products`, `/admin/orders`.
- Header chung: tên shop, cart icon với số lượng items.
- `frontend/src/api.ts`: hàm gọi tất cả endpoint đã thống nhất.
- Font từ Google Fonts: Instrument Sans (heading + body), Instrument Serif (accent), JetBrains Mono (số/code).
- Màu brand trong CSS variables:

```css
--color-primary: #06D6A0;
--color-secondary: #FFC145;
--color-tertiary: #F78C6B;
--color-info: #118AB2;
--color-alert: #EF476F;
--color-midnight: #073B4C;
--color-sea-mist: #CDD8DB;
--color-bg: #F0F4F5;
```

```bash
git add frontend
git commit -m "Build: app shell, routing, brand"
```

---

### Phút 25–45 — Trang chủ và trang chi tiết

#### Trang chủ (`/`)
- Grid sản phẩm: ảnh, tên, giá (format `190.000 ₫`), grade badge, số % battery.
- Grade badge màu: A → Sea Green, B → Marigold, C → Coral, Parts → Raspberry.
- Search theo tên (không phân biệt hoa thường).
- Filter theo category (Laptop, Phone, Tablet, Accessory).
- Filter theo grade (A, B, C, Parts).
- Hiển thị "Sold out" khi stock = 0.

#### Trang chi tiết (`/products/:id`)
- Ảnh lớn, tên, mô tả, giá, grade với chú thích ý nghĩa, battery bar, stock còn lại.
- Quantity picker (không cho vượt stock, không cho < 1).
- Nút "Thêm vào giỏ".
- Nút bị disable và hiện "Sold out" khi stock = 0.

```bash
git add frontend
git commit -m "Build: home page and product detail"
```

---

### Phút 45–62 — Giỏ hàng và Checkout

#### Giỏ hàng (`/cart`)
- Số lượng items trong header luôn hiển thị (đếm tổng units).
- Danh sách: ảnh nhỏ, tên, đơn giá, quantity picker, nút xoá.
- Không cho tăng quá stock.
- Subtotal, shipping (0 nếu ≥ 500.000 ₫, ngược lại 30.000 ₫), total.
- Nút "Đặt hàng" đi đến `/checkout`.

#### Checkout (`/checkout`)
- Form: Họ tên, Số điện thoại, Email, Địa chỉ — tất cả bắt buộc.
- Lỗi ngay dưới field khi để trống và submit.
- Không tạo đơn khi còn field trống.
- Gọi `POST /api/orders`, nhận `order_code` rồi chuyển đến `/confirmation`.

#### Xác nhận (`/confirmation`)
- Hiển thị mã đơn hàng và tổng tiền.

```bash
git add frontend
git commit -m "Build: cart and checkout"
```

---

### Phút 62–75 — Admin

#### Admin sản phẩm (`/admin/products`)
- Bảng: ảnh nhỏ, tên, category, grade, battery, giá, stock.
- Nút "Thêm sản phẩm" mở form.
- Nút "Sửa" trên mỗi hàng mở form điền sẵn.
- Form: name, category (dropdown), grade (dropdown), battery (số, ẩn khi Accessory), price, stock, description, image (chọn từ danh sách ảnh có sẵn trong `seed/images/` hoặc để trống).

#### Admin đơn hàng (`/admin/orders`)
- Bảng: mã đơn, tên khách, tổng tiền, trạng thái, ngày tạo — mới nhất trước.

```bash
git add frontend
git commit -m "Build: admin products and orders"
```

---

### Phút 75–83 — Tests và sửa giao diện

Viết Vitest tests trong `frontend/tests/`:
- Format tiền VND đúng (`190.000 ₫`).
- Tính shipping: subtotal ≥ 500000 → 0, dưới → 30000.
- Cart count cộng đúng tổng units.

Kiểm tra brand: font đúng, màu đúng, panel bo tròn không có viền.

```bash
git add frontend
git commit -m "Test: frontend unit tests"
```

---

### Phút 83–90 — Merge và nộp bài

```bash
git push origin feature/frontend
```

Chờ Người 1 merge `feature/backend` vào `main` xong, rồi:

```bash
git fetch origin
git rebase origin/main
git push --force-with-lease
```

Sau đó merge `feature/frontend` vào `main`.

---

## API contract — thống nhất với Người 1 trước phút 15

| Endpoint | Dùng ở đâu |
|---|---|
| `GET /api/products` | Trang chủ, Admin sản phẩm |
| `GET /api/products/{id}` | Trang chi tiết |
| `POST /api/products` | Admin thêm sản phẩm |
| `PUT /api/products/{id}` | Admin sửa sản phẩm |
| `POST /api/orders` | Checkout |
| `GET /api/orders` | Admin đơn hàng |
| `GET /images/{filename}` | Lấy ảnh sản phẩm |

Query params cho `GET /api/products`: `?search=`, `?category=`, `?grade=`

Payload `POST /api/orders`:
```json
{
  "customer_name": "...",
  "customer_phone": "...",
  "customer_email": "...",
  "customer_address": "...",
  "lines": [
    { "product_id": 1, "quantity": 2 }
  ]
}
```

Response: `{ "order_code": "TO-XXXX", "total": 500000 }`

---

## Format tiền

Dùng hàm này ở mọi chỗ hiển thị giá:

```ts
function formatVND(amount: number): string {
  return amount.toLocaleString('vi-VN').replace(/\./g, '.') + ' ₫';
  // Kết quả: "190.000 ₫"
}
```

---

## Checklist cuối

- [ ] Trang chủ hiển thị đủ 10 sản phẩm với ảnh, giá, grade, battery
- [ ] Search và filter hoạt động
- [ ] "Sold out" hiển thị khi stock = 0
- [ ] Giỏ hàng: thêm, sửa số lượng, xoá, shipping và total đúng
- [ ] Checkout: validate form, tạo đơn, hiện order code
- [ ] Admin: thêm/sửa sản phẩm, bảng đơn hàng
- [ ] Cart count trong header luôn đúng
- [ ] Giao diện theo brand (font, màu, bo tròn)
- [ ] `frontend/` không có lỗi console
- [ ] `docs/` và `seed/` không bị sửa
