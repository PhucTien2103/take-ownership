import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchProducts, createProduct, updateProduct, Product } from "../api";
import { GradeBadge } from "../components/GradeBadge";
import { Money } from "../components/Money";

const CATEGORIES = ["laptop", "dien-thoai", "may-tinh-bang", "phu-kien"];
const CAT_LABELS: Record<string, string> = {
  laptop: "Laptop", "dien-thoai": "Phone", "may-tinh-bang": "Tablet", "phu-kien": "Accessory",
};
const GRADES = ["A", "B", "C", "Parts"];

type FormData = Omit<Product, "id">;
const EMPTY: FormData = { name: "", category: "laptop", grade: "A", battery: null, price: 0, stock: 0, description: "", image: "" };

export default function AdminProducts() {
  const qc = useQueryClient();
  const { data: products = [], isLoading } = useQuery({ queryKey: ["products"], queryFn: fetchProducts });
  const [modal, setModal] = useState<{ open: boolean; editing: Product | null }>({ open: false, editing: null });
  const [form, setForm] = useState<FormData>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function openAdd() { setForm(EMPTY); setModal({ open: true, editing: null }); setError(""); }
  function openEdit(p: Product) {
    setForm({ name: p.name, category: p.category, grade: p.grade, battery: p.battery, price: p.price, stock: p.stock, description: p.description ?? "", image: p.image ?? "" });
    setModal({ open: true, editing: p });
    setError("");
  }
  function close() { setModal({ open: false, editing: null }); }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError("");
    try {
      const payload = { ...form, battery: form.battery === null || String(form.battery) === "" ? null : Number(form.battery), price: Number(form.price), stock: Number(form.stock) };
      if (modal.editing) await updateProduct(modal.editing.id, payload);
      else await createProduct(payload);
      await qc.invalidateQueries({ queryKey: ["products"] });
      close();
    } catch (err: any) {
      setError(err?.response?.data?.detail ?? "Lưu thất bại.");
    } finally {
      setSaving(false);
    }
  }

  function f(key: keyof FormData, label: string, type = "text") {
    const value = form[key] ?? "";
    return (
      <div className="form-group">
        <label>{label}</label>
        <input type={type} className="form-control" value={String(value)}
          onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))} />
      </div>
    );
  }

  return (
    <div>
      <div className="admin-header">
        <h1 className="page-title" style={{ marginBottom: 0 }}>Sản phẩm</h1>
        <button className="btn btn--primary" onClick={openAdd}>+ Thêm sản phẩm</button>
      </div>
      {isLoading ? <div className="empty-state">Đang tải...</div> : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Tên</th><th>Danh mục</th><th>Grade</th><th>Pin</th><th>Giá</th><th>Kho</th><th></th></tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 600 }}>{p.name}</td>
                  <td style={{ fontSize: "0.85rem" }}>{CAT_LABELS[p.category] ?? p.category}</td>
                  <td><GradeBadge grade={p.grade} /></td>
                  <td style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>{p.battery !== null ? `${p.battery}%` : "—"}</td>
                  <td><Money amount={p.price} /></td>
                  <td style={{ fontFamily: "var(--font-mono)" }}>{p.stock}</td>
                  <td><button className="btn btn--ghost btn--sm" onClick={() => openEdit(p)}>Sửa</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal.open && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && close()}>
          <div className="modal">
            <div className="modal__title">{modal.editing ? "Sửa sản phẩm" : "Thêm sản phẩm"}</div>
            {error && <div className="alert alert--error">{error}</div>}
            <form onSubmit={handleSave}>
              {f("name", "Tên sản phẩm")}
              <div className="form-group">
                <label>Danh mục</label>
                <select className="form-control" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{CAT_LABELS[c]}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Grade</label>
                <select className="form-control" value={form.grade} onChange={(e) => setForm((p) => ({ ...p, grade: e.target.value }))}>
                  {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              {f("battery", "Pin (%, để trống nếu là phụ kiện)", "number")}
              {f("price", "Giá (VND)", "number")}
              {f("stock", "Tồn kho", "number")}
              {f("description", "Mô tả")}
              {f("image", "Ảnh (đường dẫn, vd: images/macbook-air-m1.jpg)")}
              <div className="modal__footer">
                <button type="button" className="btn btn--ghost" onClick={close}>Hủy</button>
                <button type="submit" className="btn btn--primary" disabled={saving}>{saving ? "Đang lưu..." : "Lưu"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
