import { Link } from "react-router-dom";
import { Disclaimer } from "../components/Disclaimer";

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
          <p className="home-headline">Piece together how you learn and read best.</p>
          <p className="home-lede">
            Explore cognitive strengths, try study approaches, tune reading settings, and
            take a personal fluency snapshot — then see Mosaic’s estimate on Your mosaic.
          </p>
          <div className="home-actions">
            <Link className="btn btn-primary" to="/strengths">
              Start exploring
            </Link>
            <Link className="btn btn-secondary" to="/reading">
              Open reading lab
            </Link>
          </div>
          <Disclaimer compact />
        </div>
      </section>

      <section className="feature-strip" aria-label="Ways to explore">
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
          <h2>Reading comfort</h2>
          <p>
            Adjust typeface, size, spacing, width, and background colour on a live sample
            and save what feels easy to stay with.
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
