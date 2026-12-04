export type FluencyQuestion = {
  id: string;
  prompt: string;
  options: string[];
  /** Index of the correct option; used only for private scoring. */
  answerIndex: number;
};

export type FluencyPassage = {
  id: string;
  title: string;
  mode: "practice" | "timed";
  paragraphs: string[];
  questions: FluencyQuestion[];
};

export type FluencyResult = {
  id: string;
  passageId: string;
  mode: "practice" | "timed";
  wordCount: number;
  elapsedSeconds: number;
  wpm: number;
  correct: number;
  total: number;
  comprehension: number;
  effectiveWpm: number;
  usedTts: boolean;
  at: string;
};

export const practicePassage: FluencyPassage = {
  id: "practice-coast",
  title: "Practice: A walk by the water",
  mode: "practice",
  paragraphs: [
    "On quiet mornings, the path beside the harbour feels wider than it looks on a map. Gulls settle on the railing, then lift again when a bicycle passes. The air smells faintly of salt and warm bread from the bakery two streets inland.",
    "People pause to watch the ferry leave. A child points at the wake; an older walker checks the time and keeps going. Nothing urgent happens here — the scene invites a slower pace, which makes it a gentle place to practise reading without a score.",
  ],
  questions: [
    {
      id: "p1",
      prompt: "Where does the walk take place?",
      options: ["Beside a harbour", "In a desert canyon", "Inside a museum", "On a mountain ridge"],
      answerIndex: 0,
    },
    {
      id: "p2",
      prompt: "What smell is mentioned with the salt air?",
      options: ["Pine resin", "Warm bread", "Fresh paint", "Wet wool"],
      answerIndex: 1,
    },
    {
      id: "p3",
      prompt: "How does the passage describe the scene’s pace?",
      options: [
        "Urgent and crowded",
        "Inviting a slower pace",
        "Competitive and loud",
        "Dark and stormy",
      ],
      answerIndex: 1,
    },
  ],
};

export const timedPassage: FluencyPassage = {
  id: "timed-library",
  title: "Timed: The small library window",
  mode: "timed",
  paragraphs: [
    "The neighbourhood library kept one reading chair by a tall window. Afternoon light fell across the carpet in a soft rectangle, and the hum of the street outside stayed distant enough to ignore. Regular visitors knew the chair was first-come, first-served — a quiet agreement that needed no posted rule.",
    "Mira arrived with a short stack of books and a notebook. She did not race through pages. Instead she marked questions in the margin, then looked up to rest her eyes on the trees outside. When a neighbour whispered a greeting, Mira answered softly and returned to the paragraph she had left.",
    "By the time the librarian dimmed the lamps near closing, Mira had finished one chapter and sketched a plan for the next visit. The point was not speed for its own sake. It was finding a rhythm that let meaning stay with her after she left the chair.",
  ],
  questions: [
    {
      id: "t1",
      prompt: "Where was the reading chair placed?",
      options: ["By a tall window", "Behind the checkout desk", "In a basement archive", "On an outdoor patio"],
      answerIndex: 0,
    },
    {
      id: "t2",
      prompt: "What did Mira bring with her?",
      options: [
        "Only a laptop",
        "A short stack of books and a notebook",
        "A loud speaker",
        "A measuring tape",
      ],
      answerIndex: 1,
    },
    {
      id: "t3",
      prompt: "How did Mira usually read in this scene?",
      options: [
        "She raced through every page",
        "She marked questions and rested her eyes between passages",
        "She read aloud to the whole room",
        "She avoided writing anything down",
      ],
      answerIndex: 1,
    },
    {
      id: "t4",
      prompt: "What mattered most by the end of the passage?",
      options: [
        "Winning a contest",
        "Finding a rhythm that kept meaning after leaving",
        "Finishing every book in one sitting",
        "Avoiding the librarian",
      ],
      answerIndex: 1,
    },
  ],
};

export function countWords(paragraphs: string[]): number {
  return paragraphs
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function scoreFluency(input: {
  wordCount: number;
  elapsedSeconds: number;
  correct: number;
  total: number;
}): { wpm: number; comprehension: number; effectiveWpm: number } {
  const safeSeconds = Math.max(input.elapsedSeconds, 1);
  const wpm = Math.round((input.wordCount / safeSeconds) * 60);
  const comprehension =
    input.total > 0 ? Math.round((input.correct / input.total) * 100) : 0;
  const proportion = input.total > 0 ? input.correct / input.total : 0;
  const effectiveWpm = Math.round(wpm * proportion);
  return { wpm, comprehension, effectiveWpm };
}

export function formatElapsed(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}
