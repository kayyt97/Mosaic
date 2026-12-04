import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Disclaimer } from "../components/Disclaimer";
import {
  defaultReadingSettings,
  readingFonts,
  readingSample,
  readingThemes,
  type ReadingSettings,
} from "../data/reading";
import { loadJson, saveJson } from "../lib/storage";

export function Reading() {
  const [settings, setSettings] = useState<ReadingSettings>(() =>
    loadJson("reading", defaultReadingSettings),
  );
  const [savedFlash, setSavedFlash] = useState(false);

  const fontFamily = useMemo(
    () => readingFonts.find((f) => f.id === settings.font)?.family ?? "serif",
    [settings.font],
  );
  const theme = useMemo(
    () => readingThemes.find((t) => t.id === settings.theme) ?? readingThemes[1],
    [settings.theme],
  );

  useEffect(() => {
    // Load OpenDyslexic only when selected.
    if (settings.font !== "opendyslexic") return;
    const id = "opendyslexic-font";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href =
      "https://cdn.jsdelivr.net/npm/open-dyslexic@1.0.3/open-dyslexic.min.css";
    document.head.appendChild(link);
  }, [settings.font]);

  function update<K extends keyof ReadingSettings>(key: K, value: ReadingSettings[K]) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  function save() {
    saveJson("reading", settings);
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 1800);
  }

  function reset() {
    setSettings(defaultReadingSettings);
  }

  return (
    <div className="stack">
      <header className="page-hero">
        <p className="page-kicker">Reading comfort</p>
        <h1>Find a page that feels easy to stay with</h1>
        <p>
          Adjust type, spacing, width, and theme while you read. Save settings that reduce
          strain — this is comfort tuning, not a reading assessment.
        </p>
      </header>

      <Disclaimer compact />

      <p style={{ margin: 0, color: "var(--ink-soft)" }}>
        When you are ready for a timed fluency snapshot with comprehension questions, open{" "}
        <Link to="/fluency">Reading speed</Link>.
      </p>

      <div className="split-lab">
        <section className="panel control-grid" aria-label="Reading controls">
          <div className="field">
            <label htmlFor="font">Typeface</label>
            <select
              id="font"
              value={settings.font}
              onChange={(e) => update("font", e.target.value as ReadingSettings["font"])}
            >
              {readingFonts.map((font) => (
                <option key={font.id} value={font.id}>
                  {font.label}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="size">Size · {settings.size}px</label>
            <input
              id="size"
              type="range"
              min={16}
              max={28}
              value={settings.size}
              onChange={(e) => update("size", Number(e.target.value))}
            />
          </div>

          <div className="field">
            <label htmlFor="lineHeight">Line height · {settings.lineHeight.toFixed(2)}</label>
            <input
              id="lineHeight"
              type="range"
              min={1.3}
              max={2.2}
              step={0.05}
              value={settings.lineHeight}
              onChange={(e) => update("lineHeight", Number(e.target.value))}
            />
          </div>

          <div className="field">
            <label htmlFor="letterSpacing">
              Letter spacing · {settings.letterSpacing.toFixed(2)}em
            </label>
            <input
              id="letterSpacing"
              type="range"
              min={0}
              max={0.12}
              step={0.01}
              value={settings.letterSpacing}
              onChange={(e) => update("letterSpacing", Number(e.target.value))}
            />
          </div>

          <div className="field">
            <label htmlFor="wordSpacing">
              Word spacing · {settings.wordSpacing.toFixed(2)}em
            </label>
            <input
              id="wordSpacing"
              type="range"
              min={0}
              max={0.4}
              step={0.05}
              value={settings.wordSpacing}
              onChange={(e) => update("wordSpacing", Number(e.target.value))}
            />
          </div>

          <div className="field">
            <label htmlFor="maxWidth">Column width · {settings.maxWidth}ch</label>
            <input
              id="maxWidth"
              type="range"
              min={28}
              max={70}
              value={settings.maxWidth}
              onChange={(e) => update("maxWidth", Number(e.target.value))}
            />
          </div>

          <div className="field">
            <span id="theme-label">Theme</span>
            <div
              className="choice-grid"
              role="radiogroup"
              aria-labelledby="theme-label"
              style={{ gridTemplateColumns: "1fr 1fr" }}
            >
              {readingThemes.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={settings.theme === item.id}
                  className={`choice${settings.theme === item.id ? " is-selected" : ""}`}
                  onClick={() => update("theme", item.id)}
                  style={{ padding: "0.7rem 0.8rem" }}
                >
                  <strong style={{ marginBottom: 0 }}>{item.label}</strong>
                </button>
              ))}
            </div>
          </div>

          <div className="home-actions" style={{ marginBottom: 0 }}>
            <button type="button" className="btn btn-primary" onClick={save}>
              {savedFlash ? "Saved" : "Save settings"}
            </button>
            <button type="button" className="btn btn-secondary" onClick={reset}>
              Reset
            </button>
          </div>
        </section>

        <section aria-label="Live reading sample">
          <article
            className="reader-stage"
            style={{
              background: theme.background,
              color: theme.color,
              fontFamily,
              fontSize: `${settings.size}px`,
              lineHeight: settings.lineHeight,
              letterSpacing: `${settings.letterSpacing}em`,
              wordSpacing: `${settings.wordSpacing}em`,
              maxWidth: `${settings.maxWidth}ch`,
              marginInline: "auto",
              width: "100%",
            }}
          >
            <h2
              style={{
                fontFamily: "inherit",
                fontSize: "1.35em",
                marginTop: 0,
                marginBottom: "0.8em",
                letterSpacing: "inherit",
              }}
            >
              {readingSample.title}
            </h2>
            {readingSample.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </article>
        </section>
      </div>
    </div>
  );
}
