import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Disclaimer } from "../components/Disclaimer";
import {
  abilityCategories,
  abilityItems,
  scoreAbilityAnswers,
  type MeasuredAbilityResult,
} from "../data/abilities";
import { loadJson, saveJson } from "../lib/storage";

type Phase = "intro" | "items" | "done";

export function Abilities() {
  const saved = loadJson<MeasuredAbilityResult | null>("measuredAbilities", null);
  const [phase, setPhase] = useState<Phase>(saved ? "done" : "intro");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>(saved?.answers ?? {});
  const [result, setResult] = useState<MeasuredAbilityResult | null>(saved);

  const current = abilityItems[step];
  const progress = Math.round((step / abilityItems.length) * 100);
  const ranked = useMemo(
    () =>
      result
        ? [...result.categories]
            .filter((c) => c.measured)
            .sort((a, b) => b.percent - a.percent)
        : [],
    [result],
  );

  function start() {
    setAnswers({});
    setResult(null);
    setStep(0);
    setPhase("items");
  }

  function choose(optionIndex: number) {
    if (!current) return;
    const nextAnswers = { ...answers, [current.id]: optionIndex };
    setAnswers(nextAnswers);
    const nextStep = step + 1;
    if (nextStep >= abilityItems.length) {
      const scored = scoreAbilityAnswers(nextAnswers);
      setResult(scored);
      saveJson("measuredAbilities", scored);
      setPhase("done");
      return;
    }
    setStep(nextStep);
  }

  return (
    <div className="stack">
      <header className="page-hero">
        <p className="page-kicker">Ability assessment</p>
        <h1>Measured category sample</h1>
        <p>
          Short items across verbal, visual/spatial, logical, working memory, processing
          speed, and quantitative reasoning. Scores rank those categories and feed an
          informal overall band — not a clinical IQ test or diagnosis.
        </p>
      </header>

      <Disclaimer />

      {phase === "intro" && (
        <section className="panel stack">
          <h2 style={{ margin: 0, fontFamily: "var(--font-display)" }}>Before you start</h2>
          <ul style={{ margin: 0, paddingLeft: "1.2rem", color: "var(--ink-soft)" }}>
            <li>{abilityItems.length} short multiple-choice items (a few minutes).</li>
            <li>Answer from what you know — guessing is allowed.</li>
            <li>
              Results show ranked category levels and a cautious overall estimate. They do
              not replace a professional assessment.
            </li>
            <li>
              Learning-style preferences and reading accessibility settings stay separate
              from these measured scores.
            </li>
          </ul>
          <div className="home-actions" style={{ marginBottom: 0 }}>
            <button type="button" className="btn btn-primary" onClick={start}>
              {saved ? "Retake assessment" : "Start assessment"}
            </button>
            {saved && (
              <Link className="btn btn-secondary" to="/mosaic">
                View saved results
              </Link>
            )}
          </div>
        </section>
      )}

      {phase === "items" && current && (
        <section className="panel stack" aria-labelledby="ability-item">
          <div>
            <div className="meter-row">
              <span>
                Item {step + 1} of {abilityItems.length}
              </span>
              <span>{progress}%</span>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              aria-label="Assessment progress"
            >
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
          <p className="page-kicker" style={{ marginBottom: 0 }}>
            {abilityCategories.find((c) => c.id === current.category)?.title ??
              current.category}
          </p>
          <h2 id="ability-item" className="prompt-box">
            {current.prompt}
          </h2>
          <div className="choice-grid" role="group" aria-labelledby="ability-item">
            {current.options.map((option, index) => (
              <button
                key={option}
                type="button"
                className="choice"
                onClick={() => choose(index)}
              >
                <strong style={{ marginBottom: 0 }}>{option}</strong>
              </button>
            ))}
          </div>
        </section>
      )}

      {phase === "done" && result && (
        <section className="stack" aria-labelledby="ability-done">
          <div className="panel stack">
            <h2 id="ability-done" style={{ margin: 0, fontFamily: "var(--font-display)" }}>
              Assessment saved
            </h2>
            <p style={{ margin: 0, color: "var(--ink-soft)" }}>
              Overall band: <strong>{result.overallLabel}</strong>
              {" · "}
              cautious informal IQ range about {result.iqLow}–{result.iqHigh}. Full ranked
              breakdown is on Your mosaic.
            </p>
            <div className="rank-list" aria-label="Quick category ranking">
              {ranked.map((cat, index) => (
                <div key={cat.id} className="rank-row">
                  <div className="rank-row-top">
                    <strong>
                      #{index + 1} {cat.title}
                    </strong>
                    <span>
                      {cat.percent}% · {cat.bandLabel}
                    </span>
                  </div>
                  <div className="score-bar" aria-hidden="true">
                    <span style={{ width: `${cat.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="home-actions" style={{ marginBottom: 0 }}>
              <Link className="btn btn-primary" to="/mosaic">
                Open full results
              </Link>
              <button type="button" className="btn btn-secondary" onClick={start}>
                Retake
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
