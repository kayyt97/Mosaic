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

  const profiles = (strengths?.top ?? []).map((id) => strengthProfiles[id]).filter(Boolean);
  const fontLabel = readingFonts.find((f) => f.id === reading.font)?.label ?? reading.font;
  const themeLabel = readingThemes.find((t) => t.id === reading.theme)?.label ?? reading.theme;

  function clearAll() {
    clearKey("strengths");
    clearKey("studyNotes");
    clearKey("reading");
    setTick((n) => n + 1);
  }

  const empty = profiles.length === 0 && studyNotes.length === 0;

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
            Your mosaic is still blank. Explore strengths, try a study approach, or tune
            reading settings to start filling it in.
          </p>
          <div className="home-actions" style={{ marginBottom: 0 }}>
            <Link className="btn btn-primary" to="/strengths">
              Strengths explorer
            </Link>
            <Link className="btn btn-secondary" to="/reading">
              Reading lab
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
