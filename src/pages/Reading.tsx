import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BackgroundSwatches } from "../components/BackgroundSwatches";
import { ColourCompare } from "../components/ColourCompare";
import { Disclaimer } from "../components/Disclaimer";
import { PacedText } from "../components/PacedText";
import { ReadingSurface } from "../components/ReadingSurface";
import {
  defaultReadingSettings,
  normalizeReadingSettings,
  readingFonts,
  readingSample,
  supportPresets,
  type ReadingSettings,
} from "../data/reading";
import { hasKey, loadJson, saveJson } from "../lib/storage";

function hasSavedReading() {
  return hasKey("reading");
}

export function Reading() {
  const [settings, setSettings] = useState<ReadingSettings>(() =>
    normalizeReadingSettings(loadJson("reading", defaultReadingSettings)),
  );
  const [saved, setSaved] = useState(() => hasSavedReading());
  const [guiding, setGuiding] = useState(
    () => normalizeReadingSettings(loadJson("reading", defaultReadingSettings)).paceWpm > 0,
  );
  const [appliedPreset, setAppliedPreset] = useState<string | null>(null);

  useEffect(() => {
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

  function update(patch: Partial<ReadingSettings>) {
    setAppliedPreset(null);
    setSaved(false);
    setSettings((prev) => ({ ...prev, ...patch }));
  }

  function applyPreset(preset: (typeof supportPresets)[number]) {
    setSettings((prev) => normalizeReadingSettings({ ...prev, ...preset.patch }));
    setGuiding((preset.patch.paceWpm ?? 0) > 0);
    setAppliedPreset(preset.title);
    setSaved(false);
  }

  function updateField<K extends keyof ReadingSettings>(
    key: K,
    value: ReadingSettings[K],
  ) {
    update({ [key]: value } as Partial<ReadingSettings>);
  }

  function save() {
    const normalized = normalizeReadingSettings(settings);
    setSettings(normalized);
    saveJson("reading", normalized);
    setSaved(true);
  }

  function reset() {
    setSettings(defaultReadingSettings);
    setGuiding(false);
    setAppliedPreset(null);
    setSaved(false);
  }

  function setPaceEnabled(enabled: boolean) {
    setAppliedPreset(null);
    setSaved(false);
    if (!enabled) {
      setGuiding(false);
      updateField("paceWpm", 0);
      return;
    }
    setSettings((prev) => ({
      ...prev,
      paceWpm: prev.paceWpm >= 40 ? prev.paceWpm : 140,
    }));
    setGuiding(true);
  }

  return (
    <div className="stack">
      <header className="page-hero">
        <p className="page-kicker">Reading comfort</p>
        <h1>Find a page that feels easy to stay with</h1>
        <p>
          Try fonts, spacing, a guided reading speed, and yellow, blue, or red pages.
          Presets for dyslexia and ADHD are starting points you can change. This is
          comfort tuning, not a reading assessment or diagnosis.
        </p>
      </header>

      <Disclaimer compact />

      <section className="stack" aria-labelledby="support-presets">
        <div>
          <h2 id="support-presets" className="section-title">
            Reading support to try
          </h2>
          <p className="section-note">
            These presets adjust type, spacing, colour, and pace together. They do not
            diagnose dyslexia or ADHD, and they do not replace advice from a clinician
            or teacher.
          </p>
        </div>
        <div className="choice-grid cols-2">
          {supportPresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`choice${appliedPreset === preset.title ? " is-selected" : ""}`}
              onClick={() => applyPreset(preset)}
            >
              <strong>{preset.title}</strong>
              <span>{preset.blurb}</span>
            </button>
          ))}
        </div>
        {appliedPreset && (
          <p className="section-note" role="status">
            Applied {appliedPreset}. Save settings if you want the ability estimate to
            remember this setup.
          </p>
        )}
      </section>

      <section className="panel stack">
        <ColourCompare settings={settings} onChange={update} />
      </section>

      <div className="split-lab">
        <section className="panel control-grid" aria-label="Reading controls">
          <div className="field">
            <label htmlFor="font">Typeface</label>
            <select
              id="font"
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
            <label htmlFor="size">Size · {settings.size}px</label>
            <input
              id="size"
              type="range"
              min={16}
              max={28}
              value={settings.size}
              onChange={(e) => updateField("size", Number(e.target.value))}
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
              onChange={(e) => updateField("lineHeight", Number(e.target.value))}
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
              onChange={(e) => updateField("letterSpacing", Number(e.target.value))}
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
              onChange={(e) => updateField("wordSpacing", Number(e.target.value))}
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
              onChange={(e) => updateField("maxWidth", Number(e.target.value))}
            />
          </div>

          <BackgroundSwatches
            settings={settings}
            onChange={update}
            labelledBy="reading-bg-label"
            idPrefix="reading"
          />

          <div className="field">
            <label
              htmlFor="pace-toggle"
              style={{ display: "flex", gap: "0.65rem", alignItems: "flex-start" }}
            >
              <input
                id="pace-toggle"
                type="checkbox"
                checked={settings.paceWpm > 0}
                onChange={(e) => setPaceEnabled(e.target.checked)}
                style={{ marginTop: "0.25rem" }}
              />
              <span>
                Guide reading speed
                <span
                  style={{
                    display: "block",
                    fontWeight: 400,
                    color: "var(--ink-soft)",
                  }}
                >
                  Highlights one word at a time. You can pause it whenever you like.
                </span>
              </span>
            </label>
            {settings.paceWpm > 0 && (
              <>
                <label htmlFor="pace-wpm">Speed · {settings.paceWpm} words per minute</label>
                <input
                  id="pace-wpm"
                  type="range"
                  min={80}
                  max={280}
                  step={10}
                  value={settings.paceWpm}
                  onChange={(e) => updateField("paceWpm", Number(e.target.value))}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setGuiding((value) => !value)}
                  style={{ width: "fit-content" }}
                >
                  {guiding ? "Pause guide" : "Play guide"}
                </button>
              </>
            )}
          </div>

          <div className="home-actions" style={{ marginBottom: 0 }}>
            <button type="button" className="btn btn-primary" onClick={save}>
              Save settings
            </button>
            <button type="button" className="btn btn-secondary" onClick={reset}>
              Reset all
            </button>
            {saved && (
              <p className="section-note" role="status" style={{ flexBasis: "100%" }}>
                Saved on this device. The ability estimate can use this setup.
              </p>
            )}
          </div>
        </section>

        <section aria-label="Live reading sample" className="stack">
          <ReadingSurface settings={settings} label="Live reading sample">
            <PacedText
              key={settings.paceWpm}
              title={readingSample.title}
              paragraphs={readingSample.paragraphs}
              paceWpm={settings.paceWpm}
              playing={guiding}
            />
          </ReadingSurface>
          <p className="section-note">
            For a timed snapshot with comprehension questions, open{" "}
            <Link to="/fluency">Reading speed</Link>. Your saved colours and type carry
            over. The ability estimate lives on <Link to="/mosaic">Estimate</Link>.
          </p>
        </section>
      </div>
    </div>
  );
}
