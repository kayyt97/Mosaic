export type ReadingThemeId = "day" | "paper" | "dusk" | "night" | "contrast";

export type ReadingSettings = {
  font: "literata" | "lexend" | "atkinson" | "opendyslexic" | "system";
  size: number;
  lineHeight: number;
  letterSpacing: number;
  wordSpacing: number;
  maxWidth: number;
  theme: ReadingThemeId;
};

export const defaultReadingSettings: ReadingSettings = {
  font: "literata",
  size: 20,
  lineHeight: 1.65,
  letterSpacing: 0,
  wordSpacing: 0,
  maxWidth: 42,
  theme: "paper",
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

export const readingThemes: {
  id: ReadingThemeId;
  label: string;
  background: string;
  color: string;
}[] = [
  { id: "day", label: "Day", background: "#ffffff", color: "#132a2f" },
  { id: "paper", label: "Soft paper", background: "#f4f1e8", color: "#1f2933" },
  { id: "dusk", label: "Dusk", background: "#243b44", color: "#e8f1ef" },
  { id: "night", label: "Night", background: "#0b1418", color: "#d7e4e1" },
  { id: "contrast", label: "High contrast", background: "#000000", color: "#ffffff" },
];

export const readingSample = {
  title: "A quiet page",
  paragraphs: [
    "Reading comfort is personal. Some people prefer wider letter spacing; others want a narrower column so the eyes travel a shorter path. There is no single correct setting — only what feels sustainable for you.",
    "Try changing the typeface, size, and theme while you read this paragraph. Notice whether your shoulders soften, whether you lose your place less often, and whether the words feel easier to track.",
    "Mosaic does not diagnose reading differences. It offers a calm place to experiment and save preferences that help you stay with a text longer.",
  ],
};
