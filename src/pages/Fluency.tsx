import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { BackgroundSwatches } from "../components/BackgroundSwatches";
import { Disclaimer } from "../components/Disclaimer";
import {
  countWords,
  formatElapsed,
  practicePassage,
  scoreFluency,
  timedPassage,
  type FluencyPassage,
  type FluencyResult,
} from "../data/fluency";
import {
  defaultReadingSettings,
  normalizeReadingSettings,
  readingFonts,
  resolveReadingSurface,
  type ReadingSettings,
} from "../data/reading";
import { loadJson, saveJson } from "../lib/storage";

type Phase = "setup" | "ready" | "reading" | "questions" | "results";

function ensureOpenDyslexic() {
  const id = "opendyslexic-font";
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = "https://cdn.jsdelivr.net/npm/open-dyslexic@1.0.3/open-dyslexic.min.css";
  document.head.appendChild(link);
}

function stopSpeech() {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
}

export function Fluency() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [mode, setMode] = useState<"practice" | "timed">("timed");
  const [settings, setSettings] = useState<ReadingSettings>(() =>
    normalizeReadingSettings(loadJson("reading", defaultReadingSettings)),
  );
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [ttsSpeaking, setTtsSpeaking] = useState(false);
  const [usedTts, setUsedTts] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<FluencyResult | null>(null);
  const [history, setHistory] = useState<FluencyResult[]>(() =>
    loadJson<FluencyResult[]>("fluencyResults", []),
  );
  const passageRef = useRef<HTMLElement | null>(null);

  const passage: FluencyPassage = mode === "practice" ? practicePassage : timedPassage;
  const wordCount = useMemo(() => countWords(passage.paragraphs), [passage]);
  const fontFamily =
    readingFonts.find((f) => f.id === settings.font)?.family ?? "serif";
  const surface = useMemo(() => resolveReadingSurface(settings), [settings]);
  const ttsSupported =
    typeof window !== "undefined" && "speechSynthesis" in window;

  const previousTimed = useMemo(
    () => history.filter((h) => h.mode === "timed"),
    [history],
  );

  useEffect(() => {
    if (settings.font === "opendyslexic") ensureOpenDyslexic();
  }, [settings.font]);

  useEffect(() => {
    if (!timerRunning || phase !== "reading") return;
    const id = window.setTimeout(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => window.clearTimeout(id);
  }, [timerRunning, elapsedSeconds, phase]);

  useEffect(() => () => stopSpeech(), []);

  function updateSetting(patch: Partial<ReadingSettings>) {
    setSettings((prev) => ({ ...prev, ...patch }));
  }

  function updateField<K extends keyof ReadingSettings>(
    key: K,
    value: ReadingSettings[K],
  ) {
    updateSetting({ [key]: value } as Partial<ReadingSettings>);
  }

  function beginReady(nextMode: "practice" | "timed") {
    stopSpeech();
    setMode(nextMode);
    setPhase("ready");
    setElapsedSeconds(0);
    setTimerRunning(false);
    setAnswers({});
    setResult(null);
    setUsedTts(false);
    setTtsSpeaking(false);
    const normalized = normalizeReadingSettings(settings);
    setSettings(normalized);
    saveJson("reading", normalized);
  }

  function enterReading() {
    setPhase("reading");
    setElapsedSeconds(0);
    setTimerRunning(false);
  }

  function startTimer() {
    setTimerRunning(true);
  }

  function stopTimerAndContinue() {
    setTimerRunning(false);
    stopSpeech();
    setTtsSpeaking(false);
    setPhase("questions");
  }

  function speakPassage() {
    if (!ttsSupported) return;
    stopSpeech();
    const text = `${passage.title}. ${passage.paragraphs.join(" ")}`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.95;
    utter.onstart = () => {
      setTtsSpeaking(true);
      setUsedTts(true);
    };
    utter.onend = () => setTtsSpeaking(false);
    utter.onerror = () => setTtsSpeaking(false);
    window.speechSynthesis.speak(utter);
  }

  function finishQuestions() {
    const correct = passage.questions.reduce((sum, q) => {
      return sum + (answers[q.id] === q.answerIndex ? 1 : 0);
    }, 0);
    const scored = scoreFluency({
      wordCount,
      elapsedSeconds: mode === "practice" ? elapsedSeconds : Math.max(elapsedSeconds, 1),
      correct,
      total: passage.questions.length,
    });

    // Practice with no timer started still shows metrics from elapsed if any.
    const entry: FluencyResult = {
      id: `${passage.id}-${Date.now()}`,
      passageId: passage.id,
      mode,
      wordCount,
      elapsedSeconds,
      wpm: scored.wpm,
      correct,
      total: passage.questions.length,
      comprehension: scored.comprehension,
      effectiveWpm: scored.effectiveWpm,
      usedTts,
      at: new Date().toISOString(),
    };

    if (mode === "timed" && elapsedSeconds > 0) {
      const next = [entry, ...history].slice(0, 20);
      setHistory(next);
      saveJson("fluencyResults", next);
    }

    setResult(entry);
    setPhase("results");
  }

  function resetFlow() {
    stopSpeech();
    setPhase("setup");
    setTimerRunning(false);
    setElapsedSeconds(0);
    setAnswers({});
    setResult(null);
    setTtsSpeaking(false);
  }

  const allAnswered = passage.questions.every((q) => answers[q.id] != null);
  const priorSnapshot =
    result == null
      ? null
      : previousTimed.find((item) => item.id !== result.id) ?? null;
  const readerStyle: CSSProperties = {
    background: surface.background,
    color: surface.color,
    fontFamily,
    fontSize: `${settings.size}px`,
    lineHeight: settings.lineHeight,
    letterSpacing: `${settings.letterSpacing}em`,
    wordSpacing: `${settings.wordSpacing}em`,
    maxWidth: `${settings.maxWidth}ch`,
    marginInline: "auto",
    width: "100%",
  };

  const questionSurfaceStyle: CSSProperties = {
    background: surface.background,
    color: surface.color,
  };

  return (
    <div className="stack">
      <header className="page-hero">
        <p className="page-kicker">Reading speed</p>
        <h1>A personal fluency snapshot</h1>
        <p>
          Read a short passage at your pace, answer a few comprehension questions, and
          see words per minute, comprehension, and an effective reading rate — compared
          only with your own earlier results on this device.
        </p>
      </header>

      <Disclaimer compact />

      {phase === "setup" && (
        <div className="split-lab">
          <section className="panel control-grid" aria-label="Accessible reading settings">
            <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.25rem" }}>
              Comfort settings first
            </h2>
            <p style={{ margin: 0, color: "var(--ink-soft)", fontSize: "0.95rem" }}>
              Choose what feels readable. Accessibility tools and pauses are welcome —
              Mosaic does not penalise them.
            </p>

            <div className="field">
              <label htmlFor="fluency-font">Typeface</label>
              <select
                id="fluency-font"
                value={settings.font}
                onChange={(e) =>
                  updateField("font", e.target.value as ReadingSettings["font"])
                }
              >
                {readingFonts.map((font) => (
                  <option key={font.id} value={font.id}>
                    {font.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="fluency-size">Size · {settings.size}px</label>
              <input
                id="fluency-size"
                type="range"
                min={16}
                max={28}
                value={settings.size}
                onChange={(e) => updateField("size", Number(e.target.value))}
              />
            </div>

            <div className="field">
              <label htmlFor="fluency-line">
                Line height · {settings.lineHeight.toFixed(2)}
              </label>
              <input
                id="fluency-line"
                type="range"
                min={1.3}
                max={2.2}
                step={0.05}
                value={settings.lineHeight}
                onChange={(e) => updateField("lineHeight", Number(e.target.value))}
              />
            </div>

            <div className="field">
              <label htmlFor="fluency-letter">
                Letter spacing · {settings.letterSpacing.toFixed(2)}em
              </label>
              <input
                id="fluency-letter"
                type="range"
                min={0}
                max={0.12}
                step={0.01}
                value={settings.letterSpacing}
                onChange={(e) => updateField("letterSpacing", Number(e.target.value))}
              />
            </div>

            <div className="field">
              <label htmlFor="fluency-word">
                Word spacing · {settings.wordSpacing.toFixed(2)}em
              </label>
              <input
                id="fluency-word"
                type="range"
                min={0}
                max={0.4}
                step={0.05}
                value={settings.wordSpacing}
                onChange={(e) => updateField("wordSpacing", Number(e.target.value))}
              />
            </div>

            <BackgroundSwatches
              settings={settings}
              onChange={updateSetting}
              labelledBy="fluency-bg-label"
              idPrefix="fluency"
            />

            <div className="field">
              <label
                htmlFor="fluency-tts"
                style={{ display: "flex", gap: "0.65rem", alignItems: "flex-start" }}
              >
                <input
                  id="fluency-tts"
                  type="checkbox"
                  checked={ttsEnabled}
                  disabled={!ttsSupported}
                  onChange={(e) => setTtsEnabled(e.target.checked)}
                  style={{ marginTop: "0.3rem" }}
                />
                <span>
                  Offer text-to-speech during reading
                  {!ttsSupported && " (not available in this browser)"}
                  <span
                    style={{
                      display: "block",
                      fontWeight: 400,
                      color: "var(--ink-soft)",
                      fontSize: "0.9rem",
                    }}
                  >
                    Listening does not lower your score.
                  </span>
                </span>
              </label>
            </div>
          </section>

          <section className="stack">
            <article className="reader-stage" style={readerStyle} aria-label="Settings preview">
              <p style={{ marginTop: 0 }}>
                Preview how the passage will look. Tune until the words feel comfortable,
                then choose practice or a timed snapshot.
              </p>
            </article>

            <div className="choice-grid cols-2">
              <button
                type="button"
                className="choice"
                onClick={() => beginReady("practice")}
              >
                <strong>Untimed practice</strong>
                <span>
                  Try the flow with no pressure. Metrics stay private and are not saved to
                  your trend.
                </span>
              </button>
              <button type="button" className="choice" onClick={() => beginReady("timed")}>
                <strong>Timed snapshot</strong>
                <span>
                  You start and stop the timer yourself. Results save only on this device
                  for your own comparison.
                </span>
              </button>
            </div>

            <p style={{ margin: 0, color: "var(--ink-soft)", fontSize: "0.95rem" }}>
              Prefer comfort tuning first?{" "}
              <Link to="/reading">Open the reading lab</Link>.
            </p>
          </section>
        </div>
      )}

      {phase === "ready" && (
        <section className="panel stack" aria-labelledby="fluency-ready">
          <h2 id="fluency-ready" style={{ margin: 0, fontFamily: "var(--font-display)" }}>
            {mode === "practice" ? "Practice run" : "Before you start"}
          </h2>
          <ul style={{ margin: 0, paddingLeft: "1.2rem", color: "var(--ink-soft)" }}>
            <li>Read the passage once at a comfortable pace.</li>
            <li>
              {mode === "practice"
                ? "You may use the optional timer for curiosity, or ignore it."
                : "Press Start when you begin reading, and Stop when you finish."}
            </li>
            <li>Pauses, re-reads, and text-to-speech are allowed.</li>
            <li>Then answer a few comprehension questions from memory.</li>
          </ul>
          <p style={{ margin: 0, color: "var(--ink-soft)" }}>
            This is a fluency snapshot for today — not an IQ score, reading-age label, or
            diagnosis. Speed can change with fatigue, familiarity, language, and the
            settings you chose.
          </p>
          <div className="home-actions" style={{ marginBottom: 0 }}>
            <button type="button" className="btn btn-primary" onClick={enterReading}>
              Show passage
            </button>
            <button type="button" className="btn btn-secondary" onClick={resetFlow}>
              Back to settings
            </button>
          </div>
        </section>
      )}

      {phase === "reading" && (
        <section className="stack" aria-labelledby="fluency-passage-title">
          <div className="panel stack">
            <div className="meter-row">
              <div>
                <h2
                  id="fluency-passage-title"
                  style={{ margin: 0, fontFamily: "var(--font-display)" }}
                >
                  {passage.title}
                </h2>
                <p style={{ margin: "0.25rem 0 0", color: "var(--ink-soft)" }}>
                  About {wordCount} words · timer {formatElapsed(elapsedSeconds)}
                  {timerRunning ? " (running)" : " (stopped)"}
                </p>
              </div>
            </div>

            <div className="home-actions" style={{ marginBottom: 0 }}>
              {!timerRunning ? (
                <button type="button" className="btn btn-accent" onClick={startTimer}>
                  {elapsedSeconds === 0 ? "Start timer" : "Resume timer"}
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setTimerRunning(false)}
                >
                  Pause timer
                </button>
              )}
              <button
                type="button"
                className="btn btn-primary"
                disabled={mode === "timed" && elapsedSeconds === 0}
                onClick={stopTimerAndContinue}
              >
                I'm done — continue
              </button>
              {mode === "practice" && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setTimerRunning(false);
                    stopSpeech();
                    setPhase("questions");
                  }}
                >
                  Skip timer & continue
                </button>
              )}
              {ttsEnabled && ttsSupported && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    if (ttsSpeaking) {
                      stopSpeech();
                      setTtsSpeaking(false);
                    } else {
                      speakPassage();
                    }
                  }}
                >
                  {ttsSpeaking ? "Stop speech" : "Read aloud"}
                </button>
              )}
            </div>
            <p style={{ margin: 0, fontSize: "0.92rem", color: "var(--ink-soft)" }}>
              You control the timer. Pausing or using speech does not add a penalty.
            </p>
          </div>

          <article
            ref={passageRef}
            className="reader-stage"
            style={readerStyle}
            tabIndex={0}
            aria-label="Reading passage"
          >
            {passage.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </article>
        </section>
      )}

      {phase === "questions" && (
        <section
          className="surface-panel stack"
          aria-labelledby="fluency-questions"
          style={questionSurfaceStyle}
        >
          <h2 id="fluency-questions" style={{ margin: 0, fontFamily: "var(--font-display)" }}>
            Comprehension check
          </h2>
          <p style={{ margin: 0, opacity: 0.85 }}>
            Answer from what you remember. Guessing is fine — this only shapes your
            private snapshot. Your chosen background stays on for comfort.
          </p>
          {passage.questions.map((question, index) => (
            <fieldset
              key={question.id}
              style={{
                border: "1.5px solid color-mix(in srgb, currentColor 18%, transparent)",
                borderRadius: 14,
                padding: "1rem",
                margin: 0,
                background: "color-mix(in srgb, #ffffff 35%, transparent)",
              }}
            >
              <legend style={{ fontWeight: 600, padding: "0 0.35rem" }}>
                {index + 1}. {question.prompt}
              </legend>
              <div className="choice-grid" style={{ marginTop: "0.5rem" }}>
                {question.options.map((option, optionIndex) => (
                  <button
                    key={option}
                    type="button"
                    className={`choice${
                      answers[question.id] === optionIndex ? " is-selected" : ""
                    }`}
                    aria-pressed={answers[question.id] === optionIndex}
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [question.id]: optionIndex }))
                    }
                    style={{
                      background: "color-mix(in srgb, #ffffff 72%, transparent)",
                      color: surface.color,
                    }}
                  >
                    <strong style={{ marginBottom: 0 }}>{option}</strong>
                  </button>
                ))}
              </div>
            </fieldset>
          ))}
          <div className="home-actions" style={{ marginBottom: 0 }}>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!allAnswered}
              onClick={finishQuestions}
            >
              See results
            </button>
            <button type="button" className="btn btn-secondary" onClick={resetFlow}>
              Cancel
            </button>
          </div>
        </section>
      )}

      {phase === "results" && result && (
        <section className="stack" aria-labelledby="fluency-results">
          <div className="panel stack">
            <h2 id="fluency-results" style={{ margin: 0, fontFamily: "var(--font-display)" }}>
              Your fluency snapshot
            </h2>
            <p style={{ margin: 0, color: "var(--ink-soft)" }}>
              A picture of how reading felt this time — not a ranking, IQ score, or
              diagnosis. Speed often shifts with fatigue, familiarity, language, and
              reading settings.
            </p>

            <div className="tile-mosaic" aria-label="Fluency metrics">
              <article className="tile tile-teal">
                <h3>{result.elapsedSeconds > 0 ? `${result.wpm}` : "—"}</h3>
                <p>Words per minute (WPM)</p>
              </article>
              <article className="tile tile-mint">
                <h3>
                  {result.correct}/{result.total}
                </h3>
                <p>Comprehension · {result.comprehension}%</p>
              </article>
              <article className="tile tile-gold">
                <h3>{result.elapsedSeconds > 0 ? `${result.effectiveWpm}` : "—"}</h3>
                <p>Effective rate (WPM × comprehension)</p>
              </article>
              <article className="tile tile-sky">
                <h3>{formatElapsed(result.elapsedSeconds)}</h3>
                <p>
                  Time you timed
                  {result.usedTts ? " · TTS used" : ""}
                </p>
              </article>
            </div>

            {result.elapsedSeconds === 0 && (
              <p style={{ margin: 0, color: "var(--ink-soft)" }}>
                No timer time was recorded, so WPM is left blank. Comprehension still
                reflects this practice pass.
              </p>
            )}

            {mode === "practice" && (
              <p style={{ margin: 0, color: "var(--ink-soft)" }}>
                Practice results are not added to your trend, so you can experiment freely.
              </p>
            )}

            {mode === "timed" && priorSnapshot && priorSnapshot.id !== result.id && (
              <div
                className="panel"
                style={{ boxShadow: "none", background: "var(--paper-deep)" }}
              >
                <h3 style={{ marginTop: 0, fontFamily: "var(--font-display)" }}>
                  Compared with your previous timed result
                </h3>
                <p style={{ margin: 0, color: "var(--ink-soft)" }}>
                  Last time on this device: {priorSnapshot.wpm} WPM,{" "}
                  {priorSnapshot.comprehension}% comprehension,{" "}
                  {priorSnapshot.effectiveWpm} effective WPM
                  {result.elapsedSeconds > 0 && (
                    <>
                      . This time: {result.wpm} WPM ({deltaLabel(result.wpm, priorSnapshot.wpm)}{" "}
                      WPM), {result.comprehension}% comprehension, {result.effectiveWpm}{" "}
                      effective (
                      {deltaLabel(result.effectiveWpm, priorSnapshot.effectiveWpm)}).
                    </>
                  )}
                </p>
                <p style={{ margin: "0.75rem 0 0", color: "var(--ink-soft)", fontSize: "0.92rem" }}>
                  Mosaic compares you with yourself only. It does not show population norms.
                </p>
              </div>
            )}

            {mode === "timed" && previousTimed.length <= 1 && result.elapsedSeconds > 0 && (
              <p style={{ margin: 0, color: "var(--ink-soft)" }}>
                Saved on this device. Take another timed snapshot later to see your own
                change over time — still without population comparisons.
              </p>
            )}
          </div>

          {previousTimed.length > 0 && (
            <section className="panel stack" aria-labelledby="fluency-history">
              <h2
                id="fluency-history"
                style={{ margin: 0, fontFamily: "var(--font-display)" }}
              >
                Your timed history
              </h2>
              <ul style={{ margin: 0, paddingLeft: "1.2rem" }}>
                {previousTimed.slice(0, 6).map((item) => (
                  <li key={item.id} style={{ marginBottom: "0.45rem" }}>
                    {new Date(item.at).toLocaleString(undefined, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}{" "}
                    — {item.wpm} WPM · {item.comprehension}% · effective {item.effectiveWpm}
                    {item.usedTts ? " · TTS" : ""}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="home-actions">
            <button type="button" className="btn btn-accent" onClick={resetFlow}>
              Try again
            </button>
            <Link className="btn btn-secondary" to="/mosaic">
              View your mosaic
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}

function deltaLabel(current: number, previous: number): string {
  const diff = current - previous;
  if (diff === 0) return "no change vs last";
  return diff > 0 ? `+${diff} vs last` : `${diff} vs last`;
}
