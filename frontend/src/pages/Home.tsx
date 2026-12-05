import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { fetchProducts, Product } from "../api";
import { GradeBadge } from "../components/GradeBadge";
import { Money } from "../components/Money";

const CATEGORY_LABELS: Record<string, string> = {
  laptop: "Laptop",
  "dien-thoai": "Phone",
  "may-tinh-bang": "Tablet",
  "phu-kien": "Accessory",
};

function imgSrc(image: string | null): string | null {
  if (!image) return null;
  const parts = image.replace(/\\/g, "/").split("/");
  return `/images/${parts[parts.length - 1]}`;
}

export default function Home() {
  const navigate = useNavigate();
  const { data: products = [], isLoading, error } = useQuery({ queryKey: ["products"], queryFn: fetchProducts });
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [grade, setGrade] = useState("");

  const categories = Array.from(new Set(products.map((p) => p.category)));

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCategory = !category || p.category === category;
    const matchGrade = !grade || p.grade === grade;
    return matchSearch && matchCategory && matchGrade;
  });

  if (isLoading) return <div className="empty-state">Đang tải...</div>;
  if (error) return <div className="empty-state">Không thể tải sản phẩm.</div>;

  return (
    <div>
      <h1 className="page-title">Thiết bị tân trang</h1>
      <div className="filters">
        <input className="form-control filters__search" placeholder="Tìm theo tên..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="form-control" style={{ width: "auto" }} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c] ?? c}</option>)}
        </select>
        <select className="form-control" style={{ width: "auto" }} value={grade} onChange={(e) => setGrade(e.target.value)}>
          <option value="">Tất cả grade</option>
          {["A", "B", "C", "Parts"].map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
      </div>
      {filtered.length === 0 ? (
        <div className="empty-state">Không tìm thấy sản phẩm.</div>
      ) : (
        <div className="product-grid">
          {filtered.map((p) => <ProductCard key={p.id} product={p} onClick={() => navigate(`/products/${p.id}`)} />)}
        </div>
      )}
    </div>
  );
}

function ProductCard({ product: p, onClick }: { product: Product; onClick: () => void }) {
  const src = imgSrc(p.image);
  return (
    <div className="product-card" onClick={onClick} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && onClick()}>
      {p.stock === 0 && <span className="sold-out-overlay">Sold out</span>}
      {src ? <img className="product-card__img" src={src} alt={p.name} loading="lazy" /> : <div className="product-card__img-placeholder">No photo</div>}
      <div className="product-card__body">
        <div className="product-card__name">{p.name}</div>
        <div className="product-card__meta">
          <GradeBadge grade={p.grade} />
          {p.battery !== null && <span className="product-card__battery">{p.battery}%</span>}
        </div>
        <div className="product-card__price"><Money amount={p.price} /></div>
      </div>
    </div>
  );
}
