import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="cb-footer mt-5 py-5">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-5">
            <h2 className="h4">CareBridge</h2>
            <p>Health. Safety. Accessibility. Care.</p>
          </div>
          <div className="col-md-3">
            <ul className="list-unstyled">
              <li><Link to="/about">About</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/privacy">Privacy policy</Link></li>
              <li><Link to="/terms">Terms of use</Link></li>
              <li><Link to="/accessibility">Accessibility statement</Link></li>
            </ul>
          </div>
          <div className="col-md-4">
            <p className="small">
              <strong>Medical disclaimer:</strong> CareBridge provides general education only and does not
              replace a doctor or emergency services. CareBridge does not dispatch emergency responders.
              In an emergency, call your local emergency number or go to the nearest hospital.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
