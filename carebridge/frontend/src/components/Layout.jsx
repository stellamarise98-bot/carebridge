import { Outlet, Link } from "react-router-dom";
import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";
import ChatWidget from "./ChatWidget.jsx";
import TextSizeToggle from "./TextSizeToggle.jsx";

export default function Layout() {
  return (
    <>
      <div className="cb-topbar no-print">
        <div className="container-fluid px-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <Link className="btn btn-emergency btn-sm" to="/emergency">Emergency help</Link>
          <TextSizeToggle />
        </div>
      </div>
      <Navbar />
      <main id="main" tabIndex="-1"><Outlet /></main>
      <Footer />
      <ChatWidget />
    </>
  );
}