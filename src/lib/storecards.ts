import type { GroupNote } from "@/lib/types";

/** The six store cards on home. Always this order. Each card lives in a group note keyed card:<key>, as JSON. */
export const CARD_STORES: { key: string; name: string; href: string }[] = [
  { key: "subaru", name: "Gallatin Subaru", href: "/s/subaru" },
  { key: "chevrolet", name: "Chevrolet", href: "/s/chevrolet" },
  { key: "toyota", name: "Toyota", href: "/s/toyota" },
  { key: "bdc", name: "Ressler BDC", href: "/s/sales-bdc" },
  { key: "belgrade", name: "Belgrade and Danhof", href: "/s/chevrolet/at/belgrade" },
  { key: "livingston", name: "Livingston", href: "/s/livingston" },
];

export type Finding = { date: string; text: string };
export type StoreCard = {
  owner: string;        // who runs the store
  sentence: string;     // the store's sentence for the month
  number: string;       // the one number to watch, e.g. "0 of 14" or "11%"
  numberLabel: string;  // what it counts
  numberSub: string;    // when, and what it's compared to
  next: string;         // Laura's next move
  findings: Finding[];  // the whole running list, newest first
};

export const emptyCard = (): StoreCard => ({ owner: "", sentence: "", number: "", numberLabel: "", numberSub: "", next: "", findings: [] });

export function parseCard(body?: string | null): StoreCard {
  if (!body) return emptyCard();
  try {
    const j = JSON.parse(body);
    const c = { ...emptyCard(), ...j } as StoreCard;
    c.findings = (Array.isArray(j.findings) ? j.findings : []).filter((f: Finding) => f && f.text).sort((a: Finding, b: Finding) => (b.date || "").localeCompare(a.date || ""));
    return c;
  } catch { return emptyCard(); }
}

export function cardsFrom(notes: GroupNote[]) {
  return CARD_STORES.map((s) => ({ ...s, card: parseCard(notes.find((n) => n.key === `card:${s.key}`)?.body) }));
}
export const isCardKey = (k?: string) => !!k && CARD_STORES.some((s) => s.key === k);
