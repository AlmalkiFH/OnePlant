/* OnePlant · the knowledge graph: the P&IDs as nodes and links, every record hung on them, and generic rules that walk it */
/* ================================================================== the knowledge graph */
SER.tin = {n:'CW supply temperature', tag:'12TI1203A.PV', u:'°C', d:1, rec:'PI-12TI1203A', lim:[]};
const N = new Map(), E = [];
const addN = (id, o) => { if (!N.has(id)) N.set(id, {id, label:id, alias:[], ...o}); return N.get(id); };
const addE = (s, t, rel, cls = 'info', o = {}) => { if (!N.has(s) || !N.has(t) || s === t) return; if (E.some(e => e.s === s && e.t === t && e.rel === rel)) return; E.push({id:'e' + E.length, s, t, rel, cls, ...o}); };
const TYPE = {eq:'Equipment', line:'Line', ins:'Instrument', calc:'Calculated tag', fn:'Protective function', bl:'Battery limit', ghost:'Tag not in SPF', risk:'Risk register entry', doc:'Document', event:'Event', plan:'Test or inspection plan', mail:'Email', cal:'Calendar entry'};
const K = 1; // drawing coordinates → graph coordinates

/* --- 1. P&ID topology, as SPF holds it (12-PID-003, -004, -006) */
AS.forEach(a => addN(a.t, {type:'eq', name:a.n, desc:a.k, st:a.st, since:a.since, alias:a.ids.map(i => i[1]), ids:a.ids, src:['spf']}));
addN('XV-1214', {type:'eq', name:'Tank vent valve to flare', desc:'Fail open, final element of SIF-12-02', st:'Closed', src:['spf']});
addN('SC-1290', {type:'eq', name:'Sample cooler package', desc:'Tied into CW header 12-CW-0310 under MOC-2025-112', st:'In service', src:['spf']});
const POS = {'Flare':[40,90],'12-FL-0402':[190,30],'XV-1214':[345,30],'12-FL-0401':[190,150],'PV-1206':[345,150],'PIC-1206':[300,235],'PT-1206':[370,335],'SIF-12-02':[190,330],'PSHH-1206':[250,420],
  'C3 plant':[40,540],'12-C3-0101':[190,540],'XV-1207':[190,470],'SIF-12-01':[190,640],'LSHH-1208':[330,650],'LIC-1208':[330,560],'LT-1208':[470,610],
  'TK-1201':[470,430],'Atmosphere':[470,105],'12-RV-0403':[470,180],'PSV-1205A':[385,255],'PSV-1205B':[555,255],
  '12-BOG-0201':[660,350],'XV-1211':[660,430],'HV-1211':[660,515],'K-1202A':[810,220],'K-1202B':[810,330],'RIF-12-01':[810,120],'TT-1215':[930,400],'RIF-12-02':[1040,410],
  '12-BOG-0205':[965,270],'PT-1213':[965,160],'E-1203':[1120,270],'12-C3-0207':[820,480],'FT-1203':[1120,380],'E1203.Rf.Est':[1210,480],'FAL-1203':[1050,500],
  '12-CW-0311':[1280,170],'12-CW-0310':[1280,370],'TT-1203B':[1150,150],'TT-1203A':[1400,420],'CW system':[1430,270],'SC-1290':[1420,510],
  '12-C3-0301':[560,660],'P-1204A':[720,620],'P-1204B':[720,720],'VT-1204A':[860,580],'VT-1204B':[860,760],'RIF-12-03':[600,780],'12-C3-0305':[910,670],'MLA-1210':[1080,670],'Carrier':[1260,670]};
[['C3 plant','C3 plant rundown'],['Flare','Flare header'],['Atmosphere','Relief to atmosphere'],['CW system','Cooling water system'],['Carrier','Carrier at Berth 2']].forEach(([id, n]) => addN(id, {type:'bl', name:n}));
const LINES = [ // id, service, from, to, inline valves, name
  ['12-C3-0101','liq',['C3 plant'],['TK-1201'],['XV-1207'],'Rundown to TK-1201'],
  ['12-FL-0401','vap',['TK-1201'],['Flare'],['PV-1206'],'Tank vapour to flare (pressure control)'],
  ['12-FL-0402','vap',['TK-1201'],['Flare'],['XV-1214'],'Tank vapour to flare (SIF-12-02)'],
  ['12-RV-0403','vap',['TK-1201'],['Atmosphere'],['PSV-1205A','PSV-1205B'],'Tank relief'],
  ['12-BOG-0201','vap',['TK-1201'],['K-1202A','K-1202B'],['XV-1211'],'BOG to compressors'],
  ['12-BOG-0205','vap',['K-1202A','K-1202B'],['E-1203'],[],'Compressor discharge header'],
  ['12-C3-0207','liq',['E-1203'],['TK-1201'],[],'Reliquefied propylene return'],
  ['12-C3-0301','liq',['TK-1201'],['P-1204A','P-1204B'],[],'Loading pump suction'],
  ['12-C3-0305','liq',['P-1204A','P-1204B'],['MLA-1210'],[],'Export to Berth 2'],
  ['12-CW-0310','cw',['CW system'],['E-1203','SC-1290'],[],'CW supply header'],
  ['12-CW-0311','cw',['E-1203','SC-1290'],['CW system'],[],'CW return header']];
LINES.forEach(([id, svc, fr, to, valves, n]) => {
  addN(id, {type:'line', name:n, svc, src:['spf']});
  fr.forEach(f => addE(f, id, 'feeds', 'flow', {svc}));
  to.forEach(t => addE(id, t, 'feeds', 'flow', {svc}));
  valves.forEach(v => addE(v, id, 'sits on', 'inline', {svc}));
});
addE('MLA-1210', 'Carrier', 'feeds', 'flow', {svc:'liq'});
const INS = [ // id, ISA type, measures or sits on, series, PI aliases, name
  ['PT-1206','PT','TK-1201','ptank',['12PI1206.PV'],'Tank vapour pressure'],
  ['PIC-1206','PIC','TK-1201',null,['12PIC1206.OUT'],'Tank pressure controller'],
  ['PSHH-1206','PSHH','TK-1201',null,['PT-1206A','PT-1206B','PT-1206C'],'High-high tank pressure, 2oo3 (SIS)'],
  ['LT-1208','LT','TK-1201','level',['12LI1208.PV','LAH-1208'],'Tank level'],
  ['LIC-1208','LIC','TK-1201',null,[],'Rundown level controller'],
  ['LSHH-1208','LSHH','TK-1201',null,[],'High-high tank level (SIS)'],
  ['PT-1213','PT','12-BOG-0205','pd',['12PI1213.PV','PAH-1213','PSHH-1213'],'Compressor discharge header pressure'],
  ['TT-1215','TT','12-BOG-0205',null,['TSHH-1215'],'2nd-stage discharge temperature'],
  ['FT-1203','FT','12-CW-0310','cwflow',['12FI1203.PV'],'CW flow to E-1203, indication only'],
  ['TT-1203A','TT','12-CW-0310','tin',['12TI1203A.PV'],'CW supply temperature at E-1203'],
  ['TT-1203B','TT','12-CW-0311','tout',['12TI1203B.PV'],'CW return temperature from E-1203'],
  ['VT-1204A','VT','P-1204A',null,['VSHH-1204A'],'Pump A vibration'],
  ['VT-1204B','VT','P-1204B',null,['VSHH-1204B'],'Pump B vibration']];
INS.forEach(([id, isa, on, ser, al, n]) => { const num = id.replace(/^[A-Z]+-/, ''); addN(id, {type:'ins', isa, num, name:n, ser, alias:al, src:['spf'].concat(ser ? ['pi'] : [])}); addE(id, on, 'measures', 'signal'); });
addE('FT-1203', 'E-1203', 'located at', 'signal'); addE('TT-1203A', 'E-1203', 'located at', 'signal'); addE('TT-1203B', 'E-1203', 'located at', 'signal');
addE('TT-1215', 'K-1202A', 'located at', 'signal'); addE('TT-1215', 'K-1202B', 'located at', 'signal');
addE('PT-1206', 'PIC-1206', 'signals', 'signal'); addE('PIC-1206', 'PV-1206', 'controls', 'signal'); addE('LT-1208', 'LIC-1208', 'signals', 'signal'); addE('LIC-1208', '12-C3-0101', 'controls', 'signal');
addN('E1203.Rf.Est', {type:'calc', name:'E-1203 fouling resistance, AF estimate', ser:'rf', src:['pi'], alias:['PI-E1203RF']}); addE('E1203.Rf.Est', 'E-1203', 'estimates', 'signal');
[['SIF-12-01','High-high level closes rundown','LSHH-1208',['XV-1207'],'SIL 2'],['SIF-12-02','High-high pressure vents to flare and stops rundown','PSHH-1206',['XV-1214','XV-1207'],'SIL 2']].forEach(([id, n, init, finals, sil]) => {
  addN(id, {type:'fn', name:n, desc:sil + ' safety instrumented function', src:['spf']}); addE(init, id, 'initiates', 'signal'); finals.forEach(f => addE(id, f, 'acts on', 'signal'));
});
addN('HV-1211', {type:'ghost', name:'Manual suction isolation (retired)', why:'retired', st:'Retired in 2023'});
addN('FAL-1203', {type:'ghost', name:'CW low-flow alarm on FT-1203', why:'missing', st:'Not in SPF or PI'});
addE('HV-1211', 'XV-1211', 'replaced by', 'signal');

/* --- 1b. the rest of the site: plot plan positions, P&ID topology, protective functions */
const PLOT = [
 {id:'F-1001',a:10,k:'furnace',x:85,y:82,w:150,h:76,n:'Propane feed heater'},
 {id:'R-1002',a:10,k:'reactor',x:312,y:122,r:30,n:'Dehydrogenation reactor'},
 {id:'K-1003',a:10,k:'compressor',x:388,y:86,w:132,h:72,n:'Product gas compressor'},
 {id:'V-1004',a:10,k:'drum',x:92,y:250,w:130,h:38,n:'Compressor suction drum'},
 {id:'T-1005',a:10,k:'column',x:312,y:296,r:24,n:'C3 splitter'},
 {id:'E-1006',a:10,k:'hx',x:385,y:262,w:110,h:30,n:'Splitter overhead condenser'},
 {id:'P-1007',a:10,k:'pump',x:398,y:350,w:50,h:22,n:'Propylene product pump'},
 {id:'TSHH-1001',a:10,k:'ins',x:262,y:192,on:'F-1001',f:'SIF',n:'High-high coil outlet temperature'},
 {id:'PT-1003',a:10,k:'ins',x:520,y:190,on:'K-1003',f:'alarm',n:'Compressor suction pressure'},
 {id:'LT-1004',a:10,k:'ins',x:110,y:338,on:'V-1004',f:'alarm',n:'Suction drum level'},
 {id:'LSHH-1004',a:10,k:'ins',x:180,y:338,on:'V-1004',f:'SIF',n:'High-high suction drum level'},
 {id:'PT-1005',a:10,k:'ins',x:240,y:360,on:'T-1005',f:'alarm',n:'Splitter top pressure'},
 {id:'CT-1101',a:11,k:'ct',x:612,y:78,w:220,h:74,n:'Cooling tower, 3 cells'},
 {id:'P-1102A',a:11,k:'pump',x:620,y:196,w:50,h:22,n:'CW pump A',lp:'b'},
 {id:'P-1102B',a:11,k:'pump',x:700,y:196,w:50,h:22,n:'CW pump B',lp:'b'},
 {id:'FT-1102',a:11,k:'ins',x:800,y:207,on:'P-1102A',f:'alarm',n:'CW supply header flow'},
 {id:'A-1103',a:11,k:'pkg',x:866,y:78,w:118,h:64,n:'Instrument air package'},
 {id:'PT-1103',a:11,k:'ins',x:960,y:180,on:'A-1103',f:'alarm',n:'Instrument air header pressure'},
 {id:'KO-1104',a:11,k:'drum',x:846,y:246,w:130,h:38,n:'Flare knock-out drum'},
 {id:'LSHH-1104',a:11,k:'ins',x:930,y:330,on:'KO-1104',f:'SIF',n:'High-high KO drum level'},
 {id:'FL-1105',a:11,k:'flare',x:700,y:338,r:12,n:'Flare stack'},
 {id:'TK-1201',a:12,k:'tank',x:1205,y:208,r:96},
 {id:'PSV-1205A',a:12,k:'valve',x:1170,y:134,f:'relief',on:'TK-1201'},
 {id:'PSV-1205B',a:12,k:'valve',x:1240,y:134,f:'relief',on:'TK-1201',lp:'b'},
 {id:'PT-1206',a:12,k:'ins',x:1140,y:184,on:'TK-1201',f:'ctrl'},
 {id:'PSHH-1206',a:12,k:'ins',x:1140,y:244,on:'TK-1201',f:'SIF'},
 {id:'LT-1208',a:12,k:'ins',x:1270,y:184,on:'TK-1201',f:'alarm'},
 {id:'LSHH-1208',a:12,k:'ins',x:1270,y:244,on:'TK-1201',f:'SIF'},
 {id:'PV-1206',a:12,k:'valve',x:1098,y:112,f:'ctrl',on:'TK-1201',lp:'b'},
 {id:'XV-1207',a:12,k:'valve',x:1096,y:318,f:'esd',on:'TK-1201'},
 {id:'K-1202A',a:12,k:'compressor',x:1365,y:70,w:112,h:46,lp:'r'},
 {id:'K-1202B',a:12,k:'compressor',x:1365,y:122,w:112,h:46,lp:'r'},
 {id:'XV-1211',a:12,k:'valve',x:1346,y:196,f:'esd',on:'K-1202A',lp:'b'},
 {id:'E-1203',a:12,k:'hx',x:1380,y:196,w:120,h:30},
 {id:'PT-1213',a:12,k:'ins',x:1530,y:182,on:'K-1202A',f:'RIF'},
 {id:'FT-1203',a:12,k:'ins',x:1522,y:250,on:'E-1203',f:'ind'},
 {id:'P-1204A',a:12,k:'pump',x:1345,y:300,w:50,h:22},
 {id:'P-1204B',a:12,k:'pump',x:1345,y:346,w:50,h:22},
 {id:'MLA-1210',a:13,k:'arm',x:1330,y:796},
 {id:'TK-1401',a:14,k:'sphere',x:192,y:708,r:64,n:'Propane sphere'},
 {id:'TK-1402',a:14,k:'sphere',x:398,y:708,r:64,n:'Propane sphere',st:'Out for inspection'},
 {id:'PSV-1401',a:14,k:'valve',x:236,y:652,f:'relief',on:'TK-1401',n:'Sphere relief valve',lp:'r'},
 {id:'LT-1401',a:14,k:'ins',x:112,y:808,on:'TK-1401',f:'alarm',n:'Sphere level'},
 {id:'LSHH-1401',a:14,k:'ins',x:272,y:808,on:'TK-1401',f:'SIF',n:'High-high sphere level'},
 {id:'XV-1404',a:14,k:'valve',x:150,y:890,f:'esd',on:'TK-1401',n:'Sphere inlet shutdown valve'},
 {id:'P-1403',a:14,k:'pump',x:300,y:880,w:50,h:22,n:'Propane feed pump'}
];
const SITESER = {'TSHH-1001':'cot','LT-1004':'dlvl','PT-1003':'psuc','PT-1005':'ptop','FT-1102':'cwh','PT-1103':'ia','LT-1401':'slvl'};
const PLOTI = Object.fromEntries(PLOT.map(p => [p.id, p]));
const GP = (x, y) => [x * 1.15 - 1080, y * 1.15 + 900];
PLOT.filter(p => !N.has(p.id)).forEach(p => {
  const ins = p.k === 'ins', num = p.id.replace(/^[A-Z]+-/, '');
  addN(p.id, {type:ins ? 'ins' : 'eq', isa:p.id.split('-')[0], num, name:p.n, area:p.a, src:['spf'], ser:SITESER[p.id] || null, st:p.st || (ins ? '' : 'In service'), alias:p.id === 'LT-1004' ? ['LAH-1004'] : p.id === 'LT-1401' ? ['LAH-1401'] : []});
  POS[p.id] = GP(p.cx || p.x + (p.w || 0) / 2, p.y + (p.h || 0) / 2);
  if (p.on) addE(p.id, p.on, ins ? 'measures' : 'sits on', ins ? 'signal' : 'inline');
});
[['F-1001','R-1002','vap'],['R-1002','V-1004','vap'],['V-1004','K-1003','vap'],['K-1003','T-1005','vap'],['T-1005','E-1006','vap'],['E-1006','P-1007','liq'],['P-1007','12-C3-0101','liq'],
 ['TK-1401','P-1403','liq'],['TK-1402','P-1403','liq'],['P-1403','F-1001','liq'],['CT-1101','P-1102A','cw'],['CT-1101','P-1102B','cw'],['P-1102A','CW system','cw'],['P-1102B','CW system','cw'],
 ['Flare','KO-1104','vap'],['KO-1104','FL-1105','vap']].forEach(([s, t, svc]) => addE(s, t, 'feeds', 'flow', {svc}));
[['SIF-10-01','High-high suction drum level trips K-1003','LSHH-1004',['K-1003']],['SIF-10-02','High-high coil outlet temperature trips firing','TSHH-1001',['F-1001']],
 ['SIF-11-01','High-high KO drum level trips K-1003','LSHH-1104',['K-1003']],['SIF-14-01','High-high sphere level closes XV-1404','LSHH-1401',['XV-1404']]].forEach(([id, n, init, acts]) => {
  addN(id, {type:'fn', name:n, desc:'Safety instrumented function', area:+id.slice(4, 6), src:['spf']}); const p = POS[init]; POS[id] = [p[0] + 60, p[1] + 50];
  addE(init, id, 'initiates', 'signal'); acts.forEach(a => addE(id, a, 'acts on', 'signal'));
});
r('LOPA-10-01-01','lopa','LOPA scenario','2025-06-12','K-1003 liquid carryover on high level in V-1004',['V-1004','K-1003'],{doc:'MT1-10-LOPA-2025 Rev 0',sev:4,lopa:{f:.1,fd:'Suction drum level control failure, 0.1 per year',c:1,cd:'',target:1e-4,ipl:[['LT-1004','Operator response to LAH-1004',.1],['SIF-10-01','SIF-10-01, SIL 2: LSHH-1004 trips K-1003',.01]]}});
r('LOPA-10-02-01','lopa','LOPA scenario','2025-06-12','F-1001 coil rupture on high outlet temperature',['F-1001','R-1002'],{doc:'MT1-10-LOPA-2025 Rev 0',sev:5,lopa:{f:.1,fd:'Firing control failure, 0.1 per year',c:1,cd:'',target:1e-4,ipl:[['SIF-10-02','SIF-10-02, SIL 2: TSHH-1001 trips firing',.01],['F-1001','Operator response to the coil outlet temperature alarm',.1]]}});
r('LOPA-11-01-01','lopa','LOPA scenario','2025-06-12','Liquid carryover to the flare on KO drum overfill',['KO-1104','FL-1105'],{doc:'MT1-11-LOPA-2025 Rev 0',sev:5,lopa:{f:.01,fd:'Large liquid release to flare, 0.01 per year',c:1,cd:'',target:1e-5,ipl:[['SIF-11-01','SIF-11-01, SIL 2: LSHH-1104 trips K-1003',.01],['KO-1104','Operator response to the KO drum level alarm',.1]]}});
r('LOPA-14-01-01','lopa','LOPA scenario','2025-06-12','TK-1401 overfill during receipt',['TK-1401'],{doc:'MT1-14-LOPA-2025 Rev 0',sev:5,lopa:{f:.1,fd:'Receipt level control failure, 0.1 per year',c:1,cd:'',target:1e-4,ipl:[['LT-1401','Operator response to LAH-1401',.1],['SIF-14-01','SIF-14-01, SIL 2: LSHH-1401 closes XV-1404',.01]]}});
RECS.slice(-4).forEach(x => REC[x.id] = x);
REC['LOPA-12-03-01'].sev = 5; REC['LOPA-12-01-01'].sev = 4;

/* --- 2. every record becomes a node, linked by tag resolution */
const RECNODE = {'PI-12FI1203':'FT-1203','PI-12TI1203A':'TT-1203A','PI-12TI1203B':'TT-1203B','PI-E1203RF':'E1203.Rf.Est','PI-12PI1213':'PT-1213','PI-12PI1206':'PT-1206','PI-12LI1208':'LT-1208'};
const KTYPE = k => /PI tag|AF analysis/.test(k) ? null : /Notification|Order|Loading|PI event/.test(k) ? 'event' : /Maintenance plan/.test(k) ? 'plan' : /RIS function/.test(k) ? 'fn' : 'doc';
const REL = {'Notification M2':'reports on','Order PM01':'works on','Maintenance plan':'tests','HAZOP deviation':'analyses','LOPA scenario':'models','RBI study':'assesses','RIS study':'covers','RIS function':'trips','Datasheet':'specifies','Drawing':'shows','P&ID':'shows','Instrument index':'lists','SOP':'instructs on','Risk assessment':'covers','RCA':'investigates','MOC':'changes','Workbook row':'tracks','Deferral':'defers','Loading':'uses'};
RECS.forEach(x => { const ty = KTYPE(x.k); if (!ty) return; addN(x.id, {type:ty, name:x.t, rec:x.id, src:[x.s], d:x.d, st:x.st}); x.as.forEach(t => addE(x.id, t, REL[x.k] || 'mentions', ty === 'fn' ? 'signal' : 'info', {conf:linkOf(x, t)[1], how:linkOf(x, t)[0]})); });
// alias index: every name an item goes by, in any system
const ALIAS = new Map();
const nrm = s => String(s).toUpperCase().replace(/\.(PV|OUT)$/, '').replace(/[^A-Z0-9]/g, '');
N.forEach(n => [n.id, ...n.alias].forEach(a => ALIAS.set(nrm(a), n.id)));
Object.entries(RECNODE).forEach(([r, n]) => ALIAS.set(nrm(r), n));
// text mentions: tags, PI tags and line numbers found anywhere in a record
const TXT = x => [x.t, x.b, x.doc, x.f && Object.entries(x.f).map(e => e.join(' ')).join(' '), x.acts && x.acts.flat().join(' '), x.ocr && x.ocr.map(o => o.join(' ')).join(' '), x.lopa && x.lopa.ipl.map(i => i[1]).join(' ') + ' ' + x.lopa.fd + ' ' + x.lopa.cd].join(' ');
const TAGRE = /\b(?:[A-Z]{1,5}-12\d{2}[A-Z]?|12[A-Z]{2,4}\d{4}[A-Z]?\.PV|12-[A-Z]{2,3}-0\d{3})\b/g;
const UNRESOLVED = new Set();
RECS.forEach(x => { if (!N.has(x.id)) return; (TXT(x).match(TAGRE) || []).forEach(m => { const id = ALIAS.get(nrm(m)); if (id) { if (!E.some(e => e.s === x.id && e.t === id)) addE(x.id, id, 'mentions', 'info', {conf:.93, how:'Text mention “' + m + '”'}); } else UNRESOLVED.add(m); }); });
// any tag, line, PI tag, function or document number, on any part of the site
const TAGALL = /\b(?:(?:BYP|RA|MOC|RCA|SOP|LOPA|PHA|DR|IR|LAB|NOM|LOAD|ERP|SAP|RBI|RIS|DS|PID|SIF|RIF)-[\dA-Z]+(?:-[\dA-Z]+)*|[A-Z]{1,5}-\d{3,4}[A-Z]?(?:\/[A-Z])?|\d{2}[A-Z]{2,4}\d{4}[A-Z]?\.PV|\d{2}-[A-Z0-9]{2,3}-\d{4})\b/g;
function resolve(m) { const [b, alt] = String(m).split('/'), out = []; const a = ALIAS.get(nrm(b)); if (a) out.push(a); if (alt) { const c = ALIAS.get(nrm(b.replace(/[A-Z]$/, '') + alt)); if (c) out.push(c); } return out; }
const tagsIn = t => [...new Set((String(t).match(TAGALL) || []).flatMap(resolve))];
const PLANTTYPE = new Set(['eq','line','ins','calc','fn','bl','ghost']);
RECS.filter(x => x.sec && N.has(x.id)).forEach(x => tagsIn(x.sec.map(q => q.join(' ')).join('\n')).forEach(t => { if (t !== x.id && PLANTTYPE.has(N.get(t).type) && !E.some(e => e.s === x.id && e.t === t)) addE(x.id, t, 'mentions', 'info', {conf:.93, how:'Written in the document'}); }));
MAIL.forEach(m => { const ids = tagsIn(m.s + '\n' + m.b); m.tags = ids.filter(t => N.has(t) && PLANTTYPE.has(N.get(t).type)); m.refs = ids.filter(t => !m.tags.includes(t));
  addN(m.id, {type:'mail', name:m.s, src:['mail'], st:'', area:0}); m.tags.forEach(t => addE(m.id, t, 'mentions', 'info', {conf:.97, how:'Written in the email'})); m.att.forEach(a => addE(m.id, a, 'attaches', 'info', {conf:1, how:'Attachment'})); });
const eventNode = v => { addN(v.id, {type:'cal', name:v.t, src:['cal'], st:'', area:0}); [...new Set([...(v.tags || []), ...(v.takes || []), ...(v.needs || [])])].forEach(t => addE(v.id, t, (v.takes || []).includes(t) ? 'takes out' : (v.needs || []).includes(t) ? 'needs' : 'is about', 'info', {conf:1, how:'Calendar entry'})); if (v.ref) addE(v.id, v.ref, 'refers to', 'info', {conf:1, how:'Calendar entry'}); };
EVENTS.forEach(eventNode);
// semantics the records state in their own structure
const SEM = [
  ['LOPA-12-03-01','credits',['PIC-1206','SIF-12-02','PSV-1205A','PSV-1205B']],['LOPA-12-03-01','assumes',['K-1202A','K-1202B']],
  ['LOPA-12-01-01','credits',['LT-1208','SIF-12-01']],
  ['PHA-12-03-01','credits',['K-1202B','PIC-1206','SIF-12-02','PSV-1205A','PSV-1205B']],['PHA-12-03-02','credits',['FAL-1203','PT-1213']],['PHA-12-01-02','credits',['LT-1208','SIF-12-01']],['PHA-12-05-01','credits',['MLA-1210']],
  ['RBI-E1203-TS','limits',['FT-1203','TT-1203B']],['DS-E-1203','limits',['E1203.Rf.Est']],
  ['RIF-12-01','initiated by',['PT-1213']],['RIF-12-02','initiated by',['TT-1215']],['RIF-12-03','initiated by',['VT-1204A','VT-1204B']],
  ['SAP-MP3160','tests',['RIF-12-01']],['SAP-MP3161','tests',['RIF-12-02']],['SAP-MP3420','tests',['RIF-12-03']],['SAP-MP3201','tests',['SIF-12-02']],['SAP-MP3202','tests',['SIF-12-01']],
  ['XLS-DR-26-019','defers',['SAP-MP3105']],['RCA-2023-031','asks for',['FAL-1203']],['SOP-12-014','names',['HV-1211']],['PID-004-R3','shows',['HV-1211']],
  ['MOC-2023-047','replaces',['HV-1211']],['MOC-2025-112','changes',['12-CW-0310']],['MOC-2025-112','adds',['SC-1290']],
  ['LOPA-10-01-01','credits',['LT-1004','SIF-10-01']],['LOPA-10-02-01','credits',['SIF-10-02']],['LOPA-11-01-01','credits',['SIF-11-01']],['LOPA-14-01-01','credits',['LT-1401','SIF-14-01']]];
SEM.forEach(([s, rel, ts]) => ts.forEach(t => addE(s, t, rel, rel === 'initiated by' || rel === 'tests' ? 'signal' : 'info', {conf:1, how:'Stated in the record'})));
N.get('MOC-2025-112').assessed = ['SC-1290'];
// limits and assumptions that documents state about the plant
const LIM = {
  'FT-1203':[{v:38, dir:'min', kind:'IOW', src:'RBI-E1203-TS', n:'RBI integrity window'}],
  'TT-1203B':[{v:45, dir:'max', kind:'IOW', src:'RBI-E1203-TS', n:'RBI integrity window'}],
  'E1203.Rf.Est':[{v:3.5, dir:'max', kind:'design', src:'DS-E-1203', n:'datasheet fouling factor'}],
  'PT-1213':[{v:19.3, dir:'max', kind:'alarm', src:'PI-12PI1213', n:'PAH-1213'},{v:20, dir:'max', kind:'trip', src:'RIF-12-01', n:'PSHH-1213 trip'}],
  'PT-1206':[{v:200, dir:'max', kind:'trip', src:'LOPA-12-03-01', n:'SIF-12-02 trip'}],
  'TSHH-1001':[{v:655, dir:'max', kind:'trip', src:'ALM-SITE', n:'TSHH-1001 trip'}], 'LT-1004':[{v:60, dir:'max', kind:'alarm', src:'ALM-SITE', n:'LAH-1004'}],
  'FT-1102':[{v:7500, dir:'min', kind:'alarm', src:'ALM-SITE', n:'low alarm'}], 'PT-1103':[{v:6.2, dir:'min', kind:'alarm', src:'ALM-SITE', n:'low alarm'}],
  'LT-1401':[{v:85, dir:'max', kind:'alarm', src:'ALM-SITE', n:'LAH-1401'},{v:90, dir:'max', kind:'trip', src:'ALM-SITE', n:'LSHH-1401 trip'}],
  'LT-1208':[{v:82, dir:'max', kind:'alarm', src:'PI-12LI1208', n:'LAH-1208'},{v:86, dir:'max', kind:'trip', src:'PHA-12-01-02', n:'LSHH-1208'}]};
const SERKIND = {cwflow:'steady', tin:'seasonal', tout:'seasonal', pd:'seasonal', rf:'trend', ptank:'ops', level:'ops'};
const ASM = [
  {src:'LOPA-12-03-01', node:'K-1202A', kind:'rate', exp:1, say:'K-1202A trips about once a year'},
  {src:'LOPA-12-03-01', node:'K-1202B', kind:'avail', exp:.9, say:'standby K-1202B starts 9 times in 10'},
  {src:'RIF-12-01', node:'PT-1213', kind:'rate', exp:.2, say:'PSHH-1213 is demanded about 0.2 times a year'},
  {src:'RIF-12-02', node:'TT-1215', kind:'rate', exp:.1, say:'TSHH-1215 is demanded about 0.1 times a year'},
  {src:'RIF-12-03', node:'VT-1204A', kind:'rate', exp:.1, say:'VSHH-1204A is demanded about 0.1 times a year'}];

/* --- 3. adjacency */
const ADJ = new Map();
const buildAdj = () => { ADJ.clear(); N.forEach((n, id) => ADJ.set(id, [])); E.forEach(e => { ADJ.get(e.s).push({to:e.t, e, out:true}); ADJ.get(e.t).push({to:e.s, e, out:false}); }); };
buildAdj();
const isPlant = id => ['eq','line','ins','calc','fn','bl','ghost'].includes(N.get(id).type) && !N.get(id).rec || N.get(id).type === 'fn';
function bfs(from, maxD = 5, through = isPlant) {
  const dist = new Map([[from, 0]]), prev = new Map(), q = [from];
  while (q.length) { const u = q.shift(), d = dist.get(u); if (d >= maxD) continue; if (u !== from && !through(u)) continue;
    for (const {to} of ADJ.get(u)) if (!dist.has(to)) { dist.set(to, d + 1); prev.set(to, u); q.push(to); } }
  return {dist, path:t => { const p = [t]; while (p[0] !== from && prev.has(p[0])) p.unshift(prev.get(p[0])); return p[0] === from ? p : null; }};
}
const edgeBetween = (a, b) => E.find(e => (e.s === a && e.t === b) || (e.s === b && e.t === a));
const near = id => ADJ.get(id).map(x => x.to);

/* ================================================================== generic rules over the graph */
const parseD = s => { const m = String(s || '').match(/(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})/); return m ? Date.UTC(+m[3], MON.indexOf(m[2]), +m[1]) : null; };
const isTrip = x => /trip/i.test(x.t + ' ' + (x.b || ''));
const tripsOn = (id, days = 365) => near(id).filter(o => { const x = REC[o]; return x && N.get(o).type === 'event' && isTrip(x) && (N.get(id).type === 'eq' ? x.as[0] === id : !x.as.includes(id) || x.as[0] === id) && ASOF - dt(x.d) < days * DAY; });
const gap = (a, b) => { const d = Math.round((a - b) / DAY); return d === 0 ? 'the same day as' : d > 0 ? `${d} day${d > 1 ? 's' : ''} after` : `${-d} day${d < -1 ? 's' : ''} before`; };
const RULES = {
  limit:['Operating limits from studies against PI', 'physical'], change:['Change points in PI, matched to nearby changes', 'physical'], reach:['MOC reach against process connectivity', 'physical'],
  assume:['Study assumptions against what happened', 'record'], oblig:['Tests and inspections past due', 'record'], dangling:['Documents naming tags that do not exist', 'record'],
  evidence:['Actions closed without evidence', 'record'], repeat:['Repeat failures with no RCA', 'record'], valid:['Expired approvals for conditions that persist', 'record'], conflict:['Conflicting design values', 'record'], stale:['Documents older than a change they should reflect', 'record']};
const F = []; const CP = {}; // findings; change points by node
const W = {1:3, 2:2, 3:1};
const fmtLim = l => `${l.dir === 'min' ? '≥' : '≤'} ${num(l.v, l.v % 1 ? 1 : 0)}`;
// limit: share of the last year outside each stated limit
N.forEach(n => { if (!n.ser || !LIM[n.id]) return; const ys = S[n.ser].slice(-365).filter(v => v != null), u = SER[n.ser].u;
  LIM[n.id].forEach(l => { const out = ys.filter(v => l.dir === 'min' ? v < l.v : v > l.v).length, fr = out / ys.length; if (!out || l.kind === 'trip') return;
    const p = l.kind === 'IOW' ? (fr > .1 ? 1 : 2) : fr > .1 ? 2 : 3;
    F.push({rule:'limit', p, nodes:[n.id, ...near(n.id).filter(x => N.get(x).type === 'eq').slice(0, 1)], recs:[l.src], t:`${n.id} outside its ${l.n} on ${fr > .5 ? Math.round(fr * 100) + ' % of' : out} days in the last year`,
      ev:[[l.src, `Sets ${n.id} ${fmtLim(l)} ${u}`], ['pi', `${SER[n.ser].tag}: last-year mean ${num(mean(ys), SER[n.ser].d)} ${u}, outside the limit on ${out} days`]]}); }); });
// change: one step for steady series, year-on-year for seasonal ones
N.forEach(n => { if (!n.ser) return; const k = SERKIND[n.ser], ys = S[n.ser], u = SER[n.ser].u;
  if (k === 'steady') { let best = null; const ix = ys.map((v, i) => v == null ? null : i).filter(i => i != null);
    const v = ix.map(i => ys[i]), cs = [0], cq = [0]; v.forEach((y, i) => { cs.push(cs[i] + y); cq.push(cq[i] + y * y); }); const nn = v.length;
    for (let j = 30; j < nn - 30; j++) { const ma = cs[j] / j, mb = (cs[nn] - cs[j]) / (nn - j), ss = (cq[j] - j * ma * ma) + (cq[nn] - cq[j] - (nn - j) * mb * mb), sd = Math.sqrt(Math.max(ss, 1e-9) / nn), z = Math.abs(ma - mb) / sd; if (!best || z > best.z) best = {z, t:S.t[ix[j]], ma, mb}; }
    if (best && best.z > 4) CP[n.id] = {...best, kind:'step'}; }
  if (k === 'seasonal') { const a = ys.slice(-120), b = ys.slice(-485, -365), d = a.map((v, i) => v != null && b[i] != null ? v - b[i] : null).filter(v => v != null), md = mean(d), sd = Math.sqrt(mean(d.map(v => (v - md) ** 2)));
    if (Math.abs(md) / sd > 1) CP[n.id] = {kind:'yoy', md, t:S.t[NDAY - 120]}; }
  const c = CP[n.id]; if (!c) return;
  const reach = bfs(n.id, 3, () => true).dist;
  const cause = RECS.filter(x => reach.has(x.id) && x.d && /MOC|Order|Risk assessment/.test(x.k) && dt(x.d) <= c.t + 3 * DAY && dt(x.d) >= c.t - 21 * DAY);
  c.cause = cause.map(x => x.id);
  const txt = c.kind === 'step' ? `${n.id} stepped ${c.mb < c.ma ? 'down' : 'up'} ${Math.round(Math.abs(1 - c.mb / c.ma) * 100)} % on ${fD(c.t)}${cause.length ? ', ' + gap(c.t, dt(cause[0].d)) + ' ' + cause[0].id : ''}` : `${n.id} is running ${num(Math.abs(c.md), 1)} ${u} ${c.md > 0 ? 'higher' : 'lower'} than the same weeks last year`;
  F.push({rule:'change', p:c.kind === 'step' ? 2 : 3, nodes:[n.id, ...cause.map(x => x.id)], recs:cause.map(x => x.id), t:txt,
    ev:[['pi', c.kind === 'step' ? `${SER[n.ser].tag}: mean ${num(c.ma, 1)} → ${num(c.mb, 1)} ${u}, a ${num(c.z, 0)}-sigma step` : `${SER[n.ser].tag}: last 120 days against the same days a year earlier`], ...cause.map(x => [x.id, `${fD(dt(x.d))}: ${x.t}, ${reach.get(x.id)} hops away in the graph`])]});
  addN('CP-' + n.id, {type:'event', name:txt, d:isoD(c.t), src:['pi'], cp:n.id}); addE('CP-' + n.id, n.id, 'observed on', 'info', {conf:1, how:'Detected in PI'});
});
// assume: what studies assume about the plant against what the graph shows happened
const asmObs = a => a.kind === 'rate' ? tripsOn(a.node).length : /out of service/i.test(N.get(a.node).st || '') ? 0 : a.exp;
['LOPA-12-03-01','RIF-12-01','RIF-12-02','RIF-12-03'].forEach(src => {
  const bad = ASM.filter(a => a.src === src).map(a => ({a, o:asmObs(a)})).filter(({a, o}) => a.kind === 'rate' ? o >= 2 && o >= 2 * a.exp : o < a.exp);
  if (!bad.length) return;
  const lo = REC[src].lopa; let extra = '';
  if (lo) { const f = bad.find(b => b.a.kind === 'rate'), c = bad.find(b => b.a.kind === 'avail'), ipl = lo.ipl.reduce((p, i) => p * i[2], 1), des = lo.f * lo.c * ipl, live = (f ? f.o : lo.f) * (c ? 1 : lo.c) * ipl;
    extra = `With the same layers, the scenario moves from ${sci(des)} to about ${sci(live)} per year, against a target of ${sci(lo.target)}.`; }
  F.push({rule:'assume', p:lo ? 1 : 2, bad:bad.map(({a, o}) => a.kind === 'rate' ? `${a.node === 'PT-1213' ? 'its trip acted' : a.node + ' tripped'} ${o} times this year against ${a.exp} assumed` : `${a.node} is ${N.get(a.node).st.toLowerCase()}`), nodes:[src, ...bad.map(b => b.a.node)], recs:[src, ...bad.flatMap(b => b.a.kind === 'rate' ? tripsOn(b.a.node) : near(b.a.node).filter(o => REC[o] && /Order/.test(REC[o].k)))],
    t:`${src}: ${bad.length > 1 ? bad.length + ' of its assumptions no longer hold' : 'an assumption no longer holds'}`,
    ev:bad.map(({a, o}) => [src, `Assumes ${a.say}. ${a.kind === 'rate' ? `The graph shows ${o} trips in the last 12 months.` : `${a.node} is ${N.get(a.node).st.toLowerCase()} since ${fD(dt(N.get(a.node).since))}.`}`]), why:extra});
});
// oblig: plans past due, ranked by what depends on the item they test
N.forEach(n => { if (n.type !== 'plan') return; const x = REC[n.rec], due = parseD(x.f && x.f['Next due']); if (!due) return;
  const days = Math.round((ASOF - due) / DAY); if (days < -30) return;
  const tgt = ADJ.get(n.id).filter(a => a.out && ['tests'].includes(a.e.rel)).map(a => a.to).filter(t => N.get(t).type !== 'plan');
  const main = tgt.find(t => N.get(t).type === 'fn') || tgt[0];
  const credLopa = tgt.some(t => ADJ.get(t).some(a => !a.out && a.e.rel === 'credits' && REC[a.to] && REC[a.to].k === 'LOPA scenario'));
  const credPha = tgt.some(t => ADJ.get(t).some(a => !a.out && a.e.rel === 'credits'));
  const isRif = N.get(main).type === 'fn' && /^RIF/.test(main);
  let p = days < 0 ? 3 : credLopa ? 1 : isRif ? 3 : 2; if (days < 0 && !credLopa) return;
  const inits = N.get(main).type === 'fn' ? ADJ.get(main).filter(a => ['initiated by','initiates'].includes(a.e.rel)).map(a => a.to) : [];
  const used = [...new Set(inits.length ? inits.flatMap(i => tripsOn(i)) : tgt.flatMap(t => near(t)).filter(o => REC[o] && N.get(o).type === 'event' && (isTrip(REC[o]) || REC[o].k === 'Loading')))].filter(o => dt(REC[o].d) > due && dt(REC[o].d) <= ASOF);
  const defer = ADJ.get(n.id).filter(a => !a.out && a.e.rel === 'defers').map(a => a.to);
  F.push({rule:'oblig', p, nodes:[n.id, ...tgt], recs:[n.id, ...defer, ...used.slice(0, 4)],
    t:days < 0 ? `${x.t.split(',')[0]} due in ${-days} days` : `${x.t.split(',')[0]} is ${days} days overdue`,
    ev:[[n.id, `Due ${fD(due)}${days >= 0 ? `, ${days} days ago` : ''}`], ...defer.map(d => [d, `${REC[d].t} (${REC[d].st})`]), ...(used.length ? [[REC[used[0]].s, inits.length ? `${used.length} real demands since it fell due, and the trip acted each time` : `Used ${used.length} times since it fell due`]] : [])],
    why:credLopa ? 'The item is credited as a protection layer in a LOPA scenario.' : isRif ? 'A reliability trip, protecting the machine. Real demands may count as test evidence if your procedure allows it.' : credPha ? 'The item is credited as a HAZOP safeguard.' : ''});
});
// dangling: current documents that name tags SPF does not have
const DSEEN = new Set();
E.filter(e => N.get(e.t).type === 'ghost' && N.get(e.s).rec && !/superseded/i.test(REC[N.get(e.s).rec].st || '') && !/MOC|Instrument index|P&ID/.test(REC[N.get(e.s).rec].k) && ['names','credits','mentions'].includes(e.rel))
 .filter(e => !E.some(o => o.s === e.s && o.t === e.t && ['asks for','replaces','shows'].includes(o.rel)))
 .sort((a, b) => (a.rel === 'mentions') - (b.rel === 'mentions')).filter(e => !DSEEN.has(e.s + e.t) && DSEEN.add(e.s + e.t)).forEach(e => {
  const g = N.get(e.t), x = REC[e.s];
  const repl = ADJ.get(g.id).find(a => a.e.rel === 'replaced by'), by = ADJ.get(g.id).filter(a => !a.out && ['replaces','asks for'].includes(a.e.rel)).map(a => a.to);
  F.push({rule:'dangling', p:2, nodes:[e.s, g.id, ...(repl ? [repl.to] : [])], recs:[e.s, ...by], t:`${e.s} ${e.rel === 'credits' ? 'credits' : 'names'} ${g.id}, which ${g.why === 'retired' ? 'was retired' : 'does not exist in SPF'}`,
    ev:[[e.s, x.f && Object.values(x.f).find(v => v.includes(g.id)) || x.t], ...by.map(b => [b, REC[b].k === 'MOC' ? `${REC[b].t}` : `${REC[b].acts ? REC[b].acts.find(a => a[1].includes(g.id)).join(' · ') : REC[b].t}`])],
    why:g.why === 'retired' ? `${repl ? repl.to : 'Its replacement'} is the current item.` : 'A safeguard that is only a recommendation is being counted as protection.'});
});
// evidence and repeat: RCA actions and repeated failures
RECS.filter(x => x.acts).forEach(x => x.acts.forEach(([n, t, s, ev]) => { const d = parseD(s);
  if (/closed/i.test(s) && !ev) F.push({rule:'evidence', p:2, nodes:[x.id, x.as[0]], recs:[x.id], t:`${x.id} action ${n} closed with no evidence in any system`, ev:[[x.id, `${n}: “${t}”, ${s.toLowerCase()}`], ['sap', 'No matching plan or order found in SAP']]});
  if (/open/i.test(s) && d && d < ASOF) F.push({rule:'evidence', p:3, nodes:[x.id, x.as[0]], recs:[x.id], t:`${x.id} action ${n} open ${Math.round((ASOF - d) / DAY / 30.4)} months past due`, ev:[[x.id, `${n}: “${t}”`]]}); }));
N.forEach(n => { if (n.type !== 'eq') return; const tr = tripsOn(n.id); if (tr.length < 3) return; const first = Math.min(...tr.map(o => dt(REC[o].d)));
  const rca = near(n.id).filter(o => REC[o] && REC[o].k === 'RCA' && dt(REC[o].d) >= first); if (rca.length) return;
  const old = near(n.id).filter(o => REC[o] && REC[o].k === 'RCA');
  F.push({rule:'repeat', p:3, nodes:[n.id, ...old], recs:[...tr, ...old], t:`${n.id}: ${tr.length} trips in 12 months and no RCA since the first`, ev:[['sap', tr.map(o => fD(dt(REC[o].d))).join(', ')], ...old.map(o => [o, `Earlier RCA, ${fD(dt(REC[o].d))}: ${REC[o].f['Root cause']}`])]}); });
// valid: approvals that expired while the condition they cover persists
RECS.filter(x => x.f && x.f['Valid until']).forEach(x => { const until = parseD(x.f['Valid until']); if (until > ASOF) return;
  const cond = x.as.filter(t => /out of service/i.test(N.get(t).st || ''));
  if (cond.length) F.push({rule:'valid', p:2, nodes:[x.id, ...cond], recs:[x.id, ...cond.flatMap(c => near(c).filter(o => REC[o] && /Order/.test(REC[o].k)))], t:`${x.id} expired ${fD(until)} while ${cond.join(', ')} is still out of service`, ev:[[x.id, `Valid until ${x.f['Valid until']}. Controls: ${x.f.Controls}`], ...cond.map(c => ['sap', `${c} ${N.get(c).st.toLowerCase()} since ${fD(dt(N.get(c).since))}`])]}); });
// reach: what an MOC touched through the process, against what it assessed
N.forEach(n => { if (!n.rec || REC[n.rec].k !== 'MOC') return; const lines = ADJ.get(n.id).filter(a => a.out && a.e.rel === 'changes').map(a => a.to);
  lines.forEach(l => { const on = ADJ.get(l).filter(a => a.e.cls === 'flow').map(a => a.to).filter(t => N.get(t).type === 'eq'); const miss = on.filter(t => !(n.assessed || []).includes(t));
    miss.forEach(m => { const cp = Object.entries(CP).filter(([i, c]) => near(i).includes(m) || near(i).includes(l)).filter(([, c]) => c.cause && c.cause.includes(n.id));
      F.push({rule:'reach', p:2, nodes:[n.id, l, m, ...cp.map(c => c[0])], recs:[n.id], t:`${n.id} changed ${l}, which also feeds ${m}; ${m} was not assessed`, ev:[[n.id, `Assessed: ${(n.assessed || []).join(', ') || 'nothing on this line'}`], ['spf', `${l} feeds ${on.join(' and ')}`], ...cp.map(([i, c]) => ['pi', `${i} stepped ${Math.round(Math.abs(1 - c.mb / c.ma) * 100)} % on ${fD(c.t)}`])]}); }); }); });
// stale: procedures and studies written before a later change to the equipment they cover
RECS.filter(x => x.k === 'MOC' && /closed/i.test(x.st || '')).forEach(m => { const hit = ADJ.get(m.id).filter(a => a.out && a.e.rel === 'changes').map(a => a.to);
  RECS.filter(x => /^(SOP|RBI study|RIS study|HAZOP deviation|LOPA scenario)$/.test(x.k) && dt(x.d) < dt(m.d)).forEach(x => { const on = x.as.filter(t => hit.includes(t)); if (!on.length) return;
    F.push({rule:'stale', p:x.k === 'SOP' ? 2 : 3, nodes:[x.id, ...on, m.id], recs:[x.id, m.id], t:`${x.id} is older than ${m.id}, which changed ${hit.filter(t => N.get(t).type === 'line')[0] || on[0]}`,
      ev:[[x.id, `Last revised ${fD(dt(x.d))}`], [m.id, `${fD(dt(m.d))}: ${m.t}`]]}); }); });
// conflict: the same design value stated differently by two sources
N.forEach(n => { if (!['eq'].includes(n.type)) return; const vals = {};
  near(n.id).map(o => REC[o]).filter(x => x && /Datasheet|RBI study|RIS function/.test(x.k)).forEach(x => { (x.ocr || []).forEach(([k, v, c]) => (vals[k] = vals[k] || []).push([x.id, v, c])); Object.entries(x.f || {}).forEach(([k, v]) => (vals[k] = vals[k] || []).push([x.id, v, 1])); });
  Object.entries(vals).forEach(([k, arr]) => { const d = [...new Set(arr.map(a => a[1]))]; if (d.length > 1 && arr.some(a => REC[a[0]].k === 'Datasheet') && arr.some(a => REC[a[0]].k !== 'Datasheet'))
    F.push({rule:'conflict', p:3, nodes:[n.id, ...arr.map(a => a[0])], recs:arr.map(a => a[0]), t:`${n.id} ${k.toLowerCase()}: ${arr.map(a => a[1]).join(' or ')}`, ev:arr.map(([r, v, c]) => [r, `${v}${c < 1 ? `, read by OCR at ${Math.round(c * 100)} % confidence` : ''}`])}); }); });
buildAdj();
F.forEach(f => { const x = REC[f.nodes[0]];
  if (f.rule === 'limit') { const n = N.get(f.nodes[0]), sr = SER[n.ser], pct = f.t.match(/on (\d+) %/), l = LIM[n.id].find(q => f.t.includes(q.n)); f.say = `${sr.n} ${l.dir === 'min' ? 'below' : 'above'} its ${l.n}${pct ? (+pct[1] > 97 ? ' all year' : ` ${pct[1]} % of the year`) : f.t.replace(/^.*? on (\d+) days.*$/, ' on $1 days this year')}`; }
  else if (f.rule === 'change' && CP[f.nodes[0]].kind === 'step') { const c = CP[f.nodes[0]]; f.say = `${SER[N.get(f.nodes[0]).ser].n} ${c.mb < c.ma ? 'dropped' : 'rose'} ${Math.round(Math.abs(1 - c.mb / c.ma) * 100)} % on ${fD(c.t)}${c.cause.length ? `, with ${c.cause[0]}` : ''}`; }
  else if (f.rule === 'assume') f.say = `${x.id} no longer matches the plant: ${f.bad.join(', and ')}`;
  else f.say = f.t; });
F.sort((a, b) => a.p - b.p || (RULES[a.rule][1] === 'physical' ? -1 : 1));
F.forEach((f, i) => { f.id = 'F' + String(i + 1).padStart(2, '0'); f.nodes = [...new Set(f.nodes)].filter(x => N.has(x)); });
const fOf = id => F.filter(f => f.nodes.includes(id));
const topP = id => { const f = fOf(id); return f.length ? Math.min(...f.map(x => x.p)) : 0; };

/* --- trace: rank what is connected to a symptom */
function trace(sym) {
  const {dist, path} = bfs(sym, 5);
  const score = new Map();
  F.forEach(f => f.nodes.forEach(id => { if (id === sym || !dist.has(id)) return; const w = W[f.p] * (RULES[f.rule][1] === 'physical' ? 1 : .5) * .7 ** dist.get(id); score.set(id, (score.get(id) || 0) + w); }));
  const first = tripsOn(sym).map(o => dt(REC[o].d)).sort()[0] || ASOF;
  const sus = [...score.entries()].filter(([id]) => isPlant(id) || N.get(id).type === 'fn').sort((a, b) => b[1] - a[1]).slice(0, 7).map(([id, s]) => ({id, s, path:path(id), f:fOf(id)}));
  const recs = [...score.entries()].filter(([id]) => !isPlant(id)).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id, s]) => ({id, s, path:path(id), f:fOf(id)}));
  const changes = [...dist.keys()].filter(id => dist.get(id) <= 4).map(id => N.get(id)).filter(n => n.d && n.id !== sym && (REC[n.id] ? /MOC|Order|Risk assessment/.test(REC[n.id].k) : n.cp) && dt(n.d) <= first && dt(n.d) > first - 3 * 365 * DAY).sort((a, b) => dt(b.d) - dt(a.d));
  return {sym, first, sus, recs, changes, dist};
}

