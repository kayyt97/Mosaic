export type StrengthDimension =
  | "visual"
  | "verbal"
  | "handsOn"
  | "sequential"
  | "bigPicture"
  | "steadyFocus"
  | "burstFocus"
  | "social"
  | "solo";

export type StrengthQuestion = {
  id: string;
  prompt: string;
  options: { label: string; hint: string; dims: StrengthDimension[] }[];
};

export type StrengthProfile = {
  id: StrengthDimension;
  title: string;
  summary: string;
  tip: string;
  tile: string;
};

export const strengthQuestions: StrengthQuestion[] = [
  {
    id: "intake",
    prompt: "When something is new, what usually helps first?",
    options: [
      {
        label: "A sketch, map, or diagram",
        hint: "Seeing relationships visually",
        dims: ["visual", "bigPicture"],
      },
      {
        label: "A clear spoken or written explanation",
        hint: "Words that build the idea step by step",
        dims: ["verbal", "sequential"],
      },
      {
        label: "Trying a small piece myself",
        hint: "Learning by doing a miniature version",
        dims: ["handsOn", "burstFocus"],
      },
    ],
  },
  {
    id: "attention",
    prompt: "How does your attention usually feel during study?",
    options: [
      {
        label: "Steady for longer stretches",
        hint: "Once settled, I can stay with it",
        dims: ["steadyFocus", "solo"],
      },
      {
        label: "Strong in short bursts",
        hint: "I do well with timed blocks and breaks",
        dims: ["burstFocus", "handsOn"],
      },
      {
        label: "Best when I can talk it through",
        hint: "Conversation keeps me engaged",
        dims: ["social", "verbal"],
      },
    ],
  },
  {
    id: "structure",
    prompt: "Which structure feels more natural?",
    options: [
      {
        label: "Step-by-step checklists",
        hint: "Order and sequence keep me oriented",
        dims: ["sequential", "steadyFocus"],
      },
      {
        label: "The whole picture first",
        hint: "I need the destination before the route",
        dims: ["bigPicture", "visual"],
      },
      {
        label: "A mix that I rearrange as I go",
        hint: "I adapt as understanding grows",
        dims: ["handsOn", "burstFocus"],
      },
    ],
  },
  {
    id: "memory",
    prompt: "What tends to stick in memory?",
    options: [
      {
        label: "Images, layouts, and spatial cues",
        hint: "I remember where things were on a page",
        dims: ["visual"],
      },
      {
        label: "Phrases, stories, and spoken rhythm",
        hint: "Language carries the idea",
        dims: ["verbal", "social"],
      },
      {
        label: "Motions, tools, and practiced routines",
        hint: "Muscle memory and rehearsal help",
        dims: ["handsOn", "sequential"],
      },
    ],
  },
  {
    id: "environment",
    prompt: "Where do you usually learn most comfortably?",
    options: [
      {
        label: "Quiet and alone",
        hint: "Fewer interruptions, more depth",
        dims: ["solo", "steadyFocus"],
      },
      {
        label: "With a study partner or group",
        hint: "Shared energy and accountability",
        dims: ["social", "verbal"],
      },
      {
        label: "A flexible mix of both",
        hint: "Depends on the task and energy",
        dims: ["burstFocus", "bigPicture"],
      },
    ],
  },
  {
    id: "stuck",
    prompt: "When you get stuck, what often helps?",
    options: [
      {
        label: "Redrawing or reorganizing the material",
        hint: "A new visual layout unlocks it",
        dims: ["visual", "bigPicture"],
      },
      {
        label: "Explaining it out loud or in writing",
        hint: "Putting it into words clarifies gaps",
        dims: ["verbal", "social"],
      },
      {
        label: "Switching to a tiny practice task",
        hint: "Action builds momentum again",
        dims: ["handsOn", "burstFocus", "sequential"],
      },
    ],
  },
];

export const strengthProfiles: Record<StrengthDimension, StrengthProfile> = {
  visual: {
    id: "visual",
    title: "Visual mapper",
    summary: "Diagrams, spatial layout, and color cues often make ideas click.",
    tip: "Turn notes into maps, timelines, or annotated sketches.",
    tile: "tile-teal",
  },
  verbal: {
    id: "verbal",
    title: "Language thinker",
    summary: "Spoken and written explanations help you build understanding.",
    tip: "Try teach-back, summaries, or short voice notes after reading.",
    tile: "tile-sky",
  },
  handsOn: {
    id: "handsOn",
    title: "Hands-on explorer",
    summary: "Trying a miniature version often unlocks the concept.",
    tip: "Build tiny demos, flash drills, or worked examples early.",
    tile: "tile-coral",
  },
  sequential: {
    id: "sequential",
    title: "Sequential builder",
    summary: "Clear steps and ordered checklists keep you oriented.",
    tip: "Break goals into numbered stages with a next-action only.",
    tile: "tile-mint",
  },
  bigPicture: {
    id: "bigPicture",
    title: "Big-picture scout",
    summary: "You like the destination before the detailed route.",
    tip: "Skim headings and outcomes first, then zoom into details.",
    tile: "tile-gold",
  },
  steadyFocus: {
    id: "steadyFocus",
    title: "Steady focus",
    summary: "Once settled, longer stretches can feel natural.",
    tip: "Protect a calm block and reduce context switching.",
    tile: "tile-mint",
  },
  burstFocus: {
    id: "burstFocus",
    title: "Burst focus",
    summary: "Short, intense blocks with breaks often work well.",
    tip: "Use timed sprints and planned recovery between them.",
    tile: "tile-coral",
  },
  social: {
    id: "social",
    title: "Social learner",
    summary: "Conversation and shared accountability support engagement.",
    tip: "Schedule short check-ins or explain ideas to someone else.",
    tile: "tile-lilac",
  },
  solo: {
    id: "solo",
    title: "Solo depth",
    summary: "Quiet, self-paced work helps you go deep.",
    tip: "Design a low-interruption space and a clear start ritual.",
    tile: "tile-sky",
  },
};

export function scoreStrengths(
  answers: Record<string, number>,
): StrengthDimension[] {
  const scores = new Map<StrengthDimension, number>();
  for (const q of strengthQuestions) {
    const idx = answers[q.id];
    if (idx == null || !q.options[idx]) continue;
    for (const dim of q.options[idx].dims) {
      scores.set(dim, (scores.get(dim) ?? 0) + 1);
    }
  }
  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 4)
    .map(([dim]) => dim);
}
