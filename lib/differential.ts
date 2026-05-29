import { ComputedScore, InstrumentCode } from "./instruments/types";
import { Answers, AnswerValue } from "./intake/types";
import { DifferentialItem } from "./types";

type Scores = Partial<Record<InstrumentCode, ComputedScore>>;

const arr = (v: AnswerValue): string[] => (Array.isArray(v) ? v : []);
const inMulti = (a: Answers, id: string, val: string) => arr(a[id]).includes(val);

// Each consideration is computed independently against the structured intake +
// instrument scores. We emit only considerations with supporting signal, then
// rank by computed strength (canonical primary-care prior probability breaks
// ties). This is decision *support* — it narrows nothing; the clinician does.
//
// Canonical order (brief §7.1) — used as the stable tie-breaker.
const CANONICAL_ORDER = [
  "mood",
  "sleep",
  "iatrogenic",
  "lifestyle",
  "endocrine",
  "anemia",
  "postviral",
  "cardiopulm",
  "malignancy",
  "psychosocial",
];

function levelFor(strength: number): DifferentialItem["level"] {
  if (strength >= 6) return "strong";
  if (strength >= 3) return "moderate";
  return "low";
}

const MED_LABELS: Record<string, string> = {
  beta_blocker: "beta blocker",
  antihistamine: "sedating antihistamine",
  opioid: "opioid",
  benzo_z: "benzodiazepine / Z-drug",
  antidepressant: "antidepressant",
  antipsychotic: "antipsychotic",
  gabapentinoid: "gabapentinoid",
  antihtn: "antihypertensive",
  statin: "statin",
  chemo: "chemotherapy / immunotherapy",
};

export function computeDifferential(answers: Answers, scores: Scores): DifferentialItem[] {
  const items: DifferentialItem[] = [];
  const phq9 = scores["PHQ9"];
  const gad7 = scores["GAD7"];
  const isi = scores["ISI"];
  const stopbang = scores["STOPBANG"];
  const auditc = scores["AUDIT_C"];
  const dsq = scores["DSQ_SF_PEM"];
  const mdq = scores["MDQ"];

  // --- 1. Depression and/or anxiety ----------------------------------------
  {
    const evidence: string[] = [];
    let strength = 0;
    if (phq9) {
      evidence.push(`PHQ-9 ${phq9.score}/27 (${phq9.band})`);
      if ((phq9.score ?? 0) >= 15) strength += 5;
      else if ((phq9.score ?? 0) >= 10) strength += 4;
      else if ((phq9.score ?? 0) >= 5) strength += 2;
    }
    if (gad7) {
      evidence.push(`GAD-7 ${gad7.score}/21 (${gad7.band})`);
      if ((gad7.score ?? 0) >= 10) strength += 3;
      else if ((gad7.score ?? 0) >= 5) strength += 1;
    }
    if (mdq?.positive) {
      evidence.push("MDQ positive — screen for bipolar spectrum before initiating antidepressant");
      strength += 2;
    }
    if (answers["impact_pleasure"] === "no" || answers["impact_pleasure"] === "less") {
      evidence.push("Reduced enjoyment of previously pleasurable activities (anhedonia signal)");
      strength += 1;
    }
    const stressors = arr(answers["stressors_multi_select"]).filter((v) => v !== "none");
    if (stressors.length) evidence.push(`Psychosocial stressors present (${stressors.length})`);
    if (strength > 0) {
      items.push({
        key: "mood",
        label: "Depression and/or anxiety",
        strength,
        level: levelFor(strength),
        evidence,
        patientPhrase:
          "Some of what you shared overlaps with how low mood or anxiety can show up. That doesn't mean you have either — it means they're worth talking through.",
      });
    }
  }

  // --- 2. Sleep disorder ----------------------------------------------------
  {
    const evidence: string[] = [];
    let strength = 0;
    if (isi) {
      evidence.push(`ISI ${isi.score}/28 (${isi.band})`);
      if ((isi.score ?? 0) >= 22) strength += 4;
      else if ((isi.score ?? 0) >= 15) strength += 3;
      else if ((isi.score ?? 0) >= 8) strength += 1;
    }
    if (stopbang) {
      evidence.push(`STOP-BANG ${stopbang.score}/8 (${stopbang.band})`);
      if ((stopbang.score ?? 0) >= 5) strength += 4;
      else if ((stopbang.score ?? 0) >= 3) strength += 2;
    }
    if (answers["witnessed_apnea"] === "yes") {
      evidence.push("Witnessed apnea reported");
      strength += 2;
    }
    if (answers["snoring_loud"] === "yes") evidence.push("Loud snoring");
    if (answers["rest_restorative"] === "rarely" || answers["rest_restorative"] === "no") {
      evidence.push("Unrefreshing sleep — rest does not restore");
      strength += 1;
    }
    if (answers["shift_work"] === "yes") {
      evidence.push("Shift work / irregular schedule");
      strength += 1;
    }
    if (answers["rls"] === "yes") evidence.push("Restless-legs symptoms");
    if (strength > 0) {
      items.push({
        key: "sleep",
        label: "Sleep disorder (insomnia, OSA, circadian, RLS)",
        strength,
        level: levelFor(strength),
        evidence,
        patientPhrase:
          "Your sleep answers suggest your sleep may not be doing its restorative job. Your clinician will likely want to look at this closely.",
      });
    }
  }

  // --- 3. Iatrogenic / medication-related ----------------------------------
  {
    const evidence: string[] = [];
    let strength = 0;
    const meds = arr(answers["med_classes"]).filter((v) => v !== "none");
    if (meds.length) {
      const labels = meds.map((m) => MED_LABELS[m] ?? m);
      evidence.push(`Fatigue-relevant medications: ${labels.join(", ")}`);
      strength += Math.min(meds.length, 4);
      // Sedating classes weigh more.
      const sedating = meds.filter((m) =>
        ["antihistamine", "opioid", "benzo_z", "antipsychotic", "gabapentinoid"].includes(m),
      );
      if (sedating.length) strength += 1;
    }
    const recentChange = (answers["med_changes_recent"] as string | undefined)?.trim();
    if (recentChange) {
      evidence.push(`Recent medication change: "${recentChange}"`);
      strength += 2;
    }
    if (strength > 0) {
      items.push({
        key: "iatrogenic",
        label: "Iatrogenic / medication-related",
        strength,
        level: levelFor(strength),
        evidence,
        patientPhrase:
          "Some medications and supplements can affect energy. Your clinician will likely review your list with this in mind — please don't stop anything on your own.",
      });
    }
  }

  // --- 4. Lifestyle factors -------------------------------------------------
  {
    const evidence: string[] = [];
    let strength = 0;
    if (auditc?.positive) {
      evidence.push(`Alcohol: ${auditc.summary}`);
      strength += 3;
    } else if (auditc) {
      evidence.push(`Alcohol AUDIT-C ${auditc.score}/12`);
    }
    const caffeine = (answers["caffeine_intake"] as string | undefined)?.trim();
    if (caffeine) evidence.push(`Caffeine: "${caffeine}"`);
    if (answers["activity_level"] === "sedentary") {
      evidence.push("Sedentary activity level");
      strength += 1;
    }
    if (answers["cannabis_use"] === "daily") {
      evidence.push("Daily cannabis use");
      strength += 1;
    }
    if (answers["nicotine_use"] === "yes") evidence.push("Nicotine use");
    if (strength > 0 || evidence.length >= 2) {
      items.push({
        key: "lifestyle",
        label: "Lifestyle factors (alcohol, caffeine, activity, substances)",
        strength: Math.max(strength, 1),
        level: levelFor(strength),
        evidence,
        patientPhrase:
          "A few everyday factors — like alcohol, caffeine timing, or activity patterns — can add up. These are often some of the most workable pieces.",
      });
    }
  }

  // --- 5. Endocrine (thyroid) -----------------------------------------------
  {
    const evidence: string[] = [];
    let strength = 0;
    const hyper = arr(answers["hyperthyroid_features"]).filter((v) => v !== "none");
    const hypo = arr(answers["hypothyroid_features"]).filter((v) => v !== "none");
    if (hypo.length) {
      evidence.push(`Hypothyroid features: ${hypo.length}`);
      strength += Math.min(hypo.length, 3);
    }
    if (hyper.length) {
      evidence.push(`Hyperthyroid features: ${hyper.length}`);
      strength += Math.min(hyper.length, 3);
    }
    if (answers["known_thyroid"] === "yes") {
      evidence.push("Known thyroid disease / prior thyroid surgery or radiation");
      strength += 2;
    }
    if (strength > 0) {
      items.push({
        key: "endocrine",
        label: "Endocrine (thyroid)",
        strength,
        level: levelFor(strength),
        evidence,
        patientPhrase:
          "A few of your answers point to checking your thyroid — a common and very treatable cause of energy changes. A simple blood test usually settles it.",
      });
    }
  }

  // --- 6. Hematologic (anemia) ---------------------------------------------
  {
    const evidence: string[] = [];
    let strength = 0;
    if (answers["menorrhagia"] === "yes" || answers["heavy_menses"] === "yes") {
      evidence.push("Heavy menstrual bleeding — iron-deficiency risk");
      strength += 3;
    }
    if (answers["diet_pattern"] === "vegan" || answers["diet_pattern"] === "vegetarian") {
      evidence.push(`Dietary B12 / iron risk (${answers["diet_pattern"]})`);
      strength += 1;
    }
    if (inMulti(answers, "constitutional_symptoms", "pallor")) {
      evidence.push("Pallor noticed");
      strength += 1;
    }
    if (inMulti(answers, "constitutional_symptoms", "bowel_changes")) {
      evidence.push("GI blood loss possible (bowel changes / blood in stool)");
      strength += 2;
    }
    if (inMulti(answers, "known_conditions", "anemia")) {
      evidence.push("History of anemia / low iron");
      strength += 1;
    }
    if (strength > 0) {
      items.push({
        key: "anemia",
        label: "Hematologic (anemia)",
        strength,
        level: levelFor(strength),
        evidence,
        patientPhrase:
          "There are reasons to check your blood count and iron — low iron or anemia is a common, fixable cause of tiredness.",
      });
    }
  }

  // --- 7. Post-viral / Long COVID / ME-CFS ----------------------------------
  {
    const evidence: string[] = [];
    let strength = 0;
    if (dsq?.positive) {
      evidence.push("PEM positive (DSQ-SF) — cardinal feature of ME/CFS; common in Long COVID");
      strength += 6;
    } else if (dsq) {
      evidence.push("PEM screen negative");
    }
    const covidText = (answers["recent_covid_freetext"] as string | undefined)?.trim();
    if (covidText) {
      evidence.push(`Recent COVID: "${covidText}"`);
      strength += 2;
    }
    if (answers["pem_decreasing_tolerance"] === "yes") {
      evidence.push("Decreasing activity tolerance over time");
      strength += 1;
    }
    if (strength > 0) {
      items.push({
        key: "postviral",
        label: "Post-viral / Long COVID / ME-CFS",
        strength,
        level: levelFor(strength),
        evidence,
        patientPhrase: dsq?.positive
          ? "You described a pattern where activity makes you worse afterward. This matters a lot — see the dedicated note below."
          : "Recent infection can sometimes leave a lasting energy dip. Worth mentioning to your clinician.",
      });
    }
  }

  // --- 8. Cardiopulmonary ---------------------------------------------------
  {
    const evidence: string[] = [];
    let strength = 0;
    if (inMulti(answers, "constitutional_symptoms", "exertional_chest_pain")) {
      evidence.push("Exertional chest pain");
      strength += 4;
    }
    if (inMulti(answers, "constitutional_symptoms", "exertional_dyspnea")) {
      evidence.push("Exertional dyspnea (new or worse)");
      strength += 3;
    }
    if (inMulti(answers, "constitutional_symptoms", "palpitations")) {
      evidence.push("Palpitations");
      strength += 1;
    }
    if (inMulti(answers, "constitutional_symptoms", "orthostatic")) {
      evidence.push("Orthostatic symptoms");
      strength += 1;
    }
    if (strength > 0) {
      items.push({
        key: "cardiopulm",
        label: "Cardiopulmonary",
        strength,
        level: levelFor(strength),
        evidence,
        patientPhrase:
          "You mentioned some symptoms with exertion. Your clinician will want to check your heart and lungs — see the important note above.",
      });
    }
  }

  // --- 9. Malignancy / serious organic disease ------------------------------
  {
    const evidence: string[] = [];
    let strength = 0;
    if (answers["weight_change_unintentional"] === "lost") {
      evidence.push("Unintentional weight loss");
      strength += 3;
    }
    if (inMulti(answers, "constitutional_symptoms", "fever_night_sweats")) {
      evidence.push("Fevers / drenching night sweats");
      strength += 2;
    }
    if (inMulti(answers, "constitutional_symptoms", "lymphadenopathy")) {
      evidence.push("Lymphadenopathy noticed");
      strength += 2;
    }
    if (inMulti(answers, "constitutional_symptoms", "bowel_changes")) {
      evidence.push("Bowel changes / blood in stool");
      strength += 2;
    }
    if (inMulti(answers, "constitutional_symptoms", "hematuria")) {
      evidence.push("Hematuria");
      strength += 2;
    }
    if (inMulti(answers, "constitutional_symptoms", "persistent_cough")) {
      evidence.push("New persistent cough");
      strength += 1;
    }
    if (inMulti(answers, "constitutional_symptoms", "bruising_bleeding")) {
      evidence.push("Easy bruising / unusual bleeding");
      strength += 1;
    }
    if (strength > 0) {
      items.push({
        key: "malignancy",
        label: "Malignancy / serious organic disease (alarm features)",
        strength,
        level: levelFor(strength),
        evidence,
        patientPhrase:
          "A few answers are worth checking promptly — not because something is wrong, but because they're the kind of thing best looked at sooner rather than later.",
      });
    }
  }

  // --- 10. Reversible psychosocial / situational ----------------------------
  {
    const evidence: string[] = [];
    let strength = 0;
    const stressors = arr(answers["stressors_multi_select"]).filter((v) => v !== "none");
    if (stressors.length) {
      evidence.push(`Life stressors: ${stressors.join(", ")}`);
      strength += Math.min(stressors.length, 3);
    }
    if (stressors.includes("caregiving")) {
      evidence.push("Caregiving burden");
      strength += 1;
    }
    if (stressors.includes("parenting")) evidence.push("New baby / parenting demands");
    if (strength > 0) {
      items.push({
        key: "psychosocial",
        label: "Reversible psychosocial / situational",
        strength,
        level: levelFor(strength),
        evidence,
        patientPhrase:
          "Life circumstances can be genuinely exhausting. Naming what's going on is a real part of the picture, not a lesser one.",
      });
    }
  }

  // Rank by computed strength; canonical primary-care order breaks ties.
  return items.sort((a, b) => {
    if (b.strength !== a.strength) return b.strength - a.strength;
    return CANONICAL_ORDER.indexOf(a.key) - CANONICAL_ORDER.indexOf(b.key);
  });
}

// Standard primary-care fatigue panel + conditional additions (brief §7.1).
export const STANDARD_PANEL = [
  "CBC with differential",
  "Ferritin",
  "TSH",
  "Electrolytes",
  "Creatinine",
  "Fasting glucose",
  "HbA1c",
  "ALT",
  "Vitamin B12",
  "Calcium",
  "Urinalysis",
];

export function computeConditionalWorkup(
  answers: Answers,
  scores: Scores,
): string[] {
  const add: string[] = [];
  const dsq = scores["DSQ_SF_PEM"];
  const stopbang = scores["STOPBANG"];

  if (answers["menorrhagia"] === "yes" || answers["heavy_menses"] === "yes") {
    add.push("Iron studies (in addition to ferritin) — menstrual blood loss");
  }
  if (inMulti(answers, "constitutional_symptoms", "bowel_changes")) {
    add.push("Iron studies + consider GI evaluation — possible GI blood loss");
  }
  if (
    inMulti(answers, "constitutional_symptoms", "fever_night_sweats") ||
    inMulti(answers, "constitutional_symptoms", "lymphadenopathy")
  ) {
    add.push("ESR / CRP — inflammatory or constitutional features");
  }
  if (
    inMulti(answers, "constitutional_symptoms", "exertional_chest_pain") ||
    inMulti(answers, "constitutional_symptoms", "palpitations")
  ) {
    add.push("ECG — cardiac symptoms");
  }
  if ((stopbang?.score ?? 0) >= 5) {
    add.push("Sleep study referral — STOP-BANG high risk");
  }
  if (answers["pregnancy_status_periconception"] && answers["pregnancy_status_periconception"] !== "no") {
    add.push("Pregnancy test / obstetric correlation as appropriate");
  }
  const covidText = (answers["recent_covid_freetext"] as string | undefined)?.trim();
  if (covidText || dsq?.positive) {
    add.push("Consider HIV / hepatitis B & C if risk factors; post-viral correlation");
  }
  return add;
}
