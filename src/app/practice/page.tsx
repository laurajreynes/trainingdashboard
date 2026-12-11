import { redirect } from "next/navigation";
import { isEditor } from "@/lib/auth";
import { fmtDate } from "@/lib/fmt";
import { getPractice, playedToday, GAME_NAMES, HUB, repFirst } from "@/lib/practice";

export const dynamic = "force-dynamic";

const WD = ["M", "T", "W", "T", "F", "S"];
function weekDays(week: string): string[] {
  if (!week) return [];
  const [y, m, d] = week.split("-").map(Number);
  return WD.map((_, i) => new Date(Date.UTC(y, m - 1, d + i)).toISOString().slice(0, 10));
}

export default async function Practice() {
  if (!(await isEditor())) redirect("/login?next=/practice");
  const teams = (await getPractice()).filter((t) => t.ok);
  const week = teams.find((t) => t.week)?.week || "";
  const rounds = teams.reduce((n, t) => n + t.rounds, 0), today = teams.reduce((n, t) => n + t.roundsToday, 0), played = teams.reduce((n, t) => n + t.played, 0);
  const roster = teams.reduce((n, t) => n + Math.max(t.roster.length, t.played), 0);
  const repsToday = teams.reduce((n, t) => n + playedToday(t).length, 0);
  const days = weekDays(week);
  return (
    <>
      <div className="pagehead"><div>
        <h1>Practice this week</h1>
        <div className="sub small">resslertraining.com{week ? ` · week of ${fmtDate(week)}` : ""} · only you see this page</div>
      </div></div>
      <div className="practice-kpis">
        <div className="card kpi"><div className="kpi-n">{repsToday}</div><div className="small muted">played today · {today} {today === 1 ? "round" : "rounds"}</div></div>
        <div className="card kpi"><div className="kpi-n">{played}<span className="faint">/{roster}</span></div><div className="small muted">played this week</div></div>
        <div className="card kpi"><div className="kpi-n">{rounds}</div><div className="small muted">rounds this week</div></div>
        <div className="card kpi"><div className="kpi-n">{teams.reduce((n, t) => n + t.threeDays, 0)}</div><div className="small muted">practiced 3 days</div></div>
      </div>
      <div className="grid cols-2" style={{ alignItems: "start" }}>
        {teams.map((t) => {
          const total = Math.max(t.roster.length, t.played), pct = total ? Math.round((t.played / total) * 100) : 0;
          const maxTrend = Math.max(1, ...t.trend.map((w) => w.rounds));
          const now = playedToday(t);
          return (
            <section key={t.key} id={t.key} className="card">
              <div className="cardhead"><h2>{t.name}</h2><a className="more" href={`${HUB}/${t.key}/manager`} target="_blank" rel="noreferrer">Manager page</a></div>
              <div className="reach-head"><span>{t.played} of {total} played{t.rounds ? ` · ${t.rounds} rounds · avg ${t.score}` : ""}</span><span className="reach-n">{pct}%</span></div>
              <div className="reach-track"><div className="reach-fill" style={{ width: `${pct}%`, background: "var(--brand)" }} /></div>
              <div className="ptoday lead">
                <span className="ptoday-label">Today</span>
                {now.length
                  ? now.map((p) => <span key={p.rep} className="ptoday-chip">{p.name} <b>{p.rounds}</b></span>)
                  : <span className="small faint">Nobody yet</span>}
              </div>
              {t.reps.length > 0 && (
                <table className="practice-table">
                  <thead><tr><th></th><th>Days</th><th>Rounds</th><th>Avg</th><th>Played</th></tr></thead>
                  <tbody>
                    {[...t.reps].sort((a, b) => b.rounds - a.rounds).map((r) => (
                      <tr key={r.rep} title={r.weakest ? `Losing points on: ${r.weakest.label}` : undefined}>
                        <td><strong>{repFirst(r.rep)}</strong></td>
                        <td><span className="pdots">{days.map((d, i) => <i key={d} className={r.days.includes(d) ? "on" : ""} title={WD[i]} />)}</span></td>
                        <td>{r.rounds}{r.today ? <span className="faint"> · {r.today} today</span> : null}</td>
                        <td>{r.score}</td>
                        <td className="small muted">{Object.entries(r.games).map(([g, n]) => `${GAME_NAMES[g] || g}${n > 1 ? ` ${n}` : ""}`).join(", ")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {t.notYet.length > 0 && <p className="small muted" style={{ marginTop: 10 }}><strong>Not yet this week:</strong> {t.notYet.join(", ")}</p>}
              {t.losing.length > 0 && <p className="small" style={{ marginTop: 8 }}><strong>Losing points:</strong> {t.losing.slice(0, 3).map((l) => `${l.label} (${l.rounds} of ${l.of})`).join(" · ")}</p>}
              {t.trend.some((w) => w.rounds > 0) && (
                <div className="ptrend" title="Rounds per week, last 8 weeks">
                  {t.trend.map((w) => <i key={w.week} style={{ height: `${Math.max(3, Math.round((w.rounds / maxTrend) * 36))}px` }} className={w.rounds ? "on" : ""} title={`Week of ${fmtDate(w.week)}: ${w.rounds} rounds, ${w.played} played`} />)}
                  <span className="small faint">rounds by week</span>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
