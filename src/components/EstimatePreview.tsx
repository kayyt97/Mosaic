import { Link } from "react-router-dom";
import { buildAbilityEstimate, type AbilityBandId } from "../data/estimate";
import type { FluencyResult } from "../data/fluency";
import { defaultReadingSettings, normalizeReadingSettings } from "../data/reading";
import type { StrengthDimension } from "../data/strengths";
import { hasKey, loadJson } from "../lib/storage";

const BAND_TILE: Record<AbilityBandId, string> = {
  not_enough: "tile-lilac",
  emerging: "tile-coral",
  developing: "tile-gold",
  steady: "tile-mint",
  strong_lean: "tile-teal",
};

type SavedStrengths = {
  top: StrengthDimension[];
  completedAt: string;
};

type StudyNote = {
  approachId: string;
  comfort: number;
  usefulness: number;
  note: string;
  at: string;
};

export function EstimatePreview() {
  const strengths = loadJson<SavedStrengths | null>("strengths", null);
  const studyNotes = loadJson<StudyNote[]>("studyNotes", []);
  const readingSaved = hasKey("reading");
  const reading = normalizeReadingSettings(loadJson("reading", defaultReadingSettings));
  const fluency = loadJson<FluencyResult[]>("fluencyResults", []).filter(
    (item) => item.mode === "timed",
  );
  const estimate = buildAbilityEstimate({
    strengths,
    studyNotes,
    readingSaved,
    reading,
    fluency,
  });

  return (
    <section className="estimate-hero panel stack" aria-labelledby="home-estimate">
      <p className="page-kicker" style={{ marginBottom: 0 }}>
        Ability estimate
      </p>
      <h2 id="home-estimate" className="estimate-title">
        {estimate.overallReady ? estimate.overallLabel : "Guidance, not an IQ score"}
      </h2>
      <p className="estimate-lede">{estimate.overallSummary}</p>
      <div className="estimate-pills" aria-label="Area estimates">
        {estimate.areas.map((area) => (
          <Link key={area.id} className="estimate-pill" to={area.href}>
            <span>{area.title}</span>
            <span className={`band-pill ${BAND_TILE[area.band]}`}>{area.bandLabel}</span>
          </Link>
        ))}
      </div>
      <div className="home-actions" style={{ marginBottom: 0 }}>
        <Link className="btn btn-primary" to="/mosaic">
          Open full estimate
        </Link>
        <Link className="btn btn-secondary" to="/reading">
          Try reading support
        </Link>
      </div>
    </section>
  );
}
