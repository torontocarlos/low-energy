import { Answers, IntakeSection } from "./types";

// Helpers ------------------------------------------------------------------

const asArray = (v: unknown): string[] => (Array.isArray(v) ? (v as string[]) : []);
const has = (a: Answers, id: string, val: string) => asArray(a[id]).includes(val);

// Reproductive context applies if the user has periods / is in the relevant
// range. We surface it when sex at birth is female OR the user said they have
// periods elsewhere; v0 gates simply on sex at birth = female.
export const hasPeriodsContext = (a: Answers) => a["sex_at_birth"] === "female";

// Sections (brief §5) ------------------------------------------------------

export const INTAKE_SECTIONS: IntakeSection[] = [
  // §5.1 Demographics --------------------------------------------------------
  {
    id: "demographics",
    title: "A little about you",
    blurb: "This helps us tailor what we ask. It takes a minute.",
    fields: [
      { id: "age", type: "number", label: "Your age", unit: "years", min: 18, max: 120, required: true },
      {
        id: "sex_at_birth",
        type: "single",
        label: "Sex assigned at birth",
        help: "Some of the screening questions and lab considerations depend on this.",
        required: true,
        options: [
          { value: "female", label: "Female" },
          { value: "male", label: "Male" },
          { value: "intersex", label: "Intersex" },
          { value: "unspecified", label: "Prefer not to say" },
        ],
      },
      { id: "gender_identity", type: "text", label: "Gender identity (optional)", placeholder: "However you describe yourself" },
      { id: "postal_fsa", type: "text", label: "First 3 characters of your postal code", help: "Used only to suggest local resources. For example, L1S.", placeholder: "L1S" },
    ],
  },

  // §5.2 Opening question ----------------------------------------------------
  {
    id: "opening",
    title: "What's going on with your energy?",
    blurb: "In your own words. There are no wrong answers here.",
    fields: [
      { id: "opener_freetext", type: "textarea", label: "Tell us what's been happening", placeholder: "e.g. I'm wiped out by mid-afternoon and coffee isn't helping anymore…", required: true },
      {
        id: "duration",
        type: "single",
        label: "How long has this been going on?",
        required: true,
        options: [
          { value: "lt2w", label: "Less than 2 weeks" },
          { value: "2to4w", label: "2 to 4 weeks" },
          { value: "1to6m", label: "1 to 6 months" },
          { value: "gt6m", label: "6 months or longer" },
        ],
      },
      {
        id: "onset",
        type: "single",
        label: "Did it start suddenly or gradually?",
        options: [
          { value: "days", label: "Suddenly, over days" },
          { value: "weeks", label: "Over a few weeks" },
          { value: "months", label: "Gradually, over months" },
          { value: "always", label: "It's always been like this" },
          { value: "unsure", label: "Not sure" },
        ],
      },
      { id: "trigger_freetext", type: "textarea", label: "Was there an identifiable trigger or event?", help: "An illness, a life event, a medication change, a stretch of poor sleep — anything that lines up with when it started. Leave blank if nothing comes to mind." },
    ],
  },

  // §5.3 What "tired" means --------------------------------------------------
  {
    id: "characterization",
    title: "What does the tiredness feel like?",
    blurb: "\"Tired\" means different things to different people. This helps your clinician understand your kind of tired.",
    fields: [
      {
        id: "tired_type",
        type: "multi",
        label: "Which best describe it? (choose any that fit)",
        required: true,
        options: [
          { value: "physical", label: "Physical — my body feels heavy, hard to do physical things" },
          { value: "mental", label: "Mental — hard to think, focus, or make decisions" },
          { value: "emotional", label: "Emotional — overwhelmed, drained, can't cope" },
          { value: "sleepy", label: "Sleepy — falling asleep during the day" },
        ],
      },
      {
        id: "rest_restorative",
        type: "single",
        label: "Is rest restoring? After sleep or a break, do you feel recharged?",
        options: [
          { value: "yes", label: "Yes, most of the time" },
          { value: "sometimes", label: "Sometimes" },
          { value: "rarely", label: "Rarely" },
          { value: "no", label: "No, rest doesn't help" },
        ],
      },
      {
        id: "fatigue_diurnal",
        type: "single",
        label: "Is your fatigue worse at a particular time of day?",
        options: [
          { value: "morning", label: "Mornings are worst" },
          { value: "afternoon", label: "Afternoons" },
          { value: "evening", label: "Evenings" },
          { value: "nopattern", label: "No real pattern" },
          { value: "fluctuates", label: "It fluctuates day to day" },
        ],
      },
    ],
  },

  // §5.4 PEM screening -------------------------------------------------------
  {
    id: "pem_screen",
    title: "Activity and recovery",
    blurb: "How your body responds to activity matters a lot, so we ask about it carefully.",
    fields: [
      {
        id: "pem_screen_q1",
        type: "single",
        label: "After physical or mental activity, do you crash or feel much worse — sometimes hours or a day later?",
        required: true,
        options: [
          { value: "never", label: "Never" },
          { value: "sometimes", label: "Sometimes" },
          { value: "often", label: "Often" },
          { value: "always", label: "Always" },
        ],
      },
      {
        id: "pem_recovery",
        type: "single",
        label: "When you feel worse after activity, how long does it take to get back to your usual self?",
        condition: (a) => a["pem_screen_q1"] !== undefined && a["pem_screen_q1"] !== "never",
        options: [
          { value: "hours", label: "Within hours" },
          { value: "1to2d", label: "1 to 2 days" },
          { value: "gt2d", label: "Longer than 2 days" },
          { value: "weeks", label: "Sometimes weeks" },
        ],
      },
      {
        id: "pem_disproportionate",
        type: "yesnounsure",
        label: "Does the amount of \"crash\" seem out of proportion to what you actually did?",
        condition: (a) => a["pem_screen_q1"] !== undefined && a["pem_screen_q1"] !== "never",
      },
      {
        id: "pem_decreasing_tolerance",
        type: "yesnounsure",
        label: "Has your tolerance for activity been getting smaller over time?",
      },
    ],
  },

  // §5.5 Sleep architecture --------------------------------------------------
  {
    id: "sleep_architecture",
    title: "Your sleep",
    blurb: "Sleep is one of the most common threads in fatigue, so there's a bit more detail here.",
    fields: [
      { id: "sleep_schedule_work_bed", type: "time", label: "On workdays, what time do you usually go to bed?" },
      { id: "sleep_schedule_work_wake", type: "time", label: "On workdays, what time do you usually wake up?" },
      { id: "sleep_schedule_off_bed", type: "time", label: "On days off, what time do you usually go to bed?" },
      { id: "sleep_schedule_off_wake", type: "time", label: "On days off, what time do you usually wake up?" },
      { id: "sleep_onset_min", type: "number", label: "How long does it usually take you to fall asleep?", unit: "minutes", min: 0, max: 600 },
      {
        id: "night_awakenings",
        type: "single",
        label: "How often do you wake during the night?",
        options: [
          { value: "none", label: "I don't, really" },
          { value: "one", label: "Once" },
          { value: "two_three", label: "2 to 3 times" },
          { value: "many", label: "Many times" },
        ],
      },
      { id: "early_morning_waking", type: "yesno", label: "Do you wake very early and find you can't get back to sleep?" },
      { id: "total_sleep_workday_h", type: "number", label: "On a typical workday night, how many hours do you actually sleep?", unit: "hours", min: 0, max: 24 },
      { id: "total_sleep_offday_h", type: "number", label: "On a non-workday night, how many hours do you actually sleep?", unit: "hours", min: 0, max: 24 },
      { id: "snoring_loud", type: "yesnounsure", label: "Do you snore loudly — loud enough to be heard from another room?" },
      { id: "witnessed_apnea", type: "yesnounsure", label: "Has anyone seen you stop breathing, gasp, or choke in your sleep?" },
      { id: "am_headache", type: "yesno", label: "Do you often wake with a headache?" },
      { id: "am_dry_mouth", type: "yesno", label: "Do you often wake with a very dry mouth?" },
      { id: "rls", type: "yesnounsure", label: "Do you get an urge to move your legs at night, or uncomfortable leg sensations that ease when you move?" },
      {
        id: "parasomnia_features",
        type: "multi",
        label: "Do any of these happen? (choose any)",
        options: [
          { value: "vivid_dreams", label: "Very vivid dreams" },
          { value: "dream_enactment", label: "Acting out dreams (kicking, punching, shouting)" },
          { value: "sleep_talking", label: "Sleep talking" },
          { value: "none", label: "None of these" },
        ],
      },
      { id: "shift_work", type: "yesno", label: "Do you do shift work or have an irregular sleep schedule?" },
      {
        id: "naps_pattern",
        type: "single",
        label: "Do you nap during the day?",
        options: [
          { value: "no", label: "No" },
          { value: "sometimes_refreshing", label: "Sometimes — and naps help" },
          { value: "sometimes_unrefreshing", label: "Sometimes — but naps don't help" },
          { value: "daily", label: "Most days" },
        ],
      },
      { id: "sleep_aids_freetext", type: "textarea", label: "Do you use anything to help you sleep?", help: "Melatonin, over-the-counter sleep aids, prescription sleep medication, cannabis, etc. Leave blank if none." },
      { id: "caffeine_intake", type: "textarea", label: "Caffeine — roughly how much, and when is your last one?", placeholder: "e.g. 3 coffees, last one around 4pm" },
    ],
  },

  // §5.6 Mood and life context (soft-form SI lives here) ---------------------
  {
    id: "mood_context",
    title: "Mood and life right now",
    blurb: "Energy and mood are closely linked. A few gentle questions before the next short questionnaire.",
    fields: [
      {
        id: "stressors_multi_select",
        type: "multi",
        label: "Have any of these been part of the last 6 months? (choose any)",
        options: [
          { value: "bereavement", label: "Loss of someone close" },
          { value: "relationship", label: "Relationship change or breakup" },
          { value: "job", label: "Job loss or work stress" },
          { value: "financial", label: "Financial stress" },
          { value: "illness_family", label: "Illness in the family" },
          { value: "caregiving", label: "Caregiving demands" },
          { value: "parenting", label: "New baby / parenting demands" },
          { value: "none", label: "None of these" },
        ],
        withFreeText: { id: "stressors_freetext", label: "Anything else you'd like to add?" },
      },
      { id: "life_context_freetext", type: "textarea", label: "How are things in your relationships, work, family, and sense of purpose?", placeholder: "As much or as little as you'd like to share." },
      {
        id: "mood_down",
        type: "single",
        label: "Over the last while, have you been feeling down, hopeless, or like things are hard to enjoy?",
        options: [
          { value: "no", label: "Not really" },
          { value: "sometimes", label: "Some of the time" },
          { value: "often", label: "A lot of the time" },
        ],
      },
      {
        id: "soft_si",
        type: "single",
        label: "Have you had any thoughts of harming yourself, or that you'd be better off not here?",
        help: "We ask everyone this. There's no wrong answer, and support is available.",
        required: true,
        options: [
          { value: "no", label: "No" },
          { value: "yes", label: "Yes" },
        ],
      },
    ],
  },

  // §5.7 Weight and appetite -------------------------------------------------
  {
    id: "weight_appetite",
    title: "Weight and appetite",
    fields: [
      {
        id: "weight_change_unintentional",
        type: "single",
        label: "Have you had a weight change you weren't trying for?",
        required: true,
        options: [
          { value: "none", label: "No real change" },
          { value: "lost", label: "I've lost weight without trying" },
          { value: "gained", label: "I've gained weight" },
        ],
      },
      { id: "weight_change_amount", type: "text", label: "Roughly how much, and over what time?", help: "e.g. about 12 lbs over 3 months", condition: (a) => a["weight_change_unintentional"] === "lost" || a["weight_change_unintentional"] === "gained" },
      {
        id: "appetite_change",
        type: "single",
        label: "How's your appetite?",
        options: [
          { value: "increased", label: "Increased" },
          { value: "decreased", label: "Decreased" },
          { value: "unchanged", label: "About the same" },
        ],
      },
      { id: "food_changes_freetext", type: "textarea", label: "Any specific food aversions or changes? (optional)" },
    ],
  },

  // §5.8 Constitutional / systemic (alarm features) --------------------------
  {
    id: "constitutional",
    title: "Other symptoms",
    blurb: "Tick anything you've noticed. Most of these turn out to be nothing — we ask so your clinician has the full picture.",
    fields: [
      {
        id: "constitutional_symptoms",
        type: "multi",
        label: "Have you noticed any of these? (choose any)",
        options: [
          { value: "fever_night_sweats", label: "Fevers, or drenching night sweats" },
          { value: "lymphadenopathy", label: "Swollen glands / lumps you've noticed" },
          { value: "bruising_bleeding", label: "Easy bruising or unusual bleeding" },
          { value: "pallor", label: "Looking pale (noticed by you or others)" },
          { value: "exertional_chest_pain", label: "Chest pain or pressure when you exert yourself" },
          { value: "exertional_dyspnea", label: "New or worsening shortness of breath with effort" },
          { value: "palpitations", label: "Heart racing or pounding (palpitations)" },
          { value: "orthostatic", label: "Dizzy or close to fainting when you stand up" },
          { value: "persistent_cough", label: "A new cough that won't go away" },
          { value: "abd_pain", label: "Persistent belly pain" },
          { value: "bowel_changes", label: "Change in bowel habits, blood in stool, or persistent diarrhea" },
          { value: "hematuria", label: "Blood in your urine" },
          { value: "none", label: "None of these" },
        ],
        withFreeText: { id: "constitutional_freetext", label: "Anything you'd like to describe further?" },
      },
      {
        id: "menorrhagia",
        type: "yesno",
        label: "Are your periods heavy — soaking through protection, or passing large clots?",
        condition: hasPeriodsContext,
      },
    ],
  },

  // §5.9 Endocrine review ----------------------------------------------------
  {
    id: "endocrine",
    title: "Thyroid-related symptoms",
    blurb: "The thyroid is a common, very treatable cause of energy changes.",
    fields: [
      {
        id: "hyperthyroid_features",
        type: "multi",
        label: "Have you noticed any of these? (choose any)",
        options: [
          { value: "heat_intolerance", label: "Feeling too hot / sweating more" },
          { value: "palpitations", label: "Heart racing" },
          { value: "weight_loss_eating", label: "Losing weight even though you're eating normally" },
          { value: "tremor", label: "Hand tremor / shakiness" },
          { value: "anxiety", label: "Feeling unusually anxious or wired" },
          { value: "none", label: "None of these" },
        ],
      },
      {
        id: "hypothyroid_features",
        type: "multi",
        label: "And any of these? (choose any)",
        options: [
          { value: "cold_intolerance", label: "Feeling cold when others don't" },
          { value: "weight_gain", label: "Weight gain" },
          { value: "constipation", label: "Constipation" },
          { value: "dry_skin", label: "Dry skin" },
          { value: "hair_thinning", label: "Hair thinning" },
          { value: "slow_thinking", label: "Slowed thinking / sluggishness" },
          { value: "none", label: "None of these" },
        ],
      },
      { id: "known_thyroid", type: "yesno", label: "Do you have known thyroid disease, or prior thyroid surgery or radiation?" },
    ],
  },

  // §5.10 Medication review --------------------------------------------------
  {
    id: "medications",
    title: "Medications and supplements",
    blurb: "Medications are one of the highest-yield parts of a fatigue review. Please be as complete as you can.",
    fields: [
      { id: "med_list_freetext", type: "textarea", label: "List everything you take", help: "Prescription medications, over-the-counter products, vitamins and supplements. Doses if you know them.", required: true },
      {
        id: "med_classes",
        type: "multi",
        label: "Do you take any of these? (choose any — we ask because they commonly affect energy)",
        options: [
          { value: "beta_blocker", label: "Beta blockers (e.g. metoprolol, bisoprolol)" },
          { value: "antihistamine", label: "Antihistamines (e.g. diphenhydramine, cetirizine)" },
          { value: "opioid", label: "Opioids (e.g. codeine, morphine, oxycodone)" },
          { value: "benzo_z", label: "Benzodiazepines or sleep 'Z-drugs' (e.g. lorazepam, zopiclone)" },
          { value: "antidepressant", label: "Antidepressants" },
          { value: "antipsychotic", label: "Antipsychotics" },
          { value: "gabapentinoid", label: "Gabapentin or pregabalin" },
          { value: "antihtn", label: "Other blood pressure medications" },
          { value: "statin", label: "Statins (cholesterol)" },
          { value: "chemo", label: "Chemotherapy or immunotherapy (current or recent)" },
          { value: "none", label: "None of these" },
        ],
      },
      { id: "med_antidepressant_which", type: "text", label: "Which antidepressant(s)?", condition: (a) => has(a, "med_classes", "antidepressant") },
      { id: "med_changes_recent", type: "textarea", label: "Any recent medication changes? (started, increased, or stopped something)", help: "Especially in the weeks before the fatigue began or worsened." },
    ],
  },

  // §5.11 Diet, activity, substances -----------------------------------------
  {
    id: "diet_activity_substances",
    title: "Diet, activity, and substances",
    fields: [
      {
        id: "diet_pattern",
        type: "single",
        label: "How would you describe your usual diet?",
        options: [
          { value: "omnivore", label: "I eat most things" },
          { value: "vegetarian", label: "Vegetarian" },
          { value: "vegan", label: "Vegan" },
          { value: "restricted", label: "Restricted (medical, allergy, or other)" },
          { value: "other", label: "Other" },
        ],
      },
      { id: "diet_changes_freetext", type: "textarea", label: "Any recent significant change in how you eat? (optional)" },
      {
        id: "activity_level",
        type: "single",
        label: "Your typical activity level",
        options: [
          { value: "sedentary", label: "Mostly sitting" },
          { value: "light", label: "Light activity" },
          { value: "moderate", label: "Moderate" },
          { value: "vigorous", label: "Vigorous / very active" },
        ],
      },
      { id: "activity_change_freetext", type: "textarea", label: "Has your activity changed recently? If you've cut back, why?", help: "(If activity makes you crash, you can mention that — we asked about it earlier too.)" },
      { id: "nicotine_use", type: "yesno", label: "Do you smoke or vape nicotine?" },
      {
        id: "cannabis_use",
        type: "single",
        label: "Cannabis use?",
        options: [
          { value: "none", label: "None" },
          { value: "occasional", label: "Occasionally" },
          { value: "weekly", label: "Weekly" },
          { value: "daily", label: "Daily or most days" },
        ],
      },
      { id: "other_substances_used", type: "yesno", label: "In the past 12 months, have you used any other recreational or non-prescribed drugs?", help: "Your answers are confidential and help your clinician understand the full picture." },
    ],
  },

  // §5.12 Medical and family history -----------------------------------------
  {
    id: "history",
    title: "Medical and family history",
    fields: [
      {
        id: "known_conditions",
        type: "multi",
        label: "Have you ever been told you have any of these? (choose any)",
        options: [
          { value: "anemia", label: "Anemia / low iron" },
          { value: "thyroid", label: "Thyroid disease" },
          { value: "diabetes", label: "Diabetes" },
          { value: "sleep_apnea", label: "Sleep apnea" },
          { value: "depression_anxiety", label: "Depression or anxiety" },
          { value: "autoimmune", label: "An autoimmune condition" },
          { value: "cancer", label: "Cancer (current or past)" },
          { value: "heart_lung", label: "Heart or lung disease" },
          { value: "recent_infection", label: "A recent infection (including COVID)" },
          { value: "none", label: "None of these" },
        ],
        withFreeText: { id: "known_conditions_freetext", label: "Other conditions, or details" },
      },
      { id: "recent_covid_freetext", type: "textarea", label: "If you've had COVID recently — when, how severe, and how has recovery gone?", help: "Leave blank if not applicable.", condition: (a) => has(a, "known_conditions", "recent_infection") },
      { id: "family_history_freetext", type: "textarea", label: "Any relevant family history?", help: "Thyroid, autoimmune disease, cancer, mental health — anything that runs in the family." },
    ],
  },

  // §5.13 Reproductive context (conditional) ---------------------------------
  {
    id: "reproductive",
    title: "Reproductive health",
    condition: hasPeriodsContext,
    fields: [
      {
        id: "pregnancy_status_periconception",
        type: "single",
        label: "Are you currently pregnant or recently postpartum?",
        options: [
          { value: "no", label: "No" },
          { value: "pregnant", label: "Pregnant" },
          { value: "postpartum", label: "Recently postpartum" },
          { value: "unsure", label: "Not sure / possible" },
        ],
      },
      { id: "heavy_menses", type: "yesno", label: "Are your periods heavy enough to leak through protection, or do they last longer than 7 days?" },
    ],
  },

  // §5.14 Functional impact and goals ----------------------------------------
  {
    id: "impact_goals",
    title: "How this is affecting you, and what you're hoping for",
    blurb: "Almost done. This part helps your clinician focus on what matters most to you.",
    fields: [
      {
        id: "impact_work",
        type: "single",
        label: "How is the fatigue affecting your work or studies?",
        options: [
          { value: "none", label: "Not really affecting it" },
          { value: "some", label: "Some impact" },
          { value: "significant", label: "Significant impact" },
          { value: "unable", label: "I've had to stop or take time off" },
        ],
      },
      { id: "impact_relationships", type: "single", label: "And your relationships?", options: [ { value: "none", label: "Not really" }, { value: "some", label: "Some impact" }, { value: "significant", label: "Significant impact" } ] },
      { id: "impact_pleasure", type: "single", label: "Are you still able to enjoy things you used to enjoy?", options: [ { value: "yes", label: "Mostly yes" }, { value: "less", label: "Less than before" }, { value: "no", label: "Not really anymore" } ] },
      { id: "impact_iadl", type: "single", label: "What about everyday tasks (cooking, errands, chores)?", options: [ { value: "none", label: "Managing fine" }, { value: "some", label: "Harder than usual" }, { value: "significant", label: "A real struggle" } ] },
      { id: "activities_reduced", type: "textarea", label: "Have you reduced or stopped any activities because of fatigue? Which ones?" },
      { id: "goals_freetext", type: "textarea", label: "What would meaningful improvement look like for you?", placeholder: "e.g. getting through the day without needing to lie down" },
      {
        id: "visit_hopes",
        type: "multi",
        label: "What are you hoping to get out of a conversation with a clinician? (choose any)",
        options: [
          { value: "understand", label: "Understand what's going on" },
          { value: "rule_out", label: "Rule out something serious" },
          { value: "medication", label: "Explore medication options" },
          { value: "lifestyle", label: "Explore lifestyle changes" },
          { value: "mental_health", label: "Mental health support" },
          { value: "referral", label: "A referral to a specialist" },
          { value: "other", label: "Something else" },
        ],
      },
    ],
  },
];

export function getSection(id: string): IntakeSection | undefined {
  return INTAKE_SECTIONS.find((s) => s.id === id);
}
