// Standalone verification of the analytical core against the §14.11 profiles.
// Run: npx tsx scripts/verify.ts
import { SCENARIOS, buildScenarioSession } from "../lib/scenarios";
import { computeResults } from "../lib/results";

let failures = 0;
function check(name: string, cond: boolean) {
  console.log(`   ${cond ? "✓" : "✗ FAIL"} ${name}`);
  if (!cond) failures++;
}

for (const sc of SCENARIOS) {
  const session = buildScenarioSession(sc);
  const r = computeResults(session);
  console.log(`\n=== ${sc.label} ===`);
  console.log("scores:", Object.values(r.scores).map((s) => s?.summary).join(" | "));
  console.log("flags:", r.flags.map((f) => `${f.severity}:${f.code}`).join(", ") || "none");
  console.log("differential:", r.differential.map((d) => `${d.label} [${d.level}/${d.strength}]`).join("; "));

  switch (sc.id) {
    case "depression_insomnia":
      check("PHQ-9 moderately severe/severe", (r.scores.PHQ9?.score ?? 0) >= 15);
      check("top consideration is mood", r.differential[0]?.key === "mood");
      check("no crisis", !r.crisis);
      check("sleep present", r.differential.some((d) => d.key === "sleep"));
      break;
    case "osa":
      check("STOP-BANG 8/8", r.scores.STOPBANG?.score === 8);
      check("osa_strong flag fired", r.flags.some((f) => f.code === "osa_strong"));
      check("sleep is top consideration", r.differential[0]?.key === "sleep");
      break;
    case "pem":
      check("PEM positive", r.pemPositive);
      check("pem_positive flag (differential_pivot)", r.flags.some((f) => f.code === "pem_positive"));
      check("postviral top consideration", r.differential[0]?.key === "postviral");
      break;
    case "iatrogenic":
      check("iatrogenic present", r.differential.some((d) => d.key === "iatrogenic"));
      check("iatrogenic strong", r.differential.find((d) => d.key === "iatrogenic")?.level === "strong");
      break;
    case "alarm":
      check("weight_loss urgent flag", r.flags.some((f) => f.code === "weight_loss"));
      check("b_symptom_triad urgent flag", r.flags.some((f) => f.code === "b_symptom_triad"));
      check("malignancy consideration present", r.differential.some((d) => d.key === "malignancy"));
      break;
    case "crisis":
      check("crisis flag present", r.crisis);
      check("crisis flag is first (severity sort)", r.flags[0]?.severity === "crisis");
      break;
  }
}

console.log(`\n${failures === 0 ? "ALL CHECKS PASSED" : `${failures} CHECK(S) FAILED`}`);
process.exit(failures === 0 ? 0 : 1);
