import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Disclaimer } from "../components/Disclaimer";
import {
  scoreStrengths,
  strengthProfiles,
  strengthQuestions,
  type StrengthDimension,
} from "../data/strengths";
import { loadJson, saveJson } from "../lib/storage";

type SavedStrengths = {
  answers: Record<string, number>;
  top: StrengthDimension[];
  completedAt: string;
};

export function Strengths() {
  const saved = loadJson<SavedStrengths | null>("strengths", null);
  const [step, setStep] = useState(saved ? strengthQuestions.length : 0);
  const [answers, setAnswers] = useState<Record<string, number>>(saved?.answers ?? {});
  const [top, setTop] = useState<StrengthDimension[]>(saved?.top ?? []);

  const progress = Math.round((step / strengthQuestions.length) * 100);
  const current = strengthQuestions[step];
  const done = step >= strengthQuestions.length;

  const profiles = useMemo(
    () => top.map((id) => strengthProfiles[id]).filter(Boolean),
    [top],
  );

  function choose(optionIndex: number) {
    if (!current) return;
    const nextAnswers = { ...answers, [current.id]: optionIndex };
    setAnswers(nextAnswers);
    const nextStep = step + 1;
    setStep(nextStep);
    if (nextStep >= strengthQuestions.length) {
      const ranked = scoreStrengths(nextAnswers);
      setTop(ranked);
      saveJson<SavedStrengths>("strengths", {
        answers: nextAnswers,
        top: ranked,
        completedAt: new Date().toISOString(),
      });
    }
  }

  function restart() {
    setStep(0);
    setAnswers({});
    setTop([]);
  }

  return (
    <div className="stack">
      <header className="page-hero">
        <p className="page-kicker">Strengths explorer</p>
        <h1>Notice how learning feels for you</h1>
        <p>
          These prompts are reflective, not scored for intelligence. Pick the option that
          feels closest today — preferences can shift with context and energy.
        </p>
      </header>

      <Disclaimer />

      {!done && current && (
        <section className="panel stack" aria-labelledby="strength-prompt">
          <div>
            <div className="meter-row">
              <span>
                Prompt {step + 1} of {strengthQuestions.length}
              </span>
              <span>{progress}%</span>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              aria-label="Explorer progress"
            >
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <h2 id="strength-prompt" className="prompt-box">
            {current.prompt}
          </h2>

          <div className="choice-grid" role="group" aria-labelledby="strength-prompt">
            {current.options.map((option, index) => (
              <button
                key={option.label}
                type="button"
                className="choice"
                onClick={() => choose(index)}
              >
                <strong>{option.label}</strong>
                <span>{option.hint}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {done && (
        <section className="stack" aria-labelledby="strength-results">
          <div className="panel stack">
            <h2 id="strength-results" style={{ margin: 0, fontFamily: "var(--font-display)" }}>
              Preferences that stood out
            </h2>
            <p style={{ margin: 0, color: "var(--ink-soft)" }}>
              This is a snapshot of what you chose — not a label, ranking, or diagnosis.
              Use it as a starting point for study and reading experiments.
            </p>
            <div className="tile-mosaic">
              {profiles.map((profile, i) => (
                <article
                  key={profile.id}
                  className={`tile ${profile.tile}`}
                  style={{ animationDelay: `${i * 0.08}s` }}
                >
                  <h3>{profile.title}</h3>
                  <p>{profile.summary}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="panel stack">
            <h3 style={{ margin: 0, fontFamily: "var(--font-display)" }}>Gentle next steps</h3>
            <ul style={{ margin: 0, paddingLeft: "1.2rem", color: "var(--ink-soft)" }}>
              {profiles.map((profile) => (
                <li key={profile.id} style={{ marginBottom: "0.45rem" }}>
                  <strong style={{ color: "var(--ink)" }}>{profile.title}:</strong>{" "}
                  {profile.tip}
                </li>
              ))}
            </ul>
            <div className="home-actions" style={{ marginBottom: 0 }}>
              <Link className="btn btn-primary" to="/mosaic">
                See ability estimate
              </Link>
              <Link className="btn btn-accent" to="/study">
                Try a study approach
              </Link>
              <button type="button" className="btn btn-secondary" onClick={restart}>
                Explore again
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
