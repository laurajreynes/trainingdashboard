import type { Visit, InitiativePerson, Win } from "@/lib/types";

/** Everyone Laura worked with since monthStart: tagged on a visit, marked on a training roster
 *  (any step done, so a demo with part 2 still to go counts), or credited with a win. */
export function workedWith(monthStart: string, visits: Visit[], roster: InitiativePerson[], wins: Win[] = []): Set<string> {
  const s = new Set<string>();
  for (const v of visits) if (v.date >= monthStart) for (const id of v.people_ids || []) s.add(id);
  for (const r of roster) if (r.trained_on && r.trained_on >= monthStart && r.status !== "not_started") s.add(r.person_id);
  for (const w of wins) if (w.person_id && w.date >= monthStart) s.add(w.person_id);
  return s;
}

/** Who the "worked with" counts are out of: the sales floor and BDC agents. Managers, service advisors and "Other" roles are left out. */
export const inReach = (role: string) => !/manager|^gm$|general manager|^other$|service advisor/i.test((role || "").trim());
