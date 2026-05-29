import { ComputedScore, InstrumentCode } from "@/lib/instruments/types";
import { Answers } from "@/lib/intake/types";
import { freeText, isMultiEmpty, labelForValue, labelsForMulti } from "@/lib/intake/labels";
import { STANDARD_PANEL } from "@/lib/differential";
import { ComputedResults, Flag, SessionData, APP_VERSION } from "@/lib/types";

function flagTone(sev: Flag["severity"]) {
  if (sev === "crisis" || sev === "urgent") return "border-urgent-200 bg-urgent-50";
  if (sev === "significant" || sev === "differential_pivot") return "border-warn-200 bg-warn-50";
  return "border-line bg-calm-50";
}

function H({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mt-6 border-b border-line pb-1 text-xs font-semibold uppercase tracking-wide text-muted print-block">
      {children}
    </h3>
  );
}

function KV({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex gap-2 py-0.5 text-sm">
      <span className="min-w-[9rem] flex-none text-muted">{k}</span>
      <span className="text-ink">{v}</span>
    </div>
  );
}

function Score({ s }: { s?: ComputedScore }) {
  if (!s) return <span className="text-faint">not administered</span>;
  return <span className="text-ink">{s.summary}</span>;
}

const LEVEL_LABEL = { strong: "Strong signal", moderate: "Moderate signal", low: "Low signal" } as const;

export function ClinicianPacket({
  session,
  results,
}: {
  session: SessionData;
  results: ComputedResults;
}) {
  const a: Answers = session.answers;
  const s = results.scores;
  const score = (c: InstrumentCode) => s[c];
  const date = session.completedAt ? new Date(session.completedAt).toLocaleDateString("en-CA") : "—";

  const hyper = labelsForMulti("hyperthyroid_features", a["hyperthyroid_features"]);
  const hypo = labelsForMulti("hypothyroid_features", a["hypothyroid_features"]);
  const meds = labelsForMulti("med_classes", a["med_classes"]);
  const constitutional = labelsForMulti("constitutional_symptoms", a["constitutional_symptoms"]);

  return (
    <article className="text-sm leading-relaxed text-ink">
      <header className="border-b-2 border-ink pb-3">
        <h2 className="text-lg font-semibold">Fatigue — Clinician Differential-Support Packet</h2>
        <p className="mt-1 text-xs text-muted">
          Ajax Harwood Clinic · Worry Pathway: Fatigue · App v{APP_VERSION} · Generated {date}
        </p>
        <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm">
          <span><b>Age:</b> {labelForValue("age", a["age"])}</span>
          <span><b>Sex at birth:</b> {labelForValue("sex_at_birth", a["sex_at_birth"])}</span>
          <span><b>Duration:</b> {labelForValue("duration", a["duration"])}</span>
          <span><b>Onset:</b> {labelForValue("onset", a["onset"])}</span>
        </div>
        {freeText(a, "goals_freetext") && (
          <p className="mt-2 text-sm"><b>Patient goal (verbatim):</b> “{freeText(a, "goals_freetext")}”</p>
        )}
      </header>

      {/* Critical flags */}
      {results.flags.length > 0 && (
        <>
          <H>Critical flags</H>
          <div className="space-y-2">
            {results.flags.map((f) => (
              <div key={f.code} className={`rounded-lg border p-3 ${flagTone(f.severity)} print-block`}>
                <p className="font-semibold">
                  <span className="uppercase">[{f.severity.replace("_", " ")}]</span> {f.title}
                </p>
                <p className="mt-0.5 text-sm text-muted">{f.clinicianNote}</p>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Differential framing — the centerpiece */}
      <H>Differential framing (decision support — not diagnosis)</H>
      <p className="mb-2 text-xs italic text-muted">
        Considerations this user&apos;s profile most strongly raises, ranked by signal strength from
        the intake (primary-care prior probability breaks ties).
      </p>
      {results.differential.length === 0 ? (
        <p className="text-muted">No strong structured signal in any single category — see history below.</p>
      ) : (
        <ol className="space-y-2">
          {results.differential.map((d, i) => (
            <li key={d.key} className="rounded-lg border border-line p-3 print-block">
              <div className="flex items-baseline justify-between">
                <p className="font-semibold">
                  {i + 1}. {d.label}
                </p>
                <span className="text-xs text-muted">{LEVEL_LABEL[d.level]}</span>
              </div>
              <ul className="mt-1 list-disc pl-5 text-sm text-muted">
                {d.evidence.map((e, j) => (
                  <li key={j}>{e}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      )}

      {/* Fatigue characterization */}
      <H>Fatigue characterization</H>
      <KV k="Type" v={labelsForMulti("tired_type", a["tired_type"]).join(", ") || "—"} />
      <KV k="Rest restorative?" v={labelForValue("rest_restorative", a["rest_restorative"])} />
      <KV k="Diurnal pattern" v={labelForValue("fatigue_diurnal", a["fatigue_diurnal"])} />
      <KV k="Functional impact" v={`work: ${labelForValue("impact_work", a["impact_work"])}; relationships: ${labelForValue("impact_relationships", a["impact_relationships"])}; pleasure: ${labelForValue("impact_pleasure", a["impact_pleasure"])}; daily tasks: ${labelForValue("impact_iadl", a["impact_iadl"])}`} />
      {freeText(a, "opener_freetext") && <KV k="Opening (verbatim)" v={`“${freeText(a, "opener_freetext")}”`} />}
      {freeText(a, "trigger_freetext") && <KV k="Trigger" v={freeText(a, "trigger_freetext")} />}

      {/* PEM */}
      <H>Post-exertional malaise</H>
      <KV k="DSQ-SF PEM" v={<Score s={score("DSQ_SF_PEM")} />} />
      <KV k="Screen Q1 (crash)" v={labelForValue("pem_screen_q1", a["pem_screen_q1"])} />
      {a["pem_recovery"] && <KV k="Recovery time" v={labelForValue("pem_recovery", a["pem_recovery"])} />}
      {a["pem_decreasing_tolerance"] && <KV k="Decreasing tolerance" v={labelForValue("pem_decreasing_tolerance", a["pem_decreasing_tolerance"])} />}
      {results.pemPositive && (
        <p className="mt-1 rounded bg-warn-50 p-2 text-xs text-warn-700">
          PEM-positive: approach activity-based recommendations with PEM-aware framing (pacing, not graded exercise as default).
        </p>
      )}

      {/* Mental health */}
      <H>Mental health screens</H>
      <KV k="PHQ-9" v={<Score s={score("PHQ9")} />} />
      <KV k="GAD-7" v={<Score s={score("GAD7")} />} />
      {score("MDQ") && <KV k="MDQ" v={<Score s={score("MDQ")} />} />}

      {/* Sleep */}
      <H>Sleep</H>
      <KV k="ISI" v={<Score s={score("ISI")} />} />
      <KV k="STOP-BANG" v={<Score s={score("STOPBANG")} />} />
      <KV k="Schedule (work)" v={`bed ${a["sleep_schedule_work_bed"] ?? "—"} / wake ${a["sleep_schedule_work_wake"] ?? "—"}`} />
      <KV k="Sleep (work / off)" v={`${labelForValue("total_sleep_workday_h", a["total_sleep_workday_h"])} h / ${labelForValue("total_sleep_offday_h", a["total_sleep_offday_h"])} h`} />
      <KV k="Awakenings" v={labelForValue("night_awakenings", a["night_awakenings"])} />
      <KV k="Snoring / witnessed apnea" v={`${labelForValue("snoring_loud", a["snoring_loud"])} / ${labelForValue("witnessed_apnea", a["witnessed_apnea"])}`} />
      <KV k="RLS / parasomnia" v={`${labelForValue("rls", a["rls"])} / ${labelsForMulti("parasomnia_features", a["parasomnia_features"]).join(", ") || "none"}`} />
      <KV k="Shift work" v={labelForValue("shift_work", a["shift_work"])} />
      {freeText(a, "sleep_aids_freetext") && <KV k="Sleep aids" v={freeText(a, "sleep_aids_freetext")} />}
      {freeText(a, "caffeine_intake") && <KV k="Caffeine" v={freeText(a, "caffeine_intake")} />}

      {/* Substance use */}
      <H>Substance use</H>
      <KV k="AUDIT-C" v={<Score s={score("AUDIT_C")} />} />
      {score("DAST10") && <KV k="DAST-10" v={<Score s={score("DAST10")} />} />}
      <KV k="Cannabis / nicotine" v={`${labelForValue("cannabis_use", a["cannabis_use"])} / ${labelForValue("nicotine_use", a["nicotine_use"])}`} />

      {/* Constitutional */}
      <H>Constitutional &amp; alarm features</H>
      {isMultiEmpty(a["constitutional_symptoms"]) ? (
        <p className="text-muted">None endorsed.</p>
      ) : (
        <ul className="list-disc pl-5 text-sm">
          {constitutional.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      )}
      {freeText(a, "constitutional_freetext") && <KV k="Notes" v={freeText(a, "constitutional_freetext")} />}

      {/* Endocrine */}
      <H>Endocrine review</H>
      <KV k="Hyperthyroid features" v={hyper.join(", ") || "none"} />
      <KV k="Hypothyroid features" v={hypo.join(", ") || "none"} />
      <KV k="Known thyroid disease" v={labelForValue("known_thyroid", a["known_thyroid"])} />

      {/* Medications */}
      <H>Medication review (fatigue-relevant)</H>
      <KV k="Flagged classes" v={meds.join(", ") || "none reported"} />
      {freeText(a, "med_antidepressant_which") && <KV k="Antidepressant" v={freeText(a, "med_antidepressant_which")} />}
      {freeText(a, "med_changes_recent") && <KV k="Recent changes" v={freeText(a, "med_changes_recent")} />}
      {freeText(a, "med_list_freetext") && <KV k="Full list (verbatim)" v={freeText(a, "med_list_freetext")} />}

      {/* Weight / diet */}
      <H>Weight, appetite, diet</H>
      <KV k="Weight change" v={`${labelForValue("weight_change_unintentional", a["weight_change_unintentional"])}${a["weight_change_amount"] ? ` (${a["weight_change_amount"]})` : ""}`} />
      <KV k="Appetite" v={labelForValue("appetite_change", a["appetite_change"])} />
      <KV k="Diet pattern" v={labelForValue("diet_pattern", a["diet_pattern"])} />

      {/* Reproductive */}
      {a["sex_at_birth"] === "female" && (
        <>
          <H>Reproductive context</H>
          <KV k="Pregnancy / postpartum" v={labelForValue("pregnancy_status_periconception", a["pregnancy_status_periconception"])} />
          <KV k="Heavy menstrual bleeding" v={`${labelForValue("heavy_menses", a["heavy_menses"])}${a["menorrhagia"] === "yes" ? " (also flagged in constitutional)" : ""}`} />
        </>
      )}

      {/* History */}
      <H>Medical &amp; family history</H>
      <KV k="Known conditions" v={labelsForMulti("known_conditions", a["known_conditions"]).join(", ") || "none reported"} />
      {freeText(a, "known_conditions_freetext") && <KV k="Other conditions" v={freeText(a, "known_conditions_freetext")} />}
      {freeText(a, "recent_covid_freetext") && <KV k="Recent COVID" v={freeText(a, "recent_covid_freetext")} />}
      {freeText(a, "family_history_freetext") && <KV k="Family history" v={freeText(a, "family_history_freetext")} />}

      {/* Suggested next steps */}
      <H>Suggested next steps</H>
      <p className="text-sm"><b>Baseline fatigue panel:</b> {STANDARD_PANEL.join(", ")}.</p>
      {results.conditionalWorkup.length > 0 && (
        <div className="mt-2">
          <p className="text-sm font-medium">Conditional additions from this intake:</p>
          <ul className="list-disc pl-5 text-sm text-muted">
            {results.conditionalWorkup.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      )}
      {results.pemPositive && (
        <p className="mt-2 rounded bg-warn-50 p-2 text-xs text-warn-700">
          If PEM positive: do not recommend graded exercise as default fatigue advice. Refer to pacing-based
          resources and evaluate for ME/CFS or Long COVID.
        </p>
      )}
      <p className="mt-2 text-xs text-muted">
        Targeted physical examination per history. References: CMAJ practical-approach to fatigue;
        CFPC family-medicine fatigue topic; Long COVID Physio (PEM).
      </p>

      {/* Attribution + disclaimer */}
      <H>Instruments &amp; attribution</H>
      <ul className="space-y-0.5 text-xs text-muted">
        {Object.values(results.scores).map((sc, i) => (
          <li key={i}>{sc?.summary}</li>
        ))}
      </ul>

      <p className="mt-5 rounded-lg border border-line bg-calm-50 p-3 text-xs text-muted print-block">
        This is differential decision support. It does not narrow the diagnosis. The clinical
        determination belongs to the clinician after focused history, examination, and selected
        investigations.
      </p>
    </article>
  );
}
