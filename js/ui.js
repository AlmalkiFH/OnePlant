/* OnePlant · small shared pieces: icons, tag nameplates, pills, trends */
const ICP = {
  home:'M4 11.2 12 4.6l8 6.6V19a1.4 1.4 0 0 1-1.4 1.4h-4.2v-5.8H9.6v5.8H5.4A1.4 1.4 0 0 1 4 19z',
  mail:'M3.6 6.6h16.8v11.2H3.6zM4 7l8 6.3L20 7', cal:'M4.4 6.2h15.2v13.4H4.4zM4.4 10.2h15.2M8.4 3.8v4M15.6 3.8v4',
  doc:'M6.2 3.6h7.4l4.2 4.3v12.5H6.2zM13.4 3.8V8.2h4.2M9.2 12.2h5.6M9.2 15.8h5.6', trend:'M3.8 4.4v15.4h16.4M7.2 15.2l3.6-4.4 3 2.4 5-6.6',
  plant:'M3.6 20h16.8M5 20V9.6h4.6V20M9.6 13.6l4-2.6v2.6l4-2.6V20M6.4 6.6V4.2h1.8v2.4', risk:'M12 3.8 19.4 6.6v5.2c0 4.4-3 7.4-7.4 8.8-4.4-1.4-7.4-4.4-7.4-8.8V6.6zM12 8.4v4.4M12 15.9v.1',
  graph:'M6.4 8.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8zM17.6 8.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8zM12 20.4a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6zM7.4 8.2l3.2 6.8M16.6 8.2l-3.2 6.8M8.8 6h6.4',
  plug:'M8.6 3.8v4.6M15.4 3.8v4.6M6 8.4h12v3.2a6 6 0 0 1-12 0zM12 17.6v3', search:'M10.8 17.2a6.4 6.4 0 1 0 0-12.8 6.4 6.4 0 0 0 0 12.8zM15.6 15.6l4.6 4.6',
  plus:'M12 5v14M5 12h14', mic:'M12 14.6a3 3 0 0 0 3-3V7a3 3 0 0 0-6 0v4.6a3 3 0 0 0 3 3zM6.2 11.4a5.8 5.8 0 0 0 11.6 0M12 17.4v3', up:'M12 19V5.6M6.2 11.2 12 5.4l5.8 5.8', stop:'M7.6 7.6h8.8v8.8H7.6z',
  back:'M14.6 5.4 8 12l6.6 6.6', next:'M9.4 5.4 16 12l-6.6 6.6', down:'M5.6 9.4 12 15.8l6.4-6.4', x:'M6 6l12 12M18 6 6 18', check:'M5 12.6l4.4 4.4L19 7.4',
  wrench:'M14.6 6.2a4.2 4.2 0 0 1 5.4-1l-2.8 2.9.6 2.1 2.1.6 1.1-1.1a4.2 4.2 0 0 1-5.6 4L8.6 20.4a2.1 2.1 0 0 1-3-3L12.3 11a4.2 4.2 0 0 1 2.3-4.8z',
  byp:'M3.6 12h4.2M16.2 12h4.2M8 12l7.4-5M9.6 12a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 0 1 3.6 0zM18 12a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 0 1 3.6 0z', more:'M4.6 7.4h14.8M4.6 12h14.8M4.6 16.6h14.8',
  spark:'M12 4.2l1.9 5.9 5.9 1.9-5.9 1.9L12 19.8l-1.9-5.9L4.2 12l5.9-1.9z', clip:'M18.4 11.4l-6.6 6.6a4.2 4.2 0 0 1-6-6l7-7a2.8 2.8 0 0 1 4 4l-7 7a1.4 1.4 0 0 1-2-2l6-6', pin:'M12 20.4c4.2-4.4 6.4-7.6 6.4-10.4a6.4 6.4 0 0 0-12.8 0c0 2.8 2.2 6 6.4 10.4zM12 12.2a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6z',
  tag:'M4.2 5.4v6l8.2 8.2 6.8-6.8L11 4.6H5a.8.8 0 0 0-.8.8zM8 8.4h.1', clock:'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 7.4V12l3 2', drop:'M12 4v10.6M7.6 10.6 12 15l4.4-4.4M4.6 19.6h14.8', ship:'M4 14.4h16l-2.4 5H6.4zM7 14.4V9.2h7v5.2M9.4 9.2V5.6'
};
const IC = (n, s = 22) => `<svg class="ic i-${n}" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICP[n] || ICP.doc}"/></svg>`;

/* what each source looks like in a list: icon and plain name */
const KIND = {
  doc:{n:'Documents', i:'doc'}, mail:{n:'Email', i:'mail'}, cal:{n:'Schedule', i:'cal'}, pi:{n:'Historian', i:'trend'}, sap:{n:'Maintenance', i:'wrench'}, risk:{n:'Risk', i:'risk'}, tag:{n:'Equipment', i:'tag'}
};
const KOF = x => x.s === 'sap' ? 'sap' : x.s === 'pi' ? 'pi' : x.s === 'ra' ? 'risk' : 'doc';      // which list a record belongs to

const SC = s => `<span class="src">${esc(SRC[s] ? SRC[s].n : s)}</span>`;
const TGB = id => `<button class="tg" data-node="${esc(id)}">${esc(id)}</button>`;
const RL = id => `<button class="rl" data-rec="${esc(id)}">${esc(id)}</button>`;
const REF = id => REC[id] ? RL(id) : N.has(id) ? TGB(id) : SRC[id] ? SC(id) : '';
const PRN = {1:'High', 2:'Medium', 3:'Low'};
const warnSt = s => /overdue|expired|awaiting|open|due in|superseded|out of service|retired|not in|planned|draft/i.test(s || '');
const PILL = s => s ? `<span class="pill${/overdue|expired|out of service|not in/i.test(s) ? ' late' : warnSt(s) ? ' wait' : ''}">${esc(s)}</span>` : '';
/* attention marks for graph findings: filled, outlined, small. Never red, orange, yellow or green: those are risk ratings. */
function PR(p, n, sz = 18) {
  const h = sz / 2, t = n == null ? '' : `<text x="${h}" y="${h + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="${p === 1 ? 'var(--bg)' : 'var(--late)'}">${n}</text>`;
  const c = p === 1 ? `<circle cx="${h}" cy="${h}" r="${h - 1}" fill="var(--late)"/>` : p === 2 ? `<circle cx="${h}" cy="${h}" r="${h - 2.2}" fill="none" stroke="var(--late)" stroke-width="2.4"/>` : `<circle cx="${h}" cy="${h}" r="${h * .42}" fill="var(--late)"/>`;
  return `<svg class="pr" width="${sz}" height="${sz}" viewBox="0 0 ${sz} ${sz}" role="img" aria-label="${PRN[p]} priority">${c}${t}</svg>`;
}
const CONF = c => `<span class="conf${c < .8 ? ' lo' : ''}">${Math.round(c * 100)} % sure</span>`;
const icoX = IC('x', 20);
const nodeName = id => { const n = N.get(id); return n ? n.name || '' : ''; };
function relText(a, b) { const e = edgeBetween(a, b); if (!e) return ''; return e.s === a ? e.rel : relInv(e.rel); }
const chainHTML = p => p ? `<div class="chain">${p.map((id, i) => (i ? `<span>${esc(relText(p[i - 1], id))}</span> ` : '') + TGB(id)).join(' ')}</div>` : '';
const nbs = s => esc(s).replace(/\b[A-Z]{1,5}-\d{2,4}(?:-\d+)*[A-Z]?\b/g, '<span class="nb">$&</span>');        // a tag never breaks across lines
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;
const NUMW = ['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten'];
const mark = (s, toks) => { let h = esc(s); if (!toks || !toks.length) return h; const rx = new RegExp('(' + toks.filter(t => t.length > 1).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi'); return toks.some(t => t.length > 1) ? h.replace(/(&[a-z#0-9]+;)|([^&]+)/gi, (m, ent, txt) => ent || txt.replace(rx, '<mark>$1</mark>')) : h; };

/* text with every tag and document number in it turned into a link */
function linkify(text) {
  let out = '', i = 0; const s = String(text);
  s.replace(TAGALL, (m, off) => { const ids = resolve(m); out += esc(s.slice(i, off)); out += ids.length ? `<button class="${isRef(ids[0]) ? 'rl' : 'tg'}" ${isRef(ids[0]) ? 'data-any' : 'data-node'}="${esc(ids[0])}">${esc(m)}</button>` : esc(m); i = off + m.length; return m; });
  return out + esc(s.slice(i));
}
const isRef = id => !!(REC[id] || (typeof REG !== 'undefined' && REG.some(e => e.id === id)));

/* small line without axes */
function spark(k, days = 365, w = 120, h = 34) {
  const ys = S[k].slice(-days), v = ys.filter(x => x != null), lo = Math.min(...v), hi = Math.max(...v), step = Math.max(1, Math.floor(ys.length / w));
  let d = '', pen = false; for (let i = 0; i < ys.length; i += step) { if (ys[i] == null) { pen = false; continue; } d += (pen ? 'L' : 'M') + (i / (ys.length - 1) * (w - 4) + 1).toFixed(1) + ' ' + (h - 3 - (ys[i] - lo) / (hi - lo || 1) * (h - 6)).toFixed(1); pen = true; }
  const ly = h - 3 - (v[v.length - 1] - lo) / (hi - lo || 1) * (h - 6);
  return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${d}"/><circle cx="${w - 3}" cy="${ly.toFixed(1)}" r="2.6"/></svg>`;
}
const nowOf = k => `${num(lastv(k), SER[k].d)} ${SER[k].u}`;
