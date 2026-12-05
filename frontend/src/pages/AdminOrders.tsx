import { useQuery } from "@tanstack/react-query";
import { fetchOrders } from "../api";
import { Money } from "../components/Money";

export default function AdminOrders() {
  const { data: orders = [], isLoading, error } = useQuery({ queryKey: ["orders"], queryFn: fetchOrders });

  if (isLoading) return <div className="empty-state">Đang tải...</div>;
  if (error) return <div className="empty-state">Không thể tải đơn hàng.</div>;

  return (
    <div>
      <h1 className="page-title">Đơn hàng</h1>
      {orders.length === 0 ? (
        <div className="empty-state">Chưa có đơn hàng nào.</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Tổng cộng</th>
                <th>Trạng thái</th>
                <th>Ngày tạo</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td style={{ fontFamily: "var(--font-mono)", fontWeight: 600 }}>{o.order_code}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{o.customer_name}</div>
                    <div style={{ fontSize: "0.82rem", color: "var(--color-text-muted)" }}>{o.customer_phone}</div>
                  </td>
                  <td><Money amount={o.total} /></td>
                  <td><span className={`status-badge status-badge--${o.status}`}>{o.status}</span></td>
                  <td style={{ fontSize: "0.82rem", color: "var(--color-text-muted)" }}>
                    {o.created_at ? new Date(o.created_at).toLocaleDateString("vi-VN") : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
