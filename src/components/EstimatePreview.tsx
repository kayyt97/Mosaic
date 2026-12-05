import { Link } from "react-router-dom";
import {
  rankedMeasuredCategories,
  type MeasuredAbilityResult,
} from "../data/abilities";
import { loadJson } from "../lib/storage";

export function EstimatePreview() {
  const measured = loadJson<MeasuredAbilityResult | null>("measuredAbilities", null);
  const ranked = measured ? rankedMeasuredCategories(measured).slice(0, 3) : [];

  return (
    <section className="estimate-hero panel stack" aria-labelledby="home-estimate">
      <p className="page-kicker" style={{ marginBottom: 0 }}>
        Measured ability results
      </p>
      <h2 id="home-estimate" className="estimate-title">
        {measured ? measured.overallLabel : "Take the assessment for ranked scores"}
      </h2>
      <p className="estimate-lede">
        {measured
          ? `Informal overall band with cautious IQ range about ${measured.iqLow}–${measured.iqHigh}. Categories are ranked from strongest to weakest — not a clinical IQ test.`
          : "Mosaic ranks verbal, visual/spatial, logical, working memory, processing speed, and quantitative scores from a short measured sample. Preferences stay separate."}
      </p>
      {ranked.length > 0 && (
        <div className="rank-list">
          {ranked.map((cat, index) => (
            <div key={cat.id} className="rank-row">
              <div className="rank-row-top">
                <strong>
                  #{index + 1} {cat.title}
                </strong>
                <span>{cat.percent}%</span>
              </div>
              <div className="score-bar" aria-hidden="true">
                <span style={{ width: `${cat.percent}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="home-actions" style={{ marginBottom: 0 }}>
        <Link className="btn btn-primary" to={measured ? "/mosaic" : "/abilities"}>
          {measured ? "Open full results" : "Start ability assessment"}
        </Link>
        <Link className="btn btn-secondary" to="/mosaic">
          Results page
        </Link>
      </div>
    </section>
  );
}
