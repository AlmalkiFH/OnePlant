const relInv = r => ({'feeds':'fed by','measures':'measured by','located at':'has','sits on':'carries','signals':'signalled by','controls':'controlled by','initiates':'initiated by','acts on':'actuated by','initiated by':'initiates','estimates':'estimated by','tests':'tested by','credits':'credited by','assumes':'assumed by','limits':'limited by','changes':'changed by','adds':'added by','replaces':'replaced','replaced by':'replaces','names':'named by','mentions':'mentioned by','defers':'deferred by','asks for':'asked for by','observed on':'has'}[r] || r + ' (from)');
/* ================================================================== graph view */
let cy = null, lens = 'process', sel = null, mode = 'list', trc = null;
const col = v => { const p = document.createElement('i'); p.style.color = `var(${v})`; document.body.append(p); const c = getComputedStyle(p).color; p.remove(); return c; };
function cyStyle() {
  const C = Object.fromEntries(['--bg','--ink','--sub','--line','--paper','--eq','--cl','--cg','--cc','--sig','--acc','--p1','--p2','--p3'].map(v => [v, col(v)]));
  const svc = {liq:C['--cl'], vap:C['--cg'], cw:C['--cc']};
  return [
    {selector:'node', style:{'label':'data(label)', 'font-family':'Instrument Sans, sans-serif', 'font-size':13, 'color':C['--ink'], 'text-valign':'bottom', 'text-margin-y':3, 'background-color':C['--bg'], 'border-width':1.6, 'border-color':C['--eq'], 'width':20, 'height':20, 'text-background-color':C['--paper'], 'text-background-opacity':.8, 'text-background-padding':1.5, 'min-zoomed-font-size':6}},
    {selector:'node[type="eq"]', style:{'shape':'round-rectangle', 'width':'data(w)', 'height':34, 'text-valign':'center', 'text-margin-y':0, 'font-size':20, 'font-weight':600, 'border-width':2.4, 'text-background-opacity':0}},
    {selector:'node[type="line"]', style:{'shape':'round-rectangle', 'width':'data(w)', 'height':24, 'text-valign':'center', 'text-margin-y':0, 'font-size':15, 'color':C['--sub'], 'border-width':2, 'text-background-opacity':0}},
    {selector:'node[svc="liq"]', style:{'border-color':svc.liq}}, {selector:'node[svc="vap"]', style:{'border-color':svc.vap}}, {selector:'node[svc="cw"]', style:{'border-color':svc.cw}},
    {selector:'node[type="ins"]', style:{'shape':'ellipse', 'width':54, 'height':54, 'text-valign':'center', 'text-margin-y':0, 'text-wrap':'wrap', 'font-size':14, 'text-background-opacity':0}},
    {selector:'node[type="calc"]', style:{'shape':'round-diamond', 'width':34, 'height':34, 'border-color':C['--sig']}},
    {selector:'node[type="fn"]', style:{'shape':'hexagon', 'width':38, 'height':32, 'background-color':C['--paper'], 'border-color':C['--sig'], 'font-size':14}},
    {selector:'node[type="bl"]', style:{'shape':'cut-rectangle', 'width':'data(w)', 'height':26, 'text-valign':'center', 'text-margin-y':0, 'font-family':'Instrument Sans, sans-serif', 'font-size':15, 'color':C['--sub'], 'border-color':C['--line'], 'background-color':C['--paper'], 'text-background-opacity':0}},
    {selector:'node[type="ghost"]', style:{'shape':'ellipse', 'width':50, 'height':50, 'border-style':'dashed', 'border-width':2, 'border-color':C['--p1'], 'color':C['--p1'], 'text-valign':'center', 'text-margin-y':0, 'text-wrap':'wrap', 'font-size':13, 'text-background-opacity':0}},
    {selector:'node[type="doc"]', style:{'shape':'rectangle', 'width':16, 'height':20, 'border-color':C['--sub'], 'font-size':12, 'color':C['--sub']}},
    {selector:'node[type="plan"]', style:{'shape':'triangle', 'width':20, 'height':18, 'border-color':C['--sub'], 'font-size':12, 'color':C['--sub']}},
    {selector:'node[type="event"]', style:{'shape':'diamond', 'width':17, 'height':17, 'border-color':C['--sub'], 'font-size':12, 'color':C['--sub']}},
    {selector:'node[type="mail"], node[type="cal"]', style:{'shape':'round-rectangle', 'width':20, 'height':14, 'border-color':C['--sub'], 'font-size':12, 'color':C['--sub']}},
    {selector:'node[type="risk"]', style:{'shape':'tag', 'width':22, 'height':18, 'border-color':C['--ink'], 'font-size':12, 'font-family':'Instrument Sans, sans-serif'}},
    {selector:'node[cat="Major"]', style:{'background-color':col('--rk4')}}, {selector:'node[cat="Significant"]', style:{'background-color':col('--rk3')}}, {selector:'node[cat="Minor"]', style:{'background-color':col('--rk2')}}, {selector:'node[cat="Insignificant"]', style:{'background-color':col('--rk1')}}, {selector:'node.byx', style:{'border-style':'dashed', 'border-width':3, 'border-color':col('--acc'), 'label':'data(label)'}}, {selector:'node[cat="Bypass"]', style:{'background-color':C['--bg'], 'border-color':col('--acc'), 'border-width':2.5, 'border-style':'dashed'}},
    {selector:'node.p1', style:{'underlay-color':C['--p1'], 'underlay-opacity':.28, 'underlay-padding':9, 'border-color':C['--p1']}},
    {selector:'node.p2', style:{'underlay-color':C['--p2'], 'underlay-opacity':.3, 'underlay-padding':6}},
    {selector:'node.p3', style:{'underlay-color':C['--p3'], 'underlay-opacity':.25, 'underlay-padding':5}},
    {selector:'node.hid', style:{'display':'none'}},
    {selector:'node.fade', style:{'opacity':.16}},
    {selector:'node.hl', style:{'border-color':C['--acc'], 'border-width':3, 'opacity':1}},
    {selector:'node:selected, node.selx', style:{'border-color':C['--acc'], 'border-width':4, 'overlay-color':C['--acc'], 'overlay-opacity':.08}},
    {selector:'edge', style:{'width':.8, 'line-color':C['--line'], 'curve-style':'bezier', 'opacity':.9, 'target-arrow-shape':'none', 'font-size':12, 'font-family':'Instrument Sans, sans-serif', 'color':C['--sub'], 'text-rotation':'autorotate', 'text-background-color':C['--paper'], 'text-background-opacity':.9}},
    {selector:'edge[cls="flow"]', style:{'width':3.2, 'target-arrow-shape':'triangle', 'arrow-scale':1}},
    {selector:'edge[svc="liq"]', style:{'line-color':svc.liq, 'target-arrow-color':svc.liq}}, {selector:'edge[svc="vap"]', style:{'line-color':svc.vap, 'target-arrow-color':svc.vap}}, {selector:'edge[svc="cw"]', style:{'line-color':svc.cw, 'target-arrow-color':svc.cw}},
    {selector:'edge[cls="inline"]', style:{'width':3, 'line-style':'dotted'}},
    {selector:'edge[cls="signal"]', style:{'width':1.6, 'line-style':'dashed', 'line-color':C['--sig'], 'target-arrow-shape':'triangle', 'target-arrow-color':C['--sig'], 'arrow-scale':.6}},
    {selector:'edge.far', style:{'opacity':.22}},
    {selector:'edge.hid', style:{'display':'none'}},
    {selector:'edge.fade', style:{'opacity':.08}},
    {selector:'edge.hl', style:{'width':6, 'line-color':C['--acc'], 'target-arrow-color':C['--acc'], 'opacity':1, 'label':'data(rel)', 'z-index':10}},
    {selector:'edge.near', style:{'opacity':1, 'width':2, 'label':'data(rel)'}}
  ];
}
const INFO = new Set(['doc','event','plan','mail','cal']);
function initCy(el) {
  const els = [];
  N.forEach(n => { const p = POS[n.id], lab = n.type === 'ins' ? n.isa + '\n' + n.num : n.type === 'ghost' ? n.id.replace('-', '\n') : n.id;
    els.push({group:'nodes', data:{id:n.id, label:lab, type:n.type, svc:n.svc || '', area:n.area || 12, cat:n.cat || '', w:n.type === 'bl' ? lab.length * 8.4 + 22 : n.type === 'line' ? lab.length * 9.4 + 16 : lab.length * 12.4 + 20}, position:p ? {x:p[0] * K, y:p[1] * K} : {x:0, y:0}, classes:[INFO.has(n.type) ? 'info' : '', topP(n.id) ? 'p' + topP(n.id) : '', bypassedNow(n.id) ? 'byx' : ''].join(' '), locked:!!p}); });
  E.forEach(e => els.push({group:'edges', data:{id:e.id, source:e.s, target:e.t, rel:e.rel, cls:e.cls, svc:e.svc || ''}, classes:(N.get(e.s).area || 12) !== (N.get(e.t).area || 12) ? 'far' : ''}));
  // seed loose nodes beside the first plant item they touch, then let the layout settle them
  const seeded = new Map();
  const stack = new Map();
  els.forEach(o => { if (o.group !== 'nodes' || POS[o.data.id] || o.data.type !== 'risk') return; const e = REG.find(x => x.id === o.data.id); const a = e && POS[e.tag]; if (!a) return; const k = stack.get(e.tag) || 0; stack.set(e.tag, k + 1); o.position = {x:a[0] * K + 34 + (k % 2) * 46, y:a[1] * K - 30 - Math.floor(k / 2) * 34}; o.locked = false; o.placed = true; });
  els.forEach(o => { if (o.group !== 'nodes' || POS[o.data.id] || o.placed) return; const anchor = near(o.data.id).find(x => POS[x]) || 'TK-1201', k = (seeded.get(anchor) || 0) + 1; seeded.set(anchor, k); const a = POS[anchor], ang = k * 2.39996 + .6, r = 58 + 7 * k; o.position = {x:a[0] * K + Math.cos(ang) * r, y:a[1] * K + Math.sin(ang) * r}; o.locked = false; });
  cy = cytoscape({container:el, elements:els, layout:{name:'preset'}, style:cyStyle(), minZoom:.15, maxZoom:3, boxSelectionEnabled:false});
  cy.nodes().unlock();
  applyLens();
  cy.on('tap', 'node', e => selectNode(e.target.id()));
  cy.on('tap', e => { if (e.target === cy) clearSel(); });
}
function applyLens(reveal = new Set()) {
  cy.batch(() => { cy.nodes('.info').forEach(n => n.toggleClass('hid', lens === 'process' && !reveal.has(n.id())));
    cy.edges().forEach(e => e.toggleClass('hid', e.source().hasClass('hid') || e.target().hasClass('hid'))); });
}
function focus(ids, pathEdges = [], keepView = false) {
  const set = new Set(ids);
  applyLens(set);
  cy.batch(() => { cy.elements().removeClass('fade hl near selx'); if (!ids.length) return;
    cy.nodes().forEach(n => { if (!set.has(n.id())) n.addClass('fade'); });
    cy.edges().forEach(e => { if (pathEdges.includes(e.id())) e.addClass('hl'); else if (set.has(e.source().id()) && set.has(e.target().id())) e.addClass('near'); else e.addClass('fade'); });
    ids.forEach(id => cy.getElementById(id).addClass('hl')); });
  if (!keepView) cy.animate({fit:{eles:cy.nodes().filter(n => set.has(n.id())), padding:50}, duration:matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 350});
}
function clearSel() { sel = null; trc = null; mode === 'trace' && (mode = 'list'); cy.elements().removeClass('fade hl near selx'); applyLens(); inspector(); left(); }

/* --- left panel: abnormalities or trace */
function left() {
  const el = $('#left'); if (!el) return;
  if (trc) { const t = trc, mx = Math.max(...t.sus.map(s => s.s), 1);
    el.innerHTML = `<h2>Trace from ${esc(t.sym)}</h2><p class="muted">Everything within five hops of ${esc(t.sym)} in the graph, ranked by what is abnormal on it and how close it is. ${t.first < ASOF ? 'First trip ' + fD(t.first) + '.' : ''}</p><button class="btn" id="endTrace">End trace</button>
     <h3 style="font-size:15px;margin:16px 0 4px">Process signals, ranked</h3>${t.sus.map(s => `<div class="sus"><div class="hd">${TGB(s.id)}<span class="muted">${esc(nodeName(s.id))}</span><span class="sc">${num(s.s, 1)}</span></div><div class="bar"><b style="width:${Math.round(s.s / mx * 100)}%"></b></div>${chainHTML(s.path)}<ul>${s.f.map(f => `<li><a class="lnk" href="#graph" data-f="${f.id}">${esc(cap(f.say))}</a></li>`).join('')}</ul></div>`).join('') || '<p class="muted">Nothing abnormal within reach.</p>'}
     <h3 style="font-size:15px;margin:18px 0 4px">Records with open issues nearby</h3>${t.recs.map(s => `<div class="sus"><div class="hd">${REF(s.id)}<span class="sc">${num(s.s, 1)}</span></div><ul>${s.f.map(f => `<li><a class="lnk" href="#graph" data-f="${f.id}">${esc(cap(f.say))}</a></li>`).join('')}</ul></div>`).join('')}
     <h3 style="font-size:15px;margin:18px 0 4px">Changes before the symptom</h3><p class="muted">Changes within reach in the three years before ${fD(t.first)}.</p>${t.changes.map(n => `<div class="row"><span class="k mono">${fD(dt(n.d))}</span><div class="v">${n.rec ? RL(n.id) : SC('pi')} ${esc(n.name)}<small>${t.dist.get(n.id)} hops from ${esc(t.sym)}</small></div></div>`).join('')}`;
    $('#endTrace').onclick = clearSel; return; }
  const rules = Object.keys(RULES).filter(r => F.some(f => f.rule === r));
  el.innerHTML = `<h2>${F.length} findings</h2><p class="muted">Found by ${rules.length} rules that compare what the systems say about the same item.</p>
   <select id="rf" aria-label="Kind of finding"><option value="">Every kind</option>${rules.map(r => `<option value="${r}"${lrule === r ? ' selected' : ''}>${esc(RULES[r][0])} (${F.filter(f => f.rule === r).length})</option>`).join('')}</select>
      <div>${F.filter(f => !lrule || f.rule === lrule).map(f => `<button class="fi${sel === f.id ? ' on' : ''}" data-f="${f.id}">${PR(f.p)}<b>${esc(cap(f.say))}</b><small>${esc(RULES[f.rule][0])}</small></button>`).join('')}</div>`;
  $('#rf').onchange = e => { lrule = e.target.value; left(); };
}
let lrule = '';

/* --- right panel: inspector */
function inspector() {
  const el = $('#right'); if (!el) return;
  if (!sel) { el.innerHTML = `<h2>Knowledge graph</h2><p class="muted">${N.size} nodes and ${E.length} links, built from the P&IDs in SPF, ${RECS.length} records from ${Object.keys(SRC).length} systems and the risk register. It opens on Area 12; the rest of the site sits below it.</p>
    <div class="empty">Select any node to see everything every system knows about it. Select a finding to see the records behind it. Start a trace from a symptom to rank what is connected to it.</div>
    <div class="acts"><button class="btn pri" data-trace="K-1202A">Trace from K-1202A trips</button><button class="btn" data-node="E-1203">Open E-1203</button></div>
    <details class="isec"><summary style="cursor:pointer;font-weight:600;font-size:14px;color:var(--sub)">What the shapes mean</summary>${[['Equipment','eq'],['Line, coloured by service','line'],['Instrument, ISA tag','ins'],['Protective function','fn'],['Tag a document names but SPF does not have','ghost'],['Document','doc'],['Event','event'],['Test or inspection plan','plan']].map(([t, k]) => `<div class="row"><span class="k">${esc(TYPE[k])}</span><span class="v">${esc(t)}</span></div>`).join('')}</details>`; return; }
  const f = F.find(x => x.id === sel);
  if (f) { el.innerHTML = `<div class="ih">${PR(f.p, null, 20)}<span class="ityp">${PRN[f.p]}, ${esc(RULES[f.rule][0])}</span></div><h2 style="margin-top:6px">${esc(cap(f.say))}</h2>
     <div class="isec"><h3>Evidence, by system</h3>${f.ev.map(([r, t]) => `<div class="ev"><div class="who">${REC[r] ? SC(REC[r].s) + ' ' + RL(r) : SRC[r] ? SC(r) + ' ' + esc(SRC[r].n) : TGB(r)}</div>${esc(t)}</div>`).join('')}</div>
     ${f.why ? `<p style="font-size:15px">${esc(f.why)}</p>` : ''}
     <div class="isec"><h3>In the graph</h3><p style="margin:0">${f.nodes.map(TGB).join(' ')}</p></div>
     <div class="acts"><button class="btn" data-trace="${esc(f.nodes.find(n => N.get(n).type === 'eq') || f.nodes[0])}">Trace from here</button><button class="btn" data-askn="${esc(f.nodes[0])}">Ask about this</button></div>`; return; }
  const n = N.get(sel); if (!n) return;
  const x = n.rec ? REC[n.rec] : null, fs = fOf(n.id);
  const groups = {}; ADJ.get(n.id).forEach(({to, e, out}) => { const t = N.get(to).type, g = e.cls === 'flow' ? (out ? 'Downstream' : 'Upstream') : e.cls === 'inline' ? 'On the line' : ['ins','calc'].includes(t) ? 'Instruments' : t === 'fn' ? 'Protective functions' : t === 'doc' ? 'Documents' : t === 'event' ? 'Events' : t === 'plan' ? 'Tests and inspections' : 'Connected'; (groups[g] = groups[g] || []).push({to, e, out}); });
  const ord = ['Upstream','Downstream','On the line','Instruments','Protective functions','Tests and inspections','Documents','Events','Connected'];
  const design = n.rec ? [] : near(n.id).map(o => REC[o]).filter(r => r && r.ocr);
  el.innerHTML = `<div class="ih"><span class="tn big">${esc(n.id)}</span><span class="ityp">${esc(TYPE[n.type])}${x ? ', ' + esc(SRC[x.s].n) : ''}</span></div>
   <p style="margin:6px 0 0;font-weight:600">${esc(n.name || '')}</p>${n.desc ? `<p class="muted" style="margin:2px 0 0">${esc(n.desc)}</p>` : ''}
   ${n.type === 'risk' || n.riskOf ? `<p class="acts"><button class="btn pri" data-entry="${esc(n.riskOf || n.id)}">${n.cat === 'Bypass' ? 'Open the bypass' : 'Open register entry'}</button></p>` : ''}
   <p style="margin:8px 0 0">${PILL(n.since ? `${n.st} since ${fD(dt(n.since))}` : warnSt(n.st) ? n.st : '')} ${x && x.d ? `<span class="muted">${fD(dt(x.d))}</span>` : ''}</p>
   ${fs.length ? `<div class="isec"><h3>Findings on ${esc(n.id)}</h3>${fs.map(f => `<button class="fi" data-f="${f.id}">${PR(f.p)}<b>${esc(cap(f.say))}</b><small>${esc(RULES[f.rule][0])}</small></button>`).join('')}</div>` : ''}
   ${n.ser ? `<div class="isec"><h3>${esc(SER[n.ser].n)}, ${esc(SER[n.ser].tag)}</h3><div class="fig"><svg role="img" aria-label="Trend"></svg></div><p class="read"></p></div>` : ''}
   ${x ? `${x.b ? `<p style="font-size:15px">${esc(x.b)}</p>` : ''}${x.f ? `<dl class="kvt">${Object.entries(x.f).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : ''}<p><button class="btn" data-rec="${esc(x.id)}">Full record</button></p>` : ''}
   ${n.alias.length ? `<div class="isec"><h3>Also known as</h3><p style="margin:0">${n.alias.map(a => `<code style="font-size:13px;margin-right:10px">${esc(a)}</code>`).join(' ')}</p></div>` : ''}
   ${design.map(r => `<div class="isec"><h3>Design values, read from ${esc(r.id)}</h3><dl class="kvt">${r.ocr.map(([k, v, c]) => `<dt>${esc(k)}</dt><dd>${esc(v)} ${c < .8 ? CONF(c) : ''}</dd>`).join('')}</dl></div>`).join('')}
   ${ord.filter(g => groups[g]).map(g => `<div class="isec"><h3>${g} (${groups[g].length})</h3>${groups[g].map(({to, e, out}) => `<div class="row"><span class="k">${esc(out ? e.rel : relInv(e.rel))}</span><span class="v">${TGB(to)} ${topP(to) ? PR(topP(to), null, 14) : ''}<small>${esc(nodeName(to))}${e.conf && e.conf < .95 ? ', ' + esc(e.how || '') + ' ' + e.conf.toFixed(2) : ''}</small></span></div>`).join('')}</div>`).join('')}
   <div class="acts"><button class="btn pri" data-trace="${esc(n.id)}">Trace from ${esc(n.id)}</button><button class="btn" data-askn="${esc(n.id)}">Ask about ${esc(n.id)}</button></div>`;
  if (n.ser) mini($('.fig', el), n);
}
function mini(box, n) {
  const svg = $('svg', box), read = box.parentNode.querySelector('.read'), k = n.ser, sd = SER[k], lims = LIM[n.id] || [], cp = CP[n.id];
  const evs = bfs(n.id, 2, () => true); const marks = [...evs.dist.keys()].map(id => REC[id]).filter(x => x && x.d && /Notification|Order|MOC/.test(x.k) && dt(x.d) >= S.t[0]);
  const draw = () => { const W = svg.clientWidth, H = svg.clientHeight; if (!W) return; const m = {l:40, r:8, t:10, b:22};
    const ys = S[k], vis = ys.filter(v => v != null); let lo = Math.min(...vis, ...lims.map(l => l.v)), hi = Math.max(...vis, ...lims.map(l => l.v)); const pd = (hi - lo) * .08; lo -= pd; hi += pd;
    const X = t => m.l + (t - S.t[0]) / (S.t[NDAY - 1] - S.t[0]) * (W - m.l - m.r), Y = v => m.t + (hi - v) / (hi - lo) * (H - m.t - m.b);
    let o = ''; [lo + pd, (lo + hi) / 2, hi - pd].forEach(v => { o += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${m.l - 6}" y="${Y(v) + 4}" text-anchor="end">${num(v, hi - lo < 10 ? 1 : 0)}</text>`; });
    [...Array(5)].map((_, i) => new Date().getFullYear() - 4 + i).forEach(y => { const x = X(Date.UTC(y, 0, 1)); if (x >= m.l) o += `<text x="${x + 2}" y="${H - 6}">${y}</text><line x1="${x}" x2="${x}" y1="${m.t}" y2="${H - m.b}" stroke="var(--line)"/>`; });
    lims.forEach(l => { const c = l.kind === 'IOW' || l.kind === 'trip' ? 'var(--late)' : 'var(--late)'; o += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(l.v)}" y2="${Y(l.v)}" stroke="${c}" stroke-dasharray="5 4"/><text class="lb" x="${W - m.r}" y="${Y(l.v) - 4}" text-anchor="end" style="fill:${c}">${esc(l.n)} ${num(l.v, l.v % 1 ? 1 : 0)}</text>`; });
    marks.forEach(x => { const xx = X(dt(x.d)); o += `<line x1="${xx}" x2="${xx}" y1="${m.t}" y2="${H - m.b}" stroke="var(--ink)" stroke-opacity=".3"/>`; });
    if (cp && cp.kind === 'step') { const xx = X(cp.t); o += `<line x1="${xx}" x2="${xx}" y1="${m.t}" y2="${H - m.b}" stroke="var(--acc)" stroke-width="2"/><text class="lb" x="${xx + 4}" y="${m.t + 12}" style="fill:var(--acc)">step ${fD(cp.t)}</text>`; }
    let dp = '', pen = false; for (let i = 0; i < NDAY; i++) { const v = ys[i]; if (v == null) { pen = false; continue; } dp += (pen ? 'L' : 'M') + X(S.t[i]).toFixed(1) + ' ' + Y(v).toFixed(1); pen = true; }
    o += `<path d="${dp}" fill="none" stroke="var(--cl)" stroke-width="1.3"/><circle id="mx" r="3.5" fill="var(--cl)" style="display:none"/>`;
    svg.innerHTML = o;
    read.textContent = `Latest ${num(lastv(k), sd.d)} ${sd.u}, grey lines are SAP and MOC events within two hops`;
    svg.onpointermove = e => { const r = svg.getBoundingClientRect(), t = S.t[0] + (e.clientX - r.left - m.l) / (W - m.l - m.r) * (S.t[NDAY - 1] - S.t[0]), i = Math.max(0, Math.min(NDAY - 1, Math.round((t - T0) / DAY))); if (ys[i] == null) return;
      const c = $('#mx', svg); c.style.display = ''; c.setAttribute('cx', X(S.t[i])); c.setAttribute('cy', Y(ys[i]));
      const ev = marks.find(x => Math.abs(dt(x.d) - S.t[i]) < 4 * DAY); read.textContent = `${fD(S.t[i])}, ${num(ys[i], sd.d)} ${sd.u}${ev ? ', ' + ev.id + ': ' + ev.t : ''}`; }; };
  const ro = new ResizeObserver(draw); ro.observe(svg);
}
function selectNode(id, fit = true) {
  if (!N.has(id)) return; sel = id; trc = null; if (mode === 'trace') mode = 'list';
  const nb = near(id); focus([id, ...nb], [], !fit); toGraph();
  cy.getElementById(id).addClass('selx'); inspector(); left();
  if (fit) cy.animate({center:{eles:cy.getElementById(id)}, zoom:Math.max(cy.zoom(), .9), duration:300});
}
function selectFinding(fid) {
  const f = F.find(x => x.id === fid); if (!f) return; sel = fid; trc = null;
  const nodes = new Set(f.nodes), pe = [];
  for (let i = 1; i < f.nodes.length; i++) { const {path} = bfs(f.nodes[0], 6, () => true), p = path(f.nodes[i]); if (p) for (let j = 1; j < p.length; j++) { nodes.add(p[j - 1]); nodes.add(p[j]); const e = edgeBetween(p[j - 1], p[j]); if (e) pe.push(e.id); } }
  focus([...nodes], pe); inspector(); left(); toGraph();
}
function startTrace(id) {
  if (!N.has(id)) return; trc = trace(id); sel = null; mode = 'trace';
  const nodes = new Set([id]), pe = [];
  trc.sus.slice(0, 5).forEach(s => s.path && s.path.forEach((p, j) => { nodes.add(p); if (j) { const e = edgeBetween(s.path[j - 1], p); if (e) pe.push(e.id); } }));
  trc.changes.slice(0, 5).forEach(c => nodes.add(c.id));
  focus([...nodes], pe); cy.getElementById(id).addClass('selx'); left(); inspectorTrace(); toGraph();
}
function toGraph() { if (innerWidth < 1280) $('.gbox')?.scrollIntoView({block:'start', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); }
function inspectorTrace() { const el = $('#right'), t = trc; const top = t.sus[0];
  el.innerHTML = `<h2>Reading the trace</h2><p class="muted">The highlighted paths are the shortest routes through the plant graph from ${esc(t.sym)} to each ranked item.</p>
   ${top ? `<div class="isec"><h3>Strongest lead</h3><p style="margin:0;font-size:15px">${TGB(top.id)} ${esc(nodeName(top.id))}</p>${chainHTML(top.path)}${top.f.map(f => `<button class="fi" data-f="${f.id}">${PR(f.p)}<b>${esc(cap(f.say))}</b><small>${esc(RULES[f.rule][0])}</small></button>`).join('')}</div>` : ''}
   <div class="isec"><h3>How the ranking works</h3><p style="margin:0;font-size:14.5px">Each abnormality scores 3, 2 or 1 by priority, halves if it is a paperwork issue rather than a process signal, and fades by 0.7 for every hop away from ${esc(t.sym)}. Nothing in it knows about compressors or condensers.</p></div>
   <div class="acts"><button class="btn" data-askn="${esc(t.sym)}">Ask about this trace</button></div>`; }

function vGraph() {
  main.innerHTML = `<div class="ws"><section class="pane left" id="left" aria-label="Abnormalities"></section>
    <div class="gbox"><div id="cy" aria-label="Knowledge graph"></div>
      <div class="gbar"><button class="seg${lens === 'process' ? ' on' : ''}" data-lens="process">Plant only</button><button class="seg${lens === 'all' ? ' on' : ''}" data-lens="all">Everything</button><span class="gstat">${N.size} nodes, ${E.length} links</span></div>
      <div class="glg"><span>${PR(1, null, 12)} high</span><span>${PR(2, null, 12)} medium</span><span>${PR(3, null, 12)} low</span></div>
      <div class="zoomb"><button data-z="in" aria-label="Zoom in">+</button><button data-z="out" aria-label="Zoom out">−</button><button data-z="fit" aria-label="Fit">Fit</button></div></div>
    <section class="pane right" id="right" aria-label="Inspector"></section></div>`;
  if (typeof cytoscape === 'undefined') { left(); inspector(); $('#cy').innerHTML = '<p class="empty">Drawing the graph…</p>'; lib1('cytoscape.min.js', () => window.cytoscape).then(() => { if ($('#cy')) { $('#cy').innerHTML = ''; vGraph(); } }, () => { if ($('#cy')) $('#cy').innerHTML = '<p class="empty">The graph could not load. Reload the page.</p>'; }); return; }
  initCy($('#cy'));
  homeCy();
  $('.gbar').onclick = e => { const b = e.target.closest('[data-lens]'); if (!b) return; lens = b.dataset.lens; $$('.gbar .seg').forEach(x => x.classList.toggle('on', x === b)); if (sel && N.has(sel)) selectNode(sel, false); else if (sel) selectFinding(sel); else if (trc) startTrace(trc.sym); else { applyLens(); homeCy(); } };
  $('.zoomb').onclick = e => { const b = e.target.closest('[data-z]'); if (!b) return; const z = b.dataset.z; if (z === 'fit') cy.fit(cy.nodes(':visible'), 24); else cy.zoom({level:cy.zoom() * (z === 'in' ? 1.3 : 1 / 1.3), renderedPosition:{x:cy.width() / 2, y:cy.height() / 2}}); };
  left(); inspector();
  if (PEND) { const p = PEND; PEND = null; p(); }
}
let PEND = null;
function homeCy() { cy.fit(cy.nodes(':visible').filter(n => n.data('area') === 12), 24); if (cy.zoom() < .38) { cy.zoom(.5); cy.center(cy.collection([cy.getElementById('K-1202A'), cy.getElementById('E-1203'), cy.getElementById('TK-1201')])); } }
const go = fn => { if (cy && $('#cy')) { fn(); return; } PEND = fn; if (location.hash !== '#graph') location.hash = 'graph'; else route(); };

/* ================================================================== P&ID to graph */
let IMP = null;
function vPid() {
  const cnt = t => [...N.values()].filter(n => n.type === t).length;
  const plantE = E.filter(e => isPlant(e.s) && isPlant(e.t));
  main.innerHTML = `<div class="page"><header class="ph"><h1>The P&ID is the index</h1><a class="btn" href="#graph">Open the graph</a></header>
   <p class="lede">The drawing already knows what feeds what, which transmitter sits on which line and which valve a trip closes. OnePlant reads that as a graph and hangs every other record on it.</p>
   <div class="stats"><div><b>${cnt('eq')}</b><span>equipment</span></div><div><b>${cnt('line')}</b><span>lines</span></div><div><b>${cnt('ins') + cnt('calc')}</b><span>instruments and calculated tags</span></div><div><b>${cnt('fn')}</b><span>protective functions</span></div><div><b>${plantE.length}</b><span>plant links</span></div><div><b>${E.length - plantE.length}</b><span>record links</span></div></div>
   <div class="two"><div><div class="pfdw">${SVG_DWG}</div><p class="muted">Select an item on the drawing to see the triples extracted for it.</p></div>
    <div class="card" style="margin-top:0"><h2 id="tpH">Triples from 12-PID-003, -004 and -006</h2><p class="muted">Subject, relation, object, as stored. Process links come from SPF connectivity at confidence 1.00.</p><div class="scroll" id="tpT"></div></div></div>
   <section class="card"><h2>Add a P&ID from an image</h2><p class="muted">For drawings that are only scans. Claude reads the tags, line numbers and connections from the image, and OnePlant matches each one against the graph. The image is sent to Claude under your account, so use a drawing you are allowed to share.</p>
    <label class="drop" id="drop"><input type="file" id="pidf" accept="image/png,image/jpeg,image/webp"><b>Choose or drop a P&ID image</b><span class="muted">PNG or JPEG. For a PDF, take a screenshot of the sheet first.</span></label>
    <div class="imp" id="imp"></div></section></div>`;
  const ov = $('#ovl'); if (ov) ov.innerHTML = Object.entries(HOT.hot).map(([t, [x, y, w, h]]) => `<a href="#" data-pt="${t}" aria-label="${esc(t)}"><rect class="hit" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/></a>`).join('');
  const triples = id => { const es = E.filter(e => !id || e.s === id || e.t === id).filter(e => isPlant(e.s) && isPlant(e.t));
    $('#tpH').textContent = id ? `Triples for ${id}` : 'Triples from 12-PID-003, -004 and -006';
    $('#tpT').innerHTML = `<table class="stack"><thead><tr><th>Subject</th><th>Relation</th><th>Object</th><th>Confidence</th></tr></thead><tbody>${es.slice(0, id ? 60 : 40).map(e => `<tr><td data-l="Subject">${TGB(e.s)}</td><td data-l="Relation">${esc(e.rel)}</td><td data-l="Object">${TGB(e.t)}</td><td data-l="Confidence">${CONF(e.conf || 1)}</td></tr>`).join('')}</tbody></table>${!id && es.length > 40 ? `<p class="muted">${es.length - 40} more. Select an item to filter.</p>` : ''}`; };
  triples();
  $('.pfdw').onclick = e => { const a = e.target.closest('[data-pt]'); if (!a) return; e.preventDefault(); $$('.hit').forEach(h => h.classList.remove('on')); $('.hit', a).classList.add('on'); triples(a.dataset.pt); };
  const inp = $('#pidf'), drop = $('#drop');
  inp.onchange = () => inp.files[0] && importPid(inp.files[0]);
  drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); }; drop.ondragleave = () => drop.classList.remove('over');
  drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f) importPid(f); };
  if (IMP) showImport(IMP);
}
async function shrink(file) { const img = await createImageBitmap(file), s = Math.min(1, 2400 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return new Promise(r => c.toBlob(r, 'image/jpeg', .9)); }
async function importPid(file) {
  const out = $('#imp');
  if (!SAMPLE) { out.innerHTML = '<p class="empty">Reading images needs this page’s Claude connection, which is only there when the page is opened on claude.ai.</p>'; return; }
  out.innerHTML = '<p class="muted">Reading the drawing…</p>';
  try {
    const lim = SAMPLE.limits ? await SAMPLE.limits() : {images:true}; if (!lim.images) { out.innerHTML = '<p class="empty">Image reading is not available for this account.</p>'; return; }
    const blob = await shrink(file);
    const res = await SAMPLE.json(`You are reading a process P&ID image for a plant knowledge graph. List every equipment tag, instrument tag (ISA, like PT-1206 or FIC-101), valve tag and line number you can read, and the process and signal connections between them. Use only what is drawn. Return JSON only: {"nodes":[{"id":"tag as written","type":"equipment|instrument|valve|line|other","name":"short description or empty"}],"edges":[{"from":"tag","to":"tag","relation":"feeds|measures|controls|sits on|other"}]}`, {images:[blob], modelTier:'complex', cache:false});
    IMP = res && res.nodes ? res : {nodes:[], edges:[]}; showImport(IMP);
  } catch (e) { out.innerHTML = `<p class="empty">The drawing could not be read${e && e.code === 'rate_limited' ? ' (rate limited, try again shortly)' : ''}.</p>`; }
}
function showImport(r) {
  const out = $('#imp'); if (!out) return;
  const nodes = (r.nodes || []).filter(n => n && n.id).map(n => ({...n, id:String(n.id), m:ALIAS.get(nrm(n.id))}));
  const matched = nodes.filter(n => n.m), fresh = nodes.filter(n => !n.m);
  out.innerHTML = `<div class="stats"><div><b>${nodes.length}</b><span>items read</span></div><div><b>${matched.length}</b><span>matched to the graph</span></div><div><b>${fresh.length}</b><span>new</span></div><div><b>${(r.edges || []).length}</b><span>connections</span></div></div>
   <div class="scroll"><table class="stack"><thead><tr><th>Read from the image</th><th>Type</th><th>In the graph</th></tr></thead><tbody>${nodes.map(n => `<tr><td data-l="Read">${esc(n.id)}${n.name ? ' <span class="muted">' + esc(n.name) + '</span>' : ''}</td><td data-l="Type">${esc(n.type || '')}</td><td data-l="Graph">${n.m ? TGB(n.m) : '<span class="pill w">New, needs review</span>'}</td></tr>`).join('')}</tbody></table></div>
   ${fresh.length ? `<p class="acts"><button class="btn pri" id="addImp">Add ${fresh.length} new items and ${(r.edges || []).length} connections to the graph</button></p>` : ''}`;
  const b = $('#addImp'); if (b) b.onclick = () => { fresh.forEach(n => { addN(n.id, {type:/instrument/.test(n.type) ? 'ins' : /line/.test(n.type) ? 'line' : 'eq', name:n.name || 'Imported from image', isa:String(n.id).split('-')[0], num:String(n.id).split('-').slice(1).join('-'), src:['scan'], imported:true}); ADJ.set(n.id, []); ALIAS.set(nrm(n.id), n.id); });
    (r.edges || []).forEach(e => { const s = ALIAS.get(nrm(e.from)), t = ALIAS.get(nrm(e.to)); if (s && t) { const before = E.length; addE(s, t, e.relation || 'connects', e.relation === 'feeds' ? 'flow' : 'signal', {conf:.7, how:'Read from an imported image'}); if (E.length > before) { ADJ.get(s).push({to:t, e:E[E.length - 1], out:true}); ADJ.get(t).push({to:s, e:E[E.length - 1], out:false}); } } });
    cy = null; b.textContent = 'Added. Open the graph to see them.'; b.disabled = true; };
}
