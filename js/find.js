/* OnePlant · one search over every source: documents, email, schedule, historian, maintenance, risk and equipment.
   Works on its own. Where Claude is available it also writes an answer from what the search found, with numbered sources. */

const STOP = new Set('a an the of is are was were be been do does did how why what when where which who whom in on at to for and or with by from it its this that these those i we you me my our us can could should would will may might any some there here about into than then so as if keep keeps show find list give tell get got has have had please need needs want going there s t'.split(' '));
const stem = w => { if (/\d/.test(w) || w.length < 4) return w; let x = w.replace(/ies$/, 'y').replace(/([^su])s$/, '$1'); if (x.length > 5) x = x.replace(/(?:ing|ed)$/, '').replace(/([bdgklmnprt])\1$/, '$1'); return x.replace(/e$/, ''); };
const words = s => (String(s).toLowerCase().match(/[a-z]{1,5}-\d{3,4}[a-z]?|\d{2}-[a-z0-9]{2,3}-\d{4}|\d+(?:[.,]\d+)?|[a-z]+\d+[a-z]*|[a-z]+/g) || []).map(w => /\d/.test(w) ? w.replace(/[^a-z0-9.]/g, '') : stem(w));
const SYN = {cw:'cooling water', cool:'cw', bog:'boil off', psv:'relief', relief:'psv', hx:'exchanger condenser', exchanger:'condenser', condenser:'exchanger', draw:'pid', pid:'drawing', procedur:'sop', sop:'procedure', ship:'carrier loading berth', carrier:'ship loading cargo', vessel:'carrier', boat:'carrier', cargo:'carrier loading', trip:'shutdown', shutdown:'trip', overrid:'bypass', inhibit:'bypass', bypass:'inhibit', overdu:'late', late:'overdue', furnac:'heater f1001', heater:'furnace f1001', compressor:'k1202a k1202b k1003', sphere:'tk1401 tk1402', purity:'certificate propylene', lab:'certificate', dirty:'fouling', foul:'deposit cleaning', clean:'fouling hydrojet', turnaround:'scope', handover:'shift', flar:'flare', inspect:'inspection', leak:'release', gas:'release', alarm:'limit', setpoint:'alarm trip', spare:'order valve', part:'order', deliver:'ship expected', approv:'approval', emergency:'muster', long:'longest hour limit', maximum:'limit most', max:'limit most', rate:'m3', who:'approval', permit:'hot work'};

let IDX = [], AVG = 1, DF = new Map();
const recBody = x => [x.b, x.sec && x.sec.map(q => q[0] + ': ' + q[1]).join('\n'), x.f && Object.entries(x.f).map(q => q.join(': ')).join('. '), x.ocr && x.ocr.map(o => o[0] + ': ' + o[1]).join('. '), x.acts && x.acts.map(a => `${a[0]} ${a[1]}. ${a[2]}`).join('. '), x.lopa && [x.lopa.fd, x.lopa.cd, ...x.lopa.ipl.map(i => i[1])].filter(Boolean).join('. '), x.st].filter(Boolean).join('\n');
function buildIndex() {
  IDX = [];
  const put = o => { const w = new Map(), t = words(o.t), g = o.tags.flatMap(q => words(q)), b = words(o.b || ''), k0 = words((o.sub || '') + ' ' + (SRC[o.s] ? SRC[o.s].n : '')); [[t, 3], [g, 1.6], [k0, 1.2], [b, 1]].forEach(([l, k]) => l.forEach(x => w.set(x, (w.get(x) || 0) + k))); o.w = w; o.len = t.length * 2 + b.length + 6; IDX.push(o); };
  const linked = id => ADJ.has(id) ? ADJ.get(id).filter(a => a.out && PLANTTYPE.has(N.get(a.to).type)).map(a => a.to) : [];
  RECS.filter(x => !REG.some(e => e.id === x.id)).forEach(x => { const pi = x.s === 'pi', ser = pi && Object.keys(SER).find(k => SER[k].rec === x.id); put({id:x.id, kind:KOF(x), s:x.s, sub:x.k, t:x.t, b:recBody(x), d:x.d ? dt(x.d) : null, tags:[...new Set([...x.as, ...linked(x.id)])], st:x.st, ser}); });
  Object.entries(SER).filter(([, v]) => !v.rec).forEach(([k, v]) => put({id:'TR-' + k, kind:'pi', s:'pi', sub:'PI tag', t:`${v.tag} · ${v.n}`, b:v.lim.map(l => `${l[1]} ${l[0]} ${v.u}`).join('. '), d:null, tags:[...N.values()].filter(n => n.ser === k).map(n => n.id), ser:k}));
  MAIL.forEach(m => put({id:m.id, kind:'mail', s:'mail', sub:'Email', t:m.s, b:`${m.from}, ${m.role}. ${m.b}`, d:m.t, tags:m.tags, who:m.from}));
  EVENTS.forEach(v => put({id:v.id, kind:'cal', s:'cal', sub:v.lane === 'me' ? 'Meeting' : 'Plant activity', t:v.t, b:[v.where, v.who, v.plan].filter(Boolean).join('. '), d:v.s, tags:v.tags || []}));
  REG.forEach(e => put({id:e.id, kind:'risk', s:isByp(e) ? 'byp' : 'reg', sub:isByp(e) ? 'Critical bypass' : 'Risk assessment', t:e.title, b:[e.desc, e.reason, e.kind, ...(e.hazards || []), ...(e.controls || []), ...(e.extra || []), ...(e.measures || []), rcat(e), stat(e), REC[e.id] && recBody(REC[e.id])].filter(Boolean).join('. '), d:e.created, tags:[e.tag, ...(isByp(e) ? bypFns(e) : [])], st:stat(e), entry:e}));
  LIB.forEach(x => put({id:x.id, kind:'doc', s:'doc', sub:x.type || 'Imported file', t:x.title, b:[x.summary, (x.values || []).map(v => `${v.name}: ${v.value} ${v.unit || ''}`).join('. '), (x.actions || []).map(a => a.what).join('. '), x.text].filter(Boolean).join('\n'), d:x.at, tags:x.tags || [], lib:x}));
  N.forEach(n => { if (!PLANTTYPE.has(n.type) || n.rec || n.type === 'ghost') return; put({id:n.id, kind:'tag', s:'spf', sub:TYPE[n.type], t:n.id, b:`${n.name || ''}. ${n.desc || ''}. ${n.alias.join(' ')}`, d:null, tags:[n.id]}); });
  DF = new Map(); IDX.forEach(o => o.w.forEach((_, k) => DF.set(k, (DF.get(k) || 0) + 1))); AVG = IDX.reduce((t, o) => t + o.len, 0) / IDX.length;
}
let LIB = [];                               // files people have added (see files.js)

/* equipment named in a query, in any system's spelling: E-1203, e1203, 12FI1203.PV, MT1-A12-BOG-E1203, or just 1203 */
function queryTags(q) {
  const out = new Set(tagsIn(q.toUpperCase()));
  (q.match(/[A-Za-z0-9][A-Za-z0-9.\-]*/g) || []).forEach(w => { const k = nrm(w); if (!/\d{3}/.test(k)) return; const a = ALIAS.get(k); if (a) out.add(a); else if (/^\d{4}[A-Z]?$/.test(k)) [...PLOT.map(p => p.id)].filter(id => nrm(id).replace(/^[A-Z]+/, '').startsWith(k)).forEach(id => out.add(id)); });
  return [...out];
}
/* the search. Returns hits, best first, each with the sentence that matched and any warning the graph has about it */
let DIRTY = true; const reindex = () => { DIRTY = true; };
function search(q, {kind = 'all', max = 60} = {}) {
  if (DIRTY) { buildIndex(); DIRTY = false; }
  const qs = [...new Set((q.toLowerCase().match(/[a-z]{1,5}-\d{3,4}[a-z]?|\d{2}-[a-z0-9]{2,3}-\d{4}|\d+(?:[.,]\d+)?|[a-z]+\d+[a-z]*|[a-z]+/g) || []).filter(w => !STOP.has(w)))];
  const terms = new Map(); qs.forEach(w => { const k = /\d/.test(w) ? w.replace(/[^a-z0-9.]/g, '') : stem(w); terms.set(k, 1); });
  const base = [...terms.keys()]; base.forEach(k => (SYN[k] || '').split(' ').filter(Boolean).forEach(x => { const z = stem(x); if (!terms.has(z)) terms.set(z, .38); }));
  const qt = queryTags(q), tagset = new Set(qt); if (!terms.size && !qt.length) return {hits:[], terms:[], tags:[]};
  const n = IDX.length, hint = {mail:/\b(e?mails?|inbox|wrote|asked)\b/i, cal:/\b(meetings?|schedule|calendar|when|today|tomorrow|week)\b/i, pi:/\b(trend|value|reading|now|flow|pressure|level|temperature)\b/i, sap:/\b(orders?|work ?orders?|maintenance|overdue|test|parts?)\b/i, risk:/\b(risk|bypass|assessment)\b/i};
  let hits = IDX.map(o => { let s = 0, m = 0;
    terms.forEach((w, k) => { const tf = o.w.get(k); if (!tf) return; const df = DF.get(k), idf = Math.log(1 + (n - df + .5) / (df + .5)); s += w * idf * (tf * 2.2) / (tf + 1.2 * (.4 + .6 * o.len / AVG)); if (w === 1) m++; });
    if (base.length) s *= .45 + .55 * m / base.length;
    if (tagset.has(o.id)) s += 26; else { const i = o.tags.findIndex(t => tagset.has(t)); if (i >= 0) s += i === 0 ? 5 : 2.4; }
    if (!s) return null;
    if (hint[o.kind] && hint[o.kind].test(q)) s *= 1.22; if (o.kind === 'tag' && !tagset.has(o.id)) s *= .55;
    if (o.d) s += .7 * Math.exp(-Math.abs(Date.now() - o.d) / (90 * DAY));
    if (/superseded/i.test(o.st || '')) s *= .6;
    return {...o, score:s}; }).filter(Boolean).sort((a, b) => b.score - a.score);
  const top = hits.length ? hits.find(h => h.kind !== 'tag') : null, cut = (top ? top.score : hits[0] ? hits[0].score : 0) * .2; hits = hits.filter(h => h.score >= cut || tagset.has(h.id));
  const count = {}; hits.slice(0, 90).forEach(h => count[h.kind] = (count[h.kind] || 0) + 1);
  const show = qs.concat(qt.map(t => t.toLowerCase()));
  if (kind !== 'all') hits = hits.filter(h => h.kind === kind);
  hits = hits.slice(0, max); hits.forEach(h => { h.snip = bestLine(h.b, terms); h.warn = warnOf(h.id); });
  return {hits, terms:show, keys:terms, tags:qt, count, total:Object.values(count).reduce((a, b) => a + b, 0)};
}
const lines = t => String(t || '').split(/\n+|(?<=[.?!]) (?=[A-Z0-9])/).map(x => x.trim()).filter(x => x.length > 2);
function bestLine(b, terms) { let best = '', bs = 0; for (const l of lines(b)) { const w = new Set(words(l)); let s = 0; terms.forEach((k, t) => { if (w.has(t)) s += k * Math.log(1 + IDX.length / (DF.get(t) || 1)); }); s /= Math.sqrt(4 + w.size); if (s > bs) { bs = s; best = l; } } return best || lines(b)[0] || ''; }
/* what the graph knows about a document that a plain search would not say */
function warnOf(id) { const f = F.find(x => x.nodes[0] === id && ['stale','dangling','valid','oblig','assume','evidence'].includes(x.rule)); if (!f) return ''; const [, g, m] = f.nodes; if (f.rule === 'stale') return `Written before ${f.nodes[f.nodes.length - 1]}, which changed this equipment`; if (f.rule === 'dangling') return `${/SOP/.test(id) ? 'Tells you to use' : 'Counts on'} ${g}, which ${N.get(g).why === 'retired' ? 'was retired' + (m ? `; it is ${m} now` : '') : 'does not exist'}`; return f.rule === 'valid' ? 'Expired, and the condition it covers is still there' : f.rule === 'assume' ? cap(f.bad.join(', and ')) : f.rule === 'oblig' ? cap(f.t.replace(/^.* (is \d+ days overdue|due in \d+ days)$/, '$1').replace(/^is /, '')) : f.t.replace(id + ' ', ''); }

/* ------------------------------------------------------------ answers put together from the records, with no AI */
const cite = id => `[${id}]`;
function answerLocal(q, r) {
  const tag = r.tags.find(t => PLANTTYPE.has((N.get(t) || {}).type)) || null, low = q.toLowerCase();
  if (/\b(brief|my day|today|needs? me|what needs)\b/.test(low) && !tag) return briefText();
  if (/overdue|past due|late|due (for|next)|next tests?/.test(low)) return overdueText();
  if (tag && /\b(trip|tripp|stop)/.test(low) && tripsOn(tag).length) return whyText(tag);
  if (tag && /chang/.test(low)) { const c = trace(tag).changes.slice(0, 4); if (c.length) return {how:'records', text:`Changes within reach of ${tag} on the P&IDs, newest first:\n${c.map(n => `${fD(dt(n.d))}: ${n.name} ${n.rec ? cite(n.id) : cite(n.cp)}`).join('\n')}`}; }
  if (tag && r.terms.filter(t => !/\d/.test(t)).length === 0) return snapText(tag);
  const seen = new Set(), best = []; r.hits.filter(h => ['doc','mail','sap','risk'].includes(h.kind)).slice(0, 10).forEach(h => units(h).filter(l => l.split(' ').length > 2).forEach(l => { const w = new Set(words(l)); let s = 0; r.keys.forEach((k, t) => { if (w.has(t)) s += k * Math.log(1 + IDX.length / (DF.get(t) || 1)); }); if (s) best.push({l, id:h.id, s:s / Math.sqrt(14 + w.size) * (.35 + .65 * h.score / r.hits.find(z => z.kind !== 'tag').score)}); }));
  const out = []; best.sort((a, b) => b.s - a.s); for (const b of best) { if (b.s < best[0].s * .5 || seen.has(b.l) || out.filter(x => x.id === b.id).length > 1) continue; seen.add(b.l); out.push(b); if (out.length === 3) break; }
  return out.length ? {how:'passages', text:out.map(b => `${b.l.replace(/^\d+\.\s*/, '')} ${cite(b.id)}`).join('\n')} : null;
}
/* readable pieces of a record: a short section whole, a long one line by line */
function units(h) { const x = REC[h.id], out = []; if (x && x.sec) x.sec.forEach(([a, t]) => { if (t.length < 420) out.push(`${a}: ${t.replace(/\n/g, ' ')}`); else t.split('\n').forEach(l => out.push(l)); }); if (x) { if (x.b) out.push(...lines(x.b)); if (x.f) Object.entries(x.f).forEach(([k, v]) => out.push(`${k}: ${v}`)); if (x.ocr) x.ocr.forEach(o => out.push(`${o[0]}: ${o[1]}`)); return out; } return lines(h.b); }
const low1 = s => /^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;
const dot = s => /[.?!]$/.test(s) ? s : s + '.';
function briefText() {
  const g = needs().slice(0, 4), ev = agenda(6).filter(v => v.s > Date.now()).slice(0, 3);
  return {how:'records', text:[...g.map(x => `${x.tag}: ${dot(x.head.say)} ${cite(x.head.go[0] === 'clash' ? x.head.go[1].split('|')[1] : x.head.go[0] === 'find' ? F.find(f => f.id === x.head.go[1]).nodes[0] : x.head.go[1])}`), ev.length ? `Next: ${ev.map(v => `${dayWord(v.s) === 'today' ? '' : dayWord(v.s) + ' '}${fH(v.s)} ${v.t}`).join('; ')}.` : ''].filter(Boolean).join('\n')};
}
function overdueText() {
  const l = F.filter(f => f.rule === 'oblig').sort((a, b) => /overdue/.test(b.t) - /overdue/.test(a.t) || a.p - b.p), od = l.filter(f => /overdue/.test(f.t)), say = f => `${dot(f.t)}${f.why ? ' ' + dot(f.why.split('. ')[0]) : ''} ${cite(f.nodes[0])}`;
  return {how:'records', text:`${cap((NUMW[od.length] || od.length + '').toLowerCase())} tests are overdue.\n${od.map(f => '- ' + say(f)).join('\n')}${l.length > od.length ? `\nComing up: ${l.filter(f => !od.includes(f)).map(say).join(' ')}` : ''}`};
}
function snapText(tag) {
  const n = N.get(tag), eq = PLOTI[tag] && PLOTI[tag].on ? PLOTI[tag].on : tag, ser = seriesOf(tag).slice(0, 2), es = REG.filter(e => isOpen(e) && anchor(e.tag) === anchor(tag)), g = needs().find(x => x.tag === anchor(tag));
  const last = RECS.filter(x => x.as[0] === eq && /Order|Notification/.test(x.k)).sort((a, b) => dt(b.d) - dt(a.d))[0];
  return {how:'records', text:[`${tag} is the ${(n.name || TYPE[n.type]).replace(/^[A-Z][a-z]/, m => m.toLowerCase())}${n.st ? `, ${n.st.toLowerCase()}` : ''}. ${cite(tag)}`, ser.length ? `Right now: ${ser.map(k => `${SER[k].n} ${nowOf(k)}`).join('; ')}.` : '', g ? dot(g.head.say) : '', es.length ? `Open on the register: ${es.map(e => `${e.id} (${isByp(e) ? 'bypass, ' : rcat(e) + ', '}${stat(e).toLowerCase()}) ${cite(e.id)}`).join(', ')}.` : '', last ? `Last maintenance record: ${last.t}, ${fD(dt(last.d))} ${cite(last.id)}` : ''].filter(Boolean).join('\n')};
}
/* why a machine keeps tripping: walk the plant outwards from it and rank what is abnormal by distance */
function whyText(tag) {
  const t = trace(tag), tr = tripsOn(tag).sort((a, b) => dt(REC[a].d) - dt(REC[b].d)), top = t.sus.filter(s => s.f.some(f => ['limit','change'].includes(f.rule))).slice(0, 2), old = near(tag).filter(o => REC[o] && REC[o].k === 'RCA')[0];
  const said = new Set(), sig = top.flatMap(s => s.f.filter(f => ['limit','change'].includes(f.rule) && !said.has(f.id) && said.add(f.id)).map(f => `${f.say}. ${cite(f.recs[0] || s.id)}`)).slice(0, 3);
  const at = tr.map(o => S.tin[Math.round((dt(REC[o].d) - T0) / DAY)]).filter(Boolean), nowT = lastv('tin'), warm = at.length ? mean(at) - nowT : 0, onE = t.dist.has('E-1203');
  return {how:'records', text:[`${tag} tripped ${tr.length} times in the last 12 months, on ${tr.map(o => fDs(dt(REC[o].d))).join(', ')}. ${tr.map(cite).join(' ')}`, sig.length ? `Nearest abnormal signal on the P&IDs: ${sig.join(' ')}` : '', old ? `An earlier investigation found: ${low1(REC[old].f['Root cause'])}. ${cite(old)}` : '', onE && warm > 3 ? `It is quiet now because cooling water is ${num(nowT, 0)} °C; it averaged ${num(mean(at), 0)} °C on the trip days. Expect the trips back when the water warms up.` : ''].filter(Boolean).join('\n')};
}
/* the process signals that describe a tag */
function seriesOf(tag) { const n = N.get(tag); if (!n) return []; const own = n.ser ? [n.ser] : [], a = A[tag] ? A[tag].ser : [], nb = near(tag).filter(x => ['ins','calc'].includes(N.get(x).type)).map(x => N.get(x).ser).filter(Boolean), up = PLOTI[tag] && PLOTI[tag].on ? near(PLOTI[tag].on).map(x => N.get(x).ser).filter(Boolean) : []; return [...new Set([...own, ...a, ...nb, ...up])]; }

/* ------------------------------------------------------------ answers written by Claude, only from what was found */
let SAMPLE = null, asking = null;
const isQ = q => /\?\s*$/.test(q) || /^(why|what|when|how|which|who|where|can|could|should|is|are|does|do|did|brief|summari[sz]e|compare|draft|explain|list)\b/i.test(q.trim()) || q.trim().split(/\s+/).length > 5;
function askContext(q, r, extra = '') {
  const tags = r.tags.filter(t => N.has(t) && PLANTTYPE.has(N.get(t).type)).slice(0, 4), day = /today|brief|week|plan|schedule|clash|need/i.test(q);
  const pass = r.hits.filter(h => h.kind !== 'tag').slice(0, 14).map(h => `[${h.id}] ${h.sub}, ${SRC[h.s] ? SRC[h.s].n : h.s === 'reg' ? 'risk register' : 'bypass log'}${h.d ? ', ' + (h.kind === 'mail' || h.kind === 'cal' ? fT(h.d) : fD(h.d)) : ''}: ${h.t}. ${String(h.b).replace(/\s+/g, ' ').slice(0, 900)}${h.warn ? ' NOTE: ' + h.warn + '.' : ''}`);
  const facts = tags.map(t => { const n = N.get(t), ser = seriesOf(t); return `[${t}] ${n.name || ''}, ${TYPE[n.type]}, ${n.st || 'in service'}. ${ser.map(k => `${SER[k].n} (${SER[k].tag}) now ${nowOf(k)}${SER[k].lim.map(l => `; ${l[1]} ${l[0]}`).join('')}`).join('. ')}. Links: ${ADJ.get(t).slice(0, 26).map(a => `${a.out ? a.e.rel : relInv(a.e.rel)} ${a.to}`).join('; ')}`; });
  const fs = F.filter(f => f.nodes.some(x => tags.includes(x) || r.hits.slice(0, 14).some(h => h.id === x))).slice(0, 14).map(f => `${f.say} (${f.ev.map(e => (REC[e[0]] ? `[${e[0]}] ` : '') + e[1]).join(' / ')})`);
  const plan = day || tags.length ? `\n\nPLANT WINDOWS\n${windows().map(w => `[${w.id}] ${w.t}: ${fT(w.s)} to ${fT(w.e)}${w.tent || w.plan ? ' (not approved yet)' : ''}`).join('\n')}\nCLASHES\n${clashes().map(c => `${c.say}. [${c.a.id}] [${c.b.id}]${c.rule ? ` Procedure: “${c.rule.q}” [${c.rule.id}]` : ''}`).join('\n')}` : '';
  const mine = day ? `\n\nNEEDS THE ENGINEER\n${needs().map(x => `${x.tag}: ${x.sig.slice(0, 3).map(s => s.say).join('. ')}`).join('\n')}\nMEETINGS\n${EVENTS.filter(v => v.lane === 'me' && v.e > Date.now()).map(v => `[${v.id}] ${fT(v.s)} ${v.t}`).join('\n')}` : '';
  return `Now: ${fT(Date.now())}. Fictional petrochemical site, demo data.\n\nRECORDS FOUND\n${pass.join('\n')}\n\nEQUIPMENT\n${facts.join('\n') || 'none named'}\n\nFINDINGS FROM THE PLANT GRAPH\n${fs.join('\n') || 'none'}${plan}${mine}${extra}`;
}
const RULES_ASK = `You are OnePlant, the assistant of a process and operations engineer. Answer the question using ONLY the material below. Put the answer first, in plain words, as you would tell a colleague. At most 6 short sentences, or a short list when listing things. After each claim put the id of its source in square brackets exactly as written, for example [SOP-12-014] or [M-02]. If a source carries a NOTE that it is out of date or wrong, say so. If the material does not answer the question, say what is missing. Answer in the language of the question. No headings, no markdown, no bold.`;
async function askClaude(q, r, onText, extra) {
  asking?.abort(); asking = new AbortController();
  const res = await SAMPLE(`${RULES_ASK}\n\n${askContext(q, r, extra)}\n\nQUESTION: ${q}`, {signal:asking.signal, onText:({text}) => onText(text)});
  return res.text;
}
const failText = e => e && e.code === 'rate_limited' ? 'Claude is busy or your usage limit is reached. Try again in a little while.' : e && e.code === 'not_granted' ? 'You chose not to let this page use Claude, so this is the answer from the records alone.' : 'Claude did not answer this time. This is the answer from the records alone.';

/* draw an answer: ids in square brackets become small numbered sources, listed underneath */
function renderAnswer(el, text, note = '', busy = false) {
  const nums = new Map(), known = id => REC[id] || N.has(id) || REG.some(e => e.id === id) || MAIL.some(m => m.id === id) || EVENTS.some(v => v.id === id) || LIB.some(x => x.id === id);
  const body = String(text).replace(/\*\*/g, '').split(/\n+/).filter(x => x.trim()).map(l => { const li = /^\s*(?:[-•*]|\d+[.)])\s+/.test(l); const h = l.replace(/^\s*(?:[-•*]|\d+[.)])\s+/, '').split(/(\[[^\][]{2,120}\])/).map(p => { const m = p.match(/^\[(.+)\]$/); if (!m) return esc(p); const ids = m[1].split(/\s*[,;]\s*/).filter(known); if (!ids.length) return esc(p); return ids.map(id => { if (!nums.has(id)) nums.set(id, nums.size + 1); return `<button class="cite" data-any="${esc(id)}" title="${esc(titleOf(id))}">${nums.get(id)}</button>`; }).join(''); }).join(''); return li ? `<p class="li">${h}</p>` : `<p>${h}</p>`; }).join('');
  el.innerHTML = `<div class="tx${busy ? ' busy' : ''}">${body}</div>${nums.size && !busy ? `<ol class="srcl">${[...nums].map(([id, k]) => `<li><button data-any="${esc(id)}"><b>${k}</b>${IC(KIND[kindOf(id)].i, 17)}<span>${esc(titleOf(id))}</span></button></li>`).join('')}</ol>` : ''}${note ? `<p class="how">${esc(note)}</p>` : ''}`;
}
const kindOf = id => REC[id] ? KOF(REC[id]) : REG.some(e => e.id === id) ? 'risk' : MAIL.some(m => m.id === id) ? 'mail' : EVENTS.some(v => v.id === id) ? 'cal' : LIB.some(x => x.id === id) ? 'doc' : 'tag';
const titleOf = id => { const x = REC[id]; if (x) return x.t; const e = REG.find(q => q.id === id); if (e) return `${e.id} · ${e.title}`; const m = MAIL.find(q => q.id === id); if (m) return `${m.from}: ${m.s}`; const v = EVENTS.find(q => q.id === id); if (v) return v.t; const l = LIB.find(q => q.id === id); if (l) return l.title; return N.has(id) ? `${id} · ${nodeName(id)}` : id; };
