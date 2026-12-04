import {
  DEFAULT_BACKGROUND_ID,
  DEFAULT_CUSTOM_BACKGROUND,
  readingBackgrounds,
  resolveReadingSurface,
  type ReadingBackgroundId,
  type ReadingSettings,
} from "../data/reading";

type Props = {
  settings: ReadingSettings;
  onChange: (next: Partial<ReadingSettings>) => void;
  labelledBy?: string;
  idPrefix?: string;
};

export function BackgroundSwatches({
  settings,
  onChange,
  labelledBy = "background-swatches-label",
  idPrefix = "bg",
}: Props) {
  const customSurface = resolveReadingSurface({
    ...settings,
    backgroundId: "custom",
  });

  function select(id: ReadingBackgroundId) {
    onChange({ backgroundId: id });
  }

  function resetDefault() {
    onChange({
      backgroundId: DEFAULT_BACKGROUND_ID,
      customBackground: DEFAULT_CUSTOM_BACKGROUND,
    });
  }

  return (
    <div className="field">
      <div className="meter-row" style={{ marginBottom: "0.55rem" }}>
        <span id={labelledBy}>Background colour</span>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={resetDefault}
          style={{ padding: "0.4rem 0.85rem", fontSize: "0.88rem" }}
        >
          Default cream
        </button>
      </div>
      <p style={{ margin: "0 0 0.75rem", color: "var(--ink-soft)", fontSize: "0.92rem" }}>
        Compare colours side by side. None is best for everyone — pick what feels
        comfortable to read.
      </p>

      <div
        className="swatch-grid"
        role="radiogroup"
        aria-labelledby={labelledBy}
      >
        {readingBackgrounds.map((item) => {
          const selected = settings.backgroundId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={selected}
              className={`swatch-card${selected ? " is-selected" : ""}`}
              onClick={() => select(item.id)}
              aria-label={`${item.label} background`}
            >
              <span className="swatch-label">{item.label}</span>
              <span
                className="swatch-sample"
                style={{ background: item.background, color: item.color }}
              >
                {item.sample}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          role="radio"
          aria-checked={settings.backgroundId === "custom"}
          className={`swatch-card${settings.backgroundId === "custom" ? " is-selected" : ""}`}
          onClick={() => select("custom")}
          aria-label="Custom colour background"
        >
          <span className="swatch-label">Custom colour</span>
          <span
            className="swatch-sample"
            style={{
              background: customSurface.background,
              color: customSurface.color,
            }}
          >
            The quick brown fox jumps.
          </span>
        </button>
      </div>

      {settings.backgroundId === "custom" && (
        <div className="custom-colour-row">
          <label htmlFor={`${idPrefix}-custom-colour`}>Pick a custom colour</label>
          <input
            id={`${idPrefix}-custom-colour`}
            type="color"
            value={settings.customBackground || DEFAULT_CUSTOM_BACKGROUND}
            onChange={(e) =>
              onChange({
                backgroundId: "custom",
                customBackground: e.target.value,
              })
            }
          />
          <span className="custom-colour-hex">
            {settings.customBackground || DEFAULT_CUSTOM_BACKGROUND}
          </span>
        </div>
      )}
    </div>
  );
}
