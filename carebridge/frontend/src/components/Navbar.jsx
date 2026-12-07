import { NavLink, Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";

const links = [
  ["/", "Home"], ["/first-aid", "First Aid"], ["/preparedness", "Preparedness"],
  ["/inclusive-care", "Inclusive Care"], ["/parent-baby", "Parent & Baby"],
  ["/signconnect", "SignConnect"], ["/shop", "Shop"], ["/about", "About"], ["/contact", "Contact"],
];

export default function Navbar() {
  const { count } = useCart();
  return (
    <header>
      <a className="skip-link" href="#main">Skip to main content</a>
      <nav className="navbar navbar-expand-xl cb-nav" aria-label="Main">
        <div className="container">
          <Link className="navbar-brand cb-brand" to="/">CareBridge</Link>
          <Link className="btn btn-emergency d-xl-none ms-auto me-2" to="/emergency">Emergency help</Link>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse"
                  data-bs-target="#nav" aria-controls="nav" aria-expanded="false" aria-label="Toggle menu">
            <span className="navbar-toggler-icon" />
          </button>
          <div className="collapse navbar-collapse" id="nav">
            <ul className="navbar-nav me-auto">
              {links.map(([to, label]) => (
                <li className="nav-item" key={to}>
                  <NavLink className="nav-link" to={to} end={to === "/"}>{label}</NavLink>
                </li>
              ))}
              <li className="nav-item">
                <NavLink className="nav-link" to="/cart">Cart ({count})</NavLink>
              </li>
            </ul>
            <Link className="btn btn-emergency d-none d-xl-inline-block" to="/emergency">Emergency help</Link>
          </div>
        </div>
      </nav>
    </header>
  );
}