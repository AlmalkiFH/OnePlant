/* OnePlant · the engineer's day: what the plant is doing, which plans clash, and what needs a person, grouped by equipment */

/* every window that takes equipment out, depends on it, or brings an ignition source beside it */
function windows() {
  const w = EVENTS.filter(v => v.lane === 'plant').map(v => ({kind:'plan', ...v}));
  REG.filter(e => isOpen(e)).forEach(e => {
    if (isByp(e)) w.push({id:e.id, entry:e.id, kind:'byp', t:`${e.tag} bypass`, short:`the ${e.tag} bypass`, s:e.start, e:stat(e) === 'Overdue' ? Math.max(Date.now(), bypEnd(e)) : stat(e) === 'Held under RA' ? heldBy(e).validTo : bypEnd(e), tags:[e.tag], takes:[e.tag, ...bypFns(e)], st:stat(e), tent:e.status === 'Pending approval'});
    else if (/Task|Temporary operation/.test(e.kind) && e.validTo > Date.now() && e.validTo - e.start < 21 * DAY) w.push({id:e.id, entry:e.id, kind:'work', t:e.title, short:/hot work/i.test(e.title) ? 'hot work' : e.title, s:e.start, e:e.validTo, tags:[e.tag], hot:/hot work/i.test(e.title) ? [e.tag] : [], st:stat(e)});
  });
  return w.sort((a, b) => a.s - b.s);
}
/* a clash: one window needs what another takes out, or fills equipment beside open hot work */
function clashes(ws = windows()) {
  const out = [];
  ws.filter(a => a.needs).forEach(a => ws.forEach(b => { if (a.id === b.id) return; const from = Math.max(a.s, b.s), to = Math.min(a.e, b.e); if (to <= from || to < Date.now()) return;
    const hit = (b.takes || []).filter(t => a.needs.includes(t)), hot = (b.hot || []).filter(t => a.needs.includes(t));
    if (!hit.length && !hot.length) return;
    const what = hit.find(t => N.get(t) && N.get(t).type === 'fn') || hit[0] || hot[0];
    const c = {id:a.id + '|' + b.id, a, b, what, from, to, kind:hit.length ? 'out' : 'hot', tag:anchor(what)};
    c.say = hit.length ? `${a.short} needs ${what}, and ${b.short} ${b.tent || b.plan ? 'would have' : 'has'} it out until ${whenT(b.e)}` : `Hot work is open beside ${what} while ${a.short[0].toLowerCase() + a.short.slice(1)} runs`;
    c.rule = ruleLine(c); out.push(c); }));
  return out.sort((x, y) => x.from - y.from);
}
/* what the governing procedure says about this kind of clash, found in its own text */
function ruleLine(c) {
  const want = c.kind === 'hot' ? /hot work/i : c.b.kind === 'byp' ? /bypassed/i : new RegExp((c.a.t.match(/carrier|receipt|loading/i) || ['zzz'])[0], 'i');
  for (const id of [c.a.ref, c.b.ref]) { const x = REC[id]; if (!x || !x.sec) continue; for (const [, t] of x.sec) { const q = t.split(/\n|(?<=\.) /).map(z => z.replace(/^\d+\.\s*/, '').trim()).find(z => want.test(z) && /stop|no |stand|must|only|may/i.test(z)); if (q) return {id, q}; } }
  return null;
}

/* the piece of equipment a thing belongs to: an instrument to what it measures, a trip to what starts it, a line to what it feeds */
function anchor(id) {
  if (PLOTI[id]) return PLOTI[id].on || id;
  const n = N.get(id); if (!n) return id;
  if (n.type === 'fn') { const i = ADJ.get(id).filter(a => ['initiates','initiated by'].includes(a.e.rel)).map(a => a.to).find(x => PLOTI[x]); if (i) return anchor(i); }
  const eq = near(id).find(x => PLOTI[x] && !PLOTI[x].on); return n.type === 'eq' && !PLOTI[id] ? eq || id : eq || id;
}

/* everything that asks for a person, from every system */
const whenT = t => dayWord(t) === 'today' ? fH(t) : dayWord(t) + ' ' + fH(t);
const DONE = new Set();                      // set aside by the viewer, this visit
function signals() {
  const now = Date.now(), out = [], add = (at, w, say, src, go, due = null) => { const soon = due ? (due - now < 6 * HOUR ? 2 : due - now < DAY ? 1 : 0) : 0; out.push({key:go.join(':'), at, tag:anchor(at), w:w + soon, say, src, go, due}); };
  clashes().forEach(c => add(c.what, 5, c.say, 'cal', ['clash', c.id], c.from));
  REG.filter(isOpen).forEach(e => { const s = stat(e);
    if (s === 'Overdue') add(e.tag, 7, `${e.tag} is still bypassed past its approved window`, 'byp', ['entry', e.id], bypEnd(e));
    else if (s === 'Expired') add(e.tag, 3.6, `${e.id} expired on ${fL(e.validTo)}: ${e.title[0].toLowerCase() + e.title.slice(1)}`, 'reg', ['entry', e.id]);
    else if (e.status === 'Pending approval') add(e.tag, 3 + CATS.indexOf(rcat(e)) * .7, isByp(e) ? `Bypass of ${e.tag} waits for approval` : `${e.title} waits for approval`, isByp(e) ? 'byp' : 'reg', ['entry', e.id], isByp(e) ? e.start : null);
    const lost = isRA(e) && ctlOut(e).find(o => REG.some(b => b.id === o.ref)); if (lost) { const b = REG.find(q => q.id === lost.ref); add(e.tag, 4.6, `${e.id} counts on ${lost.c}, and the ${b.tag} bypass ${inForce(b) ? 'has it out' : 'would take it out'} ${b.start > now ? 'from ' + whenT(b.start) : 'now'}`, 'reg', ['entry', e.id], b.start > now ? b.start : null); }
    if (inForce(e) && s !== 'Overdue') add(e.tag, 2.2, `${e.tag} is bypassed until ${whenT(bypEnd(e))}`, 'byp', ['entry', e.id], bypEnd(e)); });
  MAIL.filter(m => m.need && !m.done).forEach(m => { if (m.tags[0]) add(m.tags[0], 3, `${m.from} asks: ${m.s}`, 'mail', ['mail', m.id]); });
  F.filter(f => f.p < 3).forEach(f => { const at = f.nodes.find(x => PLOTI[x]) || f.nodes.find(x => N.get(x).type !== 'doc') || f.nodes[0]; add(at, f.p === 1 ? 2.6 : .9, f.say, 'graph', ['find', f.id]); });
  return out.filter(s => !DONE.has(s.key));
}
/* one row per piece of equipment, the most pressing first */
function needs() {
  const g = new Map(); signals().forEach(s => { if (!g.has(s.tag)) g.set(s.tag, []); g.get(s.tag).push(s); });
  return [...g.entries()].map(([tag, sig]) => { sig.sort((a, b) => b.w - a.w); const w = sig.reduce((t, s, i) => t + s.w / (1 + i * .8), 0), due = sig.map(s => s.due).filter(d => d && d > Date.now()).sort((a, b) => a - b)[0] || null; return {tag, sig, w, head:sig[0], due}; }).filter(x => x.head.w >= 2).sort((a, b) => b.w - a.w);
}
const SIGSRC = {cal:'schedule', byp:'bypass log', reg:'risk register', mail:'email', graph:'plant data'};
const srcLine = sig => { const by = {}; sig.forEach(s => by[s.src] = (by[s.src] || 0) + 1); return cap(Object.entries(by).map(([k, n]) => k === 'mail' ? plural(n, 'email') : k === 'cal' ? plural(n, 'clash', 'clashes') : k === 'graph' ? plural(n, 'finding') : k === 'byp' ? (n > 1 ? n + ' bypasses' : 'bypass') : (n > 1 ? n + ' risk assessments' : 'risk assessment')).join(', ')); };
const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
function hello(g = needs(), c = clashes()) {
  const n = g.length; return `${greet()}${MYNAME ? ', ' + MYNAME : ''}. ${n ? `${NUMW[n] || n} thing${n === 1 ? ' needs' : 's need'} you${c.length ? `, and ${c.length === 1 ? 'one plan clashes' : (NUMW[c.length] || c.length).toLowerCase() + ' plans clash'}` : ''}.` : 'Nothing needs you right now.'}`;
}
let MYNAME = '';
/* today's list: what is on now and still to come, then tomorrow if the day is nearly over */
function agenda(max = 7) {
  const now = Date.now(), all = [...EVENTS, ...windows().filter(w => w.kind === 'byp')].filter(v => v.e > now - 10 * 6e4 && !(v.lane !== 'me' && v.s < now - DAY)).sort((a, b) => a.s - b.s);
  const end = at(1, 0), t = all.filter(v => v.s < end), rest = all.filter(v => v.s >= end); return [...t, ...rest].slice(0, Math.max(max, 1));
}
