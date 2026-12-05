export type ReadingBackgroundId =
  | "white"
  | "cream"
  | "paleYellow"
  | "palePink"
  | "paleBlue"
  | "paleGreen"
  | "grey"
  | "red"
  | "custom";

export type ReadingOverlayId = "none" | "yellow" | "blue" | "red";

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
  /** Coloured film over the page so a background and an overlay can be compared. */
  overlay: ReadingOverlayId;
  /** Guided highlight speed. 0 means the guide is off. */
  paceWpm: number;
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
  overlay: "none",
  paceWpm: 0,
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
    id: "paleYellow",
    label: "Yellow",
    background: "#ffe34d",
    color: "#3b2f0b",
    sample: "Yellow page — try this first.",
  },
  {
    id: "paleBlue",
    label: "Blue",
    background: "#8ec5ff",
    color: "#0c2744",
    sample: "Blue page — compare with yellow.",
  },
  {
    id: "red",
    label: "Red",
    background: "#ff8f8f",
    color: "#4a1010",
    sample: "Red page — compare all three.",
  },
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
    id: "palePink",
    label: "Pale pink",
    background: "#ffe4e8",
    color: "#4a1520",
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

/** Yellow, blue, and red are the colours people are asked to compare. */
export const compareBackgroundIds = ["paleYellow", "paleBlue", "red"] as const;

export const readingOverlays: {
  id: Exclude<ReadingOverlayId, "none">;
  label: string;
  tint: string;
  swatch: string;
}[] = [
  { id: "yellow", label: "Yellow", tint: "rgba(255, 196, 0, 0.5)", swatch: "#ffc400" },
  { id: "blue", label: "Blue", tint: "rgba(20, 100, 255, 0.4)", swatch: "#3d7dff" },
  { id: "red", label: "Red", tint: "rgba(220, 30, 45, 0.38)", swatch: "#e23b45" },
];

export const supportPresets: {
  id: "dyslexia" | "adhd";
  title: string;
  blurb: string;
  patch: Partial<ReadingSettings>;
}[] = [
  {
    id: "dyslexia",
    title: "Dyslexia-friendly start",
    blurb:
      "OpenDyslexic, larger type, wider spacing, and a yellow page. A starting point to try — not a diagnosis.",
    patch: {
      font: "opendyslexic",
      size: 22,
      lineHeight: 1.9,
      letterSpacing: 0.06,
      wordSpacing: 0.2,
      maxWidth: 40,
      backgroundId: "paleYellow",
      overlay: "none",
      paceWpm: 110,
    },
  },
  {
    id: "adhd",
    title: "ADHD focus start",
    blurb:
      "Clear type, a shorter line, extra spacing, a blue page, and a guided pace so one word is in focus.",
    patch: {
      font: "lexend",
      size: 20,
      lineHeight: 1.85,
      letterSpacing: 0.02,
      wordSpacing: 0.12,
      maxWidth: 34,
      backgroundId: "paleBlue",
      overlay: "none",
      paceWpm: 150,
    },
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
    value === "red" ||
    value === "custom"
  );
}

function isOverlayId(value: unknown): value is ReadingOverlayId {
  return value === "none" || value === "yellow" || value === "blue" || value === "red";
}

export function overlayTint(id: ReadingOverlayId): string | null {
  if (id === "none") return null;
  return readingOverlays.find((item) => item.id === id)?.tint ?? null;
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

  const paceWpm =
    typeof input.paceWpm === "number" && input.paceWpm >= 40 && input.paceWpm <= 400
      ? Math.round(input.paceWpm)
      : 0;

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
    overlay: isOverlayId(input.overlay) ? input.overlay : "none",
    paceWpm,
  };
}

export const readingSample = {
  title: "A quiet page",
  paragraphs: [
    "Reading comfort is personal. Some people prefer wider letter spacing; others want a narrower column so the eyes travel a shorter path. There is no single correct setting — only what feels sustainable for you.",
    "Try changing the typeface, size, and background while you read this paragraph. Notice whether your shoulders soften, whether you lose your place less often, and whether the words feel easier to track.",
    "Mosaic does not diagnose reading differences, ADHD, or dyslexia. Compare the yellow, blue, and red pages, then keep the spacing, type, and pace that help you stay with the words.",
  ],
};
