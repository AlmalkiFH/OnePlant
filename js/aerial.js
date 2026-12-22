/* OnePlant  the site seen from above, drawn as an aerial picture. Light comes from the top left, so shadows fall to the bottom right,
   longer for taller things. Coordinates are plot-plan units, 1600 × 1000. */
const AREAS = [[10,60,50,490,382,'Area 10, propylene unit'],[11,598,50,420,382,'Area 11, utilities and flare'],[12,1062,50,488,382,'Area 12, refrigerated storage'],[14,60,524,490,414,'Area 14, pressurised storage'],[13,1062,524,488,200,'Area 13, marine loading']];
const VBF = {all:[0, -110, 1600, 1100], 10:[40, 20, 530, 440], 11:[578, 20, 460, 440], 12:[1042, 20, 530, 440], 13:[1042, 500, 560, 470], 14:[40, 500, 530, 460]};
const TALL = {tank:26, sphere:20, reactor:34, column:62, drum:10, furnace:26, compressor:14, hx:8, pump:5, ct:20, pkg:12, flare:120};
const bnd = p => p.r ? [p.x - p.r, p.y - p.r, p.r * 2, p.r * 2] : p.w ? [p.x, p.y, p.w, p.h] : p.k === 'ins' ? [p.x - 16, p.y - 16, 32, 32] : p.k === 'arm' ? [p.x - 34, p.y - 14, 72, 40] : [p.x - 11, p.y - 9, 22, 18];
const ctr = p => { const b = bnd(p); return [b[0] + b[2] / 2, b[1] + b[3] / 2]; };
/* flat shadow of a round or a square thing of height t */
const shC = (x, y, r, t) => `<path d="M${x} ${y}l${t} ${t * .72}" stroke-width="${r * 2}"/>`;
const shR = (x, y, w, h, t, tY = t * .72) => `<path class="f" d="M${x + w} ${y}l${t} ${tY}v${h}h${-w}l${-t} ${-tY}z"/>`;
function shadowOf(p) { const t = TALL[p.k]; if (!t) return ''; return p.r ? shC(p.x, p.y, p.k === 'flare' ? 5 : p.r, t) : shR(p.x, p.y, p.w, p.h, t); }
function itemShape(p) {
  const DEF = {tank:'in', sphere:'b', reactor:'a', column:'b', drum:'in', furnace:'b', compressor:'a', hx:'b', pump:'r', ct:'b', pkg:'b', flare:'l', valve:'a', arm:'a'};
  const b = bnd(p), cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2, k = p.lp || DEF[p.k], pos = {a:[cx, b[1] - 9, 'middle'], b:[cx, b[1] + b[3] + (p.k === 'sphere' ? 38 : 21), 'middle'], r:[b[0] + b[2] + 9, cy + 6, 'start'], l:[b[0] - 9, cy + 6, 'end'], in:[cx, cy + 6, 'middle']}[k];
  const cls = p.k === 'tank' || p.k === 'sphere' ? 'tn1' : p.k === 'valve' ? 'tn3' : 'tn2', lab = pos ? `<text class="${cls}" x="${pos[0]}" y="${pos[1]}" text-anchor="${pos[2]}">${esc(p.id)}</text>` : '';
  const {x, y, w, h, r} = p; let s = '';
  switch (p.k) {
    case 'tank': s = `<circle class="st" cx="${x}" cy="${y}" r="${r}"/><path class="sh" d="M${x - r * .71} ${y + r * .71}A${r} ${r} 0 0 0 ${x + r * .71} ${y - r * .71}A${r * 1.35} ${r * 1.35} 0 0 1 ${x - r * .71} ${y + r * .71}Z"/><circle class="ln" cx="${x}" cy="${y}" r="${r - 13}"/><path class="ln" d="M${x - r + 2} ${y - 18}a${r - 2} ${r - 2} 0 0 0 26 88" stroke-width="5" stroke-dasharray="2 3"/><circle class="dk" cx="${x + 26}" cy="${y - 44}" r="5"/><circle class="dk" cx="${x + 6}" cy="${y - 52}" r="4"/>`; break;
    case 'sphere': s = [...Array(10)].map((_, i) => { const a = i * Math.PI / 5; return `<circle class="dk" cx="${x + Math.cos(a) * (r + 1)}" cy="${y + Math.sin(a) * (r + 1)}" r="4"/>`; }).join('') + `<circle class="ball" cx="${x}" cy="${y}" r="${r}"/><circle class="ln" cx="${x}" cy="${y}" r="${r * .3}"/><path class="ln" d="M${x} ${y - r * .3}L${x + 30} ${y - r + 9}" stroke-width="4"/>`; break;
    case 'reactor': s = `<circle class="st" cx="${x}" cy="${y}" r="${r}"/><circle class="sh2" cx="${x + 3}" cy="${y + 3}" r="${r * .62}"/><circle class="ln" cx="${x}" cy="${y}" r="${r * .62}"/><circle class="dk" cx="${x}" cy="${y}" r="5"/>`; break;
    case 'column': s = `<path class="ln" d="M${x - r - 9} ${y}a${r + 9} ${r + 9} 0 1 1 ${r + 9} ${r + 9}" stroke-width="6" opacity=".6"/><circle class="st" cx="${x}" cy="${y}" r="${r}"/><circle class="sh2" cx="${x + 3}" cy="${y + 3}" r="${r * .5}"/><circle class="ln" cx="${x}" cy="${y}" r="${r * .5}"/>`; break;
    case 'drum': s = `<rect class="cyl" x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}"/><path class="ln" d="M${x + w * .2} ${y}v${h}M${x + w * .8} ${y}v${h}" stroke-width="3"/>`; break;
    case 'furnace': s = `<rect class="st" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/><path class="sh2" d="M${x} ${y + h / 2}h${w}v${h / 2 - 3}a3 3 0 0 1-3 3h${-w + 6}a3 3 0 0 1-3-3z"/><path class="ln" d="M${x} ${y + h / 2}h${w}M${x + 14} ${y + 14}h${w - 66}M${x + 14} ${y + h - 14}h${w - 66}"/><circle class="st" cx="${x + w - 24}" cy="${y + 24}" r="15"/><circle class="dk" cx="${x + w - 24}" cy="${y + 24}" r="8.5"/>`; break;
    case 'compressor': s = `<rect class="roof" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/><path class="roof2" d="M${x} ${y + h / 2}h${w}v${h / 2 - 3}a3 3 0 0 1-3 3h${-w + 6}a3 3 0 0 1-3-3z"/><path class="ln w" d="M${x} ${y + h / 2}h${w}"/>${[.2, .4, .6, .8].map(f => `<path class="ln w" opacity=".45" d="M${x + w * f} ${y + 2}v${h - 4}"/>`).join('')}`; break;
    case 'hx': s = `<rect class="cyl" x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/><rect class="roof2" x="${x}" y="${y}" width="17" height="${h}" rx="4"/><path class="ln" d="M${x + 24} ${y}v${h}M${x + w - 14} ${y}v${h}" stroke-width="3"/>`; break;
    case 'pump': s = `<rect class="roof2" x="${x}" y="${y + 1}" width="${w * .52}" height="${h - 2}" rx="4"/><circle class="st" cx="${x + w * .76}" cy="${y + h / 2}" r="${h * .5}"/>`; break;
    case 'ct': s = `<rect class="st" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>${[0, 1, 2].map(i => { const fx = x + w / 6 + i * w / 3, fy = y + h / 2, q = h * .38; return `<circle class="well" cx="${fx}" cy="${fy}" r="${q}"/>${[0, 1, 2, 3].map(j => `<path class="blade" transform="rotate(${j * 90 + i * 28} ${fx} ${fy})" d="M${fx - 3} ${fy}l1-${q - 3}h6l-1 ${q - 3}z"/>`).join('')}<circle class="dk" cx="${fx}" cy="${fy}" r="4"/>`; }).join('')}<path class="ln" d="M${x + w / 3} ${y}v${h}M${x + 2 * w / 3} ${y}v${h}"/>`; break;
    case 'pkg': s = `<rect class="roof" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/><rect class="roof2" x="${x + 12}" y="${y + 12}" width="38" height="${h - 24}" rx="3"/><circle class="st" cx="${x + w - 30}" cy="${y + h / 2}" r="17"/>`; break;
    case 'flare': s = `<circle class="st" cx="${x}" cy="${y}" r="7"/><circle class="dk" cx="${x}" cy="${y}" r="3"/><g class="flame"><circle class="glow" cx="${x + 3}" cy="${y - 15}" r="26"/><path class="fl1" d="M${x} ${y - 2}c-13-7-12-20-3-31 1 6 5 7 6 12 3-4 3-7 2-12 11 10 10 25-5 31z"/><path class="fl2" d="M${x} ${y - 4}c-7-5-6-11-1-17 5 5 7 11 1 17z"/></g>`; break;
    case 'valve': s = `<path class="vlv" d="M${x - 10} ${y - 7}L${x + 10} ${y + 7}V${y - 7}L${x - 10} ${y + 7}Z"/>`; break;
    case 'arm': s = `<path class="arm" d="M${x - 30} ${y + 14}L${x} ${y - 6}L${x + 34} ${y + 24}"/><circle class="st" cx="${x}" cy="${y - 6}" r="8"/>`; break;
    case 'ins': { const [isa, num] = p.id.split('-'); return `<circle class="insf" cx="${x}" cy="${y}" r="16.5"/><path class="insl" d="M${x - 16.5} ${y}h33"/><text class="tn4" x="${x}" y="${y - 3}" text-anchor="middle">${esc(isa)}</text><text class="tn4" x="${x}" y="${y + 11}" text-anchor="middle">${esc(num)}</text>`; }
  }
  return s + lab;
}
/* pipework that people would recognise: feed to product, storage to jetty, cooling water. liquid, vapour, water */
const PIPES = [['v','M235 122H282'],['v','M312 152V214H222V269'],['v','M222 260H300V170H454V158'],['v','M454 158V296H336'],['v','M336 286H372V277H385'],['l','M440 292V350H448'],['l','M424 372V428H1140V304'],['l','M192 772V828H398V772M300 828V880'],['l','M325 902V930H36V120H85'],
  ['v','M1301 208H1346V145H1365M1346 145V93H1365M1477 93H1512V211H1500'],['l','M1440 226V262H1301'],['l','M1260 288V311H1345M1320 311V357H1345M1395 311H1452V446M1395 357H1452'],['l','M1301 446V782'],['w','M645 218V428M725 218V428'],['w','M660 417H1400V226'],['v','M1205 112V84H1040V404H700V350']];
function plotBase(mini = false) {
  const o = [], u = mini ? 'm' : 'p';
  o.push(`<defs><radialGradient id="ball-${u}" cx=".36" cy=".32" r=".75"><stop offset="0" class="b0"/><stop offset=".55" class="b1"/><stop offset="1" class="b2"/></radialGradient><linearGradient id="cyl-${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="b1"/><stop offset=".3" class="b0"/><stop offset="1" class="b2"/></linearGradient></defs>`);
  o.push(`<rect class="sand" x="-900" y="-700" width="3400" height="2400"/><path class="dune" d="M-900 250C-520 200-330 420-60 380V-700H-900ZM-900 1700V900C-600 960-420 860-180 1010S400 1080 620 1240V1700Z"/>`);
  o.push(`<path class="shoal" d="M958 1700C930 1240 860 1010 1006 800C1080 730 1300 752 1620 730C1960 706 2200 640 2500 660V1700Z"/><path class="sea" d="M1010 1700C985 1260 920 1030 1040 836C1106 776 1320 792 1630 772C1960 750 2210 690 2500 700V1700Z"/>`);
  o.push(`<g class="wave">${[[1100,900],[1540,850],[1190,968],[1500,960],[1690,890],[1080,1040],[1640,1010]].map(([x, y]) => `<path d="M${x} ${y}q11-9 22 0t22 0t22 0"/>`).join('')}</g>`);
  o.push(`<path class="road" d="M-900 487H1600M573 -700V1700M1043 30V760" /><path class="roadc" d="M-900 487H1600M573 -700V1700M1043 30V760"/>`);
  o.push(`<path class="fence" d="M22 24H1578V740C1400 750 1180 742 1000 762V972H22Z"/>`);
  AREAS.forEach(([a, x, y, w, h, n]) => o.push(`<rect class="pave" x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/><text class="an" x="${x + 2}" y="${y - 9}">${esc(n)}</text>`));
  o.push(`<rect class="bund" x="1080" y="88" width="256" height="248" rx="6"/><rect class="bund" x="80" y="600" width="440" height="234" rx="6"/><circle class="sterile" cx="700" cy="338" r="64"/>`);
  o.push(`<g class="trestle"><path d="M1301 724V790"/><path d="M1190 796H1420" stroke-width="30"/><path d="M1150 800h20M1440 800h20" stroke-width="18"/></g>`);
  o.push(`<g class="pipes">${PIPES.map(([c, d]) => `<path class="${c}" d="${d}"/>`).join('')}</g>`);
  o.push(`<g class="shd">${shR(610, 590, 170, 86, 16)}${shR(806, 590, 150, 86, 12)}${shR(1090, 566, 140, 66, 12)}${PLOT.map(shadowOf).join('')}</g>`);
  o.push(`<g class="bld"><rect class="roof" x="610" y="590" width="170" height="86" rx="4"/><path class="roof2" d="M610 633h170v39a4 4 0 0 1-4 4h-162a4 4 0 0 1-4-4z"/><text class="bn" x="695" y="638" text-anchor="middle">Control room</text><rect class="roof" x="806" y="590" width="150" height="86" rx="4"/><text class="bn" x="881" y="638" text-anchor="middle">Substation</text><rect class="roof" x="1090" y="566" width="140" height="66" rx="4"/><text class="bn" x="1160" y="604" text-anchor="middle">Jetty control</text></g>`);
  o.push(`<g class="palms">${[[612,712],[644,722],[700,716],[748,724],[800,712],[850,722],[912,714],[640,566],[760,562],[900,566]].map(([x, y], i) => `<circle class="ps" cx="${x + 7}" cy="${y + 6}" r="${11 + i % 3 * 2}"/><circle class="pt" cx="${x}" cy="${y}" r="${11 + i % 3 * 2}"/><circle class="pt2" cx="${x - 3}" cy="${y - 3}" r="${5 + i % 2 * 2}"/>`).join('')}</g>`);
  o.push(`<g class="shipg"><path class="ssh" d="M1146 846H1486L1524 881L1486 916H1146C1122 916 1108 898 1108 881S1122 846 1146 846Z" transform="translate(9 9)"/><path class="hull" d="M1146 840H1486L1524 875L1486 910H1146C1122 910 1108 892 1108 875S1122 840 1146 840Z"/><path class="deck" d="M1152 849H1480L1508 875L1480 901H1152C1132 901 1120 888 1120 875S1132 849 1152 849Z"/><rect class="roof" x="1132" y="855" width="36" height="40" rx="4"/>${[1212, 1276, 1340, 1404].map(x => `<circle class="dome" cx="${x}" cy="875" r="21"/><circle class="ln" cx="${x}" cy="875" r="8"/>`).join('')}<path class="ln" d="M1180 875h280" stroke-width="3"/><text class="bn sh1" x="1316" y="938" text-anchor="middle">Carrier at Berth 2</text></g>`);
  if (!mini) PLOT.filter(p => p.on && p.k === 'ins').forEach(p => { const c = ctr(PLOTI[p.on]); o.push(`<path class="lead" d="M${p.x} ${p.y}L${c[0]} ${c[1]}"/>`); });
  o.push(`<g ${mini ? 'class="halos"' : 'id="halos"'}></g>`);
  PLOT.filter(p => !mini || !['ins','valve'].includes(p.k)).forEach(p => { const b = bnd(p), q = p.k === 'ins' ? 12 : p.k === 'valve' ? 9 : 6; o.push(mini ? `<g>${itemShape(p)}</g>` : `<g class="it" data-id="${p.id}" tabindex="0" role="button" aria-label="${esc(p.id)} ${esc(nodeName(p.id))}">${itemShape(p)}<rect class="hitp" x="${b[0] - q}" y="${b[1] - q}" width="${b[2] + q * 2}" height="${b[3] + q * 2}" rx="8"/></g>`); });
  o.push(`<g ${mini ? 'class="marks"' : 'id="marks"'}></g>`);
  return o.join('').replace(/class="ball"/g, `class="ball" fill="url(#ball-${u})"`).replace(/class="cyl"/g, `class="cyl" fill="url(#cyl-${u})"`).replace(/class="dome"/g, `class="dome" fill="url(#ball-${u})"`);
}
/* a cropped picture of one item, as if zoomed in from above */
function photo(id, pad = 74) { const p = PLOTI[id] || PLOTI[anchor(id)]; if (!p) return ''; const b = bnd(p), c = ctr(p), s = Math.max(b[2] * .62, b[3] * .8, 46) + pad; return `<svg class="aer mini photo" viewBox="${c[0] - s} ${c[1] - s * .72} ${s * 2} ${s * 1.44}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(p.id)} from above">${plotBase(true)}</svg>`; }
/* numbered pins on the home picture */
const pinXY = id => { const p = PLOTI[id] || PLOTI[anchor(id)]; if (!p) return null; const b = bnd(p), c = ctr(p); return p.k === 'tank' || p.k === 'sphere' ? [c[0], c[1] - 6] : [c[0], b[1] + 4]; };
const pinSVG = (id, n, i) => { const c = pinXY(id); return c ? `<g class="pin" data-pin="${esc(id)}" data-tagp="${esc(id)}" tabindex="-1" transform="translate(${c[0]} ${c[1]})"><path d="M0 8C-20-20-33-32-33-52a33 33 0 1 1 66 0C33-32 20-20 0 8Z"/><text y="-41" text-anchor="middle">${n}</text></g>` : ''; };
let LAYER = {risk:true, byp:true, abn:false}, PSEL = null, PFILT = null, VB = VBF.all.slice(), VB0 = false;
function overlayPlot() {
  const H = $('#halos'), M = $('#marks'); if (!H) return; let h = '', m = '';
  PLOT.forEach(p => { const b = bnd(p), c = topCat(p.id), es = openOn(p.id), pad = p.k === 'ins' || p.k === 'valve' ? 7 : 9;
    const dim = PFILT && !es.some(pfMatch);
    const top = es.filter(e => rcat(e) === c), hs = top.some(e => stat(e) === 'Expired') ? ' hx' : top.length && top.every(e => e.status === 'Pending approval') ? ' hp' : '';
    if (LAYER.risk && c && !dim) h += p.r || p.k === 'ins' ? `<circle class="halo ${CK[c]}${hs}" cx="${ctr(p)[0]}" cy="${ctr(p)[1]}" r="${b[2] / 2 + pad}"/>` : `<rect class="halo ${CK[c]}${hs}" x="${b[0] - pad}" y="${b[1] - pad}" width="${b[2] + pad * 2}" height="${b[3] + pad * 2}" rx="8"/>`;
    if (LAYER.risk && es.length && !dim) { const ab = {Major:'MAJ', Significant:'SIG', Minor:'MIN', Insignificant:'INS'}[c] + (es.length > 1 ? ' ' + es.length : ''), bw = ab.length * 8 + 12, warn = es.some(e => ctlOut(e).length);
      m += `<g class="cnt ${CK[c]}"><rect x="${b[0] + b[2] + 4 - bw / 2}" y="${b[1] - 15}" width="${bw}" height="20" rx="10"/><text x="${b[0] + b[2] + 4}" y="${b[1] - 1}" text-anchor="middle">${ab}</text></g>${warn ? `<g class="cwarn"><path d="M${b[0] + b[2] + 4 + bw / 2 + 4} ${b[1] + 4}l9 -17l9 17z"/><text x="${b[0] + b[2] + 4 + bw / 2 + 13}" y="${b[1] + 1}" text-anchor="middle">!</text></g>` : ''}`; }
    const bp = bypOn(p.id)[0];
    if (LAYER.byp && bp) { const s = stat(bp), cls = s === 'Overdue' ? 'od' : ['Active','Held under RA'].includes(s) ? 'ac' : 'pd'; m += `<g class="byp ${cls}"><rect x="${b[0] - 30}" y="${b[1] - 26}" width="40" height="20" rx="4"/><text x="${b[0] - 10}" y="${b[1] - 11}" text-anchor="middle">BYP</text></g>`; }
    if (LAYER.abn && N.has(p.id) && topP(p.id)) m += `<g class="abm" transform="translate(${b[0] - 22},${b[1] + b[3] - 4})">${PR(topP(p.id), fOf(p.id).length, 20).replace('<svg class="pr"', '<svg')}</g>`;
    if (PSEL === p.id) m += p.r || p.k === 'ins' ? `<circle class="psel" cx="${ctr(p)[0]}" cy="${ctr(p)[1]}" r="${b[2] / 2 + pad + 6}"/>` : `<rect class="psel" x="${b[0] - pad - 6}" y="${b[1] - pad - 6}" width="${b[2] + pad * 2 + 12}" height="${b[3] + pad * 2 + 12}" rx="10"/>`;
  });
  H.innerHTML = h; M.innerHTML = m;
  const sum = $('#psum'); if (sum) sum.innerHTML = summaryChips();
}
function summaryChips() {
  const open = REG.filter(e => isOpen(e) && isRA(e)), inf = REG.filter(inForce), od = inf.filter(e => stat(e) === 'Overdue'), pd = REG.filter(e => isByp(e) && e.status === 'Pending approval');
  return `<span class="psl">Risk register</span>` + [...CATS].reverse().map(c => { const n = open.filter(e => rcat(e) === c).length; return `<button class="rkb ${CK[c]}${PFILT === c ? ' on' : ''}" data-pf="${c}" aria-pressed="${PFILT === c}"><b>${n}</b>${c}</button>`; }).join('')
    + `<span class="psl">Bypasses</span><a class="rkb bx${od.length ? ' bod' : ''}" href="#bypasses"><b>${inf.length}</b>${inf.length === 1 ? 'bypass' : 'bypasses'} in force${od.length ? `, ${od.length} overdue` : ''}${pd.length ? `, ${pd.length} to approve` : ''}</a>`;
}
function setVB(v, anim = true) {
  const svg = $('#plot'); if (!svg) return; const from = VB.slice(), to = v.slice(); VB = to;
  if (!anim || matchMedia('(prefers-reduced-motion: reduce)').matches) { svg.setAttribute('viewBox', to.join(' ')); return; }
  const t0 = performance.now(); const step = t => { const k = Math.min(1, (t - t0) / 280), e = 1 - (1 - k) ** 3; svg.setAttribute('viewBox', from.map((f, i) => f + (to[i] - f) * e).join(' ')); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
}
function bindPan(svg) {
  const pts = new Map(); let start = null, moved = false;
  const toUnits = (dx, dy) => { const r = svg.getBoundingClientRect(), s = Math.max(VB[2] / r.width, VB[3] / r.height); return [dx * s, dy * s]; };
  svg.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); start = {vb:VB.slice(), pts:new Map(pts)}; moved = false; });
  svg.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 1 && start) { const [x0, y0] = [...start.pts.values()][0], [dx, dy] = toUnits(e.clientX - x0, e.clientY - y0); if (Math.hypot(e.clientX - x0, e.clientY - y0) > 6) { moved = true; svg.setPointerCapture(e.pointerId); } if (moved) { VB = [start.vb[0] - dx, start.vb[1] - dy, start.vb[2], start.vb[3]]; svg.setAttribute('viewBox', VB.join(' ')); } }
    else if (pts.size === 2 && start && start.pts.size === 2) { const a = [...pts.values()], b = [...start.pts.values()], d1 = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]), d0 = Math.hypot(b[0][0] - b[1][0], b[0][1] - b[1][1]); const k = Math.min(4, Math.max(.25, d0 / d1)); const cx = start.vb[0] + start.vb[2] / 2, cy = start.vb[1] + start.vb[3] / 2; VB = [cx - start.vb[2] * k / 2, cy - start.vb[3] * k / 2, start.vb[2] * k, start.vb[3] * k]; svg.setAttribute('viewBox', VB.join(' ')); moved = true; } });
  const end = e => { pts.delete(e.pointerId); if (!pts.size) start = null; };
  svg.addEventListener('pointerup', e => { const was = moved; end(e); if (!was) { const g = e.target.closest('.it'); if (g) selectPlot(g.dataset.id); else { PSEL = null; overlayPlot(); panel(); } } });
  svg.addEventListener('pointercancel', end);
  svg.addEventListener('wheel', e => { e.preventDefault(); const r = svg.getBoundingClientRect(), k = e.deltaY > 0 ? 1.15 : 1 / 1.15, s = Math.max(VB[2] / r.width, VB[3] / r.height), ux = VB[0] + (e.clientX - r.left) * s, uy = VB[1] + (e.clientY - r.top) * s; VB = [ux - (ux - VB[0]) * k, uy - (uy - VB[1]) * k, VB[2] * k, VB[3] * k]; svg.setAttribute('viewBox', VB.join(' ')); }, {passive:false});
  svg.addEventListener('keydown', e => { const g = e.target.closest('.it'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); selectPlot(g.dataset.id); } });
}
function showOnPlant(id) { VB0 = true; PSEL = id; VB = VBF[PLOTI[id].a].slice(); if (routeKey() === 'plant') { setVB(VB, false); overlayPlot(); panel(); if (innerWidth < 1280) $('#ppanel')?.scrollIntoView({block:'start'}); } else location.hash = 'plant'; }
function selectPlot(id) { PSEL = id; overlayPlot(); panel(); if (innerWidth < 1280) $('#ppanel')?.scrollIntoView({block:'start', behavior:'smooth'}); }
