/* OnePlant · the frame: routes, dialogs, clicks, and the parts that light up on claude.ai */
const NAV = [['','Home','home'],['mail','Mail','mail'],['schedule','Schedule','cal'],['documents','Documents','doc'],['trends','Trends','trend'],['plant','Plant','plant'],['risk','Risk','risk'],['graph','Graph','graph'],['connections','Connections','plug']];
const TABSB = [['','Home','home'],['mail','Mail','mail'],['schedule','Schedule','cal'],['plant','Plant','plant'],['more','More','more']];
const BADGE = {};
const lib1 = (src, ok) => ok() ? Promise.resolve() : new Promise((r, j) => { const s = document.createElement('script'); s.src = src; s.onload = r; s.onerror = () => j(new Error('load')); document.head.append(s); });
const link1 = ([k, n, i]) => `<a href="#${k}" title="${n}" data-r="${k}">${IC(i, 24)}<span>${n}</span><b class="bdg" data-b="${k}" hidden></b></a>`;
$('#rail').innerHTML = NAV.map(link1).join(''); $('#tabs').innerHTML = TABSB.map(link1).join('');
function badges() { BADGE.mail = MAIL.filter(m => m.need && !m.done).length; BADGE.schedule = clashes().length; $$('[data-b]').forEach(b => { const n = BADGE[b.dataset.b]; b.hidden = !n; b.textContent = n || ''; }); }

const toTop = () => { $('#panel').scrollTo(0, 0); scrollTo(0, 0); };
document.body.classList.toggle('slim', !!store.get('slim', 0)); $('#fold').onclick = () => store.set('slim', document.body.classList.toggle('slim') ? 1 : 0);
let prevFocus = null;
const layerOpen = () => !!$('#layer').firstChild;
function closeLayer() { if (!layerOpen()) return; $('#layer').innerHTML = ''; document.body.classList.remove('lock'); if (prevFocus && prevFocus.isConnected) prevFocus.focus({preventScroll:true}); }
function layer(html, cls = 'drawer') { if (!layerOpen()) prevFocus = document.activeElement; $('#layer').innerHTML = `<div class="dim" data-close></div><aside class="${cls}" role="dialog" aria-modal="true" aria-label="Details">${html}</aside>`; document.body.classList.add('lock'); return $('#layer aside'); }
function openSearch(q = '') { FQ.kind = 'all'; layer(BOX('slim', q), 'pal'); mountBox($('#layer .box'), true); if (q) $('#layer textarea').dispatchEvent(new Event('input')); }
let toastT = 0;
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 3600); }

const ALIASR = {register:'risk', sources:'connections', how:'connections', home:'', ask:'find'};
const PAGES = {'':vHome, find:vFind, mail:vMail, schedule:vCal, documents:vDocs, trends:vTrends, plant:vPlant, risk:vRegister, bypasses:vBypasses, graph:null, pid:vPid, connections:vConn, more:vMore};
const rawHash = () => location.hash.slice(1).toLowerCase();
const routeKey = () => { let h = rawHash(); if (/^tag-/.test(h)) return 'tag'; h = h in ALIASR ? ALIASR[h] : h; return h in PAGES ? h : ''; };
let LASTR = null, TAGNOW = null;
function route() {
  const k = routeKey(), full = rawHash();
  if (k !== 'graph' && cy) { cy.destroy(); cy = null; }
  document.body.dataset.p = k || 'home';
  if (k === 'tag') { if (full !== LASTR) HF = 'All'; TAGNOW = SLUG().get(full.slice(4)) || full.slice(4).toUpperCase(); vTag(TAGNOW); }
  else if (k === 'graph') { if (!cy || !$('#cy')) { if (cy) cy.destroy(); cy = null; vGraph(); } else if (PEND) { const p = PEND; PEND = null; p(); } }
  else PAGES[k]();
  const on = k === 'bypasses' ? 'risk' : k === 'pid' ? 'graph' : k === 'tag' ? 'plant' : k;
  $$('[data-r]').forEach(a => { const y = a.dataset.r === on || (a.dataset.r === 'more' && !TABSB.some(t => t[0] === on) && on !== 'find'); a.classList.toggle('on', y); if (y) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (LASTR !== null && full !== LASTR) toTop(); LASTR = full;
}
/* data changed underneath: redraw what is on screen without losing what someone is typing */
function rerender() {
  reindex(); badges(); if (!READY) return; const k = routeKey(), ta = $('#main textarea'), keep = ta && {v:ta.value, f:document.activeElement === ta, s:ta.selectionStart};
  if (['find','mail','documents','graph','pid','trends','connections','more'].includes(k)) return;
  if (k === 'tag') vTag(TAGNOW); else if (k === 'plant' && $('#plot')) { overlayPlot(); panel(); } else PAGES[k]();
  if (keep && (keep.v || keep.f)) { const n = $('#main textarea'); if (n) { n.value = keep.v; if (keep.f) { n.focus(); n.setSelectionRange(keep.s, keep.s); } } }
}
let READY = false;
addEventListener('hashchange', () => { closeLayer(); $('.menu')?.remove(); route(); });
document.addEventListener('click', e => {
  const q = s => e.target.closest(s); let b;
  if (q('[data-close]')) return closeLayer();
  if (q('[data-back]')) return history.length > 1 ? history.back() : void (location.hash = '');
  if (q('[data-opensearch]')) return openSearch();
  if (b = q('[data-try]')) return goFind(b.dataset.try);
  if (q('.box')) return;
  if (q('[data-addfile]')) return openAdd();
  if (b = q('[data-rec]')) return openRec(b.dataset.rec);
  if (b = q('[data-any]')) { const id = b.dataset.any; if (REC[id] || LIB.some(x => x.id === id) || EVENTS.some(v => v.id === id) || REG.some(r => r.id === id)) return openAny(id); closeLayer(); return openAny(id); }
  if (b = q('[data-node]')) { const id = b.dataset.node; if (!id) return; closeLayer(); if (routeKey() === 'graph') return selectNode(id); return isPlantTag(id) ? void (location.hash = tagHash(id)) : openAny(id); }
  if (b = q('[data-graph]')) { const id = b.dataset.graph; closeLayer(); return go(() => selectNode(id)); }
  if (b = q('[data-gfind]')) { const id = b.dataset.gfind; closeLayer(); return go(() => selectFinding(id)); }
  if (b = q('[data-f]')) { e.preventDefault(); const id = b.dataset.f; return go(() => selectFinding(id)); }
  if (b = q('[data-trace]')) { const id = b.dataset.trace; return go(() => startTrace(id)); }
  if (b = q('[data-fin]')) return openFind(b.dataset.fin);
  if (b = q('[data-trend]')) return goTrend(b.dataset.trend);
  if (b = q('[data-href]')) return void (location.hash = b.dataset.href.slice(1));
  if (b = q('[data-askn]')) return goFind(`What should I know about ${b.dataset.askn}?`);
  if (b = q('[data-asktag]')) return openSearch(b.dataset.asktag + ' ');
  if (b = q('[data-askdoc]')) { const id = b.dataset.askdoc, t = titleOf(id); closeLayer(); return goFind(`Summarise ${/^[A-Z]{2,}-/.test(id) && !/^FILE/.test(id) ? id : t}: what matters for me?`); }
  if (b = q('[data-onplant]')) return showOnPlant(b.dataset.onplant);
  if (b = q('[data-entry]')) return openEntry(b.dataset.entry);
  if (b = q('[data-byp]')) return openBypass(b.dataset.byp);
  if (b = q('[data-ra]')) return openRA(b.dataset.ra);
  if (b = q('[data-move]')) { closeLayer(); return moveEv(b.dataset.move, +b.dataset.to); }
  if (b = q('[data-evdel]')) return dropEvent(b.dataset.evdel);
  if (b = q('[data-libdel]')) return dropLib(b.dataset.libdel);
  if (b = q('[data-ev]')) return openEvent(b.dataset.ev);
  if (q('[data-newev]')) return openNewEvent();
  if (b = q('[data-evfrom]')) { const m = MAIL.find(x => x.id === b.dataset.evfrom); return openNewEvent({t:m.s, tags:m.tags.slice(0, 2), note:`From ${m.from}’s email: ${m.s}`}); }
  if (b = q('[data-tagp]')) return void (location.hash = tagHash(b.dataset.tagp));
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if ($('.menu')) $('.menu').remove(); else closeLayer(); }
  else if ((e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); if (!layerOpen()) openSearch(); }
  else if (e.key === 'Tab' && layerOpen()) { const f = $$('#layer aside button:not([disabled]), #layer aside a[href], #layer aside input, #layer aside textarea').filter(x => x.offsetParent); if (!f.length) return; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (i === f.length - 1 || i < 0)) { e.preventDefault(); f[0].focus(); } }
});

/* first paint, then whatever claude.ai offers this viewer */
badges();
const start = d => { if (READY) return; READY = true; if (d && d.fq) FQ = {...FQ, ...d.fq}; if (d && d.m) MSEL = d.m; route(); if (d && d.q) { const t = $('#main textarea'); if (t) { t.value = d.q; } } };
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({fq:{q:FQ.q, kind:FQ.kind}, m:MSEL, q:($('#main textarea') || {}).value || ''}));
if (hot && hot.ready) { hot.ready(start); setTimeout(() => start({}), 1200); } else start((hot && hot.data) || {});
(async () => {
  if (!(window.claude && window.claude.use)) return;
  window.claude.use('sample').then(s => { SAMPLE = s; }).catch(() => {});
  try { const u = await window.claude.use('user'); if (u) { const id = await u.id(); if (id) { MYID = id; if (u.profiles) { const p = await u.profiles([id]), n = p && p[id] && p[id].name; if (n) { const w = String(n).trim().split(/\s+/); MYNAME = w[0]; $('#me-n').textContent = w.slice(0, 2).join(' '); $('#me-i').textContent = w.slice(0, 2).map(z => z[0]).join('').toUpperCase(); if (routeKey() === '') rerender(); } } } } } catch (e) {}
  try { const db = await window.claude.use('db'); if (db && MYID !== 'you') { const rd = (path, who) => db.collection(path).onSnapshot(s => { mergeEvents(s.docs.map(d => ({...d.data(), id:d.id})), who); syncGraph(); rerender(); }, () => {}); rd(`data/users/${MYID}/lists/events`, 'mine'); rd('events', 'all'); } } catch (e) {}
})();
