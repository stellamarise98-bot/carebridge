import { Link } from "react-router-dom";
import ArticleList from "./ArticleList.jsx";

export default function ParentBaby() {
  return (
    <ArticleList
      section="parent-baby"
      title="Parent & Baby"
      intro="Information for pregnancy, newborn care, baby health and parent wellbeing."
      extra={
        <div className="cb-card coral mt-3">
          <h2 className="h5">Immunisation tracker</h2>
          <p className="mb-2">Keep track of your child's vaccines and see which ones are coming up. Your data stays on your own device.</p>
          <Link to="/parent-baby/immunisation" className="btn btn-cb">Open the tracker</Link>
        </div>
      }
    />
  );
}
