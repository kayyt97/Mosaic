import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Disclaimer } from "../components/Disclaimer";
import { recallSample, studyApproaches, type StudyApproach } from "../data/study";
import { loadJson, saveJson } from "../lib/storage";

type StudyNote = {
  approachId: string;
  comfort: number;
  usefulness: number;
  note: string;
  at: string;
};

type Phase = "pick" | "run" | "reflect" | "done";

function formatTime(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function Study() {
  const [phase, setPhase] = useState<Phase>("pick");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const [draft, setDraft] = useState("");
  const [comfort, setComfort] = useState(3);
  const [usefulness, setUsefulness] = useState(3);
  const [history, setHistory] = useState<StudyNote[]>(() =>
    loadJson<StudyNote[]>("studyNotes", []),
  );

  const approach = useMemo(
    () => studyApproaches.find((a) => a.id === selectedId) ?? null,
    [selectedId],
  );

  const totalSeconds = (approach?.minutes ?? 1) * 60;
  const progress = approach
    ? `${Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100)}%`
    : "0%";

  useEffect(() => {
    if (!running || phase !== "run") return;
    if (secondsLeft <= 0) {
      setRunning(false);
      setPhase("reflect");
      return;
    }
    const id = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [running, secondsLeft, phase]);

  function start(next: StudyApproach) {
    setSelectedId(next.id);
    setSecondsLeft(next.minutes * 60);
    setDraft("");
    setComfort(3);
    setUsefulness(3);
    setPhase("run");
    setRunning(true);
  }

  function saveReflection() {
    if (!approach) return;
    const entry: StudyNote = {
      approachId: approach.id,
      comfort,
      usefulness,
      note: draft.trim(),
      at: new Date().toISOString(),
    };
    const next = [entry, ...history].slice(0, 12);
    setHistory(next);
    saveJson("studyNotes", next);
    setPhase("done");
  }

  function reset() {
    setPhase("pick");
    setSelectedId(null);
    setRunning(false);
    setDraft("");
  }

  return (
    <div className="stack">
      <header className="page-hero">
        <p className="page-kicker">Study lab</p>
        <h1>Test approaches in short trials</h1>
        <p>
          Run a brief practice, then rate comfort and usefulness. The goal is noticing
          what fits — not finishing a curriculum.
        </p>
      </header>

      <Disclaimer compact />

      {phase === "pick" && (
        <section className="choice-grid cols-2" aria-label="Study approaches">
          {studyApproaches.map((item) => (
            <button
              key={item.id}
              type="button"
              className="choice"
              onClick={() => start(item)}
            >
              <strong>
                {item.title} · {item.minutes} min
              </strong>
              <span>{item.blurb}</span>
            </button>
          ))}
        </section>
      )}

      {phase === "run" && approach && (
        <section className="panel stack" aria-labelledby="study-run-title">
          <div className="meter-row">
            <h2 id="study-run-title" style={{ margin: 0, fontFamily: "var(--font-display)" }}>
              {approach.title}
            </h2>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setRunning((r) => !r)}
            >
              {running ? "Pause" : "Resume"}
            </button>
          </div>

          <div
            className="timer-ring"
            style={{ ["--progress" as string]: progress }}
            aria-live="polite"
            aria-atomic="true"
          >
            <strong>{formatTime(secondsLeft)}</strong>
          </div>

          <ol style={{ margin: 0, paddingLeft: "1.2rem", color: "var(--ink-soft)" }}>
            {approach.how.map((step) => (
              <li key={step} style={{ marginBottom: "0.35rem" }}>
                {step}
              </li>
            ))}
          </ol>

          {approach.id === "active-recall" && (
            <div className="panel" style={{ boxShadow: "none", background: "var(--paper-deep)" }}>
              <p style={{ marginTop: 0 }}>
                <strong>{recallSample.title}</strong>
              </p>
              <p style={{ color: "var(--ink-soft)" }}>{recallSample.body}</p>
              <ul style={{ marginBottom: 0, paddingLeft: "1.2rem" }}>
                {approach.prompts?.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          )}

          {(approach.prompt || approach.id !== "active-recall") && approach.id !== "active-recall" && (
            <div className="field">
              <label htmlFor="study-draft">{approach.prompt ?? "Notes while you try it"}</label>
              <textarea
                id="study-draft"
                rows={5}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.85rem 1rem",
                  borderRadius: 12,
                  border: "1.5px solid var(--line)",
                  resize: "vertical",
                  fontFamily: "var(--font-ui)",
                }}
              />
            </div>
          )}

          {approach.id === "active-recall" && (
            <div className="field">
              <label htmlFor="study-draft">Your recall notes</label>
              <textarea
                id="study-draft"
                rows={5}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.85rem 1rem",
                  borderRadius: 12,
                  border: "1.5px solid var(--line)",
                  resize: "vertical",
                  fontFamily: "var(--font-ui)",
                }}
              />
            </div>
          )}

          <button type="button" className="btn btn-accent" onClick={() => setPhase("reflect")}>
            Finish early & reflect
          </button>
        </section>
      )}

      {(phase === "reflect" || phase === "done") && approach && (
        <section className="panel stack" aria-labelledby="reflect-title">
          <h2 id="reflect-title" style={{ margin: 0, fontFamily: "var(--font-display)" }}>
            {phase === "done" ? "Saved to your mosaic" : `How did ${approach.title} feel?`}
          </h2>

          {phase === "reflect" && (
            <>
              <div className="field">
                <label htmlFor="comfort">Comfort (1 = tense, 5 = ease)</label>
                <input
                  id="comfort"
                  type="range"
                  min={1}
                  max={5}
                  value={comfort}
                  onChange={(e) => setComfort(Number(e.target.value))}
                />
                <span className="sr-only">Selected comfort {comfort}</span>
                <div className="meter-row">
                  <span>1</span>
                  <strong>{comfort}</strong>
                  <span>5</span>
                </div>
              </div>
              <div className="field">
                <label htmlFor="useful">Usefulness (1 = not useful, 5 = helpful)</label>
                <input
                  id="useful"
                  type="range"
                  min={1}
                  max={5}
                  value={usefulness}
                  onChange={(e) => setUsefulness(Number(e.target.value))}
                />
                <div className="meter-row">
                  <span>1</span>
                  <strong>{usefulness}</strong>
                  <span>5</span>
                </div>
              </div>
              <div className="field">
                <label htmlFor="reflect-note">Optional note</label>
                <textarea
                  id="reflect-note"
                  rows={3}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.85rem 1rem",
                    borderRadius: 12,
                    border: "1.5px solid var(--line)",
                    resize: "vertical",
                  }}
                />
              </div>
              <div className="home-actions" style={{ marginBottom: 0 }}>
                <button type="button" className="btn btn-primary" onClick={saveReflection}>
                  Save reflection
                </button>
                <button type="button" className="btn btn-secondary" onClick={reset}>
                  Choose another
                </button>
              </div>
            </>
          )}

          {phase === "done" && (
            <div className="home-actions" style={{ marginBottom: 0 }}>
              <Link className="btn btn-primary" to="/mosaic">
                See ability estimate
              </Link>
              <button type="button" className="btn btn-accent" onClick={reset}>
                Try another approach
              </button>
            </div>
          )}
        </section>
      )}

      {history.length > 0 && phase === "pick" && (
        <section className="panel stack" aria-labelledby="history-title">
          <h2 id="history-title" style={{ margin: 0, fontFamily: "var(--font-display)" }}>
            Recent trials on this device
          </h2>
          <ul style={{ margin: 0, padding: 0, listStyle: "none" }} className="stack">
            {history.slice(0, 5).map((item) => {
              const title =
                studyApproaches.find((a) => a.id === item.approachId)?.title ?? item.approachId;
              return (
                <li
                  key={`${item.approachId}-${item.at}`}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "1rem",
                    flexWrap: "wrap",
                    paddingBottom: "0.75rem",
                    borderBottom: "1px solid var(--line)",
                  }}
                >
                  <div>
                    <strong>{title}</strong>
                    {item.note && (
                      <p style={{ margin: "0.25rem 0 0", color: "var(--ink-soft)" }}>
                        {item.note}
                      </p>
                    )}
                  </div>
                  <span style={{ color: "var(--ink-soft)", whiteSpace: "nowrap" }}>
                    comfort {item.comfort}/5 · useful {item.usefulness}/5
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
