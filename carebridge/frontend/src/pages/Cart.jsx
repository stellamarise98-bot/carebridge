import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";

export default function Cart() {
  const { items, setQty, remove, total } = useCart();

  if (items.length === 0) {
    return (
      <div className="container mt-5">
        <h1>Your cart</h1>
        <p>Your cart is empty. <Link to="/shop">Browse the shop</Link></p>
      </div>
    );
  }

  return (
    <div className="container mt-5">
      <h1>Your cart</h1>
      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr><th>Product</th><th>Price</th><th>Quantity</th><th>Subtotal</th><th><span className="visually-hidden">Remove</span></th></tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.slug}>
                <td><Link to={`/shop/${i.slug}`}>{i.name}</Link></td>
                <td>KES {i.price_kes.toLocaleString()}</td>
                <td>
                  <label htmlFor={`q-${i.slug}`} className="visually-hidden">Quantity for {i.name}</label>
                  <input id={`q-${i.slug}`} type="number" min="1" max={i.stock} value={i.qty}
                         className="form-control" style={{ width: 90 }}
                         onChange={(e) => setQty(i.slug, e.target.value)} />
                </td>
                <td>KES {(i.qty * i.price_kes).toLocaleString()}</td>
                <td><button className="btn btn-outline-secondary btn-sm" onClick={() => remove(i.slug)}>Remove</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="fs-4 fw-bold">Total: KES {total.toLocaleString()}</p>
      <p className="small text-muted">Prices and stock are confirmed again at checkout.</p>
      <button className="btn btn-cb" disabled>Checkout (coming in the next step)</button>
    </div>
  );
}