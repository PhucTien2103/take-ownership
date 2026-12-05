import { useLocation, Link } from "react-router-dom";
import { Money } from "../components/Money";

export default function Confirmation() {
  const { state } = useLocation() as { state: { order_code: string; total: number } | null };

  if (!state) {
    return (
      <div className="confirmation">
        <p>Không tìm thấy thông tin đơn hàng.</p>
        <Link to="/" className="btn btn--primary" style={{ marginTop: 16 }}>Về trang chủ</Link>
      </div>
    );
  }

  return (
    <div className="confirmation">
      <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>✓</div>
      <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: 8 }}>Đặt hàng thành công!</h1>
      <p style={{ color: "var(--color-text-muted)", marginBottom: 16 }}>Mã đơn hàng của bạn:</p>
      <div className="confirmation__code">{state.order_code}</div>
      <p style={{ marginTop: 12, fontWeight: 600, fontSize: "1.05rem" }}>Tổng cộng: <Money amount={state.total} /></p>
      <p style={{ color: "var(--color-text-muted)", marginTop: 8, fontSize: "0.9rem" }}>Chúng tôi sẽ liên hệ để xác nhận đơn hàng.</p>
      <Link to="/" className="btn btn--primary" style={{ marginTop: 24 }}>Tiếp tục mua sắm</Link>
    </div>
  );
}
