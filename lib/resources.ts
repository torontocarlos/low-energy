// Crisis + supportive resources. National Canadian resources are always shown;
// FSA-based regional lookup is a v0 stub (brief §15 references a shared lookup
// built in prior pathways — not available in this standalone repo).

export interface Resource {
  name: string;
  detail: string;
  href?: string;
}

export const CRISIS_RESOURCES: Resource[] = [
  {
    name: "9-8-8 Suicide Crisis Helpline",
    detail: "Call or text 9-8-8, any time, free and confidential (Canada).",
    href: "https://988.ca",
  },
  {
    name: "Emergency",
    detail: "If you are in immediate danger, call 9-1-1 or go to your nearest emergency department.",
  },
];

export const SUPPORT_RESOURCES: Resource[] = [
  {
    name: "Canadian Mental Health Association",
    detail: "Information and support for mood, anxiety, and stress.",
    href: "https://cmha.ca",
  },
  {
    name: "Canadian Sleep Society",
    detail: "Public information on sleep and sleep disorders.",
    href: "https://css-scs.ca",
  },
];

export const PEM_RESOURCES: Resource[] = [
  {
    name: "Long COVID Physio — Pacing & PEM",
    detail: "Evidence-based guidance on pacing and post-exertional malaise.",
    href: "https://longcovid.physio",
  },
  {
    name: "Bateman Horne Center",
    detail: "Educational materials on ME/CFS, Long COVID, and pacing.",
    href: "https://batemanhornecenter.org",
  },
];

/** v0 stub. Returns national resources; FSA reserved for future regional data. */
export function regionalResources(_fsa?: string): Resource[] {
  return [];
}
