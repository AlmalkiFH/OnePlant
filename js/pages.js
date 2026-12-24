/* OnePlant · the pages: home, search, equipment, mail, schedule, documents, trends, connections */
const main = $('#main');
const isPlantTag = id => N.has(id) && PLANTTYPE.has(N.get(id).type) && !N.get(id).rec;
const slug = id => id.replace(/[^A-Za-z0-9]+/g, '-');
const SLUG = () => { const m = new Map(); N.forEach((n, id) => { if (PLANTTYPE.has(n.type)) m.set(slug(id).toLowerCase(), id); }); return m; };
const tagHash = id => '#tag-' + slug(id);
const whenOf = t => { const k = dayWord(t); return k === 'today' ? fH(t) : k === 'yesterday' ? 'Yesterday' : Math.abs(t - Date.now()) < 6 * DAY ? k.slice(0, 3) : fL(t); };
const store = {get:(k, d) => { try { return JSON.parse(localStorage.getItem('op-' + k)) ?? d; } catch (e) { return d; } }, set:(k, v) => { try { localStorage.setItem('op-' + k, JSON.stringify(v)); } catch (e) {} }};

/* ================================================================== the one box */
const BOX = (mode, q = '') => `<form class="box ${mode}" role="search" autocomplete="off"><div class="inp">${IC('search', 23)}<textarea rows="1" enterkeyhint="search" spellcheck="false" aria-label="Search or ask" placeholder="${innerWidth < 640 ? 'e.g. K-1202A trips' : 'e.g. Why does K-1202A keep tripping?'}">${esc(q)}</textarea>${mode === 'hero' ? '' : `<button class="send" aria-label="Search">${IC('up', 21)}</button>`}</div>
  ${mode === 'hero' ? `<div class="ctl"><button type="button" class="ib" data-addfile>${IC('plus', 20)}<span>Read a file</span></button><button type="button" class="ib" data-scope aria-haspopup="true">${IC(FQ.kind === 'all' ? 'graph' : KIND[FQ.kind].i, 19)}<span>${FQ.kind === 'all' ? 'All sources' : KIND[FQ.kind].n}</span>${IC('down', 15)}</button><span class="sp"></span><button class="send" aria-label="Search">${IC('up', 21)}</button></div>` : ''}
  <div class="sugp" role="listbox" aria-label="Suggestions" hidden></div></form>`;
let FQ = {q:'', kind:'all'};
function mountBox(form, focus = false) {
  const mode = form.classList.contains('hero') ? 'hero' : 'slim';
  const ta = $('textarea', form), pop = $('.sugp', form); let sel = 0, items = [];
  const grow = () => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 132) + 'px'; };
  const close = () => { pop.hidden = true; form.classList.remove('open'); };
  const draw = () => { const q = ta.value.trim(); if (q.length < 2) { close(); return; }
    const r = search(q, {kind:FQ.kind, max:6}); items = [null, ...r.hits.map(h => h.id)]; sel = Math.min(sel, items.length - 1);
    pop.innerHTML = `<button type="button" class="sg${sel === 0 ? ' on' : ''}" data-i="0">${IC(isQ(q) ? 'spark' : 'search', 20)}<span><b>${esc(q)}</b></span><small>${isQ(q) ? 'Ask' : 'Search all'}</small></button>` + r.hits.map((h, i) => `<button type="button" class="sg${sel === i + 1 ? ' on' : ''}" data-i="${i + 1}">${IC(KIND[h.kind].i, 20)}<span>${h.kind === 'tag' ? `<i class="tn">${esc(h.id)}</i> ${esc(nodeName(h.id))}` : mark(h.t, r.terms)}</span><small>${esc(h.kind === 'tag' ? TYPE[N.get(h.id).type] : h.kind === 'mail' ? h.who : h.sub)}</small></button>`).join('');
    pop.hidden = false; form.classList.add('open'); };
  const go = i => { const q = ta.value.trim() || (mode === 'hero' ? HQ : ''); close(); ta.blur(); closeLayer(); if (i > 0 && items[i]) openAny(items[i]); else if (q) goFind(q, FQ.kind); };
  ta.oninput = () => { sel = 0; grow(); draw(); };
  ta.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); go(pop.hidden ? 0 : sel); } else if (!pop.hidden && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length; draw(); } else if (e.key === 'Escape' && !pop.hidden) { e.stopPropagation(); close(); } };
  ta.onfocus = () => { form.classList.add('foc'); if (ta.value.trim().length > 1 && !form.classList.contains('slim')) draw(); };
  ta.onblur = () => { form.classList.remove('foc'); setTimeout(() => { if (!form.contains(document.activeElement)) close(); }, 160); };
  pop.onmousedown = e => e.preventDefault();
  pop.onclick = e => { const b = e.target.closest('[data-i]'); if (b) go(+b.dataset.i); };
  form.onsubmit = e => { e.preventDefault(); go(0); };
  form.onclick = e => { if (e.target.closest('[data-addfile]')) openAdd(); else if (e.target.closest('[data-scope]')) scopeMenu(e.target.closest('[data-scope]'), k => { FQ.kind = k; const b = $('[data-scope]', form); b.innerHTML = `${IC(k === 'all' ? 'graph' : KIND[k].i, 19)}<span>${k === 'all' ? 'All sources' : KIND[k].n}</span>${IC('down', 15)}`; ta.focus(); }); else if (e.target === form || e.target.closest('.inp')) ta.focus(); };
  grow(); if (focus) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
}
function scopeMenu(btn, pick) {
  $('.menu')?.remove(); const m = document.createElement('div'); m.className = 'menu'; m.setAttribute('role', 'menu');
  m.innerHTML = [['all','All sources','graph'], ...Object.entries(KIND).map(([k, v]) => [k, v.n, v.i])].map(([k, n, i]) => `<button type="button" role="menuitemradio" aria-checked="${FQ.kind === k}" data-k="${k}">${IC(i, 19)}<span>${n}</span>${FQ.kind === k ? IC('check', 18) : ''}</button>`).join('');
  btn.parentNode.append(m); m.style.left = btn.offsetLeft + 'px'; const off = e => { if (!m.contains(e.target)) { m.remove(); removeEventListener('pointerdown', off, true); } };
  setTimeout(() => addEventListener('pointerdown', off, true)); m.onclick = e => { const b = e.target.closest('button'); if (!b) return; m.remove(); removeEventListener('pointerdown', off, true); pick(b.dataset.k); };
}
function goFind(q, kind = 'all') { FQ = {q:q.trim(), kind}; const rec = store.get('recent', []).filter(x => x !== FQ.q); store.set('recent', [FQ.q, ...rec].slice(0, 6)); if (routeKey() === 'find') { vFind(); toTop(); } else location.hash = 'find'; }
/* open anything by its id, wherever it belongs */
function openAny(id) {
  if (REG.some(e => e.id === id) && !(REC[id] && REC[id].s === 'ra')) return openEntry(id);
  if (REC[id]) { const k = REC[id].s === 'pi' && Object.keys(SER).find(q => SER[q].rec === id); if (k) return goTrend(k); return openRec(id); }
  if (MAIL.some(m => m.id === id)) { MSEL = id; if (routeKey() === 'mail') vMail(); else location.hash = 'mail'; return; }
  if (EVENTS.some(v => v.id === id)) return openEvent(id);
  if (LIB.some(x => x.id === id)) return openLib(id);
  if (/^TR-/.test(id)) return goTrend(id.slice(3));
  if (F.some(f => f.id === id)) return openFind(id);
  if (isPlantTag(id)) location.hash = tagHash(id); else if (N.has(id)) openFind(id);
}

/* ================================================================== home */
const TRY = ['Brief me on today', 'What is overdue for test?', 'How long can a SIL 2 trip stay bypassed?', 'Why does K-1202A keep tripping?', 'What loading rate can we promise the next carrier?'];
let ALLN = false;
/* the message over the box: written from what is true on the plant now, one at a time.
   Each brings its own question, which is also the example in the box; sending an empty box asks it. */
function homeMsgs() {
  const h = new Date().getHours(), part = h < 12 ? 'this morning' : h < 17 ? 'this afternoon' : 'this evening', n = x => NUMW[x] || String(x), out = [];
  out.push([`What are you looking for ${part}?`, 'Type a tag, a few words or a full question.', TRY[3]]);
  const c = clashes(); if (c.length) out.push([c.length === 1 ? 'One plan clashes. Want the short version?' : `${n(c.length)} plans clash. Want the short version?`, `${cap(c[0].say)}.`, 'Brief me on today']);
  const od = F.filter(x => x.rule === 'oblig' && /overdue/.test(x.t)); if (od.length) out.push([od.length === 1 ? 'One test is overdue. See which one.' : `${n(od.length)} tests are overdue. See which ones.`, `${cap(od[0].say)}.`, 'What is overdue for test?']);
  const tr = tripsOn('K-1202A').length; if (tr) out.push([`K-1202A has tripped ${tr === 1 ? "once" : n(tr).toLowerCase() + " times"} in a year. Ask why.`, 'OnePlant follows the P&ID outwards and shows the records behind the answer.', 'Why does K-1202A keep tripping?']);
  if (!DIRTY || (buildIndex(), DIRTY = false, 1)) out.push([`${IDX.length} records, one search.`, 'Documents, email, schedule, trends, maintenance and risk. Every answer shows its source.', 'How long can a SIL 2 trip stay bypassed?']);
  return out;
}
let MSGI = 0, MSGT = 0, HQ = '';
function runMsgs() {
  clearInterval(MSGT); const el = $('#msg'), ta = $('.box.hero textarea'), l = homeMsgs(), phone = innerWidth < 640; let shown = 0, over = false;
  const put = () => { const m = l[MSGI % l.length]; $('h1', el).textContent = m[0]; $('.say', el).textContent = m[1]; HQ = m[2]; ta.placeholder = phone ? HQ : 'e.g. ' + HQ; };
  put(); const hero = $('section.hero'); hero.onpointerenter = e => { over = e.pointerType === 'mouse'; }; hero.onpointerleave = () => { over = false; };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { MSGI++; return; }
  /* one round, then it rests; it waits while someone is reading, typing or away */
  MSGT = setInterval(() => { if (!el.isConnected) return clearInterval(MSGT); if (over || document.hidden || ta.value || document.activeElement === ta) return; if (shown++ >= l.length) return clearInterval(MSGT);
    el.classList.add('out'); setTimeout(() => { if (!el.isConnected) return; MSGI++; put(); el.classList.remove('out'); }, 260); }, 6500);
}
function needRow(x, i, pins) { return `<li><button class="nr" data-tagp="${esc(x.tag)}" data-pin="${esc(x.tag)}">${pins ? `<span class="no">${i + 1}</span>` : ''}<span class="tx"><span class="l1"><i class="tn">${esc(x.tag)}</i>${x.due ? `<em>${dayWord(x.due) === 'today' ? 'Today' : cap(dayWord(x.due))} ${fH(x.due)}</em>` : ''}</span><b>${nbs(cap(x.head.say))}</b><small>${esc(srcLine(x.sig))}</small></span></button></li>`; }
function agRow(v, bad) { const now = v.s < Date.now(), w = dayWord(v.s); return `<li><button class="ar${bad ? ' bad' : ''}" ${v.entry ? `data-entry="${esc(v.entry)}"` : `data-ev="${esc(v.id)}"`}><time>${now ? 'Now' : fH(v.s)}${!now && w !== 'today' ? `<i>${w === 'tomorrow' ? 'Tomorrow' : w.slice(0, 3)}</i>` : ''}</time><span><b>${nbs(v.t)}</b><small>${esc(bad ? 'Clashes with another plan' : now ? 'until ' + fH(v.e) : v.where || (v.tent || v.plan ? 'Not approved yet' : v.kind === 'byp' ? 'Bypass starts' : 'On the plant'))}</small></span></button></li>`; }
function vHome() {
  const g = needs(), c = clashes(), top = ALLN ? g : g.slice(0, 5), bad = new Set(c.flatMap(x => [x.a.id, x.b.id]));
  main.innerHTML = `<div class="home"><section class="hero"><span class="tile">${IC('spark', 27)}</span><div class="msg" id="msg"><h1></h1><p class="say"></p></div>${BOX('hero')}<div class="try">${TRY.slice(0, 3).map(q => `<button data-try="${esc(q)}">${esc(q)}</button>`).join('')}</div></section>
   <h2 class="hi1">${esc(hello(g, c))}</h2><section class="day"><div class="c1"><h2>Needs you</h2><ol class="nl">${top.map((x, i) => needRow(x, i, i < 9)).join('') || '<li class="empty">Nothing is waiting for you. New approvals, emails and findings show up here.</li>'}</ol>${g.length > 5 ? `<button class="lnk" id="alln">${ALLN ? 'Show the first five' : `Show all ${g.length}`}</button>` : ''}</div>
    <figure class="c2"><h2>On the plant</h2><a class="mapw" href="#plant" aria-label="Open the plant layout"><svg class="aer mini" viewBox="30 14 1540 946" preserveAspectRatio="xMidYMid slice" role="img" aria-label="The site from above, with a numbered pin for each item">${plotBase(true)}<g class="pins">${top.slice(0, 9).map((x, i) => [x, i]).reverse().map(([x, i]) => pinSVG(x.tag, i + 1)).join('')}</g></svg></a></figure>
    <div class="c3"><h2>${agenda(6).every(v => dayWord(v.s) !== 'today' && v.s > Date.now()) ? 'Coming up' : 'Today'}</h2><ol class="al">${agenda(6).map(v => agRow(v, bad.has(v.id))).join('')}</ol><a class="lnk" href="#schedule">Open the schedule</a></div></section>
   <p class="foot">${Object.keys(SRC).length} systems in one place. <a href="#connections">Connections</a></p></div>`;
  mountBox($('.box'), false); runMsgs();
  const hot = id => { $$('.pin').forEach(p => p.classList.toggle('on', p.dataset.pin === id)); const on = $('.pin.on'); if (on) on.parentNode.append(on); };
  $('.nl').onpointerover = e => { const b = e.target.closest('[data-pin]'); if (b) hot(b.dataset.pin); }; $('.nl').onpointerleave = () => hot('');
  $('.nl').addEventListener('focusin', e => { const b = e.target.closest('[data-pin]'); if (b) hot(b.dataset.pin); });
  $('.mapw').onclick = e => { const p = e.target.closest('.pin'); if (p) { e.preventDefault(); location.hash = tagHash(p.dataset.pin); } };
  const a = $('#alln'); if (a) a.onclick = () => { ALLN = !ALLN; vHome(); };
}

/* ================================================================== search results */
const SUBN = h => h.kind === 'mail' ? `Email from ${h.who}` : h.kind === 'tag' ? TYPE[N.get(h.id).type] : h.sub;
function hitRow(h, terms) { return `<li><button class="hit" data-any="${esc(h.id)}"><span class="hi">${IC(KIND[h.kind].i, 21)}</span><span class="tx"><b>${h.kind === 'tag' ? `<i class="tn">${esc(h.id)}</i> ${esc(nodeName(h.id))}` : mark(h.t, terms)}</b><small>${esc(SUBN(h))}${h.d ? `, ${h.kind === 'cal' ? cap(dayWord(h.d)) + ' ' + fH(h.d) : h.kind === 'mail' ? cap(dayWord(h.d)) : fD(h.d)}` : ''}</small>${h.kind !== 'tag' && h.snip && h.snip !== h.t ? `<span class="sn">${mark(h.snip.length > 210 ? h.snip.slice(0, 205) + '…' : h.snip, terms)}</span>` : h.kind === 'tag' && N.get(h.id).desc ? `<span class="sn">${esc(N.get(h.id).desc)}</span>` : ''}${h.warn ? `<span class="warn">${IC('clock', 16)}${esc(h.warn)}</span>` : ''}</span></button></li>`; }
let MOREH = 10;
function vFind() {
  if (!FQ.q) { main.innerHTML = `<div class="find page">${BOX('slim')}<h1 class="h2">Search everything at once</h1><p class="lede">Documents, email, the schedule, the historian, maintenance orders, risks and equipment. Type a tag, a few words or a full question.</p>${store.get('recent', []).length ? `<h2 class="h3">Recent</h2><div class="try left">${store.get('recent', []).map(q => `<button data-try="${esc(q)}">${esc(q)}</button>`).join('')}</div>` : ''}<h2 class="h3">Try</h2><div class="try left">${TRY.map(q => `<button data-try="${esc(q)}">${esc(q)}</button>`).join('')}</div></div>`; mountBox($('.box'), true); return; }
  const r = search(FQ.q, {kind:FQ.kind}); FQ.r = r; const tag = r.tags.find(isPlantTag);
  const kinds = Object.keys(KIND).filter(k => r.count && r.count[k]);
  main.innerHTML = `<div class="find page">${BOX('slim', FQ.q)}
   <div class="srcs" role="group" aria-label="Filter by source"><button class="chip${FQ.kind === 'all' ? ' on' : ''}" data-fk="all">All <b>${r.total || 0}</b></button>${kinds.map(k => `<button class="chip${FQ.kind === k ? ' on' : ''}" data-fk="${k}">${IC(KIND[k].i, 17)}${KIND[k].n} <b>${r.count[k]}</b></button>`).join('')}</div>
   <div class="fg${tag ? ' two' : ''}"><div class="fm"><section class="ansb" id="ans" aria-live="polite" hidden></section><ol class="hl" id="hl"></ol><div id="moreh"></div></div>${tag ? `<aside class="ent">${entity(tag)}</aside>` : ''}</div></div>`;
  mountBox($('.box', main)); const list = () => { $('#hl').innerHTML = r.hits.slice(0, MOREH).map(h => hitRow(h, r.terms)).join('') || `<li class="empty">Nothing matches “${esc(FQ.q)}”${FQ.kind !== 'all' ? ` in ${KIND[FQ.kind].n.toLowerCase()}. <button class="lnk" data-fk="all">Search all sources</button>` : '. Try a tag such as E-1203, or fewer words.'}</li>`; $('#moreh').innerHTML = r.hits.length > MOREH ? `<button class="btn" id="mh">Show ${Math.min(20, r.hits.length - MOREH)} more</button>` : ''; const m = $('#mh'); if (m) m.onclick = () => { MOREH += 20; list(); }; };
  MOREH = 10; list(); $('.find').onclick = e => { const b = e.target.closest('[data-fk]'); if (b) { FQ.kind = b.dataset.fk; vFind(); } };
  if (FQ.kind === 'all') answerInto($('#ans'), FQ.q, r);
}
async function answerInto(el, q, r) {
  const loc = answerLocal(q, r), local = note => { if (loc) { el.hidden = false; renderAnswer(el, loc.text, note || (loc.how === 'passages' ? 'The closest passages in your documents.' : 'Put together from the records.')); } else el.hidden = true; };
  local(); if (!SAMPLE) return;
  const run = async () => { el.hidden = false; el.innerHTML = `<div class="tx busy"><p class="think">Reading ${plural(Math.min(14, r.hits.length) || 1, 'record')}…</p></div>`;
    try { let rr = r; if (/[\u0600-\u06FF]/.test(q)) { const kw = (await SAMPLE(`Translate this question from a plant engineer into 3 to 8 English search keywords. Keep equipment tags as written. Reply with the keywords only.\n\n${q}`, {modelTier:'quick'})).text; rr = search(kw + ' ' + q); if (rr.hits.length) { $('#hl').innerHTML = rr.hits.slice(0, 10).map(h => hitRow(h, rr.terms)).join(''); } }
      const t = await askClaude(q, rr, x => { if (el.isConnected) renderAnswer(el, x, '', true); }); if (el.isConnected) renderAnswer(el, t, 'Written by Claude from the sources above. Open them before you act.'); }
    catch (e) { if (!el.isConnected || (e && e.code === 'cancelled')) return; if (e && e.code === 'not_granted') SAMPLE = null; local(failText(e)); } };
  if (isQ(q)) run(); else { el.hidden = false; const b = document.createElement('button'); b.className = 'btn'; b.innerHTML = IC('spark', 18) + 'Ask Claude about this'; b.onclick = run; el.append(b); }
}
const riskWord = id => { const es = REG.filter(e => isOpen(e) && isRA(e) && anchor(e.tag) === id); return es.length ? es.map(rcat).sort((a, b) => CATS.indexOf(b) - CATS.indexOf(a))[0] : null; };
function liveTile(k) { const s = SER[k], v = lastv(k), n = [...N.values()].find(x => x.ser === k), l = n && LIM[n.id] ? LIM[n.id].filter(q => q.kind !== 'trip')[0] : null, out = l && (l.dir === 'min' ? v < l.v : v > l.v); return `<button class="lt" data-trend="${k}"><small>${esc(s.n)}</small><b>${num(v, s.d)} <i>${esc(s.u)}</i></b>${spark(k)}<span class="${out ? 'late' : ''}">${l ? `${out ? (l.dir === 'min' ? 'below' : 'above') : 'inside'} the ${num(l.v, l.v % 1 ? 1 : 0)} limit` : 'steady'}</span></button>`; }
function entity(id) {
  const n = N.get(id), ser = seriesOf(id).slice(0, 2), rk = riskWord(anchor(id)), p = PLOTI[id], can = p && (p.k === 'ins' || p.k === 'valve') && BYPASSABLE.includes(p.f), g = needs().find(x => x.tag === anchor(id));
  return `${photo(id)}<div class="eb"><i class="tn big">${esc(id)}</i><p><b>${esc(n.name || TYPE[n.type])}</b>${n.desc ? `<br><span>${esc(n.desc)}</span>` : ''}</p>${rk ? `<p>${CHIP(rk)} <span>highest open risk</span></p>` : ''}${g ? `<p class="gn">${esc(cap(dot(g.head.say)))}</p>` : ''}${ser.length ? `<div class="lts">${ser.map(liveTile).join('')}</div>` : ''}<div class="acts"><a class="btn pri" href="${tagHash(id)}">Everything about ${esc(id)}</a>${p ? `<button class="btn" data-ra="${esc(id)}">New risk assessment</button>` : ''}${can ? `<button class="btn" data-byp="${esc(id)}">Request a bypass</button>` : ''}</div></div>`;
}

/* ================================================================== one page per piece of equipment: everything every system knows */
const sigIcon = s => ({cal:'cal', byp:'byp', reg:'risk', mail:'mail', graph:'graph'}[s]);
function sigRow(s) { const act = s.go[0] === 'entry' ? 'Review' : s.go[0] === 'mail' ? 'Open' : s.go[0] === 'clash' ? 'Schedule' : 'Evidence', attr = s.go[0] === 'entry' ? `data-entry="${esc(s.go[1])}"` : s.go[0] === 'mail' ? `data-any="${esc(s.go[1])}"` : s.go[0] === 'clash' ? 'data-href="#schedule"' : `data-fin="${esc(s.go[1])}"`;
  const c = s.go[0] === 'clash' ? clashes().find(q => q.id === s.go[1]) : null;
  return `<li>${IC(sigIcon(s.src), 21)}<span class="tx"><b>${nbs(cap(s.say))}</b>${c && c.rule ? `<small>${esc(c.rule.id)} says: “${esc(c.rule.q)}”</small>` : s.due ? `<small>${cap(dayWord(s.due))} ${fH(s.due)}</small>` : ''}</span><button class="btn sm" ${attr}>${act}</button></li>`; }
function history(id) {
  const eq = PLOTI[id] && PLOTI[id].on ? [id] : [id, ...PLOT.filter(p => p.on === id).map(p => p.id)], has = ts => ts.some(t => eq.includes(t)), out = [], now = Date.now();
  RECS.forEach(x => { if (!x.d || x.s === 'pi') return; const l = x.as.some(t => eq.includes(t)) || (N.has(x.id) && ADJ.get(x.id).some(a => a.out && eq.includes(a.to) && a.e.rel !== 'mentions')); if (!l) return; if (/SOP|P&ID|Drawing|Datasheet|Instrument index|Vendor|Cause|Alarm|HAZOP|LOPA|RIS|RBI|Emergency|Scope|Maintenance plan|PI|Workbook/.test(x.k)) return; out.push({t:dt(x.d), i:x.s === 'sap' ? 'wrench' : x.k === 'Loading' ? 'ship' : 'doc', g:x.s === 'sap' ? 'Maintenance' : 'Documents', h:x.t, sub:x.k, st:x.st, id:x.id}); });
  MAIL.filter(m => has(m.tags)).forEach(m => out.push({t:m.t, i:'mail', g:'Email', h:m.s, sub:'Email from ' + m.from, id:m.id}));
  EVENTS.filter(v => has([...(v.tags || []), ...(v.takes || []), ...(v.needs || [])])).forEach(v => out.push({t:v.s, i:'cal', g:'Schedule', h:v.t, sub:v.lane === 'me' ? 'Meeting' : v.plan || 'Plant activity', id:v.id}));
  REG.filter(e => eq.includes(e.tag)).forEach(e => out.push({t:isByp(e) ? e.start : e.created, i:isByp(e) ? 'byp' : 'risk', g:'Risk', h:e.title, sub:`${isByp(e) ? 'Bypass' : 'Risk assessment'} ${e.id}`, st:stat(e), cat:isByp(e) ? null : rcat(e), id:e.id}));
  Object.entries(CP).filter(([n, c]) => c.kind === 'step' && (eq.includes(n) || seriesOf(id).includes(N.get(n).ser))).forEach(([n, c]) => out.push({t:c.t, i:'trend', g:'Process', h:F.find(f => f.rule === 'change' && f.nodes[0] === n)?.say || '', sub:'Found in the historian', id:F.find(f => f.rule === 'change' && f.nodes[0] === n)?.id}));
  LIB.filter(x => has(x.tags || [])).forEach(x => out.push({t:x.at, i:'clip', g:'Documents', h:x.title, sub:'Added file', id:x.id}));
  return out.sort((a, b) => b.t - a.t);
}
const period = t => { const now = Date.now(); if (t > now) return 'Planned'; if (now - t < 7 * DAY) return 'This week'; const d = new Date(t), y = new Date().getFullYear(); return now - t < 92 * DAY ? 'Last three months' : d.getFullYear() === y ? 'Earlier this year' : String(d.getFullYear()); };
let HF = 'All';
function vTag(id) {
  if (!N.has(id)) { main.innerHTML = `<div class="page"><h1 class="h1">Not found</h1><p class="lede">There is no ${esc(id)} on the P&IDs. <a href="#find">Search instead</a></p></div>`; return; }
  const n = N.get(id), p = PLOTI[id], root = anchor(id), can = p && (p.k === 'ins' || p.k === 'valve') && BYPASSABLE.includes(p.f), openB = REG.find(e => isByp(e) && isOpen(e) && e.tag === id);
  const mine = signals().filter(s => p && p.on ? s.at === id || (s.src === 'graph' && s.at === id) : s.tag === id).sort((a, b) => b.w - a.w), ser = seriesOf(id).slice(0, 4), hist = history(id), hs = ['All', ...new Set(hist.map(h => h.g))]; if (!hs.includes(HF)) HF = 'All';
  const docs = RECS.filter(x => /SOP|P&ID|Datasheet|Instrument index|Vendor|Cause|Alarm|HAZOP|LOPA|RIS|RBI|Emergency|Scope|Drawing|Maintenance plan|Workbook/.test(x.k) && (x.as.includes(id) || ADJ.get(x.id)?.some(a => a.out && a.to === id))), kids = PLOT.filter(q => q.on === id).map(q => q.id);
  const link = {}; ADJ.get(id).filter(a => isPlantTag(a.to)).forEach(a => { const g = a.e.cls === 'flow' ? (a.out ? 'Feeds' : 'Fed by') : N.get(a.to).type === 'fn' ? 'Trips' : ['ins','calc','ghost'].includes(N.get(a.to).type) ? 'Instruments' : 'Connected'; (link[g] = link[g] || new Set()).add(a.to); });
  const rk = riskWord(root), ids = n.ids || [];
  main.innerHTML = `<div class="page asset"><button class="bk" data-back>${IC('back', 18)}Back</button>
   <header class="ah">${photo(id, 96)}<div class="at"><h1><i class="tn huge">${esc(id)}</i></h1><p class="an1">${esc(n.name || TYPE[n.type])}</p><p class="muted">${[n.desc, p ? `Area ${p.a}` : TYPE[n.type]].filter(Boolean).map(esc).join('. ')}</p><p class="pl">${n.st ? PILL(n.since ? `${n.st} since ${fD(dt(n.since))}` : n.st) : ''}${rk ? CHIP(rk) : ''}</p>
    <div class="acts">${openB ? `<button class="btn pri" data-entry="${esc(openB.id)}">${inForce(openB) ? `Bypassed, ${stat(openB) === 'Overdue' ? 'overdue' : 'back ' + left2(bypEnd(openB))}` : 'Bypass requested'}</button>` : can ? `<button class="btn pri" data-byp="${esc(id)}">Request a bypass</button>` : ''}${p ? `<button class="btn${can || openB ? '' : ' pri'}" data-ra="${esc(id)}">New risk assessment</button>` : ''}<button class="btn" data-asktag="${esc(id)}">Ask about it</button>${p ? `<button class="btn" data-onplant="${esc(id)}">On the plant</button>` : ''}<button class="btn" data-graph="${esc(id)}">In the graph</button></div></div></header>
   ${ser.length ? `<div class="lts wide">${ser.map(liveTile).join('')}</div>` : ''}
   ${mine.length ? `<section class="sec"><h2>Needs you</h2><ul class="sig">${mine.map((s, i) => sigRow(s).replace('<li>', i > 4 ? '<li hidden>' : '<li>')).join('')}</ul>${mine.length > 5 ? `<button class="lnk" id="allsig">Show all ${mine.length}</button>` : ''}</section>` : ''}
   <div class="ag"><section class="sec"><h2>Everything that happened</h2>${hist.length ? `<div class="srcs" id="hf">${hs.map(g => `<button class="chip${HF === g ? ' on' : ''}" data-hf="${g}">${g}</button>`).join('')}</div><div id="hx"></div>` : `<p class="empty">Nothing is recorded against ${esc(id)} yet.</p>`}</section>
    <aside class="side">${docs.length ? `<section class="sec"><h2>Documents</h2><ul class="dl">${docs.slice(0, 14).map(x => `<li><button data-rec="${esc(x.id)}">${IC(x.s === 'sap' ? 'wrench' : 'doc', 19)}<span class="tx"><b>${esc(x.t)}</b><small>${esc(x.k)}${x.d ? ', ' + fD(dt(x.d)) : ''}</small>${warnOf(x.id) ? `<span class="warn">${IC('clock', 15)}${esc(warnOf(x.id))}</span>` : ''}</span></button></li>`).join('')}</ul></section>` : ''}
     ${Object.keys(link).length || kids.length ? `<section class="sec"><h2>Connected on the P&ID</h2><dl class="cx">${Object.entries(link).map(([g, s]) => `<dt>${g}</dt><dd>${[...s].map(TGB).join(' ')}</dd>`).join('')}</dl></section>` : ''}
     ${ids.length ? `<section class="sec"><h2>Its name in each system</h2><dl class="cx">${ids.map(i => `<dt>${esc(SRC[i[0]].n)}</dt><dd><code>${esc(i[1])}</code><small>${esc(i[2])}</small></dd>`).join('')}</dl></section>` : ''}</aside></div></div>`;
  const as = $('#allsig'); if (as) as.onclick = () => { $$('.sig [hidden]').forEach(l => l.hidden = false); as.remove(); };
  const draw = () => { const l = hist.filter(h => HF === 'All' || h.g === HF), g = []; l.forEach(h => { const k = period(h.t); if (!g.length || g[g.length - 1][0] !== k) g.push([k, []]); g[g.length - 1][1].push(h); });
    if (g[0] && g[0][0] === 'Planned') g[0][1].reverse();
    $('#hx').innerHTML = g.map(([k, a]) => `<h3>${k}</h3><ol class="tml">${a.map(h => `<li><button data-any="${esc(h.id)}"><time>${k === 'Planned' || k === 'This week' ? `${cap(dayWord(h.t))}` : fD(h.t).replace(/ \d{4}$/, '')}</time>${IC(h.i, 19)}<span class="tx"><b>${nbs(h.h)}</b><small>${esc(h.sub)}</small></span>${h.cat ? CHIP(h.cat) : ''}${h.st && (warnSt(h.st) || /Active|Pending|Overdue/.test(h.st)) ? (h.g === 'Risk' ? SPILL(h.st) : PILL(h.st)) : ''}</button></li>`).join('')}</ol>`).join(''); };
  if (hist.length) { draw(); $('#hf').onclick = e => { const b = e.target.closest('[data-hf]'); if (b) { HF = b.dataset.hf; $$('#hf .chip').forEach(c => c.classList.toggle('on', c === b)); draw(); } }; }
}
/* evidence behind a finding */
function openFind(id) {
  const f = F.find(x => x.id === id); if (!f) return;
  const el = layer(`<header><b>What the records show</b><button class="x" data-close aria-label="Close">${icoX}</button></header><div class="bd"><h3>${esc(cap(f.say))}</h3><p class="muted">${esc(RULES[f.rule][0])}</p>
    <ul class="ev">${f.ev.map(([r, t]) => `<li><b>${esc(REC[r] ? REC[r].t : SRC[r] ? SRC[r].n : r)}</b><span>${linkify(t)}</span>${REC[r] ? `<button class="lnk" data-rec="${esc(r)}">Open</button>` : ''}</li>`).join('')}</ul>${f.why ? `<p>${esc(f.why)}</p>` : ''}
    <div class="acts">${f.nodes.filter(isPlantTag).slice(0, 4).map(TGB).join(' ')}</div><div class="acts"><button class="btn" data-gfind="${esc(f.id)}">Show in the graph</button></div></div>`); $('.x', el).focus();
}
