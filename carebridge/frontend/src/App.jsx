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
import Checkout from "./pages/Checkout.jsx";
import OrderStatus from "./pages/OrderStatus.jsx";
import ArticleList from "./pages/ArticleList.jsx";
import ArticleDetail from "./pages/ArticleDetail.jsx";
import ParentBaby from "./pages/ParentBaby.jsx";
import ImmunisationTracker from "./pages/ImmunisationTracker.jsx";
import SignConnect from "./pages/SignConnect.jsx";
import Contact from "./pages/Contact.jsx";
import ComingSoon from "./pages/ComingSoon.jsx";

const later = [
  ["privacy", "Privacy policy"],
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
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order/:ref" element={<OrderStatus />} />
        <Route path="/parent-baby" element={<ParentBaby />} />
        <Route path="/parent-baby/immunisation" element={<ImmunisationTracker />} />
        <Route path="/inclusive-care" element={
          <ArticleList section="inclusive-care" title="Inclusive Care and Disability Support"
            intro="Guides on respectful communication, accessibility and supporting people with disabilities, with dignity and independence at the centre." />} />
        <Route path="/learn/:slug" element={<ArticleDetail />} />
        <Route path="/signconnect" element={<SignConnect />} />
        <Route path="/contact" element={<Contact />} />
        {later.map(([p, t]) => <Route key={p} path={`/${p}`} element={<ComingSoon title={t} />} />)}
      </Route>
    </Routes>
  );
}
