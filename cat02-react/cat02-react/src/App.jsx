import { useEffect, useState } from "react";
import D from "./data.json";
import ofl from "./fonts/OFL.txt?raw";

const { CH, NOTES, ORDER, X } = D;
const SUBS = ["Physics", "Chemistry", "Botany", "Zoology"];
const LEVELS = ["", "Very likely", "Likely", "Possible"];
const chap = (n) => CH.find((c) => c[1] === n);

function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? initial; } catch { return initial; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }, [key, value]);
  return [value, setValue];
}

function Hl({ text, terms }) {
  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return text.split(new RegExp(`(${escaped.join("|")})`, "gi"))
    .map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

function Table({ rows, head }) {
  return (
    <div className="wrap"><table><tbody>
      {head && <tr>{head.map((h) => <th key={h}>{h}</th>)}</tr>}
      {rows.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j}>{v}</td>)}</tr>)}
    </tbody></table></div>
  );
}

function Flip({ q, a, tag }) {
  const [on, setOn] = useState(false);
  return (
    <button className={`card flip${on ? " on" : ""}`} onClick={() => setOn(!on)}>
      {tag && <small>{tag}</small>}{q}<span className="a">{a}</span>
    </button>
  );
}

function Formula({ label, value, blurred }) {
  const [cover, setCover] = useState(blurred);
  useEffect(() => setCover(blurred), [blurred]);
  return (
    <button className={`card f${cover ? " cover" : ""}`} onClick={() => setCover(!cover)}>
      <small>{label}</small><b>{value}</b>
    </button>
  );
}

const Trap = ({ t }) => <div className="card trap"><p><b>{t[0]}</b></p><p>{t[1]}</p></div>;

function parse(lines) {
  const out = { secs: [], quick: [], ref: "", practice: "" };
  let sec = null;
  for (const l of lines) {
    if (!l.trim()) continue;
    if (l.startsWith("R: ")) out.ref = l.slice(3);
    else if (l.startsWith("B: ")) out.practice = l.slice(3);
    else if (l.startsWith("Q: ")) out.quick.push(l.slice(3).split(" | "));
    else if (l.startsWith("## ")) out.secs.push((sec = { title: l.slice(3), blocks: [] }));
    else if (l.startsWith("- ")) {
      const last = sec.blocks[sec.blocks.length - 1];
      if (Array.isArray(last)) last.push(l.slice(2));
      else sec.blocks.push([l.slice(2)]);
    } else sec.blocks.push(l);
  }
  return out;
}

const programme = [
  ["Now to 3:00 AM", "1–2: Body Fluids, Excretion. Then sleep."],
  ["9:30", "Wake, eat, water"],
  ["10:00–11:10", "3–9: rest of Biology"],
  ["11:10–12:10", "10–15: Chemistry"],
  ["12:10–1:10", "16–21: Physics"],
  ["1:10–1:30", "Revise tab: mistakes, then Very likely"],
  ["1:30", "Stop. Eat, pack, leave."],
];

function Score() {
  const subs = ["Biology", "Chemistry", "Physics"];
  const [v, setV] = useState({});
  const total = subs.reduce((t, s) => t + 4 * (+v[s + "r"] || 0) - (+v[s + "w"] || 0), 0);
  const input = (k) => (
    <input type="number" min="0" inputMode="numeric" aria-label={k}
      value={v[k] ?? ""} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
  );
  return (
    <div className="card wrap">
      <table><tbody>
        <tr><th>Subject</th><th>Right</th><th>Wrong</th></tr>
        {subs.map((s) => <tr key={s}><td>{s}</td><td>{input(s + "r")}</td><td>{input(s + "w")}</td></tr>)}
      </tbody></table>
      <p>Score: {total} / 720. {total >= 415 ? "At or above 415." : `${415 - total} short of 415.`}</p>
    </div>
  );
}

function Home({ cur, done, open }) {
  const [find, setFind] = useState("");
  const k = find.trim().toLowerCase();
  const hits = k.length < 3 ? [] : ORDER.flatMap((n) => [
    ...NOTES[n].filter((l) => !/^[RB]: /.test(l)),
    ...chap(n)[3],
    ...X[n].F.map((f) => f.join(": ")),
    ...X[n].T.flatMap((t) => t[1].map((r) => r.join(", "))),
  ].filter((l) => l.toLowerCase().includes(k)).slice(0, 2)
    .map((l) => [n, l.replace(/^(- |## |Q: )/, "")])).slice(0, 12);
  const count = ORDER.filter((n) => done[n]).length;
  return (
    <section>
      <p>{count} of {ORDER.length} chapters done</p>
      <div className="prog"><i style={{ width: `${(100 * count) / ORDER.length}%` }} /></div>
      <div className="row"><button onClick={() => open(cur)}>Continue: {cur}</button></div>
      <input type="search" value={find} onChange={(e) => setFind(e.target.value)}
        placeholder="Search all notes, e.g. troponin" aria-label="Search all notes" />
      {hits.map(([n, l], i) => (
        <button key={i} className="card flip" onClick={() => open(n)}><small>{n}</small>{l}</button>
      ))}
      {k.length >= 3 && !hits.length && <p className="m">No match.</p>}
      <h3>Study programme</h3>
      <Table head={["Time", "Chapters"]} rows={programme} />
      <p className="m">About 10 minutes a chapter. Short on time: read Formulas and Mistakes only.</p>
      {SUBS.map((s) => (
        <div key={s}>
          <h3>{s}</h3>
          <div className="grid">
            {ORDER.map((n, i) => chap(n)[0] === s && (
              <button key={n} aria-pressed={!!done[n]} onClick={() => open(n)}>
                {i + 1}. {n}{done[n] ? " ✓" : ""}
              </button>
            ))}
          </div>
        </div>
      ))}
      <h3>Target</h3>
      <Table head={["Subject", "Target", "One route"]} rows={[
        ["Biology (360)", "280", "74 right, 16 wrong"],
        ["Chemistry (180)", "100", "28 right, 12 wrong"],
        ["Physics (180)", "80", "23 right, 12 wrong"],
      ]} />
      <p className="m">Total 460. Assumes 45 questions each in Physics, Chemistry, Botany and Zoology, +4 and −1. Check the paper.</p>
      <h3>In the hall</h3>
      <div className="card"><ul>
        <li>Biology about 50 min, Chemistry 50, Physics 60, last 20 for marked questions and the OMR.</li>
        <li>One minute stuck: mark it and move.</li>
        <li><mark>Two options ruled out: attempt. None ruled out: leave it.</mark></li>
        <li>Mind blank: breathe out slowly five times, then do one easy Biology question.</li>
      </ul></div>
      <h3>Score calculator</h3>
      <Score />
      <details className="sec"><summary>Font licence</summary><pre>{ofl}</pre></details>
    </section>
  );
}

const go = (id) => document.getElementById(id).scrollIntoView({ behavior: "smooth" });

function Read({ name, done, setDone, weak, setWeak, open }) {
  const [blur, setBlur] = useState(false);
  const [topics, setTopics] = useState(true);
  const c = chap(name), x = X[name], p = parse(NOTES[name]), i = ORDER.indexOf(name);
  const label = c[0] === "Physics" || c[0] === "Chemistry" ? "Formulas" : "Key lines";
  const hl = (t) => <Hl text={t} terms={x.H} />;
  return (
    <section>
      <select value={name} onChange={(e) => open(e.target.value)} aria-label="Chapter">
        {ORDER.map((n, j) => <option key={n} value={n}>{done[n] ? "✓ " : ""}{j + 1}. {n}</option>)}
      </select>
      <p className="m">{c[0]} · chapter {i + 1} of {ORDER.length}</p>
      <h2>{name}</h2>
      <p>{hl(c[2])}</p>
      <p className="m">Textbook: {p.ref}<br />Later practice: {p.practice}</p>
      <div className="row">
        {[["sf", label], ["sn", "Notes"], ["st", "Tables"], ["sm", "Mistakes"], ["sq", "Test"]]
          .map(([id, t]) => <button key={id} onClick={() => go(id)}>{t}</button>)}
      </div>

      <h3 id="sf">{label}</h3>
      <div className="row"><button onClick={() => setBlur(!blur)}>{blur ? "Show all" : "Blur all"}</button></div>
      {x.F.map(([l, v]) => <Formula key={l} label={l} value={v} blurred={blur} />)}

      <h3 id="sn">Notes</h3>
      <div className="card"><b>Must remember</b><ul>{c[3].map((v) => <li key={v}>{hl(v)}</li>)}</ul></div>
      <div className="row"><button onClick={() => setTopics(!topics)}>{topics ? "Close" : "Open"} all topics</button></div>
      {p.secs.map((s, j) => (
        <details className="sec" key={`${s.title}-${topics}`} open={topics}>
          <summary>{j + 1}. {s.title}</summary>
          {s.blocks.map((b, n) => Array.isArray(b)
            ? <ul key={n}>{b.map((v) => <li key={v}>{hl(v)}</li>)}</ul>
            : <p key={n}>{hl(b)}</p>)}
        </details>
      ))}

      <h3 id="st">Tables</h3>
      {x.T.map(([title, rows]) => (
        <div key={title}><p><b>{title}</b></p><Table head={rows[0]} rows={rows.slice(1)} /></div>
      ))}

      <h3 id="sm">Mistakes to avoid</h3>
      {c[4].map((t) => <Trap key={t[0]} t={t} />)}

      <h3 id="sq">Test yourself</h3>
      <p className="m">Answer first, then tap.</p>
      {p.quick.map(([q, a]) => <Flip key={q} q={q} a={a} tag="Quick check" />)}
      {c[5].map((q) => <Flip key={q[2]} q={q[2]} a={q[3]} tag={LEVELS[q[0]]} />)}

      <div className="row">
        <button aria-pressed={!!weak[name]} onClick={() => setWeak({ ...weak, [name]: !weak[name] })}>Needs another look</button>
        <button aria-pressed={!!done[name]} onClick={() => setDone({ ...done, [name]: !done[name] })}>{done[name] ? "Done ✓" : "Mark done"}</button>
      </div>
      <div className="row top">
        <button onClick={() => open(ORDER[(i + ORDER.length - 1) % ORDER.length])}>Previous</button>
        <button onClick={() => open(ORDER[(i + 1) % ORDER.length])}>Next chapter</button>
      </div>
    </section>
  );
}

function Formulas() {
  const [filter, setFilter] = useState("");
  const k = filter.toLowerCase();
  const list = ORDER.map((n) => [n, X[n].F.filter((f) => !k || `${n} ${f.join(" ")}`.toLowerCase().includes(k))])
    .filter(([, f]) => f.length);
  return (
    <section>
      <h2>Formula and key-line sheet</h2>
      <p className="m">Tap a card to blur it, say it aloud, tap again to check.</p>
      <input type="search" value={filter} onChange={(e) => setFilter(e.target.value)}
        placeholder="Filter, e.g. pH or root" aria-label="Filter formulas" />
      {list.map(([n, f]) => (
        <div key={n}><h3>{n}</h3>{f.map(([l, v]) => <Formula key={l} label={l} value={v} />)}</div>
      ))}
      {!list.length && <p>No match. Try a shorter word.</p>}
    </section>
  );
}

function Revise({ weak, open }) {
  const [mode, setMode] = useState("q");
  const [level, setLevel] = useState(1);
  const pill = (value, current, set, text) => (
    <button key={value} aria-pressed={value === current} onClick={() => set(value)}>{text}</button>
  );
  const marked = ORDER.filter((n) => weak[n]);
  return (
    <section>
      <h2>Revise</h2>
      <div className="row">
        {pill("q", mode, setMode, "Likely questions")}
        {pill("m", mode, setMode, "Mistakes")}
        {pill("w", mode, setMode, "My weak chapters")}
      </div>
      {mode === "q" && <>
        <div className="row">{[1, 2, 3].map((l) => pill(l, level, setLevel, LEVELS[l]))}</div>
        <p className="m">Tap to reveal. Likelihood is a judgement about NEET-style tests, not data from PW papers.</p>
      </>}
      {mode === "w" && (marked.length
        ? marked.map((n) => <button key={n} className="card flip" onClick={() => open(n)}>{n}</button>)
        : <p>None yet. Use the button at the end of a chapter.</p>)}
      {mode !== "w" && ORDER.map((n) => {
        const c = chap(n);
        const items = mode === "q"
          ? c[5].filter((q) => q[0] === level).map((q) => <Flip key={q[2]} q={q[2]} a={q[3]} tag={q[1] === "C" ? "Concept" : "Application"} />)
          : c[4].map((t) => <Trap key={t[0]} t={t} />);
        return items.length ? <div key={n}><h3>{n}</h3>{items}</div> : null;
      })}
    </section>
  );
}

export default function App() {
  const [tab, setTab] = useState("home");
  const [done, setDone] = useStored("cat02done", {});
  const [weak, setWeak] = useStored("cat02again", {});
  const [size, setSize] = useStored("cat02size", 17);
  const [stored, setCur] = useStored("cat02cur", ORDER[0]);
  const cur = ORDER.includes(stored) ? stored : ORDER[0];
  useEffect(() => document.documentElement.style.setProperty("--fs", `${size}px`), [size]);
  const open = (name) => { setCur(name); setTab("read"); window.scrollTo(0, 0); };
  return (
    <>
      <main>
        <div className="row top">
          <h1>CAT-02 game plan</h1>
          <div className="row">
            <button aria-label="Smaller text" onClick={() => setSize(Math.max(14, size - 1))}>A−</button>
            <button aria-label="Bigger text" onClick={() => setSize(Math.min(22, size + 1))}>A+</button>
          </div>
        </div>
        <p className="m">11th NEET, Phase 2. Sunday 27 December, 2:30 PM.</p>
        {tab === "home" && <Home cur={cur} done={done} open={open} />}
        {tab === "read" && <Read key={cur} name={cur} done={done} setDone={setDone} weak={weak} setWeak={setWeak} open={open} />}
        {tab === "form" && <Formulas />}
        {tab === "rev" && <Revise weak={weak} open={open} />}
      </main>
      <nav id="bar" aria-label="Sections">
        {[["home", "Home"], ["read", "Read"], ["form", "Formulas"], ["rev", "Revise"]].map(([id, t]) => (
          <button key={id} aria-pressed={tab === id} onClick={() => { setTab(id); window.scrollTo(0, 0); }}>{t}</button>
        ))}
      </nav>
    </>
  );
}
