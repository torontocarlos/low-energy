// Consent acknowledgements — kept framework-free so both the client component
// and non-React modules (scenarios, verification) can import them.
export const CONSENT_ACKS = [
  {
    id: "not_diagnosis",
    text: "I understand this tool does not diagnose anything. It gathers information to prepare for a conversation with a clinician.",
  },
  {
    id: "not_emergency",
    text: "I understand this is not for emergencies. If I have severe or sudden symptoms, I will call 9-1-1 or go to the emergency department.",
  },
  {
    id: "data_local",
    text: "I understand my answers are saved on this device so I can continue later, and are used only to prepare my summary.",
  },
];

export const CONSENT_ACK_IDS = CONSENT_ACKS.map((a) => a.id);
