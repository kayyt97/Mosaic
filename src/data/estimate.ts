import { strengthProfiles, type StrengthDimension } from "./strengths";
import { studyApproaches } from "./study";
import type { FluencyResult } from "./fluency";
import type { ReadingSettings } from "./reading";
import { resolveReadingSurface } from "./reading";

export type AbilityBandId =
  | "not_enough"
  | "emerging"
  | "developing"
  | "steady"
  | "strong_lean";

export type AreaId =
  | "learningPreferences"
  | "studyApproaches"
  | "readingComfort"
  | "readingSpeed";

export type AreaEstimate = {
  id: AreaId;
  title: string;
  completed: boolean;
  band: AbilityBandId;
  bandLabel: string;
  summary: string;
  detail: string;
  href: string;
  cta: string;
};

export type EstimateInput = {
  strengths: { top: StrengthDimension[]; completedAt: string } | null;
  studyNotes: {
    approachId: string;
    comfort: number;
    usefulness: number;
    note: string;
    at: string;
  }[];
  readingSaved: boolean;
  reading: ReadingSettings;
  fluency: FluencyResult[];
};

export type AbilityEstimate = {
  overallReady: boolean;
  overallBand: AbilityBandId;
  overallLabel: string;
  overallSummary: string;
  confidenceLabel: string;
  confidenceDetail: string;
  completedCount: number;
  totalAreas: number;
  areas: AreaEstimate[];
  supportNotes: string[];
  suggestions: string[];
  missingPrompts: { label: string; href: string }[];
};

const BAND_LABELS: Record<AbilityBandId, string> = {
  not_enough: "Not enough data yet",
  emerging: "Emerging picture",
  developing: "Developing",
  steady: "Steady signal",
  strong_lean: "Clear lean",
};

function bandFromStudyAverage(avg: number): AbilityBandId {
  if (avg >= 4.2) return "strong_lean";
  if (avg >= 3.4) return "steady";
  if (avg >= 2.6) return "developing";
  return "emerging";
}

function bandFromFluency(result: FluencyResult): AbilityBandId {
  if (result.comprehension >= 75 && result.elapsedSeconds > 0) return "strong_lean";
  if (result.comprehension >= 50) return "steady";
  if (result.comprehension >= 25) return "developing";
  return "emerging";
}

function fluencySummary(result: FluencyResult): string {
  if (result.comprehension >= 75) {
    return `Latest timed snapshot: ${result.wpm} WPM with ${result.comprehension}% comprehension (effective ${result.effectiveWpm}). Meaning is keeping up with pace.`;
  }
  if (result.comprehension >= 50) {
    return `Latest timed snapshot: ${result.wpm} WPM with ${result.comprehension}% comprehension (effective ${result.effectiveWpm}). A workable balance is forming.`;
  }
  return `Latest timed snapshot: ${result.wpm} WPM with ${result.comprehension}% comprehension (effective ${result.effectiveWpm}). Pace may be ahead of recall right now.`;
}

export function buildAbilityEstimate(input: EstimateInput): AbilityEstimate {
  const totalAreas = 4;
  const areas: AreaEstimate[] = [];

  // 1. Learning preferences (strengths explorer)
  if (input.strengths && input.strengths.top.length > 0) {
    const titles = input.strengths.top
      .map((id) => strengthProfiles[id]?.title)
      .filter(Boolean);
    areas.push({
      id: "learningPreferences",
      title: "Learning preferences",
      completed: true,
      band: "steady",
      bandLabel: BAND_LABELS.steady,
      summary: `Preferences noticed: ${titles.join(", ")}.`,
      detail:
        "This area reflects how learning often feels for you — not a ranking of intelligence.",
      href: "/strengths",
      cta: "Revisit strengths",
    });
  } else {
    areas.push({
      id: "learningPreferences",
      title: "Learning preferences",
      completed: false,
      band: "not_enough",
      bandLabel: BAND_LABELS.not_enough,
      summary: "No strengths explorer results yet.",
      detail: "Complete the reflective prompts to add this area to your estimate.",
      href: "/strengths",
      cta: "Explore strengths",
    });
  }

  // 2. Study approaches
  if (input.studyNotes.length > 0) {
    const avg =
      input.studyNotes.reduce(
        (sum, note) => sum + (note.comfort + note.usefulness) / 2,
        0,
      ) / input.studyNotes.length;
    const band = bandFromStudyAverage(avg);
    const best = [...input.studyNotes].sort(
      (a, b) => b.comfort + b.usefulness - (a.comfort + a.usefulness),
    )[0];
    const bestTitle =
      studyApproaches.find((a) => a.id === best.approachId)?.title ?? best.approachId;
    areas.push({
      id: "studyApproaches",
      title: "Study approaches",
      completed: true,
      band,
      bandLabel: BAND_LABELS[band],
      summary: `${input.studyNotes.length} trial${input.studyNotes.length === 1 ? "" : "s"} logged. Average comfort/usefulness ${avg.toFixed(1)}/5. Strongest recent fit: ${bestTitle}.`,
      detail:
        "Bands come only from your own trial ratings on this device — not from population norms.",
      href: "/study",
      cta: "Try another approach",
    });
  } else {
    areas.push({
      id: "studyApproaches",
      title: "Study approaches",
      completed: false,
      band: "not_enough",
      bandLabel: BAND_LABELS.not_enough,
      summary: "No study lab trials yet.",
      detail: "Run a short approach and rate comfort and usefulness to fill this in.",
      href: "/study",
      cta: "Open study lab",
    });
  }

  // 3. Reading comfort
  if (input.readingSaved) {
    const surface = resolveReadingSurface(input.reading);
    const extras: string[] = [];
    if (input.reading.overlay !== "none") {
      extras.push(`a ${input.reading.overlay} overlay`);
    }
    if (input.reading.paceWpm > 0) {
      extras.push(`a guided pace of ${input.reading.paceWpm} WPM`);
    }
    const extraText = extras.length > 0 ? `, plus ${extras.join(" and ")}` : "";
    areas.push({
      id: "readingComfort",
      title: "Reading comfort",
      completed: true,
      band: "steady",
      bandLabel: BAND_LABELS.steady,
      summary: `Saved page setup includes a ${surface.label.toLowerCase()} background and ${input.reading.size}px type${extraText}.`,
      detail:
        "Comfort settings are preferences you chose — Mosaic does not score one colour as better for everyone.",
      href: "/reading",
      cta: "Adjust reading lab",
    });
  } else {
    areas.push({
      id: "readingComfort",
      title: "Reading comfort",
      completed: false,
      band: "not_enough",
      bandLabel: BAND_LABELS.not_enough,
      summary: "No saved reading settings yet.",
      detail: "Tune and save a comfortable page setup to include this area.",
      href: "/reading",
      cta: "Open reading lab",
    });
  }

  // 4. Reading speed (own measure; cannot alone set overall)
  const latestFluency = input.fluency[0] ?? null;
  if (latestFluency) {
    const band = bandFromFluency(latestFluency);
    areas.push({
      id: "readingSpeed",
      title: "Reading speed",
      completed: true,
      band,
      bandLabel: BAND_LABELS[band],
      summary: fluencySummary(latestFluency),
      detail:
        "Reading speed is tracked as its own measure. It informs fluency, but Mosaic will not set an overall estimate from speed alone.",
      href: "/fluency",
      cta: "Retake reading speed",
    });
  } else {
    areas.push({
      id: "readingSpeed",
      title: "Reading speed",
      completed: false,
      band: "not_enough",
      bandLabel: BAND_LABELS.not_enough,
      summary: "No timed fluency snapshot yet.",
      detail: "Take a timed reading-speed pass to add this measure.",
      href: "/fluency",
      cta: "Open reading speed",
    });
  }

  const completed = areas.filter((a) => a.completed);
  const completedCount = completed.length;
  const completedIds = new Set(completed.map((a) => a.id));
  const nonSpeedCompleted = completed.filter((a) => a.id !== "readingSpeed");
  const onlySpeed =
    completedCount === 1 && completedIds.has("readingSpeed");

  // Overall requires at least two areas, and at least one area that is not reading speed.
  const overallReady = completedCount >= 2 && nonSpeedCompleted.length >= 1;

  let overallBand: AbilityBandId = "not_enough";
  let overallLabel = BAND_LABELS.not_enough;
  let overallSummary =
    "Complete at least two areas, including something beyond reading speed, before Mosaic can offer an overall estimate.";

  if (onlySpeed) {
    overallSummary =
      "You have a reading-speed snapshot, but Mosaic will not set an overall estimate from reading speed alone. Add learning preferences, study trials, or reading comfort next.";
  } else if (completedCount === 1) {
    overallSummary = `Only ${completed[0].title.toLowerCase()} has data so far. Add another area so Mosaic can form an overall estimate.`;
  } else if (overallReady) {
    const rank: Record<AbilityBandId, number> = {
      not_enough: 0,
      emerging: 1,
      developing: 2,
      steady: 3,
      strong_lean: 4,
    };
    // Weight non-speed areas more heavily so speed cannot dominate.
    let weightSum = 0;
    let scoreSum = 0;
    for (const area of completed) {
      const weight = area.id === "readingSpeed" ? 0.7 : 1.15;
      scoreSum += rank[area.band] * weight;
      weightSum += weight;
    }
    const avg = scoreSum / weightSum;
    if (avg >= 3.4) overallBand = "strong_lean";
    else if (avg >= 2.7) overallBand = "steady";
    else if (avg >= 2) overallBand = "developing";
    else overallBand = "emerging";
    overallLabel = BAND_LABELS[overallBand];
    overallSummary = `Based on ${completedCount} of ${totalAreas} areas you have actually completed on this device. Stronger areas can scaffold the ones that still feel harder — see suggestions below.`;
  }

  let confidenceLabel = "Low confidence";
  let confidenceDetail = "Few completed assessments yet.";
  if (overallReady && completedCount >= 4) {
    confidenceLabel = "Higher confidence";
    confidenceDetail =
      "All four Mosaic areas have data. Still informational — not a clinical score.";
  } else if (overallReady && completedCount === 3) {
    confidenceLabel = "Moderate confidence";
    confidenceDetail = "Three areas completed. More data can refine the picture.";
  } else if (overallReady) {
    confidenceLabel = "Early confidence";
    confidenceDetail =
      "Two qualifying areas completed. The estimate is provisional and will shift as you explore more.";
  } else if (completedCount === 1) {
    confidenceLabel = "Insufficient data";
    confidenceDetail = "One area is not enough for an overall estimate.";
  } else {
    confidenceLabel = "No estimate yet";
    confidenceDetail = "Complete assessments to build Mosaic’s estimate.";
  }

  const supportNotes: string[] = [];
  const suggestions: string[] = [];
  const strengthTop = input.strengths?.top ?? [];

  if (strengthTop.includes("visual")) {
    supportNotes.push(
      "Your visual lean can support denser reading or study by turning hard sections into maps, timelines, or sketched layouts.",
    );
    suggestions.push("When a passage feels heavy, sketch the structure before re-reading.");
  }
  if (strengthTop.includes("verbal") || strengthTop.includes("social")) {
    supportNotes.push(
      "Language and conversation strengths can support focus or memory gaps — explain a tricky idea out loud after a short read.",
    );
    suggestions.push("Pair reading-speed practice with a one-sentence teach-back.");
  }
  if (strengthTop.includes("burstFocus") || strengthTop.includes("handsOn")) {
    supportNotes.push(
      "Short, hands-on bursts can support longer reading by breaking work into timed sprints with recovery.",
    );
    suggestions.push("Use a focus-block study trial before a timed reading snapshot.");
  }
  if (strengthTop.includes("steadyFocus") || strengthTop.includes("sequential")) {
    supportNotes.push(
      "Steady or sequential strengths can support areas that feel scattered — one checklist step at a time.",
    );
  }
  if (strengthTop.includes("bigPicture")) {
    supportNotes.push(
      "A big-picture lean can support detailed reading by skimming outcomes first, then zooming in.",
    );
  }

  if (input.studyNotes.length > 0) {
    const weak = [...input.studyNotes].sort(
      (a, b) => a.comfort + a.usefulness - (b.comfort + b.usefulness),
    )[0];
    const strong = [...input.studyNotes].sort(
      (a, b) => b.comfort + b.usefulness - (a.comfort + a.usefulness),
    )[0];
    if (strong && weak && strong.approachId !== weak.approachId) {
      const strongTitle =
        studyApproaches.find((a) => a.id === strong.approachId)?.title ??
        strong.approachId;
      const weakTitle =
        studyApproaches.find((a) => a.id === weak.approachId)?.title ?? weak.approachId;
      supportNotes.push(
        `When ${weakTitle.toLowerCase()} felt harder, lean on what worked in ${strongTitle.toLowerCase()} — same goal, friendlier method.`,
      );
    }
  }

  if (latestFluency && latestFluency.comprehension < 50) {
    suggestions.push(
      "For reading speed, slow the timer pace or keep your preferred background — comprehension lifts the effective rate more than rushing does.",
    );
  }
  if (input.readingSaved) {
    suggestions.push(
      `Keep your ${resolveReadingSurface(input.reading).label.toLowerCase()} reading background on during fluency practice so comfort and speed stay linked.`,
    );
  }

  if (suggestions.length === 0 && completedCount > 0) {
    suggestions.push(
      "Revisit any incomplete area below. Mosaic only builds suggestions from what you have actually tried.",
    );
  }

  const missingPrompts = areas
    .filter((a) => !a.completed)
    .map((a) => ({ label: a.cta, href: a.href }));

  return {
    overallReady,
    overallBand,
    overallLabel,
    overallSummary,
    confidenceLabel,
    confidenceDetail,
    completedCount,
    totalAreas,
    areas,
    supportNotes,
    suggestions,
    missingPrompts,
  };
}
