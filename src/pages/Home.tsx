import { Link } from "react-router-dom";
import { Disclaimer } from "../components/Disclaimer";
import { EstimatePreview } from "../components/EstimatePreview";

export function Home() {
  return (
    <>
      <section className="home-hero" aria-labelledby="mosaic-brand">
        <div className="mosaic-backdrop" aria-hidden="true">
          {Array.from({ length: 16 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <div className="home-hero-copy">
          <h1 id="mosaic-brand" className="home-brand">
            Mosaic
          </h1>
          <p className="home-headline">See ranked abilities, then tune how you read.</p>
          <p className="home-lede">
            Mosaic measures a short sample across reasoning categories, shows an overall
            ability band with a cautious IQ range, and keeps learning preferences separate.
            Informal guidance — not a clinical IQ test or diagnosis.
          </p>
          <div className="home-actions">
            <Link className="btn btn-primary" to="/abilities">
              Take ability assessment
            </Link>
            <Link className="btn btn-secondary" to="/mosaic">
              Open results
            </Link>
          </div>
          <Disclaimer compact />
        </div>
      </section>

      <EstimatePreview />

      <section className="feature-strip" aria-label="Ways to explore">
        <Link className="feature-link" to="/abilities">
          <h2>Ability assessment</h2>
          <p>
            Short measured items across six categories, ranked strongest to weakest, with
            an informal overall band.
          </p>
        </Link>
        <Link className="feature-link" to="/strengths">
          <h2>Strengths explorer</h2>
          <p>
            Reflective prompts that surface preferences — visual, verbal, focus style,
            and more — without ranking intelligence.
          </p>
        </Link>
        <Link className="feature-link" to="/study">
          <h2>Study lab</h2>
          <p>
            Test short approaches like focus blocks, active recall, and teach-back, then
            note what felt useful.
          </p>
        </Link>
        <Link className="feature-link" to="/reading">
          <h2>Reading support</h2>
          <p>
            Compare yellow, blue, and red pages, try dyslexia and ADHD starting presets,
            and adjust font, spacing, and reading speed on a live sample.
          </p>
        </Link>
        <Link className="feature-link" to="/fluency">
          <h2>Reading speed</h2>
          <p>
            Time a short passage yourself, check comprehension, and track WPM against your
            own earlier results — never as an IQ score.
          </p>
        </Link>
      </section>
    </>
  );
}
