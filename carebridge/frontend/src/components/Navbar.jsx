
import { NavLink, Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";

const links = [
  ["/", "Home"], ["/first-aid", "First Aid"], ["/preparedness", "Preparedness"],
  ["/inclusive-care", "Inclusive Care"], ["/parent-baby", "Parent & Baby"],
  ["/signconnect", "SignConnect"], ["/shop", "Shop"], ["/contact", "Contact"],
];

export default function Navbar() {
  const { count } = useCart();
  return (
    <header>
      <a className="skip-link" href="#main">Skip to main content</a>
      <nav className="navbar navbar-expand-xl cb-nav" aria-label="Main">
        <div className="container-fluid px-3">
          <Link className="navbar-brand cb-brand" to="/">CareBridge</Link>
          <button className="navbar-toggler ms-auto" type="button" data-bs-toggle="collapse"
                  data-bs-target="#nav" aria-controls="nav" aria-expanded="false" aria-label="Toggle menu">
            <span className="navbar-toggler-icon" />
          </button>
          <div className="collapse navbar-collapse" id="nav">
            <ul className="navbar-nav ms-xl-auto">
              {links.map(([to, label]) => (
                <li className="nav-item" key={to}>
                  <NavLink className="nav-link" to={to} end={to === "/"}>{label}</NavLink>
                </li>
              ))}
              <li className="nav-item">
                <NavLink className="nav-link" to="/cart">Cart ({count})</NavLink>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
}