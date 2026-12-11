import Link from "next/link";
import { playedToday, type PracticeTeam } from "@/lib/practice";

/**
 * Home, signed in only: who has practiced on resslertraining.com today, by dealership.
 * Today's players sit on top as name chips (Laura, Dec 11 2026: "who's done some today");
 * the bar under them is still this week's reach, one bar per dealership.
 */
export function PracticeStrip({ teams }: { teams: PracticeTeam[] }) {
  const live = teams.filter((t) => t.ok);
  if (!live.length) return null;
  const rounds = live.reduce((n, t) => n + t.rounds, 0), today = live.reduce((n, t) => n + t.roundsToday, 0), played = live.reduce((n, t) => n + t.played, 0);
  const repsToday = live.reduce((n, t) => n + playedToday(t).length, 0);
  return (
    <section className="card practice-strip" style={{ marginBottom: 18 }}>
      <div className="cardhead"><h2>Practice today</h2><Link className="more" href="/practice">Who and what</Link></div>
      <div className="practice-tot">
        <strong>{repsToday}</strong> {repsToday === 1 ? "rep" : "reps"} · <strong>{today}</strong> {today === 1 ? "round" : "rounds"} today
        <span className="faint"> · this week {played} playing, {rounds} rounds</span>
      </div>
      <div className="practice-bars">
        {live.map((t) => {
          const total = Math.max(t.roster.length, t.played), pct = total ? Math.round((t.played / total) * 100) : 0;
          const now = playedToday(t);
          const names = t.reps.map((r) => `${r.rep.split(" ")[0]} ${r.rounds}`).join(", ");
          return (
            <Link key={t.key} href={`/practice#${t.key}`} className="reach-row" title={`${t.name}: ${t.played} of ${total} played this week${names ? `\nPlayed: ${names}` : ""}${t.notYet.length ? `\nNot yet: ${t.notYet.join(", ")}` : ""}`}>
              <div className="reach-head"><span className="reach-label">{t.name}</span>{now.length > 0 && <span className="reach-n">{now.length}<span className="faint"> today</span></span>}</div>
              <div className="ptoday">
                {now.length
                  ? now.map((p) => <span key={p.rep} className="ptoday-chip">{p.name} <b>{p.rounds}</b></span>)
                  : <span className="small faint">Nobody yet today</span>}
              </div>
              <div className="reach-track"><div className="reach-fill" style={{ width: `${pct}%`, background: "var(--brand)" }} /></div>
              <div className="small faint" style={{ marginTop: 3 }}>{t.played}/{total} this week{t.rounds ? ` · ${t.rounds} rounds · avg ${t.score}` : ""}</div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
