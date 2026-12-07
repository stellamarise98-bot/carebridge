import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import FirstAid from "./pages/FirstAid.jsx";
import GuideDetail from "./pages/GuideDetail.jsx";
import Emergency from "./pages/Emergency.jsx";
import Preparedness from "./pages/Preparedness.jsx";
import PreparednessDetail from "./pages/PreparednessDetail.jsx";
import Shop from "./pages/Shop.jsx";
import ProductDetail from "./pages/ProductDetail.jsx";
import Cart from "./pages/Cart.jsx";
import ComingSoon from "./pages/ComingSoon.jsx";

const later = [
  ["inclusive-care", "Inclusive Care"],
  ["parent-baby", "Parent & Baby"], ["signconnect", "SignConnect"],
  ["about", "About"], ["contact", "Contact"], ["privacy", "Privacy policy"],
  ["terms", "Terms of use"], ["accessibility", "Accessibility statement"],
];

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/first-aid" element={<FirstAid />} />
        <Route path="/first-aid/:slug" element={<GuideDetail />} />
        <Route path="/preparedness" element={<Preparedness />} />
        <Route path="/preparedness/:slug" element={<PreparednessDetail />} />
        <Route path="/emergency" element={<Emergency />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/shop/:slug" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        {later.map(([p, t]) => <Route key={p} path={`/${p}`} element={<ComingSoon title={t} />} />)}
      </Route>
    </Routes>
  );
}

