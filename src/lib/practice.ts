/** Practice activity from the training games at resslertraining.com (the hub's scorebook), read live. */
export const HUB = "https://www.resslertraining.com";
const BOOK = "https://play.resslertraining.com/api/scorebook";

export const PRACTICE_TEAMS: { key: string; name: string; slug?: string }[] = [
  { key: "chevy", name: "Chevrolet", slug: "chevrolet" },
  { key: "toyota", name: "Toyota", slug: "toyota" },
  { key: "subaru", name: "Subaru", slug: "subaru" },
  { key: "lmc", name: "Livingston", slug: "livingston" },
  { key: "bdc", name: "Ressler BDC", slug: "sales-bdc" },
  { key: "belgrade", name: "Belgrade", slug: "chevrolet" },
  { key: "danhof", name: "Danhof", slug: "chevrolet" },
];

export type PracticeRep = { rep: string; rounds: number; today: number; days: string[]; score: number; best: number; games: Record<string, number>; weakest: { label: string; rounds: number } | null };
export type PracticeLine = { label: string; game: string; rounds: number; of: number };
export type PracticeTeam = {
  key: string; name: string; slug?: string; ok: boolean; week: string; today: string; roster: string[];
  reps: PracticeRep[]; notYet: string[]; played: number; rounds: number; roundsToday: number; playedToday: number; threeDays: number; score: number;
  losing: PracticeLine[]; working: PracticeLine[]; trend: { week: string; score: number; played: number; rounds: number }[];
};

const first = (n: string) => n.trim().split(/\s+/)[0];
const norm = (n: string) => n.trim().toLowerCase();

/** The hub keeps the rosters in its app.js; reading them there keeps this page in step with the hub. */
async function rosters(): Promise<Record<string, string[]>> {
  try {
    const src = await (await fetch(`${HUB}/app.js`, { next: { revalidate: 900 } })).text();
    const m = src.match(/ROSTER\s*=\s*\{([^}]*)\}/);
    if (!m) return {};
    const out: Record<string, string[]> = {};
    for (const p of m[1].matchAll(/(\w+)\s*:\s*"([^"]*)"/g)) out[p[1]] = p[2].split(",").map((x) => x.trim()).filter(Boolean);
    return out;
  } catch { return {}; }
}

export async function getPractice(): Promise<PracticeTeam[]> {
  const rs = await rosters();
  return Promise.all(PRACTICE_TEAMS.map(async (t) => {
    const roster = rs[t.key] || [];
    const base: PracticeTeam = { ...t, ok: false, week: "", today: "", roster, reps: [], notYet: roster.map(first), played: 0, rounds: 0, roundsToday: 0, playedToday: 0, threeDays: 0, score: 0, losing: [], working: [], trend: [] };
    try {
      // One minute, so "who played today" is close to live when Laura reloads the page.
      const r = await fetch(`${BOOK}?store=${t.key}${roster.length ? `&roster=${encodeURIComponent(roster.join(","))}` : ""}`, { next: { revalidate: 60 } });
      if (!r.ok) return base;
      const d = await r.json();
      const reps: PracticeRep[] = d.reps || [];
      const seen = new Set(reps.map((x) => norm(x.rep)));
      return {
        ...base, ok: true, week: d.week || "", today: d.today || "", reps,
        notYet: roster.filter((n) => !seen.has(norm(n))).map((n) => roster.filter((o) => first(o) === first(n)).length > 1 ? n : first(n)),
        played: d.team?.played || 0, rounds: d.team?.rounds || 0, roundsToday: d.team?.today || 0, playedToday: d.team?.playedToday || 0,
        threeDays: d.team?.threeDays || 0, score: d.team?.score || 0, losing: d.losing || [], working: d.working || [], trend: d.trend || [],
      };
    } catch { return base; }
  }));
}

export const GAME_NAMES: Record<string, string> = { phone: "Phone", text: "Text", email: "Email", voicemail: "Voicemail", inperson: "In Person", bestprice: "Best Price", lead: "Work a Lead", tradehook: "Trade Hook" };
export const repFirst = first;

/** First name, keeping the last initial only when someone else at that dealership shares the first name (the hub's rule). */
export function repShown(rep: string, t: Pick<PracticeTeam, "roster" | "reps">): string {
  const me = norm(rep), f = first(me);
  const others = [...t.roster, ...t.reps.map((r) => r.rep)].map(norm).filter((n) => n !== me);
  return others.some((n) => first(n) === f) ? rep.trim() : first(rep);
}

/** Who has finished a round today at this dealership (Laura, Dec 11 2026: "who's done some today"), most rounds first. */
export function playedToday(t: PracticeTeam): { rep: string; name: string; rounds: number }[] {
  return t.reps.filter((r) => r.today > 0)
    .sort((a, b) => b.today - a.today || a.rep.localeCompare(b.rep))
    .map((r) => ({ rep: r.rep, name: repShown(r.rep, t), rounds: r.today }));
}
