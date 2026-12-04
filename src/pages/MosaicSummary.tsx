import { Link } from "react-router-dom";
import { Disclaimer } from "../components/Disclaimer";
import { strengthProfiles, type StrengthDimension } from "../data/strengths";
import { studyApproaches } from "../data/study";
import {
  defaultReadingSettings,
  readingFonts,
  readingThemes,
  type ReadingSettings,
} from "../data/reading";
import type { FluencyResult } from "../data/fluency";
import { clearKey, loadJson } from "../lib/storage";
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

export function MosaicSummary() {
  const [tick, setTick] = useState(0);
  void tick;

  const strengths = loadJson<SavedStrengths | null>("strengths", null);
  const studyNotes = loadJson<StudyNote[]>("studyNotes", []);
  const reading = loadJson<ReadingSettings>("reading", defaultReadingSettings);
  const fluency = loadJson<FluencyResult[]>("fluencyResults", []).filter(
    (item) => item.mode === "timed",
  );

  const profiles = (strengths?.top ?? []).map((id) => strengthProfiles[id]).filter(Boolean);
  const fontLabel = readingFonts.find((f) => f.id === reading.font)?.label ?? reading.font;
  const themeLabel = readingThemes.find((t) => t.id === reading.theme)?.label ?? reading.theme;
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
    profiles.length === 0 && studyNotes.length === 0 && fluency.length === 0;

  return (
    <div className="stack">
      <header className="page-hero">
        <p className="page-kicker">Your mosaic</p>
        <h1>Preferences gathered on this device</h1>
        <p>
          A private snapshot of what you have explored. Nothing here is scored as ability
          or used to diagnose anything.
        </p>
      </header>

      <Disclaimer />

      {empty && (
        <section className="panel stack">
          <p style={{ margin: 0 }}>
            Your mosaic is still blank. Explore strengths, try a study approach, tune
            reading settings, or take a fluency snapshot to start filling it in.
          </p>
          <div className="home-actions" style={{ marginBottom: 0 }}>
            <Link className="btn btn-primary" to="/strengths">
              Strengths explorer
            </Link>
            <Link className="btn btn-secondary" to="/fluency">
              Reading speed
            </Link>
          </div>
        </section>
      )}

      {profiles.length > 0 && (
        <section className="panel stack" aria-labelledby="mosaic-strengths">
          <h2 id="mosaic-strengths" style={{ margin: 0, fontFamily: "var(--font-display)" }}>
            Strengths you noticed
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
                studyApproaches.find((a) => a.id === note.approachId)?.title ?? note.approachId;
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
            Reading fluency snapshots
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
          {fontLabel} · {reading.size}px · line {reading.lineHeight.toFixed(2)} ·{" "}
          {reading.maxWidth}ch · {themeLabel}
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
