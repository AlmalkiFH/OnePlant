/* ================================================================== workflows */
const SL = (name, v, labels) => `<div class="slp" role="radiogroup" aria-label="${name}">${[1, 2, 3, 4, 5].map(i => `<button type="button" class="${i === v ? 'on' : ''}" data-sl="${name}" data-v="${i}" title="${labels[i]}" aria-pressed="${i === v}">${i}</button>`).join('')}<span class="muted">${labels[v]}</span></div>`;
const GLY = (s, l) => `<svg class="gly" viewBox="0 0 29 29" aria-hidden="true">${[5, 4, 3, 2, 1].map((r, i) => [1, 2, 3, 4, 5].map((c, j) => `<rect x="${j * 6}" y="${i * 6}" width="5" height="5" rx="1" class="${CK[cat(r, c)]}${r === s && c === l ? ' on' : ''}"/>`).join('')).join('')}</svg>`;
const SLT = (s, l) => `severity ${SEVN[s]}, ${LIKN[l]}`, SLA = (s, l) => `severity ${SEVN[s]}, likelihood ${LIKN[l]}`;
const RATE = (s, l) => `<span class="rate ${CK[cat(s, l)]}" title="${SLA(s, l)}">${GLY(s, l)}<b>${cat(s, l)}</b><span class="rsl">${SLT(s, l)}</span></span>`;
const RPAIR = (s, l, rs, rl, la, lb) => `<div class="rpair"><span class="rpl">${la}</span>${RATE(s, l)}<span class="rpl">${lb}</span>${RATE(rs, rl)}</div>`;
/* tap a cell of the site matrix; a second, dashed cell shows the other state (before or after) */
const MPICK = (key, sel, selLab, oth, othLab) => `<div class="mp" role="group" aria-label="Risk matrix: select the cell">${[5, 4, 3, 2, 1].map(s => `<span class="mpl">${SEVN[s]}</span>` + [1, 2, 3, 4, 5].map(l => { const c = cat(s, l), on = sel && s === sel[0] && l === sel[1], gh = oth && s === oth[0] && l === oth[1];
  return `<button type="button" class="mpk ${CK[c]}${on ? ' on' : ''}${gh && !on ? ' gh' : ''}" data-mp="${key}" data-s="${s}" data-l="${l}" aria-pressed="${!!on}" aria-label="${SLA(s, l)}: ${c}">${on ? `<i>${gh ? 'Both' : selLab}</i>` : gh ? `<i>${othLab}</i>` : ''}</button>`; }).join('')).join('')}<span class="mpa">Likelihood</span>${[1, 2, 3, 4, 5].map(l => `<span class="mpx">${LIKN[l]}</span>`).join('')}</div>`;
function wizShell(title, sub, steps, i, body, foot) {
  return `<header><b>${esc(title)}</b><span class="pill">${esc(sub)}</span><button class="x" data-close aria-label="Close">${icoX}</button></header><div class="bd">
   <ol class="steps">${steps.map((s, k) => `<li class="${k < i ? 'done' : k === i ? 'on' : ''}"><span>${k + 1}</span>${esc(s)}</li>`).join('')}</ol>${body}</div><footer class="wf">${foot}</footer>`;
}
function openBypass(tag) {
  const W = {i:0, tag, reason:'Maintenance', desc:'', when:'now', at:'', hours:8, meas:new Set(), custom:[]};
  const imp0 = () => impactOf(tag, W.hours);
  const draw = () => {
    const imp = imp0(); if (W.S == null) { W.S = imp.S; W.L = imp.L; } const ms = [...measuresFor(tag, imp), ...W.custom.map(t => ({t, cut:false}))];
    const nCut = ms.filter(m => m.cut && W.meas.has(m.t)).length, held = imp.others.length > 0, rL = held ? W.L : reduceL(W.L, nCut), c = cat(W.S, rL), pol = BYP_POLICY[c];
    const sif = ['SIF','esd','relief'].includes(PLOTI[tag].f), noM = sif && !nCut, cred = raCrediting(tag);
    const steps = ['Request', 'What it removes and the rating', 'Review and submit'];
    let body = '';
    if (W.i === 0) body = `<p class="muted">${esc(nodeName(tag))}${PLOTI[tag].on ? ' on ' + esc(PLOTI[tag].on) : ''}. The bypass goes in the bypass log and is linked to this tag.</p>
      <div class="fld"><span>Reason</span><div class="segs2">${['Maintenance','Testing','Faulty instrument','Start-up'].map(r => `<button type="button" class="seg${W.reason === r ? ' on' : ''}" data-w="reason" data-v="${r}">${r}</button>`).join('')}</div></div>
      <label class="fld"><span>What is being done, and why the trip must be bypassed</span><textarea id="wDesc" rows="3">${esc(W.desc)}</textarea></label>
      <div class="fld"><span>Start</span><div class="segs2"><button type="button" class="seg${W.when === 'now' ? ' on' : ''}" data-w="when" data-v="now">Now</button><button type="button" class="seg${W.when === 'later' ? ' on' : ''}" data-w="when" data-v="later">Later</button>${W.when === 'later' ? `<input type="datetime-local" id="wAt" value="${esc(W.at)}">` : ''}</div></div>
      <label class="fld"><span>Planned duration <output>${W.hours} h</output></span><input type="range" id="wH" min="1" max="72" value="${W.hours}"></label>`;
    if (W.i === 1) body = `<div class="isec" style="margin-top:0"><h3>What it takes away</h3>
        ${imp.fns.map(f => `<div class="row"><span class="k">Removes</span><span class="v">${TGB(f)} ${esc(nodeName(f))}${imp.acts.length ? `<small>which acts on ${imp.acts.map(esc).join(', ')}</small>` : ''}</span></div>`).join('') || `<div class="row"><span class="k">Removes</span><span class="v">${esc(PLOTI[tag].f === 'relief' ? 'Overpressure relief on ' + PLOTI[tag].on : PLOTI[tag].f === 'esd' ? 'Emergency isolation on ' + PLOTI[tag].on : 'The alarm on ' + (PLOTI[tag].on || tag))}</span></div>`}
        ${imp.scen.map(s => `<div class="row"><span class="k">${REC[s] && REC[s].lopa ? 'Credited in' : 'Safeguard in'}</span><span class="v">${RL(s)}<small>${esc(REC[s] ? REC[s].t : '')}${REC[s] && REC[s].sev ? ', severity ' + SEVN[REC[s].sev] : ''}</small></span></div>`).join('') || '<div class="row"><span class="k">Credited in</span><span class="v muted">No LOPA or HAZOP record credits it.</span></div>'}
        ${imp.others.map(o => `<div class="row"><span class="k" style="color:var(--late)">Already impaired</span><span class="v">${TGB(o.id)}<small>${esc(o.why)}</small></span></div>`).join('')}
        ${cred.map(r => `<div class="row"><span class="k" style="color:var(--late)">Relied on by</span><span class="v"><button class="lnk" data-entry="${esc(r.id)}">${esc(r.id)}</button> ${CHIP(rcat(r))}<small>${esc(r.title)}. That risk assessment names this function as a control.</small></span></div>`).join('')}
        ${imp.demands ? `<div class="row"><span class="k">Recent demands</span><span class="v">${imp.demands} in the last 12 months</span></div>` : ''}
        <p class="muted" style="margin:8px 0 0">Suggested cell: ${SLT(imp.S, imp.L)}. Severity from the worst credited scenario${imp.S === 5 || imp.S === 4 ? '' : ' or the function type'}; likelihood from duration, impaired layers and recent demands. Tap another cell if you know better.</p></div>
      <div class="fld"><span>Risk while bypassed: severity if the trip is needed, likelihood before measures</span>${MPICK('i', [W.S, W.L], 'Before', rL !== W.L ? [W.S, rL] : null, 'After')}</div>
      <div class="fld"><span>Compensating measures</span>${ms.map(m => `<label class="chk"><input type="checkbox" data-m="${esc(m.t)}"${W.meas.has(m.t) ? ' checked' : ''}> <span>${esc(m.t)} <small class="mk ${m.cut ? 'cut' : ''}">${m.cut ? 'lowers likelihood' : 'recorded only'}</small></span></label>`).join('')}<div class="addm"><input id="wM" placeholder="Add a measure" aria-label="Add a compensating measure"><button type="button" class="btn" id="wMadd">Add</button></div></div>
      <div class="ratebox">${RPAIR(W.S, W.L, W.S, rL, 'Before measures', held ? 'For approval' : `With ${nCut} that lower${nCut === 1 ? 's' : ''} it`)}<p class="muted" style="margin:8px 0 0">${held ? `<b>Measures do not lower this rating:</b> ${imp.others.length} other layer${imp.others.length > 1 ? 's' : ''} in the same scenario ${imp.others.length > 1 ? 'are' : 'is'} already impaired, so approval stays at the level before measures. ` : 'Each measure marked “lowers likelihood” moves it down one step, two at most. Checks and paperwork are recorded but do not change the rating. '}The rating sets who approves and how long the bypass may run; the bypass goes in the bypass log, not the plant risk register. ${c}: approval by ${pol.roles.join(', ')}; at most ${pol.max} h.${W.hours > pol.max ? ` <b style="color:var(--late)">Requested ${W.hours} h is over the limit.</b>` : ''}</p></div>
      ${noM ? '<div class="warnbox">A bypass of a safety trip needs at least one measure that lowers likelihood.</div>' : ''}`;
    if (W.i === 2) body = `<dl class="kvt"><dt>Tag</dt><dd>${esc(tag)}, ${esc(nodeName(tag))}</dd><dt>Reason</dt><dd>${esc(W.reason)}${W.desc ? ': ' + esc(W.desc) : ''}</dd><dt>Start</dt><dd>${W.when === 'now' ? 'Now' : esc(W.at ? fT(new Date(W.at).getTime()) : 'Not set')}</dd><dt>Duration</dt><dd>${W.hours} h</dd><dt>Rating</dt><dd>${RPAIR(W.S, W.L, W.S, rL, 'Before measures', 'With measures')}</dd><dt>Measures</dt><dd>${[...W.meas].map(esc).join('<br>') || 'None'}</dd><dt>Approvals</dt><dd>${pol.roles.map(esc).join(', ')}</dd></dl>
      ${imp.others.length ? `<div class="warnbox">${imp.others.length} other layer${imp.others.length > 1 ? 's' : ''} in the same scenario ${imp.others.length > 1 ? 'are' : 'is'} impaired. The approvers will see this.</div>` : ''}${noM ? '<div class="warnbox">Go back and choose at least one measure that lowers likelihood.</div>' : ''}${cred.length ? `<div class="warnbox">${cred.map(r => r.id).join(', ')} on the risk register rel${cred.length > 1 ? 'y' : 'ies'} on this function. Its owner will see the control as out while the bypass is open.</div>` : ''}${W.hours > pol.max ? `<div class="warnbox">The duration is over the ${pol.max} h limit for a ${c.toLowerCase()} bypass. Shorten it or split the job.</div>` : ''}`;
    const foot = `${W.i ? '<button class="btn" data-wb>Back</button>' : '<span></span>'}${W.i < 2 ? '<button class="btn pri" data-wn>Next</button>' : `<button class="btn pri" data-ws${W.hours > pol.max || (W.when === 'later' && !W.at) || noM ? ' disabled' : ''}>Submit for approval</button>`}`;
    const el = $('#layer aside'), sc = W._i === W.i ? el.querySelector('.bd')?.scrollTop || 0 : 0; W._i = W.i; el.innerHTML = wizShell('Critical bypass', tag, steps, W.i, body, foot); el.querySelector('.bd').scrollTop = sc; bindWiz(el);
  };
  const bindWiz = el => {
    el.onclick = e => { const b = e.target.closest('[data-w]'); if (b) { W[b.dataset.w] = b.dataset.v; draw(); }
      const mp = e.target.closest('[data-mp]'); if (mp) { W.S = +mp.dataset.s; W.L = +mp.dataset.l; draw(); }
      if (e.target.closest('[data-wn]')) { if (W.i === 0) { W.S = null; } W.i++; draw(); }
      if (e.target.closest('[data-wb]')) { W.i--; draw(); }
      if (e.target.closest('#wMadd')) { const v = $('#wM').value.trim(); if (v) { W.custom.push(v); W.meas.add(v); draw(); } }
      if (e.target.closest('[data-ws]')) submit(); };
    el.onchange = e => { const m = e.target.closest('[data-m]'); if (m) { m.checked ? W.meas.add(m.dataset.m) : W.meas.delete(m.dataset.m); draw(); } };
    el.oninput = e => { if (e.target.id === 'wDesc') W.desc = e.target.value; if (e.target.id === 'wAt') W.at = e.target.value; if (e.target.id === 'wH') { W.hours = +e.target.value; e.target.previousElementSibling.querySelector('output').textContent = W.hours + ' h'; } };
  };
  const submit = () => { const imp = imp0(), ms = measuresFor(tag, imp), nCut = ms.filter(m => m.cut && W.meas.has(m.t)).length, rL = imp.others.length ? W.L : reduceL(W.L, nCut), c = cat(W.S, rL), now = Date.now();
    const e = {id:nextId('BYP'), type:'Bypass', tag, area:PLOTI[tag].a, title:`Bypass ${tag}${W.desc ? ': ' + W.desc.slice(0, 70) : ''}`, reason:W.reason, desc:W.desc, start:W.when === 'now' ? now : new Date(W.at).getTime(), hours:W.hours, S:W.S, L:W.L, rS:W.S, rL, measures:[...W.meas], required:BYP_POLICY[c].roles, approvals:[], status:'Pending approval', created:now, by:MYID, impact:{fns:imp.fns, scen:imp.scen, others:imp.others}};
    save(e); openEntry(e.id); };
  layer('', 'drawer wiz'); draw();
}
function openRA(tag, pre = {}) {
  const sg = raSuggest(tag);
  const W = {i:0, tag, title:pre.title || '', kind:pre.kind || 'Task', fromByp:pre.fromByp, days:7, hz:new Set(pre.hz || []), ctl:new Set(pre.ctl || []), extra:new Set(), cust:{hz:[...(pre.hz || [])], ctl:[...(pre.ctl || [])], extra:[]}, S:pre.S || null, L:pre.L || null, rS:null, rL:null};
  const ok1 = () => W.hz.size && W.ctl.size && W.S, ok2 = () => !!W.rS;
  const steps = ['Scope', 'Hazards and existing controls', 'Extra controls and residual risk', 'Review and submit'];
  const list = (key, items) => `${[...items, ...W.cust[key]].map(t => `<label class="chk"><input type="checkbox" data-k="${key}" data-m="${esc(t)}"${W[key].has(t) ? ' checked' : ''}> ${esc(t)}</label>`).join('')}<div class="addm"><input id="add-${key}" placeholder="Add your own" aria-label="Add"><button type="button" class="btn" data-add="${key}">Add</button></div>`;
  const draw = () => {
    let body = '';
    if (W.i === 0) body = `<p class="muted">${esc(nodeName(tag))}, Area ${PLOTI[tag].a}. The assessment goes on the risk register, linked to ${esc(tag)}.</p>
      <label class="fld"><span>Activity or condition</span><input id="wT" value="${esc(W.title)}" placeholder="e.g. Replace the mechanical seal on ${esc(tag)}"></label>
      <div class="fld"><span>Type</span><div class="segs2">${['Task','Temporary operation','Equipment condition','Change'].map(k => `<button type="button" class="seg${W.kind === k ? ' on' : ''}" data-w="kind" data-v="${k}">${k}</button>`).join('')}</div></div>
      <label class="fld"><span>Valid for <output>${W.days} days</output></span><input type="range" id="wD" min="1" max="90" value="${W.days}"></label>`;
    if (W.i === 1) body = `<div class="fld"><span>Hazards ${sg.pha.length ? `<small class="muted">${sg.pha.length} from the HAZOP for this item</small>` : ''}</span>${list('hz', sg.hz)}</div>
      <div class="fld"><span>Existing controls <small class="muted">from the HAZOP and the trips on this item</small></span>${list('ctl', sg.ctl)}</div>
      <div class="fld"><span>Risk with existing controls: tap the cell</span>${MPICK('i', W.S ? [W.S, W.L] : null, 'Now')}</div>${W.S ? `<div class="ratebox">${RATE(W.S, W.L)}</div>` : ''}${ok1() ? '' : `<p class="need">To continue: ${[!W.hz.size && 'pick at least one hazard', !W.ctl.size && 'one existing control', !W.S && 'tap a cell'].filter(Boolean).join(', ')}.</p>`}`;
    if (W.i === 2) body = `<div class="fld"><span>Extra controls for this job</span>${list('extra', sg.extra)}</div>
      <div class="fld"><span>Residual risk with the extra controls: tap the cell</span>${MPICK('r', W.rS ? [W.rS, W.rL] : null, 'After', [W.S, W.L], 'Before')}</div>
      ${W.rS ? `<div class="ratebox">${RPAIR(W.S, W.L, W.rS, W.rL, 'Before', 'Residual')}<p class="muted" style="margin:8px 0 0">${cat(W.rS, W.rL)}: approval by ${RA_POLICY[cat(W.rS, W.rL)].join(', ')}.</p></div>` : '<p class="need">To continue: tap the cell for the residual risk.</p>'}`;
    if (W.i === 3) body = `<dl class="kvt"><dt>Tag</dt><dd>${esc(tag)}</dd><dt>Activity</dt><dd>${esc(W.title || 'Untitled')}, ${esc(W.kind)}</dd><dt>Valid for</dt><dd>${W.days} days</dd><dt>Hazards</dt><dd>${[...W.hz].map(esc).join('<br>') || 'None selected'}</dd><dt>Existing controls</dt><dd>${[...W.ctl].map(esc).join('<br>') || 'None'}</dd><dt>Extra controls</dt><dd>${[...W.extra].map(esc).join('<br>') || 'None'}</dd><dt>Rating</dt><dd>${RPAIR(W.S, W.L, W.rS, W.rL, 'Before', 'Residual')}</dd><dt>Approvals</dt><dd>${RA_POLICY[cat(W.rS, W.rL)].map(esc).join(', ')}</dd></dl>`;
    const foot = `${W.i ? '<button class="btn" data-wb>Back</button>' : '<span></span>'}${W.i < 3 ? `<button class="btn pri" data-wn${(W.i === 0 && !W.title.trim()) || (W.i === 1 && !ok1()) || (W.i === 2 && !ok2()) ? ' disabled' : ''}>Next</button>` : '<button class="btn pri" data-ws>Submit for approval</button>'}`;
    const el = $('#layer aside'), sc = W._i === W.i ? el.querySelector('.bd')?.scrollTop || 0 : 0; W._i = W.i; el.innerHTML = wizShell('Risk assessment', tag, steps, W.i, body, foot); el.querySelector('.bd').scrollTop = sc;
    el.onclick = e => { const b = e.target.closest('[data-w]'); if (b) { W[b.dataset.w] = b.dataset.v; draw(); }
      const mp = e.target.closest('[data-mp]'); if (mp) { const sv = +mp.dataset.s, lv = +mp.dataset.l; if (mp.dataset.mp === 'i') { W.S = sv; W.L = lv; W.rS = null; W.rL = null; } else { W.rS = sv; W.rL = lv; } draw(); }
      const ad = e.target.closest('[data-add]'); if (ad) { const k = ad.dataset.add, v = $('#add-' + k).value.trim(); if (v) { W.cust[k].push(v); W[k].add(v); draw(); } }
      if (e.target.closest('[data-wn]') && !e.target.closest('[disabled]')) { W.i++; draw(); } if (e.target.closest('[data-wb]')) { W.i--; draw(); }
      if (e.target.closest('[data-ws]')) { const now = Date.now(), c = cat(W.rS, W.rL); const en = {id:nextId('RA'), type:'Risk assessment', tag, area:PLOTI[tag].a, kind:W.kind, title:W.title.trim(), start:now, validTo:now + W.days * DAYMS, S:W.S, L:W.L, rS:W.rS, rL:W.rL, hazards:[...W.hz], controls:[...W.ctl], extra:[...W.extra], required:RA_POLICY[c], approvals:[], status:'Pending approval', created:now, by:MYID, ...(W.fromByp ? {fromByp:W.fromByp} : {})}; save(en); openEntry(en.id); } };
    el.onchange = e => { const m = e.target.closest('[data-m]'); if (m) { const s = W[m.dataset.k]; m.checked ? s.add(m.dataset.m) : s.delete(m.dataset.m); draw(); } };
    el.oninput = e => { if (e.target.id === 'wT') { W.title = e.target.value; const n = $('[data-wn]'); if (n) n.disabled = !W.title.trim(); } if (e.target.id === 'wD') { W.days = +e.target.value; e.target.previousElementSibling.querySelector('output').textContent = W.days + ' days'; } };
  };
  layer('', 'drawer wiz'); draw();
}
function openEntry(id) { layer(`<div id="entryBody" data-id="${esc(id)}"></div>`, 'drawer wiz'); entryBody(id); }
function entryBody(id) {
  const el = $('#entryBody'); const e = REG.find(x => x.id === id); if (!el || !e) return;
  const s = stat(e), byp = e.type === 'Bypass';
  const stages = byp ? ['Requested','Approved','Active','Reinstated'] : ['Requested','Approved','Closed'];
  const at = byp ? (s === 'Pending approval' ? 0 : s === 'Approved' ? 1 : ['Active','Overdue'].includes(s) ? 2 : 3) : (s === 'Pending approval' ? 0 : ['Approved','Expired'].includes(s) ? 1 : 2);
  const missing = e.required.filter(r => !e.approvals.some(a => a.role === r));
  const imp = byp ? (e.impact || {fns:[], scen:[], others:[]}) : null;
  el.innerHTML = `<header><b>${esc(e.id)}</b>${SPILL(s)}<button class="x" data-close aria-label="Close">${icoX}</button></header><div class="bd">
    <ol class="steps">${stages.map((t, k) => `<li class="${k < at || (k === at && !isOpen(e)) ? 'done' : k === at ? 'on' : ''}"><span>${k + 1}</span>${t}</li>`).join('')}</ol>
    <h3 style="font-size:20px;margin:4px 0">${esc(e.title)}</h3><p class="muted" style="margin:0">${byp ? 'Critical bypass' : esc(e.type)}${e.kind ? ', ' + esc(e.kind) : ''} on ${TGB(e.tag)}, Area ${e.area}${e.sample ? ', sample entry' : ''}${e.record ? ', ' + RL(e.record) : ''}${e.fromByp ? `, raised to keep <button class="lnk" data-entry="${esc(e.fromByp)}">${esc(e.fromByp)}</button> in place` : ''}</p>
    ${byp && s === 'Overdue' ? (heldBy(e) ? `<div class="warnbox"><b>Past its approved window.</b> <button class="lnk" data-entry="${esc(heldBy(e).id)}">${esc(heldBy(e).id)}</button> was raised to keep it in place and is waiting for approval. Until it is approved, reinstate or stop the job.</div>` : `<div class="warnbox"><b>Past its approved window.</b> Reinstate it now. If the trip has to stay bypassed, raise a risk assessment: that puts it on the plant risk register with its own controls and approvals. <button class="btn" data-act="toRA" style="margin-top:8px">Raise a risk assessment</button></div>`) : ''}
    ${byp && s === 'Held under RA' ? `<div class="okbox">Past its bypass window and held in place under <button class="lnk" data-entry="${esc(heldBy(e).id)}">${esc(heldBy(e).id)}</button>, approved and valid to ${fD(heldBy(e).validTo)}. Reinstate as soon as the job allows.</div>` : ''}
    ${!byp && e.fromByp && REG.find(b => b.id === e.fromByp) ? (() => { const b = REG.find(x => x.id === e.fromByp); return `<div class="okbox">Keeps <button class="lnk" data-entry="${esc(b.id)}">${esc(b.id)}</button> in place: ${esc(b.title)}. ${isOpen(b) ? `Its window ended ${left2(bypEnd(b))}.` : 'That bypass is now ' + esc(stat(b).toLowerCase()) + '.'}</div>`; })() : ''}
    ${!byp && isOpen(e) && ctlOut(e).length ? `<div class="warnbox"><b>A control this assessment relies on is out.</b>${ctlOut(e).map(o => `<br>${TGB(o.c)} ${esc(o.why)}`).join('')}</div>` : ''}
    ${byp && isOpen(e) && raCrediting(e.tag).length ? `<div class="warnbox">${raCrediting(e.tag).map(r => `<button class="lnk" data-entry="${esc(r.id)}">${esc(r.id)}</button> ${CHIP(rcat(r))}`).join(' ')} on the risk register names this function as a control.</div>` : ''}
    <div class="ratebox">${byp ? '<p class="rpl" style="margin:0 0 8px">Bypass rating. It sets the approvers and the time limit, and is not counted as plant risk.</p>' : ''}${RPAIR(e.S, e.L, e.rS, e.rL, byp ? 'Before measures' : 'Before', byp ? 'With measures' : 'Residual')}</div>
    <dl class="kvt">${byp ? `<dt>Reason</dt><dd>${esc(e.reason)}${e.desc ? ': ' + esc(e.desc) : ''}</dd><dt>Window</dt><dd>${fT(e.start)} for ${e.hours} h${['Active','Overdue'].includes(s) ? `, ends <span class="cd" data-t="${e.start + e.hours * HR}">${left2(e.start + e.hours * HR)}</span>` : ''}</dd><dt>Measures</dt><dd>${(e.measures || []).map(esc).join('<br>') || 'None'}</dd>`
      : `<dt>Hazards</dt><dd>${(e.hazards || []).map(esc).join('<br>')}</dd><dt>Existing controls</dt><dd>${(e.controls || []).map(esc).join('<br>')}</dd><dt>Extra controls</dt><dd>${(e.extra || []).map(esc).join('<br>')}</dd><dt>Valid</dt><dd>${fD(e.start)} to ${fD(e.validTo)}</dd>`}
      <dt>Raised</dt><dd>${fT(e.created)} by ${esc(who(e.by || 'sample'))}</dd></dl>
    ${byp && (imp.scen.length || imp.others.length) ? `<div class="isec"><h3>Linked records</h3>${imp.scen.map(x => `<div class="row"><span class="k">Impairs</span><span class="v">${RL(x)}<small>${esc(REC[x] ? REC[x].t : '')}</small></span></div>`).join('')}${imp.others.map(o => `<div class="row"><span class="k" style="color:var(--late)">Also impaired</span><span class="v">${TGB(o.id)}<small>${esc(o.why)}</small></span></div>`).join('')}</div>` : ''}
    ${byp && e.ext ? `<div class="isec"><h3>Extension of ${e.ext.hours} h requested, approvals ${e.ext.approvals.length} of ${e.required.length}</h3>${e.required.map(r => { const a = e.ext.approvals.find(x => x.role === r); return `<div class="row"><span class="k">${esc(r)}</span><span class="v">${a ? `Approved by ${esc(who(a.by))}<small>${fT(a.at)}</small>` : `<button class="btn" data-xap="${esc(r)}">Approve as ${esc(r)}</button>`}</span></div>`; }).join('')}<p class="muted" style="margin:6px 0 0">The bypass keeps its current window until every approver agrees.</p><p class="acts"><button class="btn" data-act="extx">Withdraw the request</button></p></div>` : ''}
    <div class="isec"><h3>Approvals ${e.approvals.length} of ${e.required.length}</h3>${e.required.map(r => { const a = e.approvals.find(x => x.role === r); return `<div class="row"><span class="k">${esc(r)}</span><span class="v">${a ? `Approved by ${esc(who(a.by))}<small>${fT(a.at)}</small>` : s === 'Pending approval' ? `<button class="btn" data-ap="${esc(r)}">Approve as ${esc(r)}</button>` : '<span class="muted">Not given</span>'}</span></div>`; }).join('')}
      <p class="muted" style="margin:6px 0 0">In this prototype anyone can approve. In service, each button is offered only to people who hold that role.</p></div>
    <div class="acts">${s === 'Pending approval' ? `<button class="btn" data-act="Rejected">Reject</button>` : ''}
      ${byp && s === 'Approved' ? '<button class="btn pri" data-act="Active">Start the bypass</button>' : ''}
      ${byp && ['Active','Overdue','Held under RA'].includes(s) ? '<label class="chk" style="flex-basis:100%"><input type="checkbox" id="rtest"> Trip reinstated and function checked</label><button class="btn pri" data-act="Reinstated" id="rbtn" disabled>Reinstate</button>' : ''}
      ${byp && s === 'Active' && !e.ext ? (e.hours + 4 <= BYP_POLICY[rcat(e)].max ? '<button class="btn" data-act="ext">Request 4 h more</button>' : `<span class="muted" style="flex-basis:100%">At the ${BYP_POLICY[rcat(e)].max} h limit for a ${rcat(e).toLowerCase()} bypass. To keep it longer, raise a risk assessment.</span><button class="btn" data-act="toRA">Raise a risk assessment</button>`) : ''}
      ${!byp && ['Approved','Expired'].includes(s) ? '<button class="btn pri" data-act="Closed">Close the assessment</button>' : ''}
      ${!byp && s === 'Expired' ? '<button class="btn" data-act="renew">Renew: send for approval</button>' : ''}
      <button class="btn" data-graph="${esc(N.has(e.id) ? e.id : e.tag)}">See it in the graph</button></div></div>`;
  el.onclick = ev => { const ap = ev.target.closest('[data-ap]'); const ac = ev.target.closest('[data-act]'), xa = ev.target.closest('[data-xap]'); if (!ap && !ac && !xa) return;
    if (ac && ac.dataset.act === 'toRA') { const im = e.impact && e.impact.scen && e.impact.scen.length ? e.impact : impactOf(e.tag, e.hours, e.id), fn = bypFns(e);
      openRA(e.tag, {title:`Keep ${e.tag} bypassed past ${e.id}’s window`, kind:'Temporary operation', fromByp:e.id, S:e.S, L:e.L,
        hz:[...im.scen.map(x => `Demand on ${fn.join(', ') || e.tag} while bypassed: ${REC[x] ? REC[x].t : x}`), ...(im.others.length ? [`Other layers in the same scenario already impaired: ${im.others.map(o => o.id).join(', ')}`] : [])],
        ctl:[...(e.measures || [])]}); return; }
    const n = {...e, approvals:[...e.approvals]};
    if (xa) { const x = {...n.ext, approvals:[...n.ext.approvals, {role:xa.dataset.xap, by:MYID, at:Date.now()}]}; if (n.required.every(r => x.approvals.some(a => a.role === r))) { n.hours += x.hours; n.log = [...(n.log || []), {t:`Extended by ${x.hours} h`, at:Date.now()}]; delete n.ext; } else n.ext = x; save(n); return; }
    if (ap) { n.approvals.push({role:ap.dataset.ap, by:MYID, at:Date.now()}); if (n.required.every(r => n.approvals.some(a => a.role === r))) n.status = 'Approved'; }
    if (ac) { const a = ac.dataset.act; if (a === 'Active') { n.status = 'Active'; if (n.start > Date.now()) n.start = Date.now(); } else if (a === 'ext') { n.ext = {hours:4, approvals:[], at:Date.now(), by:MYID}; } else if (a === 'extx') { delete n.ext; } else if (a === 'renew') { n.validTo = Date.now() + 7 * DAYMS; n.status = 'Pending approval'; n.approvals = []; n.log = [...(n.log || []), {t:'Renewal sent for approval', at:Date.now()}]; } else { n.status = a; n.closedAt = Date.now(); } }
    save(n); };
  const rt = $('#rtest'); if (rt) rt.onchange = () => { $('#rbtn').disabled = !rt.checked; };
}
setInterval(() => $$('.cd').forEach(c => c.textContent = left2(+c.dataset.t)), 30000);
