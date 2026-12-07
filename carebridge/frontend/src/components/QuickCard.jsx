import { Link } from "react-router-dom";

export default function QuickCard({ to, title, text, tone = "" }) {
  return (
    <div className="col-sm-6 col-lg-4">
      <div className={`cb-card ${tone}`}>
        <h3 className="h5">{title}</h3>
        <p>{text}</p>
        <Link to={to} className="stretched-link fw-bold">Open {title}</Link>
      </div>
    </div>
  );
}
