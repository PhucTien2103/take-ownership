import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getProducts, createProduct, updateProduct, imageUrl, Product } from "../api";
import { GradeBadge } from "../components/GradeBadge";
import { Money } from "../components/Money";

const CATEGORIES: { value: string; label: string }[] = [
  { value: "laptop", label: "Laptop" },
  { value: "dien-thoai", label: "Phone" },
  { value: "may-tinh-bang", label: "Tablet" },
  { value: "phu-kien", label: "Accessory" },
];

const GRADES = ["A", "B", "C", "Parts"];

type FormData = Omit<Product, "id">;

const EMPTY: FormData = {
  name: "",
  category: "laptop",
  grade: "A",
  battery: null,
  price: 0,
  stock: 0,
  description: "",
  image: "",
};

function toFormData(p: Product): FormData {
  return {
    name: p.name,
    category: p.category,
    grade: p.grade,
    battery: p.battery,
    price: p.price,
    stock: p.stock,
    description: p.description ?? "",
    image: p.image ?? "",
  };
}

export default function AdminProducts() {
  const qc = useQueryClient();
  const { data: products = [], isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: () => getProducts(),
  });

  const [modal, setModal] = useState<{ open: boolean; editing: Product | null }>({
    open: false,
    editing: null,
  });
  const [form, setForm] = useState<FormData>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function openAdd() {
    setForm(EMPTY);
    setModal({ open: true, editing: null });
    setError("");
  }

  function openEdit(p: Product) {
    setForm(toFormData(p));
    setModal({ open: true, editing: p });
    setError("");
  }

  function close() {
    setModal({ open: false, editing: null });
  }

  function setField<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const isAccessory = form.category === "phu-kien";
      const payload: FormData = {
        ...form,
        battery: isAccessory ? null : (form.battery === null || String(form.battery) === "" ? null : Number(form.battery)),
        price: Number(form.price),
        stock: Number(form.stock),
        image: (form.image as string).trim() || null,
        description: (form.description as string).trim() || null,
      };
      if (modal.editing) {
        await updateProduct(modal.editing.id, payload);
      } else {
        await createProduct(payload);
      }
      await qc.invalidateQueries({ queryKey: ["products"] });
      close();
    } catch (err: any) {
      setError(err?.response?.data?.detail ?? "Lưu thất bại.");
    } finally {
      setSaving(false);
    }
  }

  const isAccessory = form.category === "phu-kien";

  return (
    <div>
      <div className="admin-header">
        <h1 className="page-title" style={{ marginBottom: 0 }}>
          Sản phẩm
        </h1>
        <button className="btn btn--primary" onClick={openAdd}>
          + Thêm sản phẩm
        </button>
      </div>

      {isLoading ? (
        <div className="empty-state">Đang tải...</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ảnh</th>
                <th>Tên</th>
                <th>Danh mục</th>
                <th>Grade</th>
                <th>Pin</th>
                <th>Giá</th>
                <th>Kho</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const src = p.image ? imageUrl(p.image) : null;
                return (
                  <tr key={p.id}>
                    <td>
                      {src ? (
                        <img
                          src={src}
                          alt={p.name}
                          style={{
                            width: 48,
                            height: 48,
                            objectFit: "cover",
                            borderRadius: "var(--radius-sm)",
                            background: "var(--color-bg)",
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: 48,
                            height: 48,
                            background: "var(--color-bg)",
                            borderRadius: "var(--radius-sm)",
                          }}
                        />
                      )}
                    </td>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td style={{ fontSize: "0.85rem" }}>
                      {CATEGORIES.find((c) => c.value === p.category)?.label ?? p.category}
                    </td>
                    <td>
                      <GradeBadge grade={p.grade} />
                    </td>
                    <td style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>
                      {p.battery !== null ? `${p.battery}%` : "—"}
                    </td>
                    <td>
                      <Money amount={p.price} />
                    </td>
                    <td style={{ fontFamily: "var(--font-mono)" }}>{p.stock}</td>
                    <td>
                      <button className="btn btn--ghost btn--sm" onClick={() => openEdit(p)}>
                        Sửa
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {modal.open && (
        <div
          className="modal-overlay"
          onClick={(e) => e.target === e.currentTarget && close()}
        >
          <div className="modal">
            <div className="modal__title">
              {modal.editing ? "Sửa sản phẩm" : "Thêm sản phẩm"}
            </div>

            {error && <div className="alert alert--error">{error}</div>}

            <form onSubmit={handleSave}>
              {/* Name */}
              <div className="form-group">
                <label>Tên sản phẩm</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={form.name}
                  onChange={(e) => setField("name", e.target.value)}
                />
              </div>

              {/* Category */}
              <div className="form-group">
                <label>Danh mục</label>
                <select
                  className="form-control"
                  value={form.category}
                  onChange={(e) => setField("category", e.target.value)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Grade */}
              <div className="form-group">
                <label>Grade</label>
                <select
                  className="form-control"
                  value={form.grade}
                  onChange={(e) => setField("grade", e.target.value)}
                >
                  {GRADES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              {/* Battery — hidden for Accessory */}
              {!isAccessory && (
                <div className="form-group">
                  <label>Pin (%, 0–100)</label>
                  <input
                    type="number"
                    className="form-control"
                    min={0}
                    max={100}
                    value={form.battery ?? ""}
                    onChange={(e) =>
                      setField("battery", e.target.value === "" ? null : Number(e.target.value))
                    }
                  />
                </div>
              )}

              {/* Price */}
              <div className="form-group">
                <label>Giá (VND)</label>
                <input
                  type="number"
                  className="form-control"
                  required
                  min={0}
                  value={form.price}
                  onChange={(e) => setField("price", Number(e.target.value))}
                />
              </div>

              {/* Stock */}
              <div className="form-group">
                <label>Tồn kho</label>
                <input
                  type="number"
                  className="form-control"
                  required
                  min={0}
                  value={form.stock}
                  onChange={(e) => setField("stock", Number(e.target.value))}
                />
              </div>

              {/* Description */}
              <div className="form-group">
                <label>Mô tả</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={form.description ?? ""}
                  onChange={(e) => setField("description", e.target.value)}
                  style={{ resize: "vertical" }}
                />
              </div>

              {/* Image */}
              <div className="form-group">
                <label>Ảnh (đường dẫn, vd: images/macbook-air-m1.jpg)</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="images/ten-anh.jpg"
                  value={form.image ?? ""}
                  onChange={(e) => setField("image", e.target.value)}
                />
              </div>

              <div className="modal__footer">
                <button type="button" className="btn btn--ghost" onClick={close}>
                  Hủy
                </button>
                <button type="submit" className="btn btn--primary" disabled={saving}>
                  {saving ? "Đang lưu..." : "Lưu"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
