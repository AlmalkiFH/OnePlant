/* ------------------------------------------------------------ basics */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DAY = 864e5;
/* The demo records were written as if today were 9 Dec 2026. SH is how many days ago that was, and every date moves by it,
   so the plant always looks like today. Record dates below are in that demo calendar; dt() turns them into real time. */
const NOWD = new Date(), SH = Math.round((Date.UTC(NOWD.getFullYear(), NOWD.getMonth(), NOWD.getDate()) - Date.UTC(2026, 11, 9)) / DAY);
const dt = s => Date.UTC(+s.slice(0,4), +s.slice(5,7)-1, +s.slice(8,10)) + SH * DAY;
const ASOF = dt('2026-12-09');
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fD = t => { const d = new Date(t); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const fDs = t => { const d = new Date(t); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]}`; };
// dates written inside a record's text move by the same number of days
const DTX = /\b(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)( \d{4})?\b|\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})\b/g;
const shT = s => typeof s !== 'string' || !SH ? s : s.replace(DTX, (m, d, mo, y, mo2, y2) => { if (mo) { const t = Date.UTC(y ? +y : 2026, MON.indexOf(mo), +d) + SH * DAY; return y ? fD(t) : fDs(t); } const t = new Date(Date.UTC(+y2, MON.indexOf(mo2), 15) + SH * DAY); return `${MON[t.getUTCMonth()]} ${t.getUTCFullYear()}`; });
const shA = v => Array.isArray(v) ? v.map(shA) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shA(x)])) : shT(v);
const ago = s => Math.round((ASOF - dt(s)) / DAY);
const sci = v => { const e = Math.floor(Math.log10(v) + 1e-9), m = v / 10**e; return (Math.abs(m-1) < .05 ? '1' : m.toFixed(1)) + ' × 10' + String(e).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); };
const num = (v, d = 0) => v.toLocaleString('en-GB', {minimumFractionDigits:d, maximumFractionDigits:d});

/* ------------------------------------------------------------ systems */
const SRC = {
  pi:  {n:'PI System', c:'PI', d:'Process historian: PI Vision and AF', sync:'Live, 1 min'},
  sap: {n:'SAP PM', c:'SAP', d:'Notifications, orders, maintenance plans, equipment master', sync:'Today 06:10'},
  spf: {n:'SmartPlant Foundation', c:'SPF', d:'Smart P&IDs, instrument index, line list', sync:'Today 02:00'},
  scan:{n:'Scanned archive', c:'SCAN', d:'Legacy datasheets and drawings, read by OCR', sync:'Weekly'},
  mer: {n:'Meridian', c:'MER', d:'RBI studies and RIS (reliability instrumented systems) studies', sync:'Today 02:00'},
  pha: {n:'PHA / HAZOP', c:'PHA', d:'HAZOP worksheets in Word and Excel', sync:'Today 02:00'},
  lopa:{n:'LOPA', c:'LOPA', d:'LOPA worksheets in Word', sync:'Today 02:00'},
  ra:  {n:'Risk assessments', c:'RA', d:'Task and temporary-operation risk assessments in Word', sync:'Today 02:00'},
  rca: {n:'RCA records', c:'RCA', d:'RCA reports and the action tracker', sync:'Today 02:00'},
  sop: {n:'SOP platform', c:'SOP', d:'Operating procedures', sync:'Today 02:00'},
  xls: {n:'Excel workbooks', c:'XLS', d:'Deferral register, Berth 2 loading log, HX monitoring sheet', sync:'Today 02:00'},
  moc: {n:'MOC register', c:'MOC', d:'Management of change records', sync:'Today 02:00'},
  mail:{n:'Email', c:'MAIL', d:'The plant mailbox, linked to equipment by the tags people write', sync:'Live'},
  cal: {n:'Calendar', c:'CAL', d:'Meetings, plus maintenance, loading and bypass windows', sync:'Live'},
  doc: {n:'SharePoint', c:'DOC', d:'Reports, minutes, vendor documents, lists', sync:'Today 02:00'},
  lims:{n:'Laboratory (LIMS)', c:'LAB', d:'Certificates and sample results', sync:'Today 05:30'},
  log: {n:'Shift log', c:'LOG', d:'Operator handover notes', sync:'Today 06:00'}
};

/* ------------------------------------------------------------ equipment and their names in every system */
const AS = [
 {t:'TK-1201', n:'Refrigerated propylene storage tank', k:'Storage tank, 40,000 m³, −48 °C', st:'In service', ser:['ptank','level'],
  ids:[['sap','MT1-A12-STO-TK1201','Functional location',1],['sap','10045810','Equipment number',1],['spf','TK-1201','P&ID tag, 12-PID-003',1],['pi','12PI1206.PV','Tank pressure',.98],['pi','12LI1208.PV','Tank level',.98],['mer','TK1201-SHELL','RBI item',.97],['scan','12-DS-TK-1201','Datasheet number',.95]]},
 {t:'K-1202A', n:'BOG compressor A', k:'Reciprocating, 2-stage, 4.0 t/h', st:'Running', ser:['pd','ptank'],
  ids:[['sap','MT1-A12-BOG-K1202A','Functional location',1],['sap','10045821','Equipment number',1],['spf','K-1202A','P&ID tag, 12-PID-004',1],['pi','12XI1202A.PV','Run status',.98],['pi','12PI1213.PV','Discharge header, shared with K-1202B',.9],['scan','12-DS-K-1202','Datasheet number',.95]]},
 {t:'K-1202B', n:'BOG compressor B (standby)', k:'Reciprocating, 2-stage, 4.0 t/h', st:'Out of service', since:'2026-09-01', ser:['pd'],
  ids:[['sap','MT1-A12-BOG-K1202B','Functional location',1],['sap','10045822','Equipment number',1],['spf','K-1202B','P&ID tag, 12-PID-004',1],['pi','12XI1202B.PV','Run status',.98],['pi','12PI1213.PV','Discharge header, shared with K-1202A',.9],['scan','12-DS-K-1202','Datasheet number',.95]]},
 {t:'E-1203', n:'BOG condenser', k:'Shell and tube, cooling water, 0.45 MW', st:'In service', ser:['cwflow','rf','pd','tout'],
  ids:[['sap','MT1-A12-BOG-E1203','Functional location',1],['sap','10045871','Equipment number',1],['spf','E-1203','P&ID tag, 12-PID-004',1],['pi','12FI1203.PV','CW flow (loop FT-1203)',.98],['pi','12TI1203A.PV','CW supply temperature',.98],['pi','12TI1203B.PV','CW return temperature',.98],['pi','E1203.Rf.Est','AF fouling estimate',1],['mer','E1203-TS','RBI item, tube side',.97],['mer','E1203-SS','RBI item, shell side',.97],['scan','12-DS-E-1203','Datasheet number',.95],['xls','HX_Monitoring_2026 · row E1203','Workbook row',.9]]},
 {t:'P-1204A', n:'Ship loading pump A', k:'Centrifugal, Berth 2 export', st:'Standby', ser:['level'],
  ids:[['sap','MT1-A12-EXP-P1204A','Functional location',1],['sap','10045901','Equipment number',1],['spf','P-1204A','P&ID tag, 12-PID-003',1],['pi','12XI1204A.PV','Run status',.98]]},
 {t:'P-1204B', n:'Ship loading pump B', k:'Centrifugal, Berth 2 export', st:'Standby', ser:['level'],
  ids:[['sap','MT1-A12-EXP-P1204B','Functional location',1],['sap','10045902','Equipment number',1],['spf','P-1204B','P&ID tag, 12-PID-003',1],['pi','12XI1204B.PV','Run status',.98]]},
 {t:'PSV-1205A', n:'Tank relief valve A', k:'Set 240 mbarg, 2 × 100 %', st:'In service', ser:['ptank'],
  ids:[['sap','MT1-A12-STO-PSV1205A','Functional location',1],['sap','10045831','Equipment number',1],['spf','PSV-1205A','P&ID tag, 12-PID-003',1],['mer','PRD-1205A','RBI item',.97],['scan','12-DS-PSV-1205','Datasheet number',.95]]},
 {t:'PSV-1205B', n:'Tank relief valve B', k:'Set 240 mbarg, 2 × 100 %', st:'In service', ser:['ptank'],
  ids:[['sap','MT1-A12-STO-PSV1205B','Functional location',1],['sap','10045832','Equipment number',1],['spf','PSV-1205B','P&ID tag, 12-PID-003',1],['mer','PRD-1205B','RBI item',.97],['scan','12-DS-PSV-1205','Datasheet number',.95],['xls','DR-26-019','Deferral register row',1]]},
 {t:'PV-1206', n:'Tank pressure control valve to flare', k:'Fail open, opens at 180 mbarg', st:'Closed, in auto', ser:['ptank'],
  ids:[['sap','MT1-A12-STO-PV1206','Functional location',1],['sap','10045840','Equipment number',1],['spf','PV-1206','P&ID tag, 12-PID-003',1],['pi','12PIC1206.OUT','Controller output',.98]]},
 {t:'XV-1207', n:'Rundown inlet shutdown valve', k:'Fail closed, final element of SIF-12-01 and SIF-12-02', st:'Open', ser:['level'],
  ids:[['sap','MT1-A12-STO-XV1207','Functional location',1],['sap','10045845','Equipment number',1],['spf','XV-1207','P&ID tag, 12-PID-003',1],['pi','12ZSO1207.PV','Open limit switch',.98]]},
 {t:'XV-1211', n:'BOG compressor suction isolation', k:'Actuated, installed under MOC-2023-047', st:'Open', ser:[], legacy:'HV-1211',
  ids:[['sap','MT1-A12-BOG-XV1211','Functional location',1],['sap','10045888','Equipment number',1],['spf','XV-1211','P&ID tag, 12-PID-004 Rev 7',1],['pi','12ZSO1211.PV','Open limit switch',.98],['scan','HV-1211','Retired name on 12-PID-004 Rev 3',.74]]},
 {t:'MLA-1210', n:'Marine loading arm, Berth 2', k:'With emergency release system (ERS)', st:'Idle', ser:[],
  ids:[['sap','MT1-A12-EXP-MLA1210','Functional location',1],['sap','10045910','Equipment number',1],['spf','MLA-1210','P&ID tag, 12-PID-003',1],['xls','Berth2_Loading_Log_2026','Loading log',.95]]}
];
const A = Object.fromEntries(AS.map(a => [a.t, a]));

/* ------------------------------------------------------------ records, as each system holds them */
const RECS = [];
const r = (id, s, k, d, t, as, o = {}) => RECS.push({id, s, k, d, t:shT(t), as, ...shA(o)});
r('PI-12FI1203','pi','PI tag','','12FI1203.PV · CW flow to E-1203',['E-1203'],{f:{Units:'m³/h','Measured by':'FT-1203, indication only','Alarm limits':'None configured'},lk:['PI tag name and SPF loop 1203',.98]});
r('PI-12TI1203A','pi','PI tag','','12TI1203A.PV · CW supply temperature',['E-1203'],{f:{Units:'°C'},lk:['PI tag name and SPF loop 1203',.98]});
r('PI-12TI1203B','pi','PI tag','','12TI1203B.PV · CW return temperature',['E-1203'],{f:{Units:'°C'},lk:['PI tag name and SPF loop 1203',.98]});
r('PI-E1203RF','pi','AF analysis','','E1203.Rf.Est · fouling resistance estimate',['E-1203'],{f:{Method:'Overall U from duty and temperatures, against a clean U of 837 W/m²K',Units:'m²K/W, daily'},lk:['AF element name',1]});
r('PI-12PI1213','pi','PI tag','','12PI1213.PV · BOG compressor discharge header pressure',['K-1202A','K-1202B','E-1203'],{f:{Units:'barg','PAH-1213':'19.3 barg','PSHH-1213 trip':'20.0 barg'},lk:['One PI tag, two compressors',.9]});
r('PI-12PI1206','pi','PI tag','','12PI1206.PV · TK-1201 vapour pressure',['TK-1201','PV-1206','PSV-1205A','PSV-1205B'],{f:{Units:'mbarg','PV-1206 opens':'180 mbarg (PIC-1206)','SIF-12-02 trip':'200 mbarg','PSV set':'240 mbarg','Design':'250 mbarg'},lk:['PI tag name and SPF loop 1206',.98]});
r('PI-12LI1208','pi','PI tag','','12LI1208.PV · TK-1201 level',['TK-1201','XV-1207','P-1204A','P-1204B'],{f:{Units:'%','LAH-1208':'82 %','LSHH-1208 (SIF-12-01)':'86 %'},lk:['PI tag name and SPF loop 1208',.98]});

r('SAP-N20418831','sap','Notification M2','2026-08-06','K-1202A tripped on high-high discharge pressure',['K-1202A','TK-1201','E-1203'],{st:'Completed',b:'Tripped at 14:20 during ship loading. K-1202B auto-started. TK-1201 pressure peaked at 141 mbarg. Reset after 2 h; no mechanical defect found.',f:{Trip:'PSHH-1213, 20.0 barg','Equipment':'10045821'},lk:{'TK-1201':['Text mention',.93],'E-1203':['P&ID connectivity, 12-PID-004',.8]}});
r('SAP-N20419207','sap','Notification M2','2026-08-24','K-1202A tripped on high-high discharge pressure',['K-1202A','TK-1201','E-1203'],{st:'Completed',b:'Tripped at 15:05 during ship loading. K-1202B auto-started. TK-1201 pressure peaked at 146 mbarg.',f:{Trip:'PSHH-1213, 20.0 barg'},lk:{'TK-1201':['Text mention',.93],'E-1203':['P&ID connectivity, 12-PID-004',.8]}});
r('SAP-N20419950','sap','Notification M2','2026-08-30','K-1202B high 2nd-stage discharge temperature',['K-1202B'],{st:'Order raised',b:'TSHH-1215 (RIF-12-02) tripped the machine. Suspected suction valve failure on the 2nd stage; stopped for inspection.'});
r('SAP-WO40071552','sap','Order PM01','2026-09-01','K-1202B overhaul: 2nd-stage valves and rod packing',['K-1202B'],{st:'Awaiting parts',b:'Valve assemblies and packing rings on order.',f:{'Planned finish':'21 Sep 2026','Parts ETA':'20 Jan 2027',Priority:'2, high'}});
r('SAP-N20420115','sap','Notification M2','2026-09-14','K-1202A tripped with no standby available',['K-1202A','TK-1201','PV-1206','E-1203'],{st:'Completed',b:'Tripped at 13:40 during ship loading. K-1202B out of service. TK-1201 pressure reached 186 mbarg and PV-1206 opened to flare for about 2.8 h. K-1202A restarted at 16:25.',f:{Trip:'PSHH-1213, 20.0 barg'},lk:{'TK-1201':['Text mention',.93],'PV-1206':['Text mention',.93],'E-1203':['P&ID connectivity, 12-PID-004',.8]}});
r('SAP-WO40061234','sap','Order PM01','2024-03-10','E-1203 cooling-water side hydrojet cleaning',['E-1203'],{st:'Completed',b:'Channel covers removed. Soft biological deposit and shell debris in most tubes; all tubes hydrojetted; no tubes plugged. Exchanger out of service about 30 h, with BOG to flare during the outage.'});
r('SAP-MP3104','sap','Maintenance plan','2024-11-12','PSV-1205A bench test, every 36 months',['PSV-1205A'],{st:'In date',f:{'Last done':'12 Nov 2024','Next due':'12 Nov 2027'}});
r('SAP-MP3105','sap','Maintenance plan','2023-05-20','PSV-1205B bench test, every 36 months',['PSV-1205B'],{st:'Overdue',f:{'Last done':'20 May 2023','Next due':'20 May 2026'}});
r('SAP-MP3201','sap','Maintenance plan','2026-02-10','SIF-12-02 proof test (high-high tank pressure), every 12 months',['TK-1201','XV-1207'],{st:'In date',f:{'Last done':'10 Feb 2026','Next due':'10 Feb 2027'}});
r('SAP-MP3202','sap','Maintenance plan','2025-12-30','SIF-12-01 proof test (high-high level), every 12 months',['TK-1201','XV-1207'],{st:'Due in 21 days',f:{'Last done':'30 Dec 2025','Next due':'30 Dec 2026'}});
r('SAP-MP3410','sap','Maintenance plan','2025-11-02','MLA-1210 emergency release system function test, every 12 months',['MLA-1210'],{st:'Overdue',f:{'Last done':'2 Nov 2025','Next due':'2 Nov 2026'}});
r('SAP-MP3150','sap','Maintenance plan','2026-06-18','K-1202A valve inspection, every 4,000 running hours',['K-1202A'],{st:'In date',f:{'Last done':'18 Jun 2026','Next due':'About Feb 2027, hours based'}});
r('SAP-N20381770','sap','Notification M2','2025-06-03','P-1204A high vibration at drive-end bearing',['P-1204A'],{st:'Completed'});
r('SAP-WO40068811','sap','Order PM01','2025-06-05','P-1204A: replace drive-end bearing and flush lube oil',['P-1204A'],{st:'Completed'});

r('PHA-12-03-01','pha','HAZOP deviation','2025-11-20','Node 12-03 · More pressure in TK-1201: loss of BOG compression',['TK-1201','K-1202A','K-1202B','PV-1206','PSV-1205A','PSV-1205B'],{doc:'MT1-12-HAZOP-2025 Rev 1',f:{Cause:'K-1202A trip; standby K-1202B fails to start',Consequence:'TK-1201 overpressure, PSV lift, possible roof or shell damage and propylene release',Safeguards:'K-1202B auto-start; PIC-1206 opens PV-1206 to flare; SIF-12-02; PSV-1205A/B',Ranking:'Taken to LOPA, LOPA-12-03-01'}});
r('PHA-12-03-02','pha','HAZOP deviation','2025-11-20','Node 12-03 · High condensing pressure: low CW flow or fouling in E-1203',['E-1203','K-1202A','K-1202B'],{doc:'MT1-12-HAZOP-2025 Rev 1',f:{Cause:'Low CW flow; CW-side fouling',Consequence:'K-1202A/B trip on PSHH-1213, leading to loss of BOG compression (see 12-03-01)',Safeguards:'PAH-1213 high discharge pressure alarm; FAL-1203 CW low-flow alarm; operator response',Recommendations:'None'}});
r('PHA-12-01-02','pha','HAZOP deviation','2025-11-20','Node 12-01 · High level in TK-1201: rundown level control failure',['TK-1201','XV-1207'],{doc:'MT1-12-HAZOP-2025 Rev 1',f:{Safeguards:'LAH-1208; SIF-12-01, LSHH-1208 closes XV-1207',Ranking:'Taken to LOPA, LOPA-12-01-01'}});
r('PHA-12-05-01','pha','HAZOP deviation','2025-11-20','Node 12-05 · Carrier drifts beyond the loading arm envelope',['MLA-1210','P-1204A','P-1204B'],{doc:'MT1-12-HAZOP-2025 Rev 1',f:{Safeguards:'Arm position alarms; emergency release system with ESD trip of P-1204A/B'}});

r('LOPA-12-03-01','lopa','LOPA scenario','2025-11-20','TK-1201 overpressure on loss of BOG compression',['TK-1201','K-1202A','K-1202B','PV-1206','PSV-1205A','PSV-1205B','XV-1207'],{doc:'MT1-12-LOPA-2025 Rev 1',
  lopa:{f:1, fd:'K-1202A trip, 1 per year', c:.1, cd:'Standby K-1202B fails to start, 1 in 10', target:1e-5,
  ipl:[['PV-1206','BPCS: PIC-1206 opens PV-1206 to flare',.1],['XV-1207','SIF-12-02, SIL 2: PSHH-1206 (2oo3) opens XV-1214 to flare and closes XV-1207',.01],['PSV-1205A','PSV-1205A/B, 2 × 100 % relief',.01]]}});
r('LOPA-12-01-01','lopa','LOPA scenario','2025-11-20','TK-1201 overfill on rundown level control failure',['TK-1201','XV-1207'],{doc:'MT1-12-LOPA-2025 Rev 1',
  lopa:{f:.1, fd:'LIC-1208 failure, 0.1 per year', c:1, cd:'', target:1e-4,
  ipl:[['TK-1201','Operator response to LAH-1208',.1],['XV-1207','SIF-12-01, SIL 2: LSHH-1208 closes XV-1207',.01]]}});

r('RBI-E1203-TS','mer','RBI study','2024-06-15','RBI MT1-12-RBI-2024 · E-1203 tube side (cooling water)',['E-1203'],{f:{Material:'90/10 Cu-Ni, taken from the datasheet','Damage mechanisms':'Under-deposit corrosion; MIC; erosion-corrosion at tube inlets',Risk:'3C, medium-high','Last inspection':'Mar 2024, visual during cleaning','Next inspection':'Mar 2027, eddy current','IOW 1':'CW flow at least 38 m³/h (tube velocity 1.0 m/s)','IOW 2':'CW return at most 45 °C','Tube-side design temperature':'65 °C'}});
r('RBI-TK1201','mer','RBI study','2024-06-15','RBI MT1-12-RBI-2024 · TK-1201 outer tank and roof',['TK-1201'],{f:{'Damage mechanisms':'Corrosion under insulation at roof nozzles; atmospheric corrosion',Risk:'2C, medium','Next inspection':'Jun 2027, external and insulation survey'}});
r('RBI-PRD1205','mer','RBI study','2024-06-15','RBI MT1-12-RBI-2024 · PSV-1205A/B test interval',['PSV-1205A','PSV-1205B'],{f:{'Test interval':'36 months',Basis:'Clean service; supports the LOPA credit of PFD 0.01'}});
r('RIS-2023-12','mer','RIS study','2023-09-28','RIS study, Area 12: reliability instrumented systems (MT1-12-RIS-2023 Rev 0)',['K-1202A','K-1202B','P-1204A','P-1204B'],{st:'Current',b:'Sets the trips that protect Area 12 machines from damage, with each trip’s assumed demand rate, target PFD and proof-test interval. The three functions on the BOG compressors and loading pumps are mapped here.'});
r('RIF-12-01','mer','RIS function','2023-09-28','RIF-12-01 · K-1202A/B high-high discharge pressure trip',['K-1202A','K-1202B'],{doc:'MT1-12-RIS-2023 Rev 0',rif:{dem:.2,test:24,plan:'SAP-MP3160'},f:{Initiator:'PSHH-1213, 20.0 barg',Action:'Trips the running compressor',Protects:'Compressor valves, rod load and discharge piping','Consequence avoided':'Valve or rod damage, about 3 weeks out of service','Assumed demand':'0.2 per year, a backstop for rare upsets','Target PFD':'0.1','Proof test':'Every 24 months'}});
r('RIF-12-02','mer','RIS function','2023-09-28','RIF-12-02 · K-1202A/B high-high 2nd-stage discharge temperature trip',['K-1202A','K-1202B'],{doc:'MT1-12-RIS-2023 Rev 0',rif:{dem:.1,test:24,plan:'SAP-MP3161'},f:{Initiator:'TSHH-1215',Action:'Trips the running compressor',Protects:'2nd-stage valves and cylinder from overheating after a valve failure','Assumed demand':'0.1 per year','Target PFD':'0.1','Proof test':'Every 24 months'}});
r('RIF-12-03','mer','RIS function','2023-09-28','RIF-12-03 · P-1204A/B high-high vibration trip',['P-1204A','P-1204B'],{doc:'MT1-12-RIS-2023 Rev 0',rif:{dem:.1,test:12,plan:'SAP-MP3420'},f:{Initiator:'VSHH-1204A/B',Action:'Trips the loading pump',Protects:'Bearings and mechanical seal','Assumed demand':'0.1 per year','Target PFD':'0.1','Proof test':'Every 12 months'}});
r('SAP-MP3160','sap','Maintenance plan','2024-07-02','RIF-12-01 proof test (PSHH-1213), every 24 months',['K-1202A','K-1202B'],{st:'Overdue',f:{'Last done':'2 Jul 2024','Next due':'2 Jul 2026'}});
r('SAP-MP3161','sap','Maintenance plan','2025-04-15','RIF-12-02 proof test (TSHH-1215), every 24 months',['K-1202A','K-1202B'],{st:'In date',f:{'Last done':'15 Apr 2025','Next due':'15 Apr 2027'}});
r('SAP-MP3420','sap','Maintenance plan','2026-03-10','RIF-12-03 proof test (VSHH-1204A/B), every 12 months',['P-1204A','P-1204B'],{st:'In date',f:{'Last done':'10 Mar 2026','Next due':'10 Mar 2027'}});

r('DS-E-1203','scan','Datasheet','1997-04-14','Datasheet 12-DS-E-1203 Rev 2, scanned',['E-1203'],{ocr:[['Duty','0.45 MW',.97],['Surface area','95 m²',.95],['TEMA type','AES',.93],['Tube material','90/10 Cu-Ni',.94],['Tube-side design pressure','6.0 barg',.91],['Tube-side design temperature','55 °C',.62],['Shell-side design pressure','24 barg',.93],['Fouling factor, tube side','0.00035 m²K/W',.9],['Design CW flow','42 m³/h',.96]]});
r('DS-TK-1201','scan','Datasheet','1997-02-03','Datasheet 12-DS-TK-1201 Rev 1, scanned',['TK-1201'],{ocr:[['Net capacity','40,000 m³',.98],['Design pressure','+250 / −5 mbarg',.92],['Design temperature','−48 °C',.9],['Design boil-off','0.05 % per day',.88],['PSV set pressure','240 mbarg',.95]]});
r('DS-K-1202','scan','Datasheet','2004-08-22','Datasheet 12-DS-K-1202 Rev 3, scanned',['K-1202A','K-1202B'],{ocr:[['Type','Reciprocating, 2-stage',.97],['Capacity','4.0 t/h each, 2 × 100 %',.93],['Discharge trip PSHH-1213','20.0 barg',.95]]});
r('DS-PSV-1205','scan','Datasheet','1997-02-03','Datasheet 12-DS-PSV-1205 Rev 0, scanned',['PSV-1205A','PSV-1205B'],{ocr:[['Set pressure','240 mbarg',.96],['Arrangement','2 × 100 %',.9]]});
r('PID-004-R3','scan','Drawing','1997-04-14','P&ID 12-PID-004 Rev 3, superseded, scanned',['K-1202A','K-1202B','E-1203','XV-1211'],{st:'Superseded',b:'Shows HV-1211, a manual suction isolation valve, replaced by XV-1211 under MOC-2023-047.',lk:{'XV-1211':['Retired name via MOC-2023-047',.74]}});

r('PID-003','spf','P&ID','2025-12-02','P&ID 12-PID-003 Rev 9 · TK-1201 storage, relief and loading pumps',['TK-1201','PSV-1205A','PSV-1205B','PV-1206','XV-1207','P-1204A','P-1204B','MLA-1210'],{st:'Current'});
r('PID-004','spf','P&ID','2023-07-10','P&ID 12-PID-004 Rev 7 · BOG compression and condensing',['K-1202A','K-1202B','E-1203','XV-1211'],{st:'Current',f:{'Since MOC-2023-047':'XV-1211 replaces HV-1211'}});
r('PID-006','spf','P&ID','2025-03-11','P&ID 12-PID-006 Rev 4 · CW header 12-CW-0310 with the SC-1290 tie-in',['E-1203'],{st:'Current',f:{'Users on 12-CW-0310':'E-1203; SC-1290 from Mar 2025'}});
r('SPF-IDX12','spf','Instrument index','2026-11-30','Instrument index, Area 12',['E-1203','K-1202A','K-1202B','TK-1201'],{f:{'FT-1203':'Exists, indication only','FAL-1203':'Not in the index','PSHH-1213':'Exists','PSHH-1206':'Exists, 2oo3'}});

r('MOC-2023-047','moc','MOC','2023-06-20','Replace manual HV-1211 with actuated XV-1211 (BOG suction isolation)',['XV-1211','K-1202A','K-1202B'],{st:'Closed',f:{'Documents to update':'12-PID-004; cause and effect chart; SOP-12-014',Closed:'2 Aug 2023'}});
r('MOC-2025-112','moc','MOC','2025-03-18','Tie the SC-1290 sample cooler package into CW header 12-CW-0310',['E-1203'],{st:'Closed',f:{'Impact assessment covers':'12-CW-0310 hydraulics at SC-1290; the SC-1290 package','Other users on the header':'E-1203, not assessed'},lk:{'E-1203':['Line list: same header 12-CW-0310',.88]}});

r('SOP-12-014','sop','SOP','2026-02-11','SOP-12-014 Rev 4 · BOG compressor start-up and changeover',['K-1202A','K-1202B','XV-1211'],{f:{'Step 7':'“Open HV-1211 slowly to pressurise the suction.”'},lk:{'XV-1211':['Retired name HV-1211 in step 7',.74]}});
r('SOP-12-009','sop','SOP','2025-08-03','SOP-12-009 Rev 6 · TK-1201 pressure control and flaring',['TK-1201','PV-1206']);
r('SOP-12-021','sop','SOP','2026-05-19','SOP-12-021 Rev 3 · Ship loading at Berth 2, refrigerated propylene',['MLA-1210','P-1204A','P-1204B','TK-1201']);
r('SOP-12-022','sop','SOP','2024-10-07','SOP-12-022 Rev 1 · Area 12 cooling water line-up and checks',['E-1203'],{lk:{'E-1203':['Semantic match on “the condenser”',.71]}});

r('RA-26-044','ra','Risk assessment','2026-09-03','Temporary operation on one BOG compressor while K-1202B is out of service',['K-1202B','K-1202A','TK-1201','MLA-1210','PSV-1205B'],{st:'Expired',f:{'Valid until':'30 Nov 2026',Controls:'Ship loading at or below 800 m³/h; PSV-1205B bench test before 30 Sep; daily check of E-1203 CW flow','Approved by':'Area manager'}});
r('RA-24-012','ra','Risk assessment','2024-03-04','Isolation and flaring plan for E-1203 cleaning',['E-1203','TK-1201','PV-1206'],{st:'Closed',f:{'Planned outage':'30 h','Expected flaring':'About 13 t of BOG'}});

r('RCA-2023-031','rca','RCA','2023-10-12','Repeated K-1202A high discharge pressure trips, Aug–Sep 2023',['E-1203','K-1202A'],{st:'Closed',f:{'Root cause':'CW-side fouling of E-1203 (soft biological deposit); CW flow at the low end of its range'},
  acts:[['R1','Clean E-1203 CW side at the next window','Closed 10 Mar 2024','SAP-WO40061234'],['R2','Create a 12-monthly CW-side cleaning plan in SAP','Closed 2 Apr 2024',''],['R3','Add CW low-flow alarm FAL-1203 at 38 m³/h','Open, due 30 Jun 2024','']]});
r('RCA-2025-007','rca','RCA','2025-06-20','Loading pump drive-end bearing failure',['P-1204A'],{st:'Closed',f:{'Root cause':'Water in lube oil through a damaged breather'},lk:{'P-1204A':['Text says “P-1204”; suffix taken from SAP',.66]}});

r('XLS-DR-26-019','xls','Deferral','2026-05-14','DR-26-019 · PSV-1205B bench test deferred to 30 Sep 2026',['PSV-1205B'],{st:'Expired',doc:'Deferral_Register_2026.xlsx',f:{Reason:'Spare PSV not available','Approved to':'30 Sep 2026',Extension:'None recorded'}});
r('XLS-HXMON','xls','Workbook row','2026-11-27','HX_Monitoring_2026.xlsx · E-1203 row',['E-1203'],{f:{'Last manual U':'About 560 W/m²K',Note:'“Cleaning overdue?”'}});
const LOADS = [['LOAD-26-31','2026-08-06',3520,1020,'P-1204A'],['LOAD-26-34','2026-08-24',3480,1050,'P-1204A'],['LOAD-26-37','2026-09-14',3510,1000,'P-1204B'],['LOAD-26-39','2026-10-02',3460,790,'P-1204A'],['LOAD-26-41','2026-10-18',3540,1050,'P-1204B'],['LOAD-26-44','2026-11-09',3500,800,'P-1204A'],['LOAD-26-46','2026-11-21',3470,780,'P-1204B'],['LOAD-26-48','2026-12-03',3530,790,'P-1204A']];
LOADS.forEach(([id,d,q,rate,p]) => r(id,'xls','Loading',d,`Loading at Berth 2: ${num(q)} t at up to ${num(rate)} m³/h`,['MLA-1210',p,'TK-1201'],{st:'Completed',doc:'Berth2_Loading_Log_2026.xlsx',f:{Quantity:num(q)+' t','Peak rate':num(rate)+' m³/h',Pump:p}}));
r('LOAD-26-50','xls','Loading','2026-12-14','Planned loading at Berth 2, carrier ETA 14 Dec',['MLA-1210','TK-1201'],{st:'Planned',doc:'Berth2_Loading_Log_2026.xlsx',f:{Quantity:'About 3,500 t'}});

/* ------------------------------------------------------------ process data: daily values, 2024 to today */
const T0 = dt('2024-01-01'), NDAY = Math.round((dt('2026-12-08') - T0) / DAY) + 1;
const MOC = dt('2025-03-18'), CLEAN = dt('2024-03-10'), OUT0 = dt('2024-03-09');
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const R = rng(1203), gs = () => { let u = 0; while (!u) u = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * R()); };
const LMAP = new Map(LOADS.map(l => [dt(l[1]), l[3]]));
for (let t = dt('2024-01-12'); t < dt('2026-07-20'); t += (15 + Math.floor(R() * 4)) * DAY) LMAP.set(t, 790 + Math.round(R() * 30));
const TRIP = {[dt('2026-08-06')]:141, [dt('2026-08-24')]:146, [dt('2026-09-14')]:186};
const S = {t:[], cwflow:[], tin:[], tout:[], rf:[], pd:[], ptank:[], level:[]};
{
  let rf = 0.00054, lv = 50, last = T0;
  for (let i = 0; i < NDAY; i++) {
    const t = T0 + i * DAY, y = new Date(t).getUTCFullYear(), doy = (t - Date.UTC(y, 0, 1)) / DAY, se = Math.sin(2 * Math.PI * (doy - 134) / 365.25);
    const out = t >= OUT0 && t <= CLEAN, ld = LMAP.get(t);
    const tin = 27.5 + 6.5 * se + 0.45 * gs(), F = out ? null : (t < MOC ? 42 : 34.6) + 0.7 * gs(), Q = 380 + 30 * se + (ld ? 0.045 * ld : 0) + 10 * gs();
    const ri = t < CLEAN ? 0.0006 : t < MOC ? 0.00045 : 0.00075;
    if (t === CLEAN) rf = 0.00008; else rf += (ri - rf) / 420;
    let tout = null, pd = null, rfe = null;
    if (!out) { const C = F * 1.1389, UA = 95 / (1 / 837 + rf) / 1000, e = 1 - Math.exp(-UA / C), tc = tin + Q / (e * C); tout = tin + Q / C; pd = Math.exp(9.923 - 2229 / (tc + 273.15)) - 1.013 + 0.3; rfe = (rf + 0.000012 * gs()) * 1e4; }
    let pt = 104 + 6 * se + 4 * gs() + (ld ? 9 : 0);
    if (out) pt = 181 + 1.5 * R();
    if (TRIP[t]) pt = TRIP[t];
    lv += 0.85; if (ld) { lv -= 0.85 * (t - last) / DAY + 1.5 * gs(); last = t; }
    S.t.push(t); S.cwflow.push(F); S.tin.push(tin); S.tout.push(tout); S.rf.push(rfe); S.pd.push(pd); S.ptank.push(pt); S.level.push(lv);
  }
  const off = 62 - S.level[NDAY - 1];
  S.level = S.level.map(v => v + off);
  S.ptank[NDAY - 1] = 112;
}
const SER = {
  cwflow:{n:'CW flow to E-1203', tag:'12FI1203.PV', u:'m³/h', d:1, rec:'PI-12FI1203', lim:[[38,'IOW min','p2'],[42,'Design','sub']]},
  rf:{n:'Fouling resistance, estimate', tag:'E1203.Rf.Est', u:'× 10⁻⁴ m²K/W', d:1, rec:'PI-E1203RF', lim:[[3.5,'Design','sub']]},
  pd:{n:'BOG discharge pressure, daily mean', tag:'12PI1213.PV', u:'barg', d:2, rec:'PI-12PI1213', lim:[[19.3,'PAH-1213','p2'],[20,'PSHH-1213 trip','p1']]},
  tout:{n:'CW return temperature', tag:'12TI1203B.PV', u:'°C', d:1, rec:'PI-12TI1203B', lim:[[45,'IOW max','p2']]},
  ptank:{n:'TK-1201 pressure, daily maximum', tag:'12PI1206.PV', u:'mbarg', d:0, rec:'PI-12PI1206', lim:[[180,'PV-1206 opens','sub'],[200,'SIF-12-02 trip','p2'],[240,'PSV set','p1']]},
  level:{n:'TK-1201 level', tag:'12LI1208.PV', u:'%', d:1, rec:'PI-12LI1208', lim:[[82,'LAH-1208','p2'],[86,'LSHH-1208','p1']]}
};
// the rest of the site: steadier signals, same time base
{
  const q = rng(4021), g = () => { let u = 0; while (!u) u = q(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * q()); };
  const hold = (base, sd, keep = .82) => { let x = 0; return S.t.map(() => { x = keep * x + sd * Math.sqrt(1 - keep * keep) * g(); return base + x; }); };
  S.cot = hold(628, 3.2); S.dlvl = hold(42, 2.4); S.psuc = hold(.45, .018); S.ptop = hold(17.2, .09); S.cwh = hold(8200, 65); S.ia = hold(7.1, .045);
  let lv = 58, up = 0; S.slvl = S.t.map(() => { if (up > 0) { lv += 21 + 2 * g(); up--; } else { lv -= 3.7 + .35 * g(); if (lv < 37) up = 2; } lv = Math.min(82, lv); return lv; });
  // the last receipt was stopped part way
  [44.6, 41.1, 37.2, 55.8, 71.2, 71.0].forEach((v, i) => S.slvl[NDAY - 6 + i] = v);
}
Object.assign(SER, {
  cot:{n:'F-1001 coil outlet temperature', tag:'10TI1001.PV', u:'°C', d:0, lim:[[655,'TSHH-1001 trip','p1']]},
  dlvl:{n:'V-1004 level', tag:'10LI1004.PV', u:'%', d:1, lim:[[60,'LAH-1004','p2'],[75,'LSHH-1004','p1']]},
  psuc:{n:'K-1003 suction pressure', tag:'10PI1003.PV', u:'barg', d:2, lim:[]},
  ptop:{n:'T-1005 top pressure', tag:'10PI1005.PV', u:'barg', d:2, lim:[]},
  cwh:{n:'Cooling water header flow', tag:'11FI1102.PV', u:'m³/h', d:0, lim:[[7500,'Low alarm','p2']]},
  ia:{n:'Instrument air pressure', tag:'11PI1103.PV', u:'barg', d:2, lim:[[6.2,'Low alarm','p2']]},
  slvl:{n:'TK-1401 level', tag:'14LI1401.PV', u:'%', d:1, lim:[[85,'LAH-1401','p2'],[90,'LSHH-1401','p1']]}
});
const lastv = k => { for (let i = NDAY - 1; i >= 0; i--) if (S[k][i] != null) return S[k][i]; };
const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
const iMOC = S.t.indexOf(MOC);
const ST = {
  flowMean: mean(S.cwflow.slice(iMOC).filter(v => v != null)),
  flowPre: mean(S.cwflow.slice(iMOC - 60, iMOC).filter(v => v != null)),
  pctBelow: Math.round(100 * S.cwflow.slice(iMOC).filter(v => v != null && v < 38).length / (NDAY - iMOC)),
  n45: S.tout.filter((v, i) => v > 45 && S.t[i] >= dt('2026-01-01')).length,
  rfNow: lastv('rf'), flowNow: lastv('cwflow'), pdNow: lastv('pd'), lvlNow: S.level[NDAY - 1], ptNow: 112
};
{ // first week after cleaning when the 7-day mean fouling passed design
  const iC = S.t.indexOf(CLEAN);
  for (let i = iC + 7; i < NDAY; i++) { const w = S.rf.slice(i - 6, i + 1).filter(v => v != null); if (w.length && mean(w) > 3.5) { ST.rfCross = S.t[i]; break; } }
}
const isoD = t => { const d = new Date(t - SH * DAY);   // back to the demo calendar, so that dt(isoD(t)) is t
  return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0'); };
const REC = Object.fromEntries(RECS.map(x => [x.id, x]));
const recsFor = t => RECS.filter(x => x.as.includes(t));
const linkOf = (x, t) => Array.isArray(x.lk) ? x.lk : (x.lk && x.lk[t]) || ['Exact tag or functional location', 1];

