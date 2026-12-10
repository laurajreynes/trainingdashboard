import Link from "next/link";
import { fmtDate, today } from "@/lib/fmt";
import { saveStoreCard, addCardFinding, removeCardFinding } from "@/app/actions";
import type { StoreCard } from "@/lib/storecards";

type Row = { key: string; name: string; href: string; card: StoreCard };

/** Home, top: one card per store, same five parts every time. Findings keep the whole running list. */
export function StoreCards({ rows, editor }: { rows: Row[]; editor: boolean }) {
  const shown = editor ? rows : rows.filter((r) => r.card.sentence || r.card.findings.length);
  if (!shown.length) return null;
  return (
    <section className="storecards" data-keep>
      {shown.map(({ key, name, href, card: c }) => {
        const top = c.findings.slice(0, 3), rest = c.findings.slice(3);
        return (
          <article key={key} className="scard" id={`card-${key}`}>
            <div className="sc1"><Link href={href}>{name}</Link><span>{c.owner}</span></div>
            {c.sentence && <p className="sc2">{c.sentence}</p>}
            {c.number && (
              <div className="sc3"><b>{c.number}</b><span>{c.numberLabel}{c.numberSub && <em>{c.numberSub}</em>}</span></div>
            )}
            <div>
              <span className="sclbl">What we found</span>
              {c.findings.length ? (
                <>
                  <ul className="sc4">{top.map((f, i) => <FindingLine key={i} f={f} i={i} card={key} editor={editor} />)}</ul>
                  {rest.length > 0 && (
                    <details className="scmore">
                      <summary>All {c.findings.length} findings</summary>
                      <ul className="sc4">{rest.map((f, i) => <FindingLine key={i} f={f} i={i + 3} card={key} editor={editor} />)}</ul>
                    </details>
                  )}
                </>
              ) : <p className="small faint" style={{ margin: 0 }}>Nothing yet</p>}
            </div>
            {c.next && <div className="sc5"><span className="sclbl">Laura&apos;s next move</span>{c.next}</div>}
            {editor && (
              <details className="scedit">
                <summary>Edit</summary>
                <form action={addCardFinding} className="scform">
                  <input type="hidden" name="card" value={key} />
                  <input type="date" name="date" defaultValue={today()} />
                  <input type="text" name="text" placeholder="Add a finding" required />
                  <button type="submit" className="btn">Add</button>
                </form>
                <form action={saveStoreCard} className="scform col">
                  <input type="hidden" name="card" value={key} />
                  <label>Owner<input type="text" name="owner" defaultValue={c.owner} /></label>
                  <label>Sentence for the month<input type="text" name="sentence" defaultValue={c.sentence} /></label>
                  <label>Number to watch<input type="text" name="number" defaultValue={c.number} placeholder="0 of 14" /></label>
                  <label>What it counts<input type="text" name="numberLabel" defaultValue={c.numberLabel} /></label>
                  <label>When, compared to<input type="text" name="numberSub" defaultValue={c.numberSub} /></label>
                  <label>Next move<input type="text" name="next" defaultValue={c.next} /></label>
                  <button type="submit" className="btn">Save</button>
                </form>
              </details>
            )}
          </article>
        );
      })}
    </section>
  );
}

function FindingLine({ f, i, card, editor }: { f: { date: string; text: string }; i: number; card: string; editor: boolean }) {
  return (
    <li>
      {f.date && <span className="scdate">{fmtDate(f.date)}</span>}{f.text}
      {editor && (
        <form action={removeCardFinding} className="scx">
          <input type="hidden" name="card" value={card} /><input type="hidden" name="index" value={i} />
          <button type="submit" title="Remove this finding" aria-label="Remove this finding">×</button>
        </form>
      )}
    </li>
  );
}
