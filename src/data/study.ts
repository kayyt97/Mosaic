export type StudyApproach = {
  id: string;
  title: string;
  blurb: string;
  minutes: number;
  how: string[];
  prompt?: string;
  prompts?: string[];
};

export const studyApproaches: StudyApproach[] = [
  {
    id: "focus-block",
    title: "Focus block",
    blurb: "A short, timed stretch of single-task work with a planned break after.",
    minutes: 5,
    how: [
      "Pick one small outcome for this block.",
      "Silence extra tabs and notifications if you can.",
      "Work until the timer ends, then note how it felt.",
    ],
    prompt: "One outcome for this block…",
  },
  {
    id: "active-recall",
    title: "Active recall",
    blurb: "Close the notes and retrieve the idea from memory before checking.",
    minutes: 4,
    how: [
      "Read a short idea once.",
      "Hide it and answer the prompts from memory.",
      "Compare, then correct gently — gaps are useful signals.",
    ],
    prompts: [
      "In one sentence, what is the main idea?",
      "What is one supporting detail you remember?",
      "What would you still need to look up?",
    ],
  },
  {
    id: "teach-back",
    title: "Teach-back",
    blurb: "Explain the idea as if helping a curious friend who is new to it.",
    minutes: 4,
    how: [
      "Choose a concept you recently studied.",
      "Explain it in plain language, out loud or in writing.",
      "Notice where your explanation gets fuzzy — those are next study targets.",
    ],
    prompt: "Explain it like I’m new to this…",
  },
  {
    id: "multimodal",
    title: "Multimodal notes",
    blurb: "Pair words with a quick sketch, timeline, or spatial layout.",
    minutes: 5,
    how: [
      "Write 3 key points in words.",
      "Add a tiny sketch, map, or sequence beside them.",
      "Ask: does the picture change what the words meant?",
    ],
    prompt: "Words + a tiny sketch…",
  },
];

export const recallSample = {
  title: "Sample idea: retrieval practice",
  body: "Retrieval practice means testing yourself on material instead of only re-reading it. Each attempt to recall strengthens the path to that knowledge and shows what is still unclear. Short, low-stakes quizzes often help more than long passive review sessions.",
};
