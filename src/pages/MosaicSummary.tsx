import { Link } from "react-router-dom";
import { Disclaimer } from "../components/Disclaimer";
import {
  compensationNotes,
  rankedMeasuredCategories,
  type MeasuredAbilityResult,
} from "../data/abilities";
import { buildAbilityEstimate } from "../data/estimate";
import { strengthProfiles, type StrengthDimension } from "../data/strengths";
import { studyApproaches } from "../data/study";
import {
  defaultReadingSettings,
  normalizeReadingSettings,
  readingFonts,
  readingOverlays,
  resolveReadingSurface,
} from "../data/reading";
import type { FluencyResult } from "../data/fluency";
import { clearKey, hasKey, loadJson } from "../lib/storage";
import { useState } from "react";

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

const BAND_TILE: Record<string, string> = {
  not_enough: "tile-lilac",
  emerging: "tile-coral",
  developing: "tile-gold",
  steady: "tile-mint",
  strong_lean: "tile-teal",
  significantly_below: "tile-lilac",
  below_average: "tile-coral",
  average: "tile-gold",
  above_average: "tile-mint",
  highly_gifted: "tile-teal",
};

export function MosaicSummary() {
  const [tick, setTick] = useState(0);
  void tick;

  const measured = loadJson<MeasuredAbilityResult | null>("measuredAbilities", null);
  const strengths = loadJson<SavedStrengths | null>("strengths", null);
  const studyNotes = loadJson<StudyNote[]>("studyNotes", []);
  const readingSaved = hasKey("reading");
  const reading = normalizeReadingSettings(
    loadJson("reading", defaultReadingSettings),
  );
  const fluency = loadJson<FluencyResult[]>("fluencyResults", []).filter(
    (item) => item.mode === "timed",
  );

  const preferenceEstimate = buildAbilityEstimate({
    strengths,
    studyNotes,
    readingSaved,
    reading,
    fluency,
  });

  const profiles = (strengths?.top ?? []).map((id) => strengthProfiles[id]).filter(Boolean);
  const fontLabel = readingFonts.find((f) => f.id === reading.font)?.label ?? reading.font;
  const backgroundLabel = resolveReadingSurface(reading).label;
  const latestFluency = fluency[0] ?? null;
  const ranked = measured ? rankedMeasuredCategories(measured) : [];
  const support = measured ? compensationNotes(measured) : [];

  function clearAll() {
    clearKey("strengths");
    clearKey("studyNotes");
    clearKey("reading");
    clearKey("fluencyResults");
    clearKey("measuredAbilities");
    setTick((n) => n + 1);
  }

  const hasPrefs =
    profiles.length > 0 || studyNotes.length > 0 || readingSaved || fluency.length > 0;

  return (
    <div className="stack">
      <header className="page-hero">
        <p className="page-kicker">Your mosaic</p>
        <h1>Measured ability results</h1>
        <p>
          Ranked category scores and an overall ability band from Mosaic’s short
          assessment. This is an informal estimate — not a clinically validated IQ test or
          diagnosis.
        </p>
      </header>

      <Disclaimer />

      {!measured && (
        <section className="estimate-hero panel stack" aria-labelledby="overall-estimate">
          <p className="page-kicker" style={{ marginBottom: 0 }}>
            Overall estimated ability
          </p>
          <h2 id="overall-estimate" className="estimate-title">
            Not enough measured data yet
          </h2>
          <p className="estimate-lede">
            Complete the ability assessment to see an overall band (from significantly
            below average through highly gifted), a cautious IQ range, and ranked category
            scores. Learning preferences alone cannot produce these rankings.
          </p>
          <Link className="btn btn-primary" to="/abilities" style={{ width: "fit-content" }}>
            Take ability assessment
          </Link>
        </section>
      )}

      {measured && (
        <>
          <section className="estimate-hero panel stack" aria-labelledby="overall-estimate">
            <p className="page-kicker" style={{ marginBottom: 0 }}>
              Overall estimated ability
            </p>
            <h2 id="overall-estimate" className="estimate-title">
              {measured.overallLabel}
            </h2>
            <p className="estimate-lede">
              Informal Mosaic estimate from {ranked.length} measured categories (mean{" "}
              {measured.overallPercent}% on this sample). Cautious estimated IQ range:{" "}
              <strong>
                {measured.iqLow}–{measured.iqHigh}
              </strong>
              . This is not a clinical IQ score or diagnosis; fatigue, language, and
              familiarity can shift results.
            </p>
            <div className="estimate-meta" aria-label="Confidence and coverage">
              <div>
                <strong>
                  {ranked.length} / {measured.categories.length} categories measured
                </strong>
                <span>Only completed assessment items contribute</span>
              </div>
              <div>
                <strong>Score spread · {measured.spread}</strong>
                <span>
                  {measured.spread >= 20
                    ? "Uneven profile — overall band is more cautious"
                    : "Relatively even profile across categories"}
                </span>
              </div>
            </div>
            <Link className="btn btn-secondary" to="/abilities" style={{ width: "fit-content" }}>
              Retake ability assessment
            </Link>
          </section>

          <section className="panel stack" aria-labelledby="ranked-categories">
            <h2 id="ranked-categories" style={{ margin: 0, fontFamily: "var(--font-display)" }}>
              Ranked ability categories
            </h2>
            <p style={{ margin: 0, color: "var(--ink-soft)" }}>
              Sorted from strongest to weakest on this assessment. Bars show percent
              correct in each category.
            </p>
            <div className="rank-list">
              {ranked.map((cat, index) => (
                <article key={cat.id} className="rank-row">
                  <div className="rank-row-top">
                    <strong>
                      #{index + 1} {cat.title}
                    </strong>
                    <span className={`band-pill ${BAND_TILE[cat.band] ?? "tile-gold"}`}>
                      {cat.bandLabel}
                    </span>
                  </div>
                  <div className="meter-row" style={{ marginBottom: 0 }}>
                    <span>
                      {cat.correct}/{cat.total} correct · {cat.short}
                    </span>
                    <strong>{cat.percent}%</strong>
                  </div>
                  <div
                    className="score-bar"
                    role="meter"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={cat.percent}
                    aria-label={`${cat.title} score ${cat.percent} percent`}
                  >
                    <span style={{ width: `${cat.percent}%` }} />
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="panel stack" aria-labelledby="compensation">
            <h2 id="compensation" style={{ margin: 0, fontFamily: "var(--font-display)" }}>
              How uneven scores affect the picture
            </h2>
            <ul style={{ margin: 0, paddingLeft: "1.2rem" }}>
              {support.map((note) => (
                <li key={note} style={{ marginBottom: "0.5rem" }}>
                  {note}
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      <section className="panel stack" aria-labelledby="measured-vs-prefs">
        <h2 id="measured-vs-prefs" style={{ margin: 0, fontFamily: "var(--font-display)" }}>
          Measured results vs preferences
        </h2>
        <div className="split-note">
          <div>
            <h3 style={{ marginTop: 0, fontSize: "1.05rem" }}>Measured assessment</h3>
            <p style={{ margin: 0, color: "var(--ink-soft)" }}>
              Ability assessment items (and ranked category scores above) estimate how
              accurately you answered in each reasoning area. Reading-speed WPM is a
              separate fluency measure and does not set the overall intelligence band by
              itself.
            </p>
          </div>
          <div>
            <h3 style={{ marginTop: 0, fontSize: "1.05rem" }}>
              Learning style & accessibility
            </h3>
            <p style={{ margin: 0, color: "var(--ink-soft)" }}>
              Strengths explorer, study comfort ratings, and reading settings describe how
              you prefer to learn and what feels readable. They are not IQ scores and are
              kept below so they cannot be mistaken for measured rankings.
            </p>
          </div>
        </div>
      </section>

      {latestFluency && (
        <section className="panel stack" aria-labelledby="mosaic-fluency">
          <h2 id="mosaic-fluency" style={{ margin: 0, fontFamily: "var(--font-display)" }}>
            Reading speed (separate fluency measure)
          </h2>
          <div className="tile-mosaic">
            <article className="tile tile-teal">
              <h3>{latestFluency.wpm}</h3>
              <p>Latest WPM</p>
            </article>
            <article className="tile tile-mint">
              <h3>{latestFluency.comprehension}%</h3>
              <p>
                Comprehension ({latestFluency.correct}/{latestFluency.total})
              </p>
            </article>
            <article className="tile tile-gold">
              <h3>{latestFluency.effectiveWpm}</h3>
              <p>Effective rate</p>
            </article>
          </div>
          <p style={{ margin: 0, color: "var(--ink-soft)" }}>
            Shown for reading fluency context only — not used as the sole driver of the
            overall ability band.
          </p>
          <Link className="btn btn-secondary" to="/fluency" style={{ width: "fit-content" }}>
            Open reading speed
          </Link>
        </section>
      )}

      <section className="panel stack" aria-labelledby="prefs-section">
        <h2 id="prefs-section" style={{ margin: 0, fontFamily: "var(--font-display)" }}>
          Preferences & accessibility (not ability rankings)
        </h2>
        <p style={{ margin: 0, color: "var(--ink-soft)" }}>
          These entries stay separate from measured intelligence rankings.
        </p>

        {!hasPrefs && (
          <p style={{ margin: 0 }}>
            No preference data yet. Explore strengths, study approaches, or reading
            support when you want guidance that is not an ability score.
          </p>
        )}

        <div className="area-grid">
          {preferenceEstimate.areas.map((area) => (
            <article
              key={area.id}
              className={`area-card${area.completed ? "" : " is-empty"}`}
            >
              <div className="area-card-top">
                <h3>{area.title}</h3>
                <span className={`band-pill ${BAND_TILE[area.band] ?? "tile-lilac"}`}>
                  {area.bandLabel}
                </span>
              </div>
              <p>{area.summary}</p>
              <p className="area-detail">{area.detail}</p>
              <Link to={area.href}>{area.cta}</Link>
            </article>
          ))}
        </div>

        {profiles.length > 0 && (
          <div className="tile-mosaic">
            {profiles.map((profile, i) => (
              <article
                key={profile.id}
                className={`tile ${profile.tile}`}
                style={{ animationDelay: `${i * 0.06}s` }}
              >
                <h3>{profile.title}</h3>
                <p>{profile.tip}</p>
              </article>
            ))}
          </div>
        )}

        {studyNotes.length > 0 && (
          <ul style={{ margin: 0, paddingLeft: "1.2rem" }}>
            {studyNotes.slice(0, 4).map((note) => {
              const title =
                studyApproaches.find((a) => a.id === note.approachId)?.title ??
                note.approachId;
              return (
                <li key={`${note.approachId}-${note.at}`} style={{ marginBottom: "0.4rem" }}>
                  <strong>{title}</strong> — comfort {note.comfort}/5, useful{" "}
                  {note.usefulness}/5
                </li>
              );
            })}
          </ul>
        )}

        <p style={{ margin: 0, color: "var(--ink-soft)" }}>
          Reading settings:{" "}
          {readingSaved
            ? `${fontLabel} · ${reading.size}px · ${backgroundLabel}${
                reading.overlay === "none"
                  ? ""
                  : ` · ${readingOverlays.find((item) => item.id === reading.overlay)?.label ?? reading.overlay}`
              }`
            : "not saved yet"}
        </p>
      </section>

      {(measured || hasPrefs) && (
        <button type="button" className="btn btn-secondary" onClick={clearAll}>
          Clear saved results on this device
        </button>
      )}
    </div>
  );
}
