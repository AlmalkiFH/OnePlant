/* OnePlant, plant layout, risk register and bypass log */
const TABS = on => `<div class="segs">${[['risk','Risk register'],['bypasses','Critical bypasses']].map(([k, n]) => `<a href="#${k}" class="${on === k ? 'on' : ''}"${on === k ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</div>`;
/* ================================================================== plant page */
function vPlant() {
  if (!VB0) { VB0 = true; if (innerWidth < 700) { const top = REG.filter(e => isRA(e) && isOpen(e)).sort((a, b) => CATS.indexOf(rcat(b)) - CATS.indexOf(rcat(a)))[0]; VB = VBF[top ? top.area : 12].slice(); } }
  main.innerHTML = `<div class="plant"><div class="pmap"><div class="ptool"><div class="psum" id="psum"></div>
     <div class="pchips">${[['all','Whole site'],[10,'Area 10'],[11,'Area 11'],[12,'Area 12'],[13,'Area 13'],[14,'Area 14']].map(([k, l]) => `<button class="seg" data-vb="${k}">${l}</button>`).join('')}</div></div>
    <svg id="plot" viewBox="${VB.join(' ')}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Site layout seen from above">${plotBase()}</svg>
    <div class="players"><span>Show</span>${[['risk','Risk register'],['byp','Bypasses'],['abn','Findings']].map(([k, l]) => `<label><input type="checkbox" data-ly="${k}"${LAYER[k] ? ' checked' : ''}> ${l}</label>`).join('')}</div>
    <div class="zoomb"><button data-pz="in" aria-label="Zoom in">+</button><button data-pz="out" aria-label="Zoom out">−</button><button data-vb="all" aria-label="Whole site">All</button></div></div>
   <aside class="pane ppanel" id="ppanel" aria-label="Details"></aside></div>`;
  bindPan($('#plot')); overlayPlot(); panel();
  $('.pmap').addEventListener('click', e => { const v = e.target.closest('[data-vb]'); if (v) setVB(VBF[v.dataset.vb]);
    const z = e.target.closest('[data-pz]'); if (z) { const k = z.dataset.pz === 'in' ? 1 / 1.4 : 1.4, cx = VB[0] + VB[2] / 2, cy = VB[1] + VB[3] / 2; setVB([cx - VB[2] * k / 2, cy - VB[3] * k / 2, VB[2] * k, VB[3] * k]); }
    const f = e.target.closest('[data-pf]'); if (f) { PFILT = PFILT === f.dataset.pf ? null : f.dataset.pf; overlayPlot(); panel(); } });
  $('#ppanel').addEventListener('click', e => { const c = e.target.closest('[data-cell]'); if (c) { const v = c.dataset.cell.split(',').map(Number); PFILT = Array.isArray(PFILT) && PFILT[0] === v[0] && PFILT[1] === v[1] ? null : v; overlayPlot(); panel(); }
    if (e.target.closest('[data-pfx]')) { PFILT = null; overlayPlot(); panel(); } if (e.target.closest('[data-newra]')) pickTag(t => openRA(t)); });
  $$('[data-ly]').forEach(c => c.onchange = () => { LAYER[c.dataset.ly] = c.checked; overlayPlot(); });
}
function bypRow(e) {
  const s = stat(e), cls = s === 'Overdue' ? 'od' : ['Active','Held under RA'].includes(s) ? 'ac' : isOpen(e) ? 'pd' : 'cl', f = bypFns(e);
  const tm = s === 'Held under RA' ? `held under ${esc(heldBy(e).id)} to ${fD(heldBy(e).validTo)}` : ['Active','Overdue'].includes(s) ? `${s === 'Overdue' ? 'was due back' : 'back'} <span class="cd" data-t="${bypEnd(e)}">${left2(bypEnd(e))}</span>` : isOpen(e) ? `starts ${fT(e.start)}, ${e.hours} h` : `${esc(s.toLowerCase())} ${fT(e.closedAt || e.start)}`;
  const miss = e.status === 'Pending approval' ? e.required.filter(r => !e.approvals.some(a => a.role === r)) : [];
  const apl = miss.length ? `needs ${miss.map(esc).join(', ')}` : isOpen(e) ? `limit ${BYP_POLICY[rcat(e)].max} h` : '';
  return `<button class="er bs-${cls}" data-entry="${esc(e.id)}"><span class="erk"></span><span class="erm"><b>${esc(e.title)}</b><small><span class="tn">${esc(e.id)}</span>, ${f.length ? `<span class="tn">${f.map(esc).join(', ')}</span> out` : esc(e.tag)}, ${tm}${apl ? `<br><span class="apl">${apl}</span>` : ''}</small></span><span class="ers">${SPILL(s)}</span></button>`;
}
function entryRow(e) {
  if (isByp(e)) return bypRow(e);
  const s = stat(e), c = rcat(e), tm = e.type === 'Bypass' ? (['Active','Overdue'].includes(s) ? `ends <span class="cd" data-t="${e.start + e.hours * HR}">${left2(e.start + e.hours * HR)}</span>` : isOpen(e) ? `starts ${fT(e.start)}` : `closed ${fT(e.closedAt || e.start)}`) : e.validTo ? (s === 'Expired' ? `expired ${fD(e.validTo)}` : `valid to ${fD(e.validTo)}`) : '';
  const co = isOpen(e) ? ctlOut(e) : [];
  return `<button class="er ${CK[c]}" data-entry="${esc(e.id)}"><span class="erk"></span><span class="erm"><b>${esc(e.title)}</b><small><span class="tn">${esc(e.id)}</span>, ${esc(e.tag)}, ${tm}${co.length ? `<br><span class="late">Control out: ${[...new Set(co.map(o => o.c))].map(esc).join(', ')}</span>` : ''}</small></span><span class="ers">${CHIP(c)} ${SPILL(s)}</span></button>`;
}
function panel() {
  const el = $('#ppanel'); if (!el) return;
  if (!PSEL) {
    const open = REG.filter(e => isOpen(e) && isRA(e)).sort((a, b) => CATS.indexOf(rcat(b)) - CATS.indexOf(rcat(a)) || b.created - a.created);
    const act = REG.filter(e => isByp(e) && isOpen(e)).sort((a, b) => (stat(b) === 'Overdue') - (stat(a) === 'Overdue') || inForce(b) - inForce(a) || bypEnd(a) - bypEnd(b));
    const due = open.filter(e => stat(e) === 'Expired' || e.status === 'Pending approval'), rest = open.filter(e => !due.includes(e));
    const list = PFILT ? open.filter(pfMatch) : null;
    const odb = REG.filter(e => isByp(e) && stat(e) === 'Overdue');
    el.innerHTML = `${odb.length ? `<div class="alert"><b>${odb.length} bypass${odb.length > 1 ? 'es' : ''} past ${odb.length > 1 ? 'their' : 'its'} window.</b> Reinstate, or raise a risk assessment to keep ${odb.length > 1 ? 'them' : 'it'} in place.${odb.map(bypRow).join('')}</div>` : ''}<div class="prh"><h2>Risk register</h2><button class="btn sm" data-newra>New risk assessment</button></div>
      <p class="muted" style="margin-top:2px">${open.length} open risk assessment${open.length === 1 ? '' : 's'}, rated by residual risk on the site matrix. Tap a cell, or anything on the layout.</p>
      ${MATRIX_COUNTS(open, PFILT, 'sm')}
      ${list ? `<div class="isec"><h3>${Array.isArray(PFILT) ? esc(SLT(PFILT[0], PFILT[1])) : esc(PFILT) + ' risks'} <button class="lnk" data-pfx>Show all</button></h3>${list.map(entryRow).join('') || '<p class="empty">None open.</p>'}</div>` : `
      ${due.length ? `<div class="isec"><h3>Needs a decision</h3>${due.map(entryRow).join('')}</div>` : ''}
      <div class="isec"><h3>Open risks</h3>${rest.map(entryRow).join('') || '<p class="muted">None.</p>'}</div>`}
      <p class="acts"><a class="btn" href="#risk">Open the risk register</a></p>
      <div class="pbyp"><div class="prh"><h2>Critical bypasses</h2><a class="btn sm" href="#bypasses">Bypass log</a></div><p class="muted" style="margin-top:2px">Safeguards out of service for a set time under approval. Not counted as plant risk.</p>${act.map(bypRow).join('') || '<p class="muted">No bypasses open.</p>'}</div>${dbNote()}`;
    return;
  }
  const p = PLOTI[PSEL], n = N.get(PSEL) || {}, es = REG.filter(e => e.tag === PSEL).sort((a, b) => isOpen(b) - isOpen(a) || b.created - a.created), fs = N.has(PSEL) ? fOf(PSEL) : [];
  const can = p.k === 'ins' || p.k === 'valve' ? BYPASSABLE.includes(p.f) : false;
  const imp = can ? impactOf(PSEL) : null;
  const live = n.ser ? `${num(lastv(n.ser), SER[n.ser].d)} ${SER[n.ser].u}` : '';
  el.innerHTML = `${photo(PSEL)}<div class="ih"><i class="tn big">${esc(PSEL)}</i><span class="ityp">${esc(p.k === 'ins' ? 'Instrument' : p.k === 'valve' ? 'Valve' : 'Equipment')}, Area ${p.a}</span></div>
    <p style="margin:6px 0 0;font-weight:600">${esc(nodeName(PSEL))}</p>${live ? `<p class="muted" style="margin:2px 0 0">${esc(SER[n.ser].tag)} now ${esc(live)}</p>` : ''}${n.since ? `<p style="margin:6px 0 0">${PILL(`${n.st} since ${fD(dt(n.since))}`)}</p>` : ''}
    <div class="bigacts">${can ? (() => { const b = REG.find(x => isByp(x) && isOpen(x) && x.tag === PSEL); return b ? `<button class="btn pri" data-entry="${esc(b.id)}">${inForce(b) ? `Bypassed under ${esc(b.id)}, ${stat(b) === 'Overdue' ? 'overdue' : stat(b) === 'Held under RA' ? 'held' : 'back ' + left2(bypEnd(b))}` : `Bypass requested, ${esc(b.id)}`}</button>` : `<button class="btn pri" data-byp="${esc(PSEL)}">Request critical bypass</button>`; })() : ''}<button class="btn${can ? '' : ' pri'}" data-ra="${esc(PSEL)}">New risk assessment</button><a class="btn" href="${tagHash(PSEL)}">Everything about it</a></div>
    ${imp ? `<div class="isec"><h3>What a bypass would take away</h3>${imp.fns.length ? imp.fns.map(f => `<div class="row"><span class="k">${TGB(f)}</span><span class="v">${esc(nodeName(f))}${imp.acts.length ? `<small>acts on ${imp.acts.map(esc).join(', ')}</small>` : ''}</span></div>`).join('') : `<p class="muted">${esc(PLOTI[PSEL].f === 'relief' ? 'Relief protection for ' + p.on : PLOTI[PSEL].f === 'esd' ? 'Emergency isolation on ' + p.on : 'An alarm the operator relies on')}</p>`}
      ${imp.scen.map(s => `<div class="row"><span class="k">${REC[s] && REC[s].lopa ? 'LOPA layer' : 'HAZOP safeguard'}</span><span class="v">${RL(s)}<small>${esc(REC[s] ? REC[s].t : '')}</small></span></div>`).join('')}
      ${imp.others.length ? `<div class="warnbox">${imp.others.length} other layer${imp.others.length > 1 ? 's' : ''} in the same scenario ${imp.others.length > 1 ? 'are' : 'is'} already impaired: ${imp.others.map(o => `${TGB(o.id)} <span class="muted">${esc(o.why)}</span>`).join('; ')}</div>` : ''}</div>` : ''}
    <div class="isec"><h3>Risks on ${esc(PSEL)}</h3>${es.filter(isRA).map(entryRow).join('') || '<p class="muted">No risk assessments on this item.</p>'}</div>
    ${can || es.some(isByp) ? `<div class="isec"><h3>Bypasses on ${esc(PSEL)}</h3>${es.filter(isByp).map(bypRow).join('') || '<p class="muted">None requested.</p>'}</div>` : ''}
    ${fs.length ? `<div class="isec"><h3>What the records show</h3>${fs.map(f => `<button class="fi" data-fin="${f.id}">${PR(f.p)}<b>${esc(cap(f.say))}</b></button>`).join('')}</div>` : ''}
    <p class="acts"><button class="btn" id="pback">Back to site summary</button></p>`;
  $('#pback').onclick = () => { PSEL = null; overlayPlot(); panel(); };
}
const dbNote = () => `<p class="muted dbn">${DBSTATE === 'live' ? 'Connected to the shared risk register. New entries are saved for everyone who opens this page.' : DBSTATE === 'connecting' ? 'Connecting to the shared register…' : 'The shared register is not reachable in this view, so new entries last until you leave the page.'} Sample entries are marked in their records.</p>`;

/* ================================================================== register page */
let RF = {type:'', st:'open', area:'', cell:null};
const MATRIX_COUNTS = (open, sel, sz = '') => `<div class="matw ${sz}"><div class="maty">Severity</div><div class="matg">${[5, 4, 3, 2, 1].map(s => `<span class="ml">${SEVN[s]}</span>` + [1, 2, 3, 4, 5].map(l => { const n = open.filter(e => e.rS === s && e.rL === l).length, c = cat(s, l), on = Array.isArray(sel) && sel[0] === s && sel[1] === l;
  return `<button class="mc ${CK[c]}${on ? ' on' : ''}" data-cell="${s},${l}" aria-pressed="${on}" aria-label="${SLA(s, l)}: ${c}, ${n} open">${n || ''}</button>`; }).join('')).join('')}<span class="mla">Likelihood</span>${[1, 2, 3, 4, 5].map(l => `<span class="mlx">${LIKN[l]}</span>`).join('')}</div></div>`;
function vRegister() {
  const all = REG.filter(isRA).sort((a, b) => isOpen(b) - isOpen(a) || CATS.indexOf(rcat(b)) - CATS.indexOf(rcat(a)) || b.created - a.created);
  const open = all.filter(isOpen), inf = REG.filter(inForce).length;
  const rows = all.filter(e => (RF.st === 'all' || isOpen(e)) && (!RF.area || String(e.area) === RF.area) && (!RF.cell || (e.rS === RF.cell[0] && e.rL === RF.cell[1])));
  main.innerHTML = `<div class="page"><header class="ph"><h1>Risk</h1>${TABS('risk')}<button class="btn pri" id="newRA">New risk assessment</button></header>
   <p class="lede">The plant’s open risks, each rated by its cell on the site matrix and linked to the equipment it touches.</p>
   <div class="rgrid"><div><div class="rtiles">${[...CATS].reverse().map(c => `<div class="rtile ${CK[c]}"><b>${open.filter(e => rcat(e) === c).length}</b><span>${c}</span></div>`).join('')}</div>
     <p class="bxnote">Critical bypasses are kept in the <a href="#bypasses">bypass log</a> (${inf} in force), not here. A bypass is a safeguard out for a set time under approval, not a standing plant risk. One that has to stay in place past its limit needs a risk assessment, and that comes here.</p></div>
    <figure class="mat">${MATRIX_COUNTS(open, RF.cell)}<figcaption>The cell colour is the rating: <span class="kc rk4"></span>red Major, <span class="kc rk3"></span>orange Significant, <span class="kc rk2"></span>yellow Minor, <span class="kc rk1"></span>green Insignificant. Numbers count open risks by residual rating; select a cell to filter.</figcaption></figure></div>
   <div class="ptabs">${[['open','Open'],['all','Include closed']].map(([v, l]) => `<button class="seg${RF.st === v ? ' on' : ''}" data-rs="${v}">${l}</button>`).join('')}<span style="width:12px"></span><select id="rArea" aria-label="Area"><option value="">All areas</option>${[10, 11, 12, 13, 14].map(a => `<option value="${a}"${RF.area === String(a) ? ' selected' : ''}>Area ${a}</option>`).join('')}</select>${RF.cell ? `<button class="seg on" data-cellx="1">${SEVN[RF.cell[0]]} × ${LIKN[RF.cell[1]]}, clear</button>` : ''}</div>
   <div class="elist">${rows.map(entryRow).join('') || '<p class="empty">No entries match.</p>'}</div>${dbNote()}</div>`;
  main.querySelector('.page').onclick = e => { const s = e.target.closest('[data-rs]'); if (s) { RF.st = s.dataset.rs; vRegister(); } const c = e.target.closest('[data-cell]'); if (c) { const v = c.dataset.cell.split(',').map(Number); RF.cell = RF.cell && RF.cell[0] === v[0] && RF.cell[1] === v[1] ? null : v; vRegister(); } if (e.target.closest('[data-cellx]')) { RF.cell = null; vRegister(); } };
  $('#rArea').onchange = e => { RF.area = e.target.value; vRegister(); };
  $('#newRA').onclick = () => pickTag(t => openRA(t));
}
function vBypasses() {
  const now = Date.now(), all = REG.filter(isByp), open = all.filter(isOpen).sort((a, b) => (stat(b) === 'Overdue') - (stat(a) === 'Overdue') || inForce(b) - inForce(a) || bypEnd(a) - bypEnd(b));
  const shut = all.filter(e => !isOpen(e)).sort((a, b) => (b.closedAt || b.start) - (a.closedAt || a.start));
  const inf = open.filter(inForce), od = open.filter(e => stat(e) === 'Overdue'), pd = open.filter(e => e.status === 'Pending approval'), hd = open.filter(e => stat(e) === 'Held under RA'), wk = shut.filter(e => (e.closedAt || e.start) > now - 7 * DAYMS);
  const T0 = now - 12 * HR, T1 = now + 36 * HR, X = t => Math.max(0, Math.min(100, (t - T0) / (T1 - T0) * 100));
  const tl = open.length ? `<figure class="tl"><div class="tlr tlh"><span></span><div class="tlt">${[-12, 0, 12, 24, 36].map(h => `<span class="tlk" style="left:${X(now + h * HR)}%">${h === 0 ? 'Now' : (h > 0 ? '+' : '') + h + ' h'}</span>`).join('')}</div></div>
    ${open.map(e => { const st = stat(e), cls = st === 'Overdue' ? 'od' : st === 'Held under RA' ? 'hd' : st === 'Active' ? 'ac' : 'pd', a = X(e.start), b = X(st === 'Overdue' ? now : st === 'Held under RA' ? heldBy(e).validTo : bypEnd(e)); return `<button class="tlr" data-entry="${esc(e.id)}" aria-label="${esc(e.id)} ${esc(st)}"><span class="tn tll">${esc(e.tag)}</span><div class="tlt"><span class="tlb bs-${cls}" style="left:${a}%;width:${Math.max(1.2, b - a)}%"></span>${st === 'Overdue' ? `<span class="tlo" style="left:${X(bypEnd(e))}%;width:${Math.max(.8, X(now) - X(bypEnd(e)))}%"></span>` : ''}<span class="tln" style="left:${X(now)}%"></span></div></button>`; }).join('')}
    <figcaption>Approved windows for the open bypasses, 12 h back to 36 h ahead. <span class="kc bs-ac"></span>in force <span class="kc bs-hd"></span>held under a risk assessment <span class="kc bs-pd"></span>waiting to start or for approval <span class="kc bs-od"></span>past its window.</figcaption></figure>` : '';
  main.innerHTML = `<div class="page"><header class="ph"><h1>Risk</h1>${TABS('bypasses')}<button class="btn pri" id="newByp">Request a bypass</button></header>
   <p class="lede">Safeguards taken out of service under approval. Each one is held to the window its rating allows and is reinstated with a check. Bypasses are not counted as plant risk; one that must stay in place past its limit needs a risk assessment on the <a href="#risk">risk register</a>.</p>
   <div class="rtiles bt">${[[inf.length, 'in force', 'ac'], [od.length, 'past their window', 'od'], [hd.length, 'held under a risk assessment', 'hd'], [pd.length, 'waiting for approval', 'pd']].map(([n, l, c]) => `<div class="rtile${n ? ' bs-' + c : ''}"><b>${n}</b><span>${l}</span></div>`).join('')}</div>
   ${tl}
   <div class="isec"><h3>Open</h3><div class="elist">${open.map(bypRow).join('') || '<p class="empty">No bypasses open.</p>'}</div></div>
   <div class="isec"><h3>Reinstated and closed, ${wk.length} in the last 7 days</h3><div class="elist">${shut.map(bypRow).join('') || '<p class="empty">None yet.</p>'}</div></div>${dbNote()}</div>`;
  $('#newByp').onclick = () => pickTag(t => openBypass(t), p => (p.k === 'ins' || p.k === 'valve') && BYPASSABLE.includes(p.f));
}
function pickTag(cb, only = () => true) {
  layer(`<input id="pq" placeholder="Which equipment or instrument?" autocomplete="off" spellcheck="false" aria-label="Equipment tag"><div class="res" id="pr"></div>`, 'pal');
  const run = () => { const q = nrm($('#pq').value); $('#pr').innerHTML = PLOT.filter(p => only(p) && (!q || nrm(p.id).includes(q) || nrm(nodeName(p.id)).includes(q))).slice(0, 14).map(p => `<button class="it" data-pick="${p.id}"><span class="tn">${esc(p.id)}</span><span>${esc(nodeName(p.id))}</span><small>Area ${p.a}</small></button>`).join(''); };
  $('#pq').oninput = run; $('#pr').onclick = e => { const b = e.target.closest('[data-pick]'); if (b) { closeLayer(); cb(b.dataset.pick); } }; run(); $('#pq').focus();
}
