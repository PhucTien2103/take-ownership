import { Link, NavLink } from "react-router-dom";
import { useCart } from "../cart";

export default function Header() {
  const { totalUnits } = useCart();
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link to="/" className="site-header__logo">Take Ownership</Link>
        <nav className="site-header__nav">
          <NavLink to="/" end>Store</NavLink>
          <NavLink to="/admin/products">Admin Products</NavLink>
          <NavLink to="/admin/orders">Admin Orders</NavLink>
        </nav>
        <Link to="/cart" className="site-header__cart">
          Cart <span className="cart-count">{totalUnits}</span>
        </Link>
      </div>
    </header>
  );
}
