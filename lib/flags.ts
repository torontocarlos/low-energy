import { ComputedScore, InstrumentCode } from "./instruments/types";
import { Answers, AnswerValue } from "./intake/types";
import { Flag } from "./types";

type Scores = Partial<Record<InstrumentCode, ComputedScore>>;

const arr = (v: AnswerValue): string[] => (Array.isArray(v) ? v : []);
const inMulti = (a: Answers, id: string, val: string) => arr(a[id]).includes(val);

// Red-flag logic — brief §6. Each flag surfaces a *consideration* for the
// clinician; none states a diagnosis. Order here is roughly severity-first.
export function computeFlags(answers: Answers, scores: Scores): Flag[] {
  const flags: Flag[] = [];
  const phq9 = scores["PHQ9"];
  const gad7 = scores["GAD7"];
  const isi = scores["ISI"];
  const stopbang = scores["STOPBANG"];
  const auditc = scores["AUDIT_C"];
  const dsq = scores["DSQ_SF_PEM"];

  // 1. Crisis: PHQ-9 item 9 ≥ 1 OR soft-form SI positive (§5.6).
  const item9 = (phq9?.detail?.["item9"] as number | undefined) ?? 0;
  const softSi = answers["soft_si"] === "yes";
  if (item9 >= 1 || softSi) {
    flags.push({
      code: "crisis_si",
      severity: "crisis",
      title: "Suicidal ideation reported",
      clinicianNote: [
        softSi ? "Soft-form screening question (intake): positive." : null,
        item9 >= 1 ? "PHQ-9 item 9: positive." : null,
        "Crisis interrupt was shown. Assess safety directly.",
      ]
        .filter(Boolean)
        .join(" "),
      patientNote:
        "You told us you've had some difficult thoughts. You're not alone, and support is available right now — please see the resources above.",
    });
  }

  // 2. Significant unintentional weight loss.
  if (answers["weight_change_unintentional"] === "lost") {
    flags.push({
      code: "weight_loss",
      severity: "urgent",
      title: "Unintentional weight loss",
      clinicianNote: `Patient reports unintentional weight loss${
        answers["weight_change_amount"] ? ` (${answers["weight_change_amount"]})` : ""
      }. Quantify against baseline; >5% in 6 months warrants timely workup.`,
      patientNote:
        "Losing weight without trying is something your clinician will want to look into without delay — please book a visit rather than wait.",
    });
  }

  // 3. Any two of {drenching night sweats, weight loss, lymphadenopathy}.
  const nightSweats = inMulti(answers, "constitutional_symptoms", "fever_night_sweats");
  const lymph = inMulti(answers, "constitutional_symptoms", "lymphadenopathy");
  const wtLoss = answers["weight_change_unintentional"] === "lost";
  const triadCount = [nightSweats, lymph, wtLoss].filter(Boolean).length;
  if (triadCount >= 2) {
    flags.push({
      code: "b_symptom_triad",
      severity: "urgent",
      title: "B-symptom cluster (≥2 of night sweats / weight loss / lymphadenopathy)",
      clinicianNote:
        "Two or more of drenching night sweats, unintentional weight loss, and lymphadenopathy. Consider prompt workup for lymphoproliferative / serious organic disease.",
      patientNote:
        "A few of the things you mentioned, together, are worth looking at promptly. Please book a visit soon.",
    });
  }

  // 4. New exertional chest pain or new exertional breathlessness.
  const chest = inMulti(answers, "constitutional_symptoms", "exertional_chest_pain");
  const dyspnea = inMulti(answers, "constitutional_symptoms", "exertional_dyspnea");
  if (chest || dyspnea) {
    flags.push({
      code: "exertional_cardiopulm",
      severity: "urgent",
      title: "New exertional chest pain / breathlessness",
      clinicianNote:
        "Exertional cardiopulmonary symptoms reported. Assess soon; consider ECG and cardiac/pulmonary evaluation.",
      patientNote:
        "New chest discomfort or breathlessness with effort should be assessed soon — please contact your clinician today, or go to the ER if it is severe or happening at rest.",
    });
  }

  // 5. Blood where it shouldn't be.
  const bowelBlood = inMulti(answers, "constitutional_symptoms", "bowel_changes");
  const hematuria = inMulti(answers, "constitutional_symptoms", "hematuria");
  if (bowelBlood || hematuria) {
    flags.push({
      code: "blood_loss",
      severity: "urgent",
      title: "Possible blood loss (GI / urinary)",
      clinicianNote: `Reported: ${[bowelBlood ? "bowel changes / blood in stool" : null, hematuria ? "blood in urine" : null]
        .filter(Boolean)
        .join("; ")}. Investigate without delay; relevant to anemia workup.`,
      patientNote:
        "Blood where it shouldn't be is something to investigate without delay. Please book a visit soon.",
    });
  }

  // 6. PEM positive — significant clinical pivot (gates patient advice).
  if (dsq?.positive) {
    flags.push({
      code: "pem_positive",
      severity: "differential_pivot",
      title: "Post-exertional malaise screen POSITIVE",
      clinicianNote:
        "DSQ-SF PEM subscale positive. Activity-based recommendations should be PEM-aware — graded exercise as standard fatigue advice may be harmful. Consider ME/CFS and Long COVID; advise pacing pending evaluation.",
    });
  }

  // 7. Heavy menstrual bleeding + fatigue → anemia workup priority.
  if (answers["menorrhagia"] === "yes" || answers["heavy_menses"] === "yes") {
    flags.push({
      code: "menorrhagia_anemia",
      severity: "caution",
      title: "Heavy menstrual bleeding",
      clinicianNote:
        "Heavy menstrual bleeding with fatigue — prioritize iron studies / ferritin and anemia workup.",
    });
  }

  // 8. Recent COVID with described prolonged course → Long COVID consideration.
  const covidText = (answers["recent_covid_freetext"] as string | undefined)?.trim();
  if (inMulti(answers, "known_conditions", "recent_infection") && covidText) {
    flags.push({
      code: "long_covid",
      severity: "caution",
      title: "Recent COVID — Long COVID consideration",
      clinicianNote: `Recent COVID noted: "${covidText}". Consider post-acute sequelae; correlate with PEM screen.`,
    });
  }

  // 9. PHQ-9 ≥ 15 — moderately severe / severe depression.
  if ((phq9?.score ?? 0) >= 15) {
    flags.push({
      code: "phq9_high",
      severity: "comorbidity",
      title: `PHQ-9 ${phq9?.score} — ${phq9?.band}`,
      clinicianNote:
        "Moderately severe or severe depression screen — likely a primary contributor and significant comorbidity.",
    });
  }

  // 10. STOP-BANG ≥ 5 AND ISI severe — strong OSA candidacy.
  if ((stopbang?.score ?? 0) >= 5 && (isi?.score ?? 0) >= 22) {
    flags.push({
      code: "osa_strong",
      severity: "significant",
      title: "Strong OSA candidacy (STOP-BANG high + severe insomnia)",
      clinicianNote:
        "STOP-BANG ≥ 5 with severe ISI. Consider sleep study referral; OSA is a treatable, under-recognized fatigue driver.",
    });
  }

  // 11. AUDIT-C positive — alcohol as a contributor.
  if (auditc?.positive) {
    flags.push({
      code: "alcohol",
      severity: "caution",
      title: "Alcohol screen positive (AUDIT-C)",
      clinicianNote: `${auditc.summary}. Alcohol is a direct contributor to fatigue and sleep disruption.`,
    });
  }

  return flags;
}

const SEVERITY_RANK: Record<Flag["severity"], number> = {
  crisis: 0,
  urgent: 1,
  significant: 2,
  differential_pivot: 3,
  comorbidity: 4,
  caution: 5,
};

export function sortFlags(flags: Flag[]): Flag[] {
  return [...flags].sort((a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity]);
}
