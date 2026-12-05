export type AbilityCategoryId =
  | "verbal"
  | "visualSpatial"
  | "logical"
  | "workingMemory"
  | "processingSpeed"
  | "quantitative";

export type IntelligenceBandId =
  | "significantly_below"
  | "below_average"
  | "average"
  | "above_average"
  | "highly_gifted";

export type AbilityItem = {
  id: string;
  category: AbilityCategoryId;
  prompt: string;
  options: string[];
  answerIndex: number;
};

export type CategoryMeta = {
  id: AbilityCategoryId;
  title: string;
  short: string;
};

export const abilityCategories: CategoryMeta[] = [
  { id: "verbal", title: "Verbal reasoning", short: "Words & meaning" },
  { id: "visualSpatial", title: "Visual / spatial reasoning", short: "Shapes & space" },
  { id: "logical", title: "Logical / fluid reasoning", short: "Patterns & rules" },
  { id: "workingMemory", title: "Working memory", short: "Hold & use info" },
  { id: "processingSpeed", title: "Processing speed", short: "Quick accurate work" },
  { id: "quantitative", title: "Quantitative reasoning", short: "Numbers & relations" },
];

export const abilityItems: AbilityItem[] = [
  // Verbal
  {
    id: "v1",
    category: "verbal",
    prompt: "Which word is closest in meaning to “scarce”?",
    options: ["Abundant", "Rare", "Loud", "Smooth"],
    answerIndex: 1,
  },
  {
    id: "v2",
    category: "verbal",
    prompt: "Complete the analogy: Book is to reading as fork is to ___",
    options: ["Kitchen", "Eating", "Metal", "Drawer"],
    answerIndex: 1,
  },
  {
    id: "v3",
    category: "verbal",
    prompt: "Which sentence is most carefully worded?",
    options: [
      "The results was surprising.",
      "The results were surprising.",
      "The results were surprise.",
      "The result were surprising.",
    ],
    answerIndex: 1,
  },
  // Visual / spatial
  {
    id: "s1",
    category: "visualSpatial",
    prompt: "If you fold a square paper in half twice (same way), how many layers do you get?",
    options: ["2", "3", "4", "8"],
    answerIndex: 2,
  },
  {
    id: "s2",
    category: "visualSpatial",
    prompt: "A cube has how many edges?",
    options: ["6", "8", "12", "16"],
    answerIndex: 2,
  },
  {
    id: "s3",
    category: "visualSpatial",
    prompt: "Which shape always has all sides equal and all angles equal?",
    options: ["Rectangle", "Rhombus", "Square", "Trapezoid"],
    answerIndex: 2,
  },
  // Logical / fluid
  {
    id: "l1",
    category: "logical",
    prompt: "What comes next: 2, 4, 8, 16, ___?",
    options: ["18", "24", "32", "20"],
    answerIndex: 2,
  },
  {
    id: "l2",
    category: "logical",
    prompt: "All oaks are trees. Some trees are tall. Which must be true?",
    options: [
      "All oaks are tall",
      "Some oaks may or may not be tall — we cannot tell from this alone",
      "No oaks are tall",
      "All tall things are oaks",
    ],
    answerIndex: 1,
  },
  {
    id: "l3",
    category: "logical",
    prompt: "Find the odd one out: circle, square, triangle, cube",
    options: ["Circle", "Square", "Triangle", "Cube"],
    answerIndex: 3,
  },
  // Working memory
  {
    id: "m1",
    category: "workingMemory",
    prompt: "Remember: 7, 2, 9. What is 7 + 2 − 9?",
    options: ["0", "1", "2", "18"],
    answerIndex: 0,
  },
  {
    id: "m2",
    category: "workingMemory",
    prompt: "Hold these letters: C, A, T. Spell them backwards.",
    options: ["TAC", "ACT", "TCA", "ATC"],
    answerIndex: 0,
  },
  {
    id: "m3",
    category: "workingMemory",
    prompt: "Sequence: blue, green, red. Which colour was second?",
    options: ["Blue", "Green", "Red", "Yellow"],
    answerIndex: 1,
  },
  // Processing speed
  {
    id: "p1",
    category: "processingSpeed",
    prompt: "Quickly: how many vowels are in the word “education”?",
    options: ["4", "5", "6", "3"],
    answerIndex: 1,
  },
  {
    id: "p2",
    category: "processingSpeed",
    prompt: "Which pair matches exactly?",
    options: ["qXp9r / qXp9r", "qXp9r / qXq9r", "qXp9r / qXp6r", "qXp9r / qYp9r"],
    answerIndex: 0,
  },
  {
    id: "p3",
    category: "processingSpeed",
    prompt: "Count the letter “s” in: “success stories start slowly”.",
    options: ["6", "7", "8", "9"],
    answerIndex: 1,
  },
  // Quantitative
  {
    id: "q1",
    category: "quantitative",
    prompt: "What is 15% of 200?",
    options: ["15", "20", "30", "35"],
    answerIndex: 2,
  },
  {
    id: "q2",
    category: "quantitative",
    prompt: "If 3 pens cost £6, how much do 5 pens cost at the same rate?",
    options: ["£8", "£9", "£10", "£12"],
    answerIndex: 2,
  },
  {
    id: "q3",
    category: "quantitative",
    prompt: "A train travels 90 miles in 1.5 hours. What is its average speed?",
    options: ["45 mph", "50 mph", "60 mph", "75 mph"],
    answerIndex: 2,
  },
];

export const INTELLIGENCE_BANDS: {
  id: IntelligenceBandId;
  label: string;
  iqLow: number;
  iqHigh: number;
  minPercent: number;
}[] = [
  {
    id: "significantly_below",
    label: "Significantly below average",
    iqLow: 70,
    iqHigh: 84,
    minPercent: 0,
  },
  {
    id: "below_average",
    label: "Below average",
    iqLow: 85,
    iqHigh: 99,
    minPercent: 28,
  },
  {
    id: "average",
    label: "Average",
    iqLow: 90,
    iqHigh: 110,
    minPercent: 45,
  },
  {
    id: "above_average",
    label: "Above average",
    iqLow: 111,
    iqHigh: 129,
    minPercent: 67,
  },
  {
    id: "highly_gifted",
    label: "Highly gifted",
    iqLow: 130,
    iqHigh: 145,
    minPercent: 86,
  },
];

export type CategoryScore = {
  id: AbilityCategoryId;
  title: string;
  short: string;
  correct: number;
  total: number;
  percent: number;
  band: IntelligenceBandId;
  bandLabel: string;
  measured: boolean;
};

export type MeasuredAbilityResult = {
  answers: Record<string, number>;
  categories: CategoryScore[];
  overallPercent: number;
  overallBand: IntelligenceBandId;
  overallLabel: string;
  iqLow: number;
  iqHigh: number;
  spread: number;
  completedAt: string;
  itemCount: number;
};

export function bandFromPercent(percent: number): (typeof INTELLIGENCE_BANDS)[number] {
  let match = INTELLIGENCE_BANDS[0];
  for (const band of INTELLIGENCE_BANDS) {
    if (percent >= band.minPercent) match = band;
  }
  return match;
}

export function scoreAbilityAnswers(
  answers: Record<string, number>,
): MeasuredAbilityResult {
  const categories: CategoryScore[] = abilityCategories.map((meta) => {
    const items = abilityItems.filter((item) => item.category === meta.id);
    const answered = items.filter((item) => answers[item.id] != null);
    const correct = answered.reduce(
      (sum, item) => sum + (answers[item.id] === item.answerIndex ? 1 : 0),
      0,
    );
    const total = items.length;
    const measured = answered.length === total;
    const percent = measured ? Math.round((correct / total) * 100) : 0;
    const band = bandFromPercent(percent);
    return {
      id: meta.id,
      title: meta.title,
      short: meta.short,
      correct,
      total,
      percent,
      band: measured ? band.id : "significantly_below",
      bandLabel: measured ? band.label : "Not measured yet",
      measured,
    };
  });

  const measuredCats = categories.filter((c) => c.measured);
  const overallPercent =
    measuredCats.length > 0
      ? Math.round(
          measuredCats.reduce((sum, c) => sum + c.percent, 0) / measuredCats.length,
        )
      : 0;
  const overall = bandFromPercent(overallPercent);

  const percents = measuredCats.map((c) => c.percent);
  const mean =
    percents.length > 0
      ? percents.reduce((a, b) => a + b, 0) / percents.length
      : 0;
  const variance =
    percents.length > 0
      ? percents.reduce((sum, p) => sum + (p - mean) ** 2, 0) / percents.length
      : 0;
  const spread = Math.round(Math.sqrt(variance));

  // Cautious IQ range: band window narrowed by how complete/even the profile is.
  let iqLow = overall.iqLow;
  let iqHigh = overall.iqHigh;
  if (measuredCats.length < abilityCategories.length) {
    iqLow = Math.max(70, iqLow - 5);
    iqHigh = Math.min(145, iqHigh + 5);
  }
  if (spread >= 25) {
    iqLow = Math.max(70, iqLow - 5);
    iqHigh = Math.min(145, iqHigh + 5);
  }

  return {
    answers,
    categories,
    overallPercent,
    overallBand: overall.id,
    overallLabel: overall.label,
    iqLow,
    iqHigh,
    spread,
    completedAt: new Date().toISOString(),
    itemCount: abilityItems.length,
  };
}

export function rankedMeasuredCategories(result: MeasuredAbilityResult): CategoryScore[] {
  return [...result.categories]
    .filter((c) => c.measured)
    .sort((a, b) => b.percent - a.percent || a.title.localeCompare(b.title));
}

export function compensationNotes(result: MeasuredAbilityResult): string[] {
  const ranked = rankedMeasuredCategories(result);
  if (ranked.length < 2) {
    return [
      "Complete more measured categories to see how stronger areas may support weaker ones.",
    ];
  }
  const strongest = ranked[0];
  const weakest = ranked[ranked.length - 1];
  const notes: string[] = [];

  notes.push(
    `Your strongest measured area is ${strongest.title.toLowerCase()} (${strongest.percent}%). Your currently weakest measured area is ${weakest.title.toLowerCase()} (${weakest.percent}%).`,
  );

  if (result.spread >= 20) {
    notes.push(
      `Scores are uneven (spread about ${result.spread} points). Uneven profiles pull the overall estimate toward the middle of your range and widen the cautious IQ window — one high or low category should not be read as the whole picture.`,
    );
  } else {
    notes.push(
      "Scores are relatively even across measured categories, so the overall band is a steadier summary of this short sample.",
    );
  }

  const pairs: Partial<Record<AbilityCategoryId, string>> = {
    verbal:
      "Strong verbal reasoning can help when processing speed or working memory feels taxed — restate problems in your own words before solving.",
    visualSpatial:
      "Strong visual/spatial reasoning can support quantitative or logical items by sketching diagrams, number lines, or spatial layouts.",
    logical:
      "Strong logical/fluid reasoning can scaffold weaker memory load by finding the rule first, then checking details.",
    workingMemory:
      "Strong working memory can support processing-speed tasks by chunking steps so you do not rush and lose track.",
    processingSpeed:
      "Strong processing speed can help on timed quantitative or verbal items, but slow down when accuracy in another area is dipping.",
    quantitative:
      "Strong quantitative reasoning can support logical patterns that involve amounts, ratios, or ordered steps.",
  };

  if (strongest.id !== weakest.id && pairs[strongest.id]) {
    notes.push(pairs[strongest.id]!);
  }

  notes.push(
    `Overall estimate (${result.overallLabel}) blends measured categories only. Learning-style preferences and accessibility settings are listed separately and do not change these rankings.`,
  );

  return notes;
}
