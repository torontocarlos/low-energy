import { Choice, Instrument, YES_NO } from "./types";

const PROBLEM: Choice[] = [
  { value: 0, label: "No problem" },
  { value: 1, label: "Minor problem" },
  { value: 2, label: "Moderate problem" },
  { value: 3, label: "Serious problem" },
];

const SYMPTOM_IDS = [
  "s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10", "s11", "s12", "s13",
];

export const MDQ: Instrument = {
  code: "MDQ",
  title: "Mood Disorders Questionnaire (MDQ)",
  shortTitle: "Mood elevation (MDQ)",
  intro:
    "Has there ever been a period of time when you were not your usual self and…",
  stem: "Has there ever been a period when you were not your usual self and…",
  choices: YES_NO,
  items: [
    { id: "s1", text: "…you felt so good or so hyper that other people thought you were not your normal self, or you were so hyper that you got into trouble?" },
    { id: "s2", text: "…you were so irritable that you shouted at people or started fights or arguments?" },
    { id: "s3", text: "…you felt much more self-confident than usual?" },
    { id: "s4", text: "…you got much less sleep than usual and found you didn't really miss it?" },
    { id: "s5", text: "…you were much more talkative or spoke much faster than usual?" },
    { id: "s6", text: "…thoughts raced through your head or you couldn't slow your mind down?" },
    { id: "s7", text: "…you were so easily distracted by things around you that you had trouble concentrating or staying on track?" },
    { id: "s8", text: "…you had much more energy than usual?" },
    { id: "s9", text: "…you were much more active or did many more things than usual?" },
    { id: "s10", text: "…you were much more social or outgoing than usual (e.g. telephoned friends in the middle of the night)?" },
    { id: "s11", text: "…you were much more interested in sex than usual?" },
    { id: "s12", text: "…you did things that were unusual for you, or that other people might have thought were excessive, foolish, or risky?" },
    { id: "s13", text: "…spending money got you or your family into trouble?" },
    {
      id: "same_period",
      text: "If you ticked YES to more than one of the above, have several of these ever happened during the same period of time?",
    },
    {
      id: "problem",
      text: "How much of a problem did any of these cause you — like being unable to work; having family, money, or legal troubles; getting into arguments or fights?",
      choices: PROBLEM,
    },
  ],
  attribution: "Mood Disorders Questionnaire — Hirschfeld et al. Free with attribution.",
  score: (r) => {
    const symptomCount = SYMPTOM_IDS.reduce((s, id) => s + (r[id] ?? 0), 0);
    const samePeriod = (r["same_period"] ?? 0) === 1;
    const problem = r["problem"] ?? 0;
    const positive = symptomCount >= 7 && samePeriod && problem >= 2;
    return {
      score: symptomCount,
      maxScore: 13,
      positive,
      tone: positive ? "moderate" : "low",
      band: positive ? "Positive screen" : "Negative screen",
      summary: `MDQ ${symptomCount}/13 symptoms · same period: ${
        samePeriod ? "yes" : "no"
      } · problem: ${PROBLEM[problem].label} → ${positive ? "POSITIVE" : "negative"}`,
      detail: { symptomCount, samePeriod, problem },
    };
  },
};
