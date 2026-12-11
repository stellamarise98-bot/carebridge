import { Link } from "react-router-dom";
import QuickCard from "../components/QuickCard.jsx";
import { getFeaturedGuides, getProducts } from "../services/api.js";
import { useFetch } from "../hooks.js";

// Your homepage photo lives in the frontend/public folder.
// If you rename or replace the photo, change the file name here.
const HERO_IMAGE = "/image.png";
// Describe what is in your photo (this is read aloud to people who use a screen reader).
const HERO_ALT = "CareBridge: care and support for families and communities";

export default function Home() {
  const guidesState = useFetch(getFeaturedGuides);
  const shopState = useFetch(() => getProducts("?ordering=-created_at"));
  const guides = guidesState.data?.results ?? guidesState.data;
  const products = (shopState.data?.results ?? shopState.data)?.slice(0, 3);

  return (
    <>
      <section className="cb-hero">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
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
            <div className="col-lg-6">
              <img src={HERO_IMAGE} className="cb-hero-img" alt={HERO_ALT}
                   onError={(e) => { e.currentTarget.style.display = "none"; }} />
            </div>
          </div>
        </div>
      </section>

      <section className="container mt-5">
        <h2 className="mb-4">Find help quickly</h2>
        <div className="row g-4">
          <QuickCard to="/first-aid" title="First Aid" text="Short, step-by-step guides." />
          <QuickCard to="/preparedness" title="Preparedness" text="Be ready for floods, fires and outages." tone="blue" />
          <QuickCard to="/inclusive-care" title="Inclusive Care" text="Respectful support for people with disabilities." tone="sage" />
          <QuickCard to="/parent-baby" title="Parent & Baby" text="Newborn care and an immunisation tracker." tone="blue" />
          <QuickCard to="/signconnect" title="SignConnect" text="Healthcare signs in Kenyan Sign Language." tone="sage" />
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
        {guidesState.loading && <p role="status">Loading guides…</p>}
        {guidesState.error && <p className="text-danger" role="alert">Could not load guides. Check that the backend is running.</p>}
        {guides?.length === 0 && <p>No featured guides yet. Tick "Featured" on a published guide in the admin site.</p>}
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

      {products?.length > 0 && (
        <section className="container mt-5">
          <div className="d-flex justify-content-between align-items-end mb-3">
            <h2 className="mb-0">From the Care &amp; Safety Shop</h2>
            <Link to="/shop" className="fw-bold">See all products</Link>
          </div>
          <div className="row g-4">
            {products.map((p) => (
              <div className="col-md-4" key={p.slug}>
                <div className="cb-card">
                  {p.image
                    ? <img src={p.image} alt={p.name} className="rounded mb-3" />
                    : <div className="rounded mb-3 d-flex align-items-center justify-content-center"
                           style={{ aspectRatio: "4 / 3", background: "var(--cb-beige)" }}>No image</div>}
                  <h3 className="h5">{p.name}</h3>
                  <p className="fw-bold mb-0">KES {p.price_kes.toLocaleString()}</p>
                  <Link to={`/shop/${p.slug}`} className="stretched-link fw-bold">View product</Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
