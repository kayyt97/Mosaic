export type ReadingBackgroundId =
  | "white"
  | "cream"
  | "paleYellow"
  | "palePink"
  | "paleBlue"
  | "paleGreen"
  | "grey"
  | "custom";

/** @deprecated Legacy theme ids kept for migrating saved settings. */
type LegacyThemeId = "day" | "paper" | "dusk" | "night" | "contrast";

export type ReadingSettings = {
  font: "literata" | "lexend" | "atkinson" | "opendyslexic" | "system";
  size: number;
  lineHeight: number;
  letterSpacing: number;
  wordSpacing: number;
  maxWidth: number;
  backgroundId: ReadingBackgroundId;
  customBackground: string;
  /** Legacy field; normalised away on load. */
  theme?: LegacyThemeId | ReadingBackgroundId;
};

export const DEFAULT_BACKGROUND_ID: ReadingBackgroundId = "cream";
export const DEFAULT_CUSTOM_BACKGROUND = "#e8f0fe";

export const defaultReadingSettings: ReadingSettings = {
  font: "literata",
  size: 20,
  lineHeight: 1.65,
  letterSpacing: 0,
  wordSpacing: 0,
  maxWidth: 42,
  backgroundId: DEFAULT_BACKGROUND_ID,
  customBackground: DEFAULT_CUSTOM_BACKGROUND,
};

export const readingFonts: {
  id: ReadingSettings["font"];
  label: string;
  family: string;
}[] = [
  { id: "literata", label: "Literata (bookish)", family: '"Literata", Georgia, serif' },
  { id: "lexend", label: "Lexend (clear)", family: '"Lexend", system-ui, sans-serif' },
  {
    id: "atkinson",
    label: "Atkinson Hyperlegible",
    family: '"Atkinson Hyperlegible", system-ui, sans-serif',
  },
  {
    id: "opendyslexic",
    label: "OpenDyslexic",
    family: '"OpenDyslexic", "Comic Sans MS", sans-serif',
  },
  { id: "system", label: "System UI", family: "system-ui, sans-serif" },
];

export const readingBackgrounds: {
  id: Exclude<ReadingBackgroundId, "custom">;
  label: string;
  background: string;
  color: string;
  sample: string;
}[] = [
  {
    id: "white",
    label: "White",
    background: "#ffffff",
    color: "#132a2f",
    sample: "The quick brown fox jumps.",
  },
  {
    id: "cream",
    label: "Cream",
    background: "#f4f1e8",
    color: "#1f2933",
    sample: "The quick brown fox jumps.",
  },
  {
    id: "paleYellow",
    label: "Pale yellow",
    background: "#fff7c2",
    color: "#3b2f0b",
    sample: "The quick brown fox jumps.",
  },
  {
    id: "palePink",
    label: "Pale pink",
    background: "#ffe4e8",
    color: "#4a1520",
    sample: "The quick brown fox jumps.",
  },
  {
    id: "paleBlue",
    label: "Pale blue",
    background: "#dff0ff",
    color: "#0f2740",
    sample: "The quick brown fox jumps.",
  },
  {
    id: "paleGreen",
    label: "Pale green",
    background: "#e3f6e8",
    color: "#14301c",
    sample: "The quick brown fox jumps.",
  },
  {
    id: "grey",
    label: "Grey",
    background: "#d9dde3",
    color: "#1a1f26",
    sample: "The quick brown fox jumps.",
  },
];

/** Alias for pages that still refer to theme lists by name. */
export const readingThemes = readingBackgrounds;

const legacyThemeMap: Record<string, ReadingBackgroundId> = {
  day: "white",
  paper: "cream",
  dusk: "grey",
  night: "grey",
  contrast: "grey",
};

function isBackgroundId(value: unknown): value is ReadingBackgroundId {
  return (
    value === "white" ||
    value === "cream" ||
    value === "paleYellow" ||
    value === "palePink" ||
    value === "paleBlue" ||
    value === "paleGreen" ||
    value === "grey" ||
    value === "custom"
  );
}

export function contrastTextFor(backgroundHex: string): string {
  const hex = backgroundHex.replace("#", "").trim();
  if (hex.length !== 3 && hex.length !== 6) return "#132a2f";
  const full =
    hex.length === 3
      ? hex
          .split("")
          .map((c) => c + c)
          .join("")
      : hex;
  const r = Number.parseInt(full.slice(0, 2), 16) / 255;
  const g = Number.parseInt(full.slice(2, 4), 16) / 255;
  const b = Number.parseInt(full.slice(4, 6), 16) / 255;
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.55 ? "#132a2f" : "#f5faf8";
}

export function resolveReadingSurface(settings: ReadingSettings): {
  background: string;
  color: string;
  label: string;
} {
  if (settings.backgroundId === "custom") {
    const background = settings.customBackground || DEFAULT_CUSTOM_BACKGROUND;
    return {
      background,
      color: contrastTextFor(background),
      label: "Custom colour",
    };
  }
  const preset =
    readingBackgrounds.find((item) => item.id === settings.backgroundId) ??
    readingBackgrounds.find((item) => item.id === DEFAULT_BACKGROUND_ID)!;
  return {
    background: preset.background,
    color: preset.color,
    label: preset.label,
  };
}

export function normalizeReadingSettings(raw: unknown): ReadingSettings {
  const base = { ...defaultReadingSettings };
  if (!raw || typeof raw !== "object") return base;
  const input = raw as Partial<ReadingSettings> & { theme?: string };

  const fromLegacy =
    typeof input.theme === "string" ? legacyThemeMap[input.theme] : undefined;
  const backgroundId = isBackgroundId(input.backgroundId)
    ? input.backgroundId
    : isBackgroundId(input.theme)
      ? input.theme
      : (fromLegacy ?? DEFAULT_BACKGROUND_ID);

  const customBackground =
    typeof input.customBackground === "string" &&
    /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(input.customBackground)
      ? input.customBackground
      : DEFAULT_CUSTOM_BACKGROUND;

  return {
    font: input.font ?? base.font,
    size: typeof input.size === "number" ? input.size : base.size,
    lineHeight:
      typeof input.lineHeight === "number" ? input.lineHeight : base.lineHeight,
    letterSpacing:
      typeof input.letterSpacing === "number"
        ? input.letterSpacing
        : base.letterSpacing,
    wordSpacing:
      typeof input.wordSpacing === "number" ? input.wordSpacing : base.wordSpacing,
    maxWidth: typeof input.maxWidth === "number" ? input.maxWidth : base.maxWidth,
    backgroundId,
    customBackground,
  };
}

export const readingSample = {
  title: "A quiet page",
  paragraphs: [
    "Reading comfort is personal. Some people prefer wider letter spacing; others want a narrower column so the eyes travel a shorter path. There is no single correct setting — only what feels sustainable for you.",
    "Try changing the typeface, size, and background while you read this paragraph. Notice whether your shoulders soften, whether you lose your place less often, and whether the words feel easier to track.",
    "Mosaic does not diagnose reading differences. It offers a calm place to experiment and save preferences that help you stay with a text longer. No colour is best for everyone — compare and choose what feels comfortable.",
  ],
};
