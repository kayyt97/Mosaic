import {
  compareBackgroundIds,
  readingBackgrounds,
  readingOverlays,
  type ReadingBackgroundId,
  type ReadingOverlayId,
  type ReadingSettings,
} from "../data/reading";

type Props = {
  settings: ReadingSettings;
  onChange: (next: Partial<ReadingSettings>) => void;
};

const compareSet = new Set<string>(compareBackgroundIds);

export function ColourCompare({ settings, onChange }: Props) {
  const colours = readingBackgrounds.filter((item) => compareSet.has(item.id));

  function selectBackground(id: ReadingBackgroundId) {
    onChange({ backgroundId: id, overlay: "none" });
  }

  function selectOverlay(id: ReadingOverlayId) {
    onChange({ overlay: id });
  }

  return (
    <section className="stack" aria-labelledby="colour-compare-title">
      <div>
        <h2 id="colour-compare-title" className="section-title">
          Compare yellow, blue, and red
        </h2>
        <p className="section-note">
          Try each page colour on the same sentence. Then, if you want, lay a yellow,
          blue, or red film over whatever page you already like. None of these is best
          for everyone.
        </p>
      </div>

      <div className="compare-grid" role="radiogroup" aria-labelledby="colour-compare-title">
        {colours.map((item) => {
          const selected = settings.backgroundId === item.id && settings.overlay === "none";
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={selected}
              className={`compare-card${selected ? " is-selected" : ""}`}
              style={{ background: item.background, color: item.color }}
              onClick={() => selectBackground(item.id)}
            >
              <span className="compare-card-label">{item.label}</span>
              <span className="compare-card-sample">{item.sample}</span>
            </button>
          );
        })}
      </div>

      <div className="field">
        <span id="overlay-label">Coloured overlay</span>
        <div className="overlay-row" role="radiogroup" aria-labelledby="overlay-label">
          <button
            type="button"
            role="radio"
            aria-checked={settings.overlay === "none"}
            className={`overlay-chip${settings.overlay === "none" ? " is-selected" : ""}`}
            onClick={() => selectOverlay("none")}
          >
            No overlay
          </button>
          {readingOverlays.map((item) => {
            const selected = settings.overlay === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={selected}
                className={`overlay-chip${selected ? " is-selected" : ""}`}
                onClick={() => selectOverlay(item.id)}
              >
                <span className="overlay-dot" style={{ background: item.swatch }} aria-hidden="true" />
                {item.label} film
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
