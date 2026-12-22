/* OnePlant · risk register and bypass log: model, storage, approvals */
/* ================================================================== risk register: model */
const HR = 3600e3, DAYMS = 864e5, BFC = new Map();
const CATS = ['Insignificant','Minor','Significant','Major'];
/* Site 5 x 5 matrix, read cell by cell: 0 green Insignificant, 1 yellow Minor, 2 orange Significant, 3 red Major.
   Rows are severity 1 (Insignificant) to 5 (Severe); columns are likelihood 1 (Rare) to 5 (Almost certain).
   The rating is the colour of the cell, never a product of the two numbers. */
const MATRIX = [null,
  [0, 0, 0, 0, 1],
  [0, 0, 1, 1, 2],
  [0, 1, 1, 2, 2],
  [0, 1, 2, 2, 3],
  [1, 2, 2, 3, 3]];
const cat = (s, l) => CATS[MATRIX[s][l - 1]];
const CK = {Major:'rk4', Significant:'rk3', Minor:'rk2', Insignificant:'rk1'};
const SEVN = ['', 'Insignificant', 'Minor', 'Moderate', 'Major', 'Severe'], LIKN = ['', 'Rare', 'Unlikely', 'Possible', 'Likely', 'Almost certain'];
const BYP_POLICY = {Insignificant:{max:72, roles:['Shift supervisor']}, Minor:{max:48, roles:['Shift supervisor','Area manager']}, Significant:{max:24, roles:['Shift supervisor','Area manager','Process safety']}, Major:{max:12, roles:['Shift supervisor','Area manager','Process safety','Plant manager']}};
const RA_POLICY = {Insignificant:['Supervisor'], Minor:['Supervisor','Area manager'], Significant:['Supervisor','Area manager','HSE'], Major:['Supervisor','Area manager','HSE','Plant manager']};
const CLOSED = ['Reinstated','Closed','Cancelled','Rejected'];
const isOpen = e => !CLOSED.includes(e.status);
const heldBy = e => REG.find(r => r.fromByp === e.id && isOpen(r));
const stat = e => { if (!isOpen(e)) return e.status; if (e.type === 'Bypass' && e.status === 'Active' && e.start + e.hours * HR < Date.now()) { const r = heldBy(e); return r && r.status === 'Approved' && !(r.validTo < Date.now()) ? 'Held under RA' : 'Overdue'; } if (e.type !== 'Bypass' && e.validTo && e.validTo < Date.now()) return 'Expired'; return e.status; };
const rcat = e => cat(e.rS, e.rL), icat = e => cat(e.S, e.L);
const isByp = e => e.type === 'Bypass', isRA = e => !isByp(e);
const inForce = e => isByp(e) && ['Active','Overdue','Held under RA'].includes(stat(e));
const bypEnd = e => e.start + e.hours * HR;
const BYPASSABLE = ['SIF','RIF','alarm','esd','relief'];
const CHIP = (c, n) => `<span class="rk ${CK[c]}">${esc(c)}${n != null ? ' ' + n : ''}</span>`;
const SPILL = s => `<span class="pill${/Overdue|Expired/.test(s) ? ' late' : /Pending|Draft/.test(s) ? ' wait' : /Active|Held/.test(s) ? ' on' : ''}">${esc(s)}</span>`;
const fT = t => { const d = new Date(t); return d.toLocaleString('en-GB', {weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'}); };
const left2 = t => { const m = Math.round((t - Date.now()) / 6e4); const a = Math.abs(m), s = a >= 1440 ? Math.round(a / 1440) + ' d' : a >= 60 ? Math.floor(a / 60) + ' h' + (a % 60 ? ' ' + (a % 60) + ' min' : '') : a + ' min'; return m >= 0 ? 'in ' + s : s + ' ago'; };
const SAMPLES = (() => { const n = Date.now(); return [
  {id:'BYP-0412', type:'Bypass', tag:'LSHH-1004', title:'Bypass LSHH-1004 to replace the level switch float', reason:'Maintenance', desc:'Float damaged; LT-1004 stays in service for indication and LAH-1004.', start:n - 3 * HR, hours:8, S:4, L:3, rS:4, rL:2, measures:['Dedicated operator watching LT-1004 with K-1003 manual trip ready','Hourly field check of V-1004 sight glass'], required:['Shift supervisor','Area manager'], approvals:[{role:'Shift supervisor', by:'sample', at:n - 4 * HR},{role:'Area manager', by:'sample', at:n - 3.5 * HR}], status:'Active', created:n - 5 * HR},
  {id:'BYP-0409', type:'Bypass', tag:'TSHH-1001', title:'Bypass TSHH-1001 to replace the coil outlet thermocouple', reason:'Faulty instrument', desc:'Reading erratic since the last decoke. Spare on site, job about 6 h.', start:n + 2 * HR, hours:8, S:5, L:4, rS:5, rL:2, measures:['Dedicated operator watching the coil outlet temperature trend','Firing held at minimum rate during the job'], required:['Shift supervisor','Area manager','Process safety'], approvals:[{role:'Shift supervisor', by:'sample', at:n - 1 * HR}], status:'Pending approval', created:n - 2 * HR},
  {id:'BYP-0415', type:'Bypass', tag:'LSHH-1401', title:'Bypass LSHH-1401 for tonight’s receipt while the radar is checked', reason:'Faulty instrument', desc:'Two spurious high-high trips closed XV-1404 during receipt this week. LT-1401 reads normally. Instrument technician to check the radar tonight.', start:n + 1 * HR, hours:12, S:5, L:4, rS:5, rL:3, measures:['Receipt rate held at half with an operator watching LT-1401, ready to close XV-1404','Hourly field check of TK-1401 level gauge'], required:['Shift supervisor','Area manager','Process safety'], approvals:[{role:'Shift supervisor', by:'sample', at:n - .5 * HR}], status:'Pending approval', created:n - 1 * HR},
  {id:'BYP-0398', type:'Bypass', tag:'PT-1213', title:'Bypass PSHH-1213 for the K-1202A valve inspection', reason:'Testing', desc:'Trip bypassed while the machine was stopped and isolated.', start:n - 76 * HR, hours:6, S:2, L:3, rS:2, rL:2, measures:['K-1202A isolated and depressurised'], required:['Shift supervisor'], approvals:[{role:'Shift supervisor', by:'sample', at:n - 77 * HR}], status:'Reinstated', closedAt:n - 70 * HR, created:n - 78 * HR},
  {id:'RA-0238', type:'Risk assessment', tag:'F-1001', kind:'Equipment condition', title:'Run F-1001 to the March turnaround with two radiant tubes above their metal temperature limit', start:n - 26 * HR, validTo:n + 90 * DAYMS, S:5, L:5, rS:5, rL:4, hazards:['Tube rupture and fire in the radiant section','Accelerated creep on the hot tubes'], controls:['SIF-10-02 high coil outlet temperature trip','Tube skin thermocouples on the DCS'], extra:['Daily infrared survey of the radiant section','Firing capped at 90 % of design','Weekly creep-life review by the inspection engineer'], required:['Supervisor','Area manager','HSE','Plant manager'], approvals:[{role:'Supervisor', by:'sample', at:n - 25 * HR},{role:'Area manager', by:'sample', at:n - 22 * HR}], status:'Pending approval', created:n - 26 * HR},
  {id:'RA-0235', type:'Risk assessment', tag:'E-1203', kind:'Equipment condition', title:'Cooling-water side cleaning of E-1203 with BOG to flare', start:n - 6 * HR, validTo:n + 10 * DAYMS, S:3, L:3, rS:3, rL:2, hazards:['Flaring of BOG while compressors are stopped','Line-break exposure during cleaning'], controls:['PV-1206 to flare in auto','Permit to work with isolation certificate'], extra:['Finish before the next carrier','Gas test at the channel covers'], required:['Supervisor','Area manager'], approvals:[], status:'Pending approval', created:n - 6 * HR},
  {id:'RA-0233', type:'Risk assessment', tag:'TK-1401', kind:'Task', title:'Hot work on the pipe rack beside TK-1401', start:n - 20 * HR, validTo:n + 5 * DAYMS, S:4, L:2, rS:4, rL:1, hazards:['Ignition of a propane release','Burns and fire from hot work'], controls:['Gas test before work and every 2 h','Fire watch with extinguisher'], extra:['Fire blankets over open drains','Hot work permit with blind list'], required:['Supervisor','Area manager'], approvals:[{role:'Supervisor', by:'sample', at:n - 22 * HR},{role:'Area manager', by:'sample', at:n - 21 * HR}], status:'Approved', created:n - 26 * HR},
  {id:'RA-0231', type:'Risk assessment', tag:'TK-1402', kind:'Task', title:'Confined space entry into TK-1402 for internal inspection', start:n - 30 * HR, validTo:n + 2 * DAYMS, S:5, L:2, rS:5, rL:1, hazards:['Nitrogen or propane atmosphere','Fall from height inside the sphere'], controls:['Positive isolation with blinds','Continuous gas monitoring'], extra:['Standby person and rescue tripod','Entry log at the manway'], required:['Supervisor','Area manager','HSE'], approvals:[{role:'Supervisor', by:'sample', at:n - 32 * HR},{role:'Area manager', by:'sample', at:n - 31 * HR},{role:'HSE', by:'sample', at:n - 31 * HR}], status:'Approved', created:n - 34 * HR},
  {id:'RA-0229', type:'Risk assessment', tag:'CT-1101', kind:'Temporary operation', title:'One cooling tower cell out for a fan gearbox replacement', start:n - 2 * DAYMS, validTo:n + 3 * DAYMS, S:3, L:3, rS:3, rL:2, hazards:['Higher CW supply temperature to all users','Work at height on the fan deck'], controls:['CW supply temperature alarm'], extra:['Daily check of E-1203 and E-1006 approach temperatures'], required:['Supervisor','Area manager'], approvals:[{role:'Supervisor', by:'sample', at:n - 2.1 * DAYMS},{role:'Area manager', by:'sample', at:n - 2.05 * DAYMS}], status:'Approved', created:n - 2.2 * DAYMS},
  {id:'RA-0226', type:'Risk assessment', tag:'P-1102A', kind:'Task', title:'Scaffold erection beside the CW pumps', start:n - 1 * DAYMS, validTo:n + 9 * DAYMS, S:2, L:2, rS:2, rL:1, hazards:['Dropped objects onto running pumps'], controls:['Barricade around the work area'], extra:['Toe boards and tool lanyards'], required:['Supervisor'], approvals:[{role:'Supervisor', by:'sample', at:n - 1.1 * DAYMS}], status:'Approved', created:n - 1.2 * DAYMS},
  {id:'RA-26-044', type:'Risk assessment', tag:'K-1202B', kind:'Temporary operation', title:'Temporary operation on one BOG compressor while K-1202B is out of service', start:dt('2026-09-03'), validTo:dt('2026-11-30'), S:4, L:3, rS:4, rL:3, hazards:['Loss of BOG compression with no standby, leading to flaring or tank overpressure'], controls:['PV-1206 to flare','SIF-12-02','PSV-1205A/B'], extra:['Ship loading at or below 800 m³/h','PSV-1205B bench test before 30 Sep','Daily check of E-1203 CW flow'], required:['Supervisor','Area manager','HSE'], approvals:[{role:'Supervisor', by:'sample', at:dt('2026-09-03')},{role:'Area manager', by:'sample', at:dt('2026-09-03')},{role:'HSE', by:'sample', at:dt('2026-09-03')}], status:'Approved', created:dt('2026-09-03'), record:'RA-26-044'}
].map(e => ({...e, sample:true, area:PLOTI[e.tag] ? PLOTI[e.tag].a : 12})); })();
let REG = SAMPLES.slice(), DBROWS = [], DB = null, USR = null, MYID = 'you', DBSTATE = 'connecting';
const NAMES = {};
const who = id => id === 'sample' ? 'Sample record' : id === MYID ? 'You' : NAMES[id] || 'Someone';
function regMerge() { const local = REG.filter(e => !e.sample && !DBROWS.some(d => d.id === e.id) && e._local); REG = [...SAMPLES.filter(s => !DBROWS.some(d => d.id === s.id)), ...DBROWS, ...local]; syncGraph(); }
function refresh() { if (typeof rerender === 'function') rerender(); const d = $('#entryBody'); if (d && d.dataset.id) entryBody(d.dataset.id); }
(async () => {
  try { USR = window.claude && window.claude.use ? await window.claude.use('user') : null; if (USR) { MYID = await USR.id() || 'you'; } } catch (e) {}
  try { DB = window.claude && window.claude.use ? await window.claude.use('db') : null; } catch (e) { DB = null; }
  if (!DB) { DBSTATE = 'offline'; refresh(); return; }
  const timer = setTimeout(() => { if (DBSTATE === 'connecting') { DBSTATE = 'offline'; refresh(); } }, 10000);
  try { DB.collection('register').onSnapshot(snap => { clearTimeout(timer); DBSTATE = 'live'; DBROWS = snap.docs.map(d => ({...d.data(), id:d.id})); regMerge(); names(); refresh(); }, () => { clearTimeout(timer); DBSTATE = 'offline'; refresh(); }); }
  catch (e) { clearTimeout(timer); DBSTATE = 'offline'; refresh(); }
})();
async function names() { if (!USR || !USR.profiles) return; const ids = [...new Set(REG.flatMap(e => [e.by, ...(e.approvals || []).map(a => a.by)]))].filter(i => i && i !== 'sample' && i !== MYID && !NAMES[i]); if (!ids.length) return; try { const ps = await USR.profiles(ids); ids.forEach(i => NAMES[i] = (ps[i] && ps[i].name) || 'Someone'); refresh(); } catch (e) {} }
async function save(e) {
  const i = REG.findIndex(x => x.id === e.id); if (i >= 0) REG[i] = e; else REG.push(e);
  if (e.sample || !DB || DBSTATE !== 'live') { e._local = !e.sample; syncGraph(); refresh(); toast(e.sample ? 'Sample entry: changes last until you leave the page.' : 'Kept in this view only. The shared register is not reachable here.'); return; }
  const {_local, ...doc} = e;
  try { await DB.collection('register').doc(e.id).set(JSON.parse(JSON.stringify(doc))); toast(`${e.id} saved to the ${isByp(e) ? 'bypass log' : 'risk register'}.`); } catch (err) { toast('It could not be saved. Try again.'); }
  syncGraph(); refresh();
}
const nextId = p => { const n = Math.max(0, ...REG.filter(e => e.id.startsWith(p + '-')).map(e => +e.id.split('-')[1] || 0)); return `${p}-${String(n + 1).padStart(4, '0')}`; };
function toast(t) { let el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); } el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 3600); }
// register entries live in the knowledge graph too
function syncGraph() {
  BFC.clear();
  REG.forEach(e => { if (!N.has(e.tag)) return; const ex = N.get(e.id);
    const kc = isByp(e) ? 'Bypass' : rcat(e);
    if (!ex) addN(e.id, {type:'risk', name:e.title, cat:kc, st:stat(e), d:isoD(e.created), src:[isByp(e) ? 'byp' : 'ra'], area:PLOTI[e.tag] ? PLOTI[e.tag].a : 12});
    else { ex.cat = kc; ex.st = stat(e); if (ex.type === 'doc') ex.riskOf = e.id; }
    ALIAS.set(nrm(e.id), e.id);
    addE(e.id, e.tag, e.type === 'Bypass' ? 'bypasses' : 'assesses', 'info', {conf:1, how:'Risk register'});
    (e.impact ? e.impact.scen : []).forEach(s => addE(e.id, s, 'impairs', 'info', {conf:1, how:'Bypass of a credited layer'})); });
  REG.forEach(e => { if (e.fromByp && N.has(e.id) && N.has(e.fromByp)) addE(e.id, e.fromByp, 'assesses', 'info', {conf:1, how:'Risk assessment raised to keep a bypass in place'}); });
  MAIL.forEach(m => tagsIn(m.s + '\n' + m.b).filter(id => REG.some(e => e.id === id)).forEach(id => addE(m.id, id, 'mentions', 'info', {conf:.97, how:'Written in the email'})));
  buildAdj();
}
syncGraph();
const openOn = id => REG.filter(e => isOpen(e) && isRA(e) && e.tag === id);   /* plant risk = risk assessments only; bypasses are tracked apart */
const pfMatch = e => !PFILT || (Array.isArray(PFILT) ? e.rS === PFILT[0] && e.rL === PFILT[1] : rcat(e) === PFILT);
const topCat = id => { const es = openOn(id); return es.length ? CATS[Math.max(...es.map(e => CATS.indexOf(rcat(e))))] : null; };
const bypOn = id => REG.filter(e => e.type === 'Bypass' && isOpen(e) && e.tag === id);

/* --- which functions a bypass takes out, and which risk assessments rely on them */
const TAGRX = /\b[A-Z]{1,5}-\d{2,4}[A-Z]?(?:-\d{2})?(?:\/[A-Z])?\b/g;
function ctlNodes(e) { const out = new Set(); [...(e.controls || []), ...(e.extra || [])].forEach(t => (String(t).match(TAGRX) || []).forEach(m => { const [b, alt] = m.split('/'); if (N.has(b)) out.add(b); if (alt) { const v = b.slice(0, -1) + alt; if (N.has(v)) out.add(v); } })); return [...out]; }
function ctlOut(e) { const out = [];
  ctlNodes(e).forEach(c => {
    REG.filter(b => isByp(b) && isOpen(b) && (b.tag === c || bypFns(b).includes(c))).forEach(b => out.push({c, ref:b.id, why:`bypassed under ${b.id} (${stat(b).toLowerCase()}${['Pending approval','Approved'].includes(b.status) && b.start > Date.now() ? ', starts ' + left2(b.start) : ''})`}));
    F.filter(f => ['oblig','assume'].includes(f.rule) && f.p < 3 && f.nodes.includes(c)).forEach(f => out.push({c, ref:f.id, why:f.t})); });
  return out; }
const raCrediting = tag => { const fs = N.has(tag) ? impactOf(tag).fns : []; return REG.filter(r => isRA(r) && isOpen(r) && ctlNodes(r).some(c => c === tag || fs.includes(c))); };
const bypassedNow = id => REG.some(b => isByp(b) && inForce(b) && (b.tag === id || bypFns(b).includes(id)));
function bypFns(e) { if (e.impact && e.impact.fns && e.impact.fns.length) return e.impact.fns; if (!BFC.has(e.id)) BFC.set(e.id, N.has(e.tag) ? impactOf(e.tag, e.hours, e.id).fns : []); return BFC.get(e.id); }

/* --- what the graph says a bypass would remove */
function impactOf(tag, hours = 8, exclude = '') {
  const A = ADJ.get(tag) || [];
  const fns = [...A.filter(a => a.out && a.e.rel === 'initiates').map(a => a.to), ...A.filter(a => !a.out && a.e.rel === 'initiated by').map(a => a.to)];
  const self = [tag, ...fns];
  const acts = [...new Set(fns.flatMap(f => ADJ.get(f).filter(a => a.out && ['acts on','trips'].includes(a.e.rel)).map(a => a.to)))];
  const scen = [...new Set(self.flatMap(s => ADJ.get(s).filter(a => !a.out && a.e.rel === 'credits').map(a => a.to)))];
  const bypassed = new Set(REG.filter(e => e.type === 'Bypass' && isOpen(e) && e.id !== exclude && e.tag !== tag).flatMap(e => [e.tag, ...(ADJ.get(e.tag) || []).filter(a => a.out && a.e.rel === 'initiates').map(a => a.to)]));
  const others = [], seen = new Set();
  scen.forEach(s => ADJ.get(s).filter(a => a.out && ['credits','assumes'].includes(a.e.rel) && !self.includes(a.to)).forEach(a => {
    const id = a.to; if (seen.has(id)) return;
    const f = F.find(x => x.nodes.includes(id) && ['oblig','assume'].includes(x.rule) && x.p < 3 && (x.rule !== 'assume' || x.nodes[0] === s || REC[x.nodes[0]]?.lopa));
    const b = REG.find(e => e.type === 'Bypass' && isOpen(e) && e.id !== exclude && bypassed.has(id) && (e.tag === id || (ADJ.get(e.tag) || []).some(x => x.to === id)));
    if (f || b) { seen.add(id); const ev = f && f.rule === 'assume' ? (f.ev.find(x => x[1].includes(id)) || [])[1] : ''; others.push({id, why:b ? `bypassed under ${b.id}` : ev || f.t, ref:b ? b.id : f.id}); } }));
  const sev = Math.max(0, ...scen.map(s => REC[s] && REC[s].sev || 0));
  const fn = PLOTI[tag] ? PLOTI[tag].f : '';
  const S = sev || (fn === 'SIF' ? 4 : fn === 'relief' || fn === 'esd' ? 4 : fn === 'RIF' ? 2 : 3);
  const demands = tripsOn(tag).length;
  const L = Math.min(5, 2 + (hours > 24 ? 1 : 0) + Math.min(2, others.length) + (demands ? 1 : 0));
  return {fns, acts, scen, others, S, L, demands, lopas:scen.filter(s => REC[s] && REC[s].lopa)};
}
const reduceL = (L, n) => Math.max(1, L - Math.min(2, n));
function measuresFor(tag, imp) {
  const p = PLOTI[tag] || {}, on = p.on || tag, letter = tag[0];
  const alt = (ADJ.get(on) || []).filter(a => !a.out && N.get(a.to).type === 'ins' && a.to !== tag && a.to[0] === letter).map(a => a.to)[0];
  const m = [{t:`Dedicated operator watching ${alt || on}${imp.acts.length ? ` with a manual trip of ${imp.acts.join(' and ')} ready` : ''}`, cut:true}, {t:`No transfers, loading or feed changes on ${on} while bypassed`, cut:true}, {t:`Hourly field check of ${on}`, cut:false}];
  if (imp.others.length) m.push({t:`Confirm the state of ${imp.others.map(o => o.id).join(' and ')} with the area engineer before starting`, cut:false});
  m.push({t:'Bypass entered in the shift log and handed over at every shift change', cut:false});
  return m;
}
const HZ = {tank:['Overfill','Overpressure or vacuum','Loss of containment at a nozzle'], sphere:['Overfill','Fire exposure and BLEVE','Loss of containment at a nozzle'], compressor:['Seal or packing leak of flammable gas','Rotating equipment injury','Trip leading to flaring'], furnace:['Coil rupture','Fuel gas accumulation on light-off','Burns from hot surfaces'], reactor:['High temperature excursion','Catalyst handling exposure'], drum:['Overfill and liquid carryover','Confined space hazards on entry'], column:['Overpressure','Work at height on platforms'], hx:['Tube leak between process and cooling water','Line-break exposure during cleaning'], pump:['Seal leak','Rotating equipment injury'], ct:['Biological exposure in drift','Work at height on the fan deck'], pkg:['Loss of instrument air to the site'], flare:['Thermal radiation','Liquid carryover to the flare'], ins:['Loss of protection while out of service'], valve:['Loss of isolation or relief while out of service'], arm:['Carrier drift beyond the arm envelope','Spill on disconnection']};
const TASKHZ = ['Hot work ignition','Work at height','Confined space','Line-break exposure','Lifting over live plant'];
function raSuggest(tag) {
  const p = PLOTI[tag] || {}, on = [tag, p.on].filter(Boolean);
  const pha = [...new Set(on.flatMap(t => near(t)).filter(o => REC[o] && REC[o].k === 'HAZOP deviation'))];
  const hz = [...pha.map(o => 'From HAZOP ' + REC[o].t.split(' · ')[0] + ': ' + REC[o].t.split(': ').slice(1).join(': ')), ...(HZ[p.k] || HZ.ins), ...TASKHZ];
  const fns = on.flatMap(t => (ADJ.get(t) || []).filter(a => !a.out && ['acts on','trips'].includes(a.e.rel)).map(a => a.to + ', ' + (N.get(a.to).name || '').toLowerCase()));
  const safe = [...new Set(pha.flatMap(o => (REC[o].f.Safeguards || '').split(';').map(s => s.trim()).filter(Boolean)))];
  return {hz:[...new Set(hz)], ctl:[...new Set([...safe, ...fns, 'Permit to work with isolation certificate','Gas test before and during work'])], extra:['Toolbox talk with the crew','Barricade and signage around the work area','Fire watch with extinguisher','Continuous gas monitor at the work site','Shift handover note in the logbook'], pha};
}
