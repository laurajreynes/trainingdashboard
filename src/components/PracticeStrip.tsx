import Link from "next/link";
import type { PracticeTeam } from "@/lib/practice";

/** Home, signed in only: who is practicing on resslertraining.com this week, one bar per dealership. */
export function PracticeStrip({ teams }: { teams: PracticeTeam[] }) {
  const live = teams.filter((t) => t.ok);
  if (!live.length) return null;
  const rounds = live.reduce((n, t) => n + t.rounds, 0), today = live.reduce((n, t) => n + t.roundsToday, 0), played = live.reduce((n, t) => n + t.played, 0);
  return (
    <section className="card practice-strip" style={{ marginBottom: 18 }}>
      <div className="cardhead"><h2>Practice this week</h2><Link className="more" href="/practice">Who and what</Link></div>
      <div className="practice-tot"><strong>{played}</strong> playing · <strong>{rounds}</strong> rounds · <strong>{today}</strong> today</div>
      <div className="practice-bars">
        {live.map((t) => {
          const total = Math.max(t.roster.length, t.played), pct = total ? Math.round((t.played / total) * 100) : 0;
          const names = t.reps.map((r) => `${r.rep.split(" ")[0]} ${r.rounds}`).join(", ");
          return (
            <Link key={t.key} href={`/practice#${t.key}`} className="reach-row" title={`${t.name}: ${t.played} of ${total} played this week${names ? `\nPlayed: ${names}` : ""}${t.notYet.length ? `\nNot yet: ${t.notYet.join(", ")}` : ""}`}>
              <div className="reach-head"><span className="reach-label">{t.name}</span><span className="reach-n">{t.played}<span className="faint">/{total}</span></span></div>
              <div className="reach-track"><div className="reach-fill" style={{ width: `${pct}%`, background: "var(--brand)" }} /></div>
              <div className="small faint" style={{ marginTop: 3 }}>{t.rounds ? `${t.rounds} rounds${t.roundsToday ? ` · ${t.roundsToday} today` : ""} · avg ${t.score}` : "No rounds yet"}</div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
