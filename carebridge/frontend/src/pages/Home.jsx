import { Link } from "react-router-dom";
import QuickCard from "../components/QuickCard.jsx";
import { getFeaturedGuides } from "../services/api.js";
import { useFetch } from "../hooks.js";

export default function Home() {
  const { data, loading, error } = useFetch(getFeaturedGuides);
  const guides = data?.results ?? data;

  return (
    <>
      <section className="cb-hero">
        <div className="container">
          <h1>Care, knowledge and support for every moment that matters.</h1>
          <p className="lead mt-3" style={{ maxWidth: "60ch" }}>
            First-aid guides, emergency resources, caregiving and parenting information,
            and accessibility tools, in one place.
          </p>
          <div className="d-flex flex-wrap gap-3 mt-4">
            <Link to="/first-aid" className="btn btn-cb">Explore care resources</Link>
            <Link to="/emergency" className="btn btn-emergency">Emergency help</Link>
          </div>
        </div>
      </section>

      <section className="container mt-5">
        <h2 className="mb-4">Find help quickly</h2>
        <div className="row g-4">
          <QuickCard to="/first-aid" title="First Aid" text="Short, step-by-step guides." />
          <QuickCard to="/preparedness" title="Preparedness" text="Be ready for floods, fires and outages." tone="blue" />
          <QuickCard to="/inclusive-care" title="Inclusive Care" text="Respectful support for different needs." tone="sage" />
          <QuickCard to="/parent-baby" title="Parent & Baby" text="Pregnancy, newborn and parent wellbeing." tone="coral" />
          <QuickCard to="/signconnect" title="SignConnect" text="Healthcare signs in Kenyan Sign Language." tone="blue" />
          <QuickCard to="/emergency" title="Emergency Contacts" text="Verified numbers and services." tone="sage" />
        </div>
      </section>

      <section className="container mt-5">
        <div className="cb-emergency-box">
          <h2 className="h4">In an emergency</h2>
          <p>Call your local emergency number or go to the nearest hospital first.
            CareBridge does not contact responders for you.</p>
          <Link to="/emergency" className="btn btn-emergency">See verified emergency contacts</Link>
        </div>
      </section>

      <section className="container mt-5">
        <h2 className="mb-3">Featured guides</h2>
        {loading && <p role="status">Loading guides…</p>}
        {error && <p className="text-danger" role="alert">Could not load guides. Check that the backend is running.</p>}
        {guides?.length === 0 && <p>No featured guides yet. Publish one in the admin site.</p>}
        <div className="row g-4">
          {guides?.map((g) => (
            <div className="col-md-6 col-lg-4" key={g.slug}>
              <div className="cb-card">
                <small className="text-muted">{g.category}</small>
                <h3 className="h5">{g.title}</h3>
                <p>{g.overview.slice(0, 110)}…</p>
                <Link to={`/first-aid/${g.slug}`} className="stretched-link fw-bold">Read guide</Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
