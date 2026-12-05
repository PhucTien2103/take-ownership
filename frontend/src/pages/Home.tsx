import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { getProducts, imageUrl, Product } from "../api";
import { GradeBadge } from "../components/GradeBadge";
import { Money } from "../components/Money";

const CATEGORIES: { value: string; label: string }[] = [
  { value: "laptop", label: "Laptop" },
  { value: "dien-thoai", label: "Phone" },
  { value: "may-tinh-bang", label: "Tablet" },
  { value: "phu-kien", label: "Accessory" },
];

const GRADES = ["A", "B", "C", "Parts"];

export default function Home() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [grade, setGrade] = useState("");

  const { data: products = [], isLoading, error } = useQuery({
    queryKey: ["products", search, category, grade],
    queryFn: () =>
      getProducts({
        search: search || undefined,
        category: category || undefined,
        grade: grade || undefined,
      }),
  });

  if (isLoading) return <div className="empty-state">Đang tải...</div>;
  if (error) return <div className="empty-state">Không thể tải sản phẩm.</div>;

  return (
    <div>
      <h1 className="page-title">Thiết bị tân trang</h1>

      {/* Filters */}
      <div className="filters">
        <input
          className="form-control filters__search"
          placeholder="Tìm theo tên..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {/* Category filter buttons */}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button
            className={`btn btn--sm ${category === "" ? "btn--primary" : "btn--ghost"}`}
            onClick={() => setCategory("")}
          >
            All
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.value}
              className={`btn btn--sm ${category === c.value ? "btn--primary" : "btn--ghost"}`}
              onClick={() => setCategory(c.value)}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Grade filter buttons */}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button
            className={`btn btn--sm ${grade === "" ? "btn--secondary" : "btn--ghost"}`}
            onClick={() => setGrade("")}
          >
            All
          </button>
          {GRADES.map((g) => (
            <button
              key={g}
              className={`btn btn--sm ${grade === g ? "btn--secondary" : "btn--ghost"}`}
              onClick={() => setGrade(g)}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {products.length === 0 ? (
        <div className="empty-state">Không tìm thấy sản phẩm.</div>
      ) : (
        <div className="product-grid">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} onClick={() => navigate(`/products/${p.id}`)} />
          ))}
        </div>
      )}
    </div>
  );
}

function ProductCard({ product: p, onClick }: { product: Product; onClick: () => void }) {
  const src = p.image ? imageUrl(p.image) : null;

  return (
    <div
      className="product-card"
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onClick()}
    >
      {p.stock === 0 && <span className="sold-out-overlay">Sold out</span>}
      {src ? (
        <img className="product-card__img" src={src} alt={p.name} loading="lazy" />
      ) : (
        <div className="product-card__img-placeholder">No photo</div>
      )}
      <div className="product-card__body">
        <div className="product-card__name">{p.name}</div>
        <div className="product-card__meta">
          {/* Badge shows only letter on home page */}
          <GradeBadge grade={p.grade} />
          {p.battery !== null && (
            <span className="product-card__battery">{p.battery}%</span>
          )}
        </div>
        <div className="product-card__price">
          <Money amount={p.price} />
        </div>
      </div>
    </div>
  );
}
