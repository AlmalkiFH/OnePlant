/* OnePlant · documents: every document in one list, a reader that knows the plant, and data pulled out of demo files */
const DOCG = [['Procedures', /SOP|Emergency plan/], ['Studies', /HAZOP|LOPA|RBI|RIS|RCA|Cause/], ['Drawings and datasheets', /P&ID|Drawing|Datasheet|Instrument index|Vendor/], ['Changes', /MOC|Deferral|Risk assessment/], ['Reports and logs', /Inspection|Lab|Report|Shift|Minutes|Loading|Workbook|Scope|Alarm/], ['Orders and cargo', /Cargo|Order conf/]];
const docGroup = k => (DOCG.find(([, r]) => r.test(k)) || ['Reports and logs'])[0];
let DF1 = 'All';
function vDocs() {
  const docs = RECS.filter(x => ['doc','risk'].includes(KOF(x)) && !REG.some(e => e.id === x.id)), groups = ['All', ...DOCG.map(g => g[0]), ...(LIB.length ? ['Added files'] : []), 'Out of date']; if (!groups.includes(DF1)) DF1 = 'All';
  const rows = [...LIB.map(x => ({id:x.id, t:x.title, k:x.type || 'Added file', g:'Added files', d:x.at, s:x.from || 'Added here', w:''})), ...docs.map(x => ({id:x.id, t:x.t, k:x.k, g:docGroup(x.k), d:x.d ? dt(x.d) : 0, s:SRC[x.s].n, w:warnOf(x.id), a:x.as}))].sort((a, b) => (b.g === 'Added files') - (a.g === 'Added files') || b.d - a.d);
  const cnt = g => g === 'All' ? rows.length : g === 'Out of date' ? rows.filter(r => r.w).length : rows.filter(r => r.g === g).length, on = rows.filter(r => DF1 === 'All' || (DF1 === 'Out of date' ? r.w : r.g === DF1));
  main.innerHTML = `<div class="page docs"><header class="ph"><h1>Documents</h1><button class="btn pri" data-addfile>${IC('plus', 18)}Read a file</button></header>
   <p class="lede">Every document from every system, in one list. To find something inside them, <button class="lnk" data-opensearch>search the text</button>.</p>
   <div class="srcs" id="df">${groups.filter(cnt).map(g => `<button class="chip${DF1 === g ? ' on' : ''}" data-df="${esc(g)}">${esc(g)} <b>${cnt(g)}</b></button>`).join('')}</div>
   <ul class="dl big">${on.map(r => `<li><button data-any="${esc(r.id)}">${IC(r.g === 'Added files' ? 'clip' : 'doc', 21)}<span class="tx"><b>${esc(r.t)}</b><small>${esc(r.k)}, ${esc(r.s)}${r.d ? ', ' + fD(r.d) : ''}</small>${r.w ? `<span class="warn">${IC('clock', 15)}${esc(r.w)}</span>` : ''}</span></button></li>`).join('')}</ul></div>`;
  $('#df').onclick = e => { const b = e.target.closest('[data-df]'); if (b) { DF1 = b.dataset.df; vDocs(); } };
}
/* the reader: what it says, what is wrong with it, what it is about */
function openRec(id) {
  const x = REC[id]; if (!x) return; const nid = N.has(id) ? id : RECNODE[id], w = warnOf(id), about = [...new Set([...x.as, ...(nid ? ADJ.get(nid).filter(a => isPlantTag(a.to)).map(a => a.to) : [])])].filter(isPlantTag).slice(0, 14), by = MAIL.filter(m => m.att.includes(id)), k = KOF(x);
  const el = layer(`<header>${IC(k === 'sap' ? 'wrench' : k === 'pi' ? 'trend' : 'doc', 20)}<b>${esc(SRC[x.s].n)}</b><span class="muted">${esc(x.k)}</span><button class="x" data-close aria-label="Close">${icoX}</button></header><div class="bd rd">
   <h3>${esc(x.t)}</h3><p class="muted">${esc([x.id, x.d ? fD(dt(x.d)) : '', META && META[id] ? META[id] : ''].flat().filter(z => typeof z === 'string' && z).join(', '))} ${PILL(x.st)}</p>
   ${w ? `<div class="warnbox"><b>Check before you use this.</b> ${esc(w)}.</div>` : ''}
   ${x.sec ? x.sec.map(([h, t]) => `<section><h4>${esc(h)}</h4>${t.split('\n').map(l => `<p>${linkify(l)}</p>`).join('')}</section>`).join('') : x.b ? `<p>${linkify(x.b)}</p>` : ''}
   ${x.f ? `<dl class="kvt">${Object.entries(x.f).map(([a, b]) => `<dt>${esc(a)}</dt><dd>${linkify(b)}</dd>`).join('')}</dl>` : ''}
   ${x.ocr ? `<h4>Read from the scan</h4><dl class="kvt">${x.ocr.map(([a, b, c]) => `<dt>${esc(a)}</dt><dd>${esc(b)} ${CONF(c)}</dd>`).join('')}</dl>` : ''}
   ${x.acts ? `<h4>Actions</h4><ul class="rows">${x.acts.map(([n, t, s, ev]) => `<li><b>${n}</b><span>${linkify(t)}<small>${esc(s)}${ev ? '' : /closed/i.test(s) ? ', no evidence found' : ''}</small>${ev ? RL(ev) : ''}</span></li>`).join('')}</ul>` : ''}
   ${x.lopa ? `<h4>Protection layers</h4><ul class="rows">${x.lopa.ipl.map(i => `<li><b>${i[2]}</b><span>${linkify(i[1])}</span></li>`).join('')}</ul><p class="muted">Starts from ${esc(x.lopa.fd)}${x.lopa.cd ? ' × ' + esc(x.lopa.cd) : ''}. Target ${sci(x.lopa.target)} per year.</p>` : ''}
   ${about.length ? `<h4>Equipment in it</h4><p class="tgw">${about.map(TGB).join(' ')}</p>` : ''}
   ${by.length ? `<h4>Sent to you in</h4><ul class="att">${by.map(m => `<li><button data-any="${esc(m.id)}">${IC('mail', 19)}<span>${esc(m.from)}: ${esc(m.s)}</span></button></li>`).join('')}</ul>` : ''}
   <div class="acts"><button class="btn pri" data-askdoc="${esc(id)}">Ask about this</button>${nid ? `<button class="btn" data-graph="${esc(nid)}">Links in the graph</button>` : ''}</div></div>`);
  $('.x', el).focus();
}
function openLib(id) {
  const x = LIB.find(q => q.id === id); if (!x) return;
  const el = layer(`<header>${IC('clip', 20)}<b>Added file</b><span class="muted">${esc(x.type || '')}</span><button class="x" data-close aria-label="Close">${icoX}</button></header><div class="bd rd"><h3>${esc(x.title)}</h3><p class="muted">Added ${fD(x.at)}, demo file</p>${x.summary ? `<p>${linkify(x.summary)}</p>` : ''}
    ${(x.values || []).length ? `<h4>Values</h4>${valTable(x.values)}` : ''}${(x.actions || []).length ? `<h4>Actions and dates</h4><ul class="rows">${x.actions.map(a => `<li><b>${a.due ? fL(dt0(a.due)) : 'No date'}</b><span>${linkify(a.what)}${a.who ? `<small>${esc(a.who)}</small>` : ''}</span></li>`).join('')}</ul>` : ''}
    ${(x.tags || []).length ? `<h4>Equipment in it</h4><p class="tgw">${x.tags.map(TGB).join(' ')}</p>` : ''}${x.text ? `<details><summary>The text that was read</summary><div class="bodyt">${x.text.slice(0, 12000).split(/\n{2,}/).map(p => `<p>${linkify(p).replace(/\n/g, '<br>')}</p>`).join('')}</div></details>` : ''}
    <div class="acts"><button class="btn pri" data-askdoc="${esc(id)}">Ask about this</button><button class="btn" data-libdel="${esc(id)}">Remove</button></div></div>`); $('.x', el).focus();
}

/* ================================================================== data out of a file */
const dt0 = s => { const m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(+m[1], m[2] - 1, +m[3], 12).getTime() : NaN; };
const UNIT = '(?:m³/h|m3/h|kg/h|t/h|t/d|°C|degC|barg|bara|mbarg|bar|kPa|MPa|psig|mm/y|mm|kW|MW|rpm|ppm|ppb|mg/l|mg/L|µS/cm|mol ?%|wt ?%|%|kg/m³|W/m²K|m/s|mm/s|NTU|pH|h|t|m)';
const DEMO_FILES = () => [
  {name:'E-1203 eddy-current report', kind:'Inspection report, 4 pages', text:`EDDY-CURRENT INSPECTION REPORT\nReport ECT-26-207\nEquipment: E-1203, BOG condenser, cooling-water side\nInspection date: ${fD(at(-3, 9))}\n\nTubes inspected: 212\nMinimum wall found: 1.12 mm\nNominal wall: 1.65 mm\nRetirement wall: 0.90 mm\nWall loss rate: 0.14 mm/y\nCW flow to E-1203 during the run: 34 m³/h\nDeposit thickness: 0.8 mm\n\nFindings\nPitting is starting under a soft biological deposit on the bottom tube rows. That fits a low water velocity on the cooling-water side.\n\nActions\n1. Clean the cooling-water side of E-1203 by ${fD(at(21, 9))}. Owner: Maintenance planning.\n2. Restore cooling water flow at FT-1203 above 38 m³/h. Owner: Process engineer.\n3. Repeat the eddy-current inspection of E-1203, rows 1 to 6, by ${fD(at(180, 9))}. Owner: Inspection.`},
  {name:'PSV-1205B bench test quote', kind:'Workshop letter, 1 page', text:`BENCH TEST OF PSV-1205B\nWorkshop letter WL-3318\n\nThe workshop can take PSV-1205B next week. PSV-1205A has to stay in service on TK-1201 while B is out.\n\nSet pressure to test: 240 mbarg\nTime in the workshop: 6 h\nTime off the tank: 2 h\n\nSummary\nPSV-1205B is past its test date, and TK-1201 has one relief valve while it is away.\n\nActions\n1. Check that PSV-1205A is in date before removal. Owner: Process engineer.\n2. Remove PSV-1205B and send it to the workshop by ${fD(at(6, 9))}. Owner: Maintenance planning.\n3. Update the relief register and SAP plan 3105 by ${fD(at(14, 9))}. Owner: Inspection.`},
  {name:'Cooling water analysis', kind:'Laboratory sheet, 2 pages', text:`COOLING WATER ANALYSIS\nSample point: supply header at FT-1102\nSample date: ${fD(at(-1, 7))}\n\nCW supply temperature: ${num(lastv('tin'), 1)} °C\nConductivity: 2140 µS/cm\nTotal suspended solids: 18 mg/l\nIron: 1.9 mg/l\nFree chlorine: 0.1 mg/l\n\nFindings\nFree chlorine is under the 0.3 mg/l target and iron is rising, so deposits will grow fastest where the water is slow, such as E-1203.\n\nActions\n1. Raise the biocide dose at CT-1101 by ${fD(at(2, 9))}. Owner: Utilities.\n2. Repeat the analysis by ${fD(at(9, 9))}. Owner: Laboratory.`}
];
/* by pattern alone: names, values with units, dates, numbered actions */
function extractLocal(name, text) {
  const ls = text.split('\n').map(l => l.trim()).filter(Boolean), values = [], actions = [], isAct = l => /^\d+[.)]\s/.test(l) || /\b(shall|must|before|by)\b.*\d{4}/i.test(l); let inAct = false;
  ls.forEach(l => { if (/^actions?\b|^recommendations?\b/i.test(l)) { inAct = true; return; }
    if ((inAct && isAct(l)) || (/^\d+[.)]\s/.test(l) && /\b(clean|repair|replace|restore|repeat|check|inspect|test|install|issue|update|review)\b/i.test(l))) { const d = l.match(/(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (\d{4})/i), o = l.match(/owner:?\s*([^.]+)/i); actions.push({what:l.replace(/^\d+[.)]\s*/, '').replace(/\s*owner:.*$/i, ''), due:d ? `${d[3]}-${pad2(['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(d[2].toLowerCase().slice(0, 3)) + 1)}-${pad2(d[1])}` : '', who:o ? o[1].trim() : ''}); return; }
    const m = l.match(new RegExp('^([A-Z][^:\\t]{2,60})[:\\t]\\s*(?:up to |about )?(-?\\d[\\d,.]*)\\s*(' + UNIT + ')?(?![\\w])', 'i')); if (m && !/date|report|phone|page/i.test(m[1]) && values.length < 24) values.push({name:m[1].trim(), value:m[2].replace(/,(?=\d{3})/g, ''), unit:m[3] || ''}); });
  const tags = tagsIn(text.toUpperCase()), t0 = ls[0] && ls[0].length < 90 ? ls[0] : name.replace(/\.[a-z]+$/i, '');
  const type = /inspection/i.test(text.slice(0, 400)) ? 'Inspection report' : /certificate/i.test(text.slice(0, 400)) ? 'Certificate' : /datasheet|data sheet/i.test(text.slice(0, 400)) ? 'Datasheet' : /procedure/i.test(text.slice(0, 400)) ? 'Procedure' : /minutes/i.test(text.slice(0, 400)) ? 'Minutes' : 'Document';
  const f = ls.findIndex(l => /^(findings?|summary|conclusions?|results?)\b/i.test(l)); return {title:/^[A-Z0-9 ,\-–]+$/.test(t0) ? cap(t0.toLowerCase()).replace(/\b[a-z]{1,4}-\d{3,}/g, z => z.toUpperCase()) + (tags[0] ? ', ' + tags[0] : '') : t0, type, date:'', summary:f >= 0 ? (ls[f].includes('. ') ? ls[f] : ls[f + 1] || '') : '', tags, values, actions};
}
/* does a value in the file agree with what the plant already knows? */
const fold = s => String(s).toLowerCase().replace(/m3/g, 'm³').replace(/degc/g, '°c').replace(/\s/g, '');
function compareVal(v, tags) {
  const x = parseFloat(String(v.value).replace(',', '.')); if (isNaN(x) || !v.unit) return null; const nm = words(v.name); let best = null;
  const eq = new Set(tags.flatMap(t => [t, anchor(t), ...near(anchor(t))]));
  [...N.values()].filter(n => n.ser && eq.has(n.id)).forEach(n => { const s = SER[n.ser]; if (fold(s.u) !== fold(v.unit)) return; const w = words(s.n), hit = nm.filter(q => w.includes(q)).length; if (hit && (!best || hit > best.hit)) best = {hit, id:n.id, t:s.n, val:lastv(n.ser), txt:`Historian now ${nowOf(n.ser)}`}; });
  RECS.filter(r => r.ocr && r.as.some(a => eq.has(a))).forEach(r => r.ocr.forEach(([k, val]) => { const m = String(val).match(/(-?\d[\d.,]*)\s*(.*)/); if (!m || fold(m[2]).indexOf(fold(v.unit)) !== 0) return; const w = words(k), hit = nm.filter(q => w.includes(q)).length; if (hit > 1 && (!best || hit > best.hit)) best = {hit, id:r.id, t:k, val:parseFloat(m[1].replace(',', '')), txt:`${r.id}: ${val}`}; }));
  return best ? {...best, same:Math.abs(best.val - x) <= Math.max(.06 * Math.abs(best.val), .051)} : null;
}
const valTable = (vals, tags) => `<div class="vt">${vals.map(v => { const c = tags ? compareVal(v, tags) : v.cmp || null; return `<div><span>${esc(v.name)}</span><b>${esc(v.value)} <i>${esc(v.unit || '')}</i></b>${c ? `<small class="${c.same ? '' : 'late'}">${c.same ? 'Agrees. ' : 'Differs. '}${esc(c.txt)}</small>` : '<small></small>'}</div>`; }).join('')}</div>`;

function openAdd() {
  const fs = DEMO_FILES(), el = layer(`<header>${IC('clip', 20)}<b>Read a file</b><button class="x" data-close aria-label="Close">${icoX}</button></header><div class="bd" id="adb"><p>OnePlant pulls out the equipment, the values and the actions, and checks them against the plant. Choose a demo file to see it.</p>
    <ul class="dfl">${fs.map((f, i) => `<li><button data-dfi="${i}">${IC('doc', 26)}<span class="tx"><b>${esc(f.name)}</b><small>${esc(f.kind)}</small></span>${IC('next', 18)}</button></li>`).join('')}</ul></div>`);
  $('#adb').onclick = e => { const b = e.target.closest('[data-dfi]'); if (b) review(fs[+b.dataset.dfi]); }; $('[data-dfi]', el).focus();
}
function review(src) {
  const x = extractLocal(src.name, src.text), st = {title:src.name, type:x.type, summary:x.summary, tags:x.tags.filter(isPlantTag), values:x.values, actions:x.actions.map(a => ({...a, cal:!!a.due}))};
  const box = $('#adb'), diff = st.values.filter(v => { const c = compareVal(v, st.tags); return c && !c.same; }).length;
  box.innerHTML = `<h3>${esc(st.title)}</h3><p>${linkify(st.summary)}</p>
    <h4>Equipment it names</h4><p class="tgw">${st.tags.map(TGB).join(' ')}</p>
    ${st.values.length ? `<h4>Values${diff ? `, ${diff} that ${diff === 1 ? 'differs' : 'differ'} from the plant` : ''}</h4>${valTable(st.values, st.tags)}` : ''}
    ${st.actions.length ? `<h4>Actions</h4><ul class="acl">${st.actions.map((a, i) => `<li><label><input type="checkbox" data-a="${i}"${a.cal ? ' checked' : ''}${a.due ? '' : ' disabled'}><span>${esc(a.what)}<small>${esc([a.who, a.due ? 'due ' + fD(dt0(a.due)) : 'no date'].filter(Boolean).join(', '))}</small></span></label></li>`).join('')}</ul><p class="muted">Ticked actions go on your schedule.</p>` : ''}
    <div class="acts"><button class="btn pri" id="rv-s">Save to documents</button><button class="btn" id="rv-x">Choose another file</button></div>`;
  box.scrollTop = 0; $('#rv-x').onclick = openAdd;
  $('#rv-s').onclick = () => { const id = 'FILE-' + Date.now().toString(36).toUpperCase(), acts = $$('[data-a]', box).filter(c => c.checked).map(c => st.actions[+c.dataset.a]);
    LIB.unshift({id, title:st.title, type:st.type, summary:st.summary, tags:st.tags, values:st.values.map(v => { const c = compareVal(v, st.tags); return {...v, ...(c ? {cmp:{same:c.same, txt:c.txt}} : {})}; }), actions:st.actions.map(({cal, ...a}) => a), text:src.text, from:'Demo file', at:Date.now()});
    acts.forEach((a, i) => { const s = dt0(a.due) - 4 * HOUR, ts = tagsIn(a.what.toUpperCase()); EVENTS.push({id:`EV-${id.slice(5)}${i}`, lane:'me', t:a.what.replace(/,?\s+(before|by) \d{1,2} [A-Z][a-z]+ \d{4}\.?$/, ''), s, e:s + HOUR, where:'', who:a.who, tags:ts.length ? ts : st.tags.slice(0, 1), note:`From ${st.title}`, mine:1}); });
    syncGraph(); libGraph(); reindex(); badges(); if (routeKey() === 'documents') vDocs(); closeLayer(); openLib(id); toast(acts.length ? `Saved, with ${plural(acts.length, 'action')} on your schedule` : 'Saved to documents'); };
}
/* added files become part of the graph too */
function libGraph() { LIB.forEach(x => { if (!N.has(x.id)) { addN(x.id, {type:'doc', name:x.title, src:['doc'], lib:1}); ADJ.set(x.id, []); } (x.tags || []).forEach(t => { if (N.has(t) && !edgeBetween(x.id, t)) { addE(x.id, t, 'mentions', 'info', {conf:.95, how:'Read from an added file'}); const e = E[E.length - 1]; if (e.s === x.id && e.t === t) { ADJ.get(x.id).push({to:t, e, out:true}); ADJ.get(t).push({to:x.id, e, out:false}); } } }); }); }
function dropLib(id) { const i = LIB.findIndex(x => x.id === id); if (i < 0) return; LIB.splice(i, 1); closeLayer(); reindex(); if (routeKey() === 'documents') vDocs(); }
