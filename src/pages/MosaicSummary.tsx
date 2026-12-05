import { Link } from "react-router-dom";
import { Disclaimer } from "../components/Disclaimer";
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
};

export function MosaicSummary() {
  const [tick, setTick] = useState(0);
  void tick;

  const strengths = loadJson<SavedStrengths | null>("strengths", null);
  const studyNotes = loadJson<StudyNote[]>("studyNotes", []);
  const readingSaved = hasKey("reading");
  const reading = normalizeReadingSettings(
    loadJson("reading", defaultReadingSettings),
  );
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

  const profiles = (strengths?.top ?? []).map((id) => strengthProfiles[id]).filter(Boolean);
  const fontLabel = readingFonts.find((f) => f.id === reading.font)?.label ?? reading.font;
  const backgroundLabel = resolveReadingSurface(reading).label;
  const latestFluency = fluency[0] ?? null;
  const priorFluency = fluency[1] ?? null;

  function clearAll() {
    clearKey("strengths");
    clearKey("studyNotes");
    clearKey("reading");
    clearKey("fluencyResults");
    setTick((n) => n + 1);
  }

  const empty =
    profiles.length === 0 &&
    studyNotes.length === 0 &&
    !readingSaved &&
    fluency.length === 0;

  return (
    <div className="stack">
      <header className="page-hero">
        <p className="page-kicker">Your mosaic</p>
        <h1>Results & ability estimate</h1>
        <p>
          A private snapshot built only from assessments you have completed on this device.
          Mosaic’s estimate is informational — not a clinically validated IQ score or
          diagnosis.
        </p>
      </header>

      <Disclaimer />

      <section className="estimate-hero panel stack" aria-labelledby="overall-estimate">
        <p className="page-kicker" style={{ marginBottom: 0 }}>
          Overall ability estimate
        </p>
        <h2 id="overall-estimate" className="estimate-title">
          {estimate.overallReady ? estimate.overallLabel : "Not enough data yet"}
        </h2>
        <p className="estimate-lede">{estimate.overallSummary}</p>

        <div className="estimate-meta" aria-label="Confidence and coverage">
          <div>
            <strong>{estimate.confidenceLabel}</strong>
            <span>{estimate.confidenceDetail}</span>
          </div>
          <div>
            <strong>
              {estimate.completedCount} / {estimate.totalAreas} areas
            </strong>
            <span>Completed on this device</span>
          </div>
        </div>

        {!estimate.overallReady && estimate.missingPrompts.length > 0 && (
          <div className="home-actions" style={{ marginBottom: 0 }}>
            {estimate.missingPrompts.slice(0, 3).map((item) => (
              <Link key={item.href} className="btn btn-secondary" to={item.href}>
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="panel stack" aria-labelledby="category-breakdown">
        <h2 id="category-breakdown" style={{ margin: 0, fontFamily: "var(--font-display)" }}>
          Category breakdown
        </h2>
        <p style={{ margin: 0, color: "var(--ink-soft)" }}>
          Each area shows a band only when you have completed it. Reading speed is listed
          as its own reading measure and cannot set the overall estimate by itself.
        </p>
        <div className="area-grid">
          {estimate.areas.map((area) => (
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
      </section>

      {(estimate.supportNotes.length > 0 || estimate.suggestions.length > 0) && (
        <section className="panel stack" aria-labelledby="learning-suggestions">
          <h2 id="learning-suggestions" style={{ margin: 0, fontFamily: "var(--font-display)" }}>
            Personalised learning suggestions
          </h2>
          {estimate.supportNotes.length > 0 && (
            <>
              <h3 style={{ margin: 0, fontSize: "1.05rem" }}>
                How stronger areas can support harder ones
              </h3>
              <ul style={{ margin: 0, paddingLeft: "1.2rem" }}>
                {estimate.supportNotes.map((note) => (
                  <li key={note} style={{ marginBottom: "0.45rem" }}>
                    {note}
                  </li>
                ))}
              </ul>
            </>
          )}
          {estimate.suggestions.length > 0 && (
            <>
              <h3 style={{ margin: 0, fontSize: "1.05rem" }}>Try next</h3>
              <ul style={{ margin: 0, paddingLeft: "1.2rem" }}>
                {estimate.suggestions.map((tip) => (
                  <li key={tip} style={{ marginBottom: "0.45rem" }}>
                    {tip}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      {empty && (
        <section className="panel stack">
          <p style={{ margin: 0 }}>
            Detailed tiles appear here as you explore. Start with strengths, study lab,
            reading comfort, or reading speed.
          </p>
        </section>
      )}

      {profiles.length > 0 && (
        <section className="panel stack" aria-labelledby="mosaic-strengths">
          <h2 id="mosaic-strengths" style={{ margin: 0, fontFamily: "var(--font-display)" }}>
            Strengths profile
          </h2>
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
        </section>
      )}

      {studyNotes.length > 0 && (
        <section className="panel stack" aria-labelledby="mosaic-study">
          <h2 id="mosaic-study" style={{ margin: 0, fontFamily: "var(--font-display)" }}>
            Study trials
          </h2>
          <ul style={{ margin: 0, paddingLeft: "1.2rem" }}>
            {studyNotes.slice(0, 6).map((note) => {
              const title =
                studyApproaches.find((a) => a.id === note.approachId)?.title ??
                note.approachId;
              return (
                <li key={`${note.approachId}-${note.at}`} style={{ marginBottom: "0.5rem" }}>
                  <strong>{title}</strong> — comfort {note.comfort}/5, useful{" "}
                  {note.usefulness}/5
                  {note.note ? ` · “${note.note}”` : ""}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {latestFluency && (
        <section className="panel stack" aria-labelledby="mosaic-fluency">
          <h2 id="mosaic-fluency" style={{ margin: 0, fontFamily: "var(--font-display)" }}>
            Reading speed detail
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
          {priorFluency && (
            <p style={{ margin: 0, color: "var(--ink-soft)" }}>
              Versus your previous timed result: {priorFluency.wpm} WPM,{" "}
              {priorFluency.comprehension}% comprehension, {priorFluency.effectiveWpm}{" "}
              effective. Compared with yourself only — no population norms.
            </p>
          )}
          {!priorFluency && (
            <p style={{ margin: 0, color: "var(--ink-soft)" }}>
              Take another timed snapshot later to see how your own results change with
              rest, familiarity, and reading settings.
            </p>
          )}
          <Link className="btn btn-secondary" to="/fluency" style={{ width: "fit-content" }}>
            Open reading speed
          </Link>
        </section>
      )}

      <section className="panel stack" aria-labelledby="mosaic-reading">
        <h2 id="mosaic-reading" style={{ margin: 0, fontFamily: "var(--font-display)" }}>
          Saved reading settings
        </h2>
        <p style={{ margin: 0, color: "var(--ink-soft)" }}>
          {readingSaved
            ? `${fontLabel} · ${reading.size}px · line ${reading.lineHeight.toFixed(2)} · ${reading.maxWidth}ch · ${backgroundLabel}${
                reading.overlay === "none"
                  ? ""
                  : ` · ${readingOverlays.find((item) => item.id === reading.overlay)?.label ?? reading.overlay} overlay`
              }${reading.paceWpm > 0 ? ` · guided ${reading.paceWpm} WPM` : ""}`
            : "No saved reading settings yet — defaults are shown in the reading lab until you save."}
        </p>
        <Link className="btn btn-secondary" to="/reading" style={{ width: "fit-content" }}>
          Adjust reading lab
        </Link>
      </section>

      {!empty && (
        <button type="button" className="btn btn-secondary" onClick={clearAll}>
          Clear saved preferences on this device
        </button>
      )}
    </div>
  );
}
