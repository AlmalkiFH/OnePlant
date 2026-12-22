/* OnePlant · the library: what is written inside the documents, plus the mailbox and the calendar.
   All of it is made-up content for a fictional site. Dates are in the demo calendar (see data.js) or relative to now. */

/* ------------------------------------------------------------ new documents (id, system, kind, date, title, equipment) */
r('SOP-00-031','sop','SOP','2026-01-14','SOP-00-031 Rev 5 · Critical bypass of safety functions',[]);
r('SOP-00-012','sop','SOP','2025-09-02','SOP-00-012 Rev 7 · Risk assessment and the 5 × 5 matrix',[]);
r('SOP-10-003','sop','SOP','2024-12-08','SOP-10-003 Rev 2 · F-1001 light-off, load changes and shutdown',['F-1001']);
r('SOP-14-006','sop','SOP','2025-10-21','SOP-14-006 Rev 4 · Propane receipt into the spheres',['TK-1401','TK-1402','XV-1404']);
r('SOP-11-002','sop','SOP','2025-04-16','SOP-11-002 Rev 3 · Cooling tower and cooling water pumps',['CT-1101','P-1102A','P-1102B']);
r('SOP-12-030','sop','SOP','2024-02-19','SOP-12-030 Rev 2 · E-1203 isolation and cooling-water side cleaning',['E-1203']);
r('ERP-12','doc','Emergency plan','2026-03-30','ERP-12 Rev 8 · Emergency response: propylene release in Area 12',['TK-1201','MLA-1210']);
r('IR-26-118','doc','Inspection report','2026-12-08','IR-26-118 · Infrared survey, F-1001 radiant section',['F-1001'],{f:{'TMT-07':'712 °C','TMT-08':'709 °C','Rest of pass 2':'655 to 690 °C','Tube metal limit':'705 °C','Firing during the survey':'96 % of design'}});
r('LAB-26-3381','lims','Lab certificate','2026-12-08','LAB-26-3381 · Propylene quality certificate, TK-1201',['TK-1201'],{f:{Propylene:'99.62 mol %',Propane:'0.36 mol %',Ethane:'90 ppm mol',Water:'2 ppm wt',Grade:'Polymer grade, at least 99.5 mol %',Result:'Pass'}});
r('WEEKLY-OPS','doc','Report','2026-12-06','Weekly operations report',['TK-1401','K-1202A','CT-1101']);
r('SHIFT-LOG','log','Shift log','2026-12-09','Shift handover log, last three shifts',['K-1202A','V-1004','TK-1401']);
r('VEN-K1202','doc','Vendor manual','2004-08-22','K-1202 operating and maintenance manual, section 7: valves',['K-1202A','K-1202B']);
r('CE-12','spf','Cause and effect','2023-08-02','CE-12 Rev 5 · Cause and effect chart, Area 12',['K-1202A','K-1202B','XV-1207','P-1204A','P-1204B']);
r('ALM-SITE','doc','Alarm list','2026-05-04','ALM-SITE Rev 4 · Alarm and trip settings, all areas',[]);
r('TA-SCOPE','doc','Scope list','2026-11-18','Turnaround scope list, next March',['F-1001','E-1203','PSV-1205B','K-1202B']);
r('MIN-CW','doc','Minutes','2026-12-02','Cooling water working group, minutes',['E-1203','SC-1290','CT-1101']);
r('NOM-26-50','doc','Cargo nomination','2026-12-08','NOM-26-50 · Cargo nomination, Berth 2',['MLA-1210','TK-1201'],{f:{'Carrier ETA':'14 Dec 2026, 06:00',Quantity:'About 3,500 t','Loading rate requested':'1,000 m³/h',Grade:'Polymer grade propylene'}});
r('ORD-K1202B','doc','Order confirmation','2026-10-06','Order confirmation: valve assemblies for K-1202B',['K-1202B'],{f:{Supplier:'Kestrel Compression',Ships:'12 Jan 2027','Expected at site':'20 Jan 2027'}});
r('MOC-2026-058','moc','MOC','2026-12-01','MOC-2026-058 · Fit a restriction orifice on the SC-1290 cooling water branch',['SC-1290','E-1203'],{st:'Draft'});

/* ------------------------------------------------------------ file type and length, for the reader */
RECS.forEach(x => { x.t = x.t.replace(' · ', ': '); });
const META = {
  'SOP-12-014':['DOCX',6],'SOP-12-009':['DOCX',4],'SOP-12-021':['DOCX',9],'SOP-12-022':['DOCX',2],'SOP-00-031':['DOCX',7],'SOP-00-012':['DOCX',5],'SOP-10-003':['DOCX',8],'SOP-14-006':['DOCX',5],'SOP-11-002':['DOCX',6],'SOP-12-030':['DOCX',4],
  'ERP-12':['PDF',12],'IR-26-118':['PDF',9],'LAB-26-3381':['PDF',1],'WEEKLY-OPS':['PDF',3],'SHIFT-LOG':['Web',1],'VEN-K1202':['PDF',22],'CE-12':['XLSX',1],'ALM-SITE':['XLSX',4],'TA-SCOPE':['XLSX',6],'MIN-CW':['DOCX',2],'NOM-26-50':['PDF',1],'ORD-K1202B':['PDF',2],
  'MOC-2026-058':['DOCX',3],'MOC-2025-112':['DOCX',4],'MOC-2023-047':['DOCX',5],'RA-26-044':['DOCX',4],'RA-24-012':['DOCX',3],'RCA-2023-031':['PDF',11],'RCA-2025-007':['PDF',7],
  'RBI-E1203-TS':['Web',1],'RBI-TK1201':['Web',1],'RBI-PRD1205':['Web',1],'RIS-2023-12':['PDF',18],'PID-003':['DWG',1],'PID-004':['DWG',1],'PID-006':['DWG',1],'PID-004-R3':['Scan',1],'SPF-IDX12':['XLSX',3],
  'DS-E-1203':['Scan',2],'DS-TK-1201':['Scan',3],'DS-K-1202':['Scan',4],'DS-PSV-1205':['Scan',1],'XLS-DR-26-019':['XLSX',1],'XLS-HXMON':['XLSX',2]
};

/* ------------------------------------------------------------ what the documents say */
const SEC = {
 'SOP-12-014':[['Purpose','Start a BOG compressor, or change over between K-1202A and K-1202B, without losing control of TK-1201 pressure.'],
  ['Before you start','1. Check TK-1201 pressure is between 90 and 130 mbarg.\n2. Check cooling water at E-1203: both isolation valves open and at least 38 m³/h on FT-1203.\n3. Check the crankcase oil level and that the packing vent is clear.\n4. Check the bypass log. No trip on the machine may be bypassed.'],
  ['Start-up','5. Start the auxiliary oil pump and wait for 2 barg.\n6. Unload both stages.\n7. Open HV-1211 slowly to pressurise the suction.\n8. Start the machine and run it unloaded for 5 minutes.\n9. Load to 50 %, then 100 %, watching discharge pressure on PT-1213.\n10. If PT-1213 passes 19.3 barg, unload to 50 % and call the area engineer.'],
  ['Changeover','Start the standby and load it to 50 % before unloading the running machine. Keep ship loading at or below 800 m³/h during the changeover.'],
  ['After a trip on high discharge pressure','Do not restart until PT-1213 is below 17 barg and the cooling water flow at E-1203 has been checked. Raise an SAP notification for every trip.']],
 'SOP-12-009':[['Normal','Hold TK-1201 between 90 and 130 mbarg with the running BOG compressor.'],
  ['High pressure','At 160 mbarg start the standby compressor. PIC-1206 opens PV-1206 to flare at 180 mbarg. Tell the shift supervisor and log the start time and the tonnes flared.'],
  ['High-high pressure','SIF-12-02 acts at 200 mbarg: XV-1214 opens to flare and XV-1207 closes the rundown. Do not reset until the pressure is below 150 mbarg and the cause is known.'],
  ['Relief','PSV-1205A and PSV-1205B lift at 240 mbarg. Any lift is reported to process safety the same shift.'],
  ['Low pressure','At 20 mbarg stop the compressors and ship loading, to protect the tank from vacuum.']],
 'SOP-12-021':[['Before the carrier arrives','Agree quantity, loading rate and vapour return with the terminal. Check that the MLA-1210 emergency release test is in date.'],
  ['Connecting','Cool the arm down with vapour before liquid. Test the emergency release and the ESD link with the ship before opening the liquid valve.'],
  ['Loading','Start at 200 m³/h. Raise to the agreed rate, at most 1,050 m³/h with both BOG compressors available. With one compressor out of service, load at the rate set in the risk assessment in force.'],
  ['Stop loading if','The carrier moves outside the green zone of the arm, TK-1201 passes 160 mbarg, or any ESD acts.']],
 'SOP-12-022':[['Line-up','Walk the header from the cooling water pumps to the condenser. Supply and return isolation valves are fully open. The condenser is the only user on the header.'],
  ['Every shift','Read flow and both temperatures at the condenser. Report a flow below 38 m³/h or a return above 45 °C.']],
 'SOP-12-030':[['Before isolation','Approve the risk assessment. Tell the shift supervisor and the terminal: BOG goes to flare while the exchanger is out, so no carrier may load.'],
  ['Isolation','Stop the BOG compressors. Close and blind cooling water supply and return.'],
  ['Cleaning','Hydrojet every tube at up to 700 bar. Check five tubes by borescope. Allow about 30 hours in total.'],
  ['Return to service','Leak test with cooling water at line pressure, then open cooling water before propylene.']],
 'SOP-00-031':[['What counts as a bypass','Anything that stops a trip, critical alarm, relief device or emergency valve from acting: a key switch, a forced signal, a closed valve or a lifted wire.'],
  ['Rating and time limits','Rate the risk while bypassed on the site 5 × 5 matrix. The cell colour sets the longest time allowed and who approves.\nGreen: 72 hours, shift supervisor.\nYellow: 48 hours, adds the area manager.\nOrange: 24 hours, adds process safety.\nRed: 12 hours, adds the plant manager.'],
  ['SIL-rated trips','A SIL 1 or SIL 2 trip may stay bypassed only with a compensating measure that lowers the chance of a demand, such as an operator ready to trip by hand. A check sheet alone does not count.'],
  ['When the time is up','Reinstate, or raise a risk assessment before the window ends. A bypass may not be extended past the limit for its colour.'],
  ['Reinstatement','Remove the bypass, test the function from sensor to final element, and sign the bypass log.']],
 'SOP-00-012':[['When it is needed','Any non-routine task, temporary operation, equipment run outside its limits, or bypass that has to outlast its time limit.'],
  ['Rating','Pick the severity, then the likelihood. The colour of the cell is the rating: green Insignificant, yellow Minor, orange Significant, red Major. Do not multiply scores.'],
  ['Approval','Insignificant: supervisor. Minor: adds the area manager. Significant: adds HSE. Major: adds the plant manager.'],
  ['Validity','At most 90 days. An expired assessment goes back to the approvers.']],
 'SOP-10-003':[['Light-off','Purge the firebox for 15 minutes at 25 % air flow. Prove both fuel gas block valves closed. Light the pilots, then the main burners one at a time.'],
  ['Raising load','Raise the coil outlet temperature by no more than 50 °C an hour. TSHH-1001 trips firing at 655 °C.'],
  ['Tube metal temperature','Keep every tube skin thermocouple below 705 °C. Above that, cut firing and call inspection the same shift.'],
  ['Emergency shutdown','Trip firing and keep process flow through the coils.']],
 'SOP-14-006':[['Before a receipt','1. Choose the receiving sphere and confirm the other is isolated.\n2. Check LT-1401 against the gauge.\n3. Check that LSHH-1401 is in service. If it is bypassed, an operator stands by XV-1404 for the whole receipt.\n4. Stop hot work within 30 m of the receiving sphere.'],
  ['During the receipt','Log the level every 30 minutes. Slow down at 80 % and stop at 85 %.'],
  ['If XV-1404 closes','Do not reopen it until the cause of the trip is known.']],
 'SOP-11-002':[['Normal running','One pump runs and one stands by. Header flow is about 8,200 m³/h on FT-1102. Three fans in summer, two in winter if supply stays below 30 °C.'],
  ['Taking a cell out','Isolate the fan at the substation and close the riser valve. Tell every area on cooling water, because supply temperature rises by 1 to 2 °C.'],
  ['Biocide','Shock dose once a week. Keep the total bacterial count below 10,000 per mL.']],
 'ERP-12':[['First minute','Sound the gas alarm. Stop all hot work and ship loading. Close XV-1207.'],
  ['Muster','Move crosswind, then upwind, to muster point C at the control room. Never cross a visible cloud.'],
  ['Isolate','Stop K-1202A and K-1202B, close XV-1211, and stop P-1204A and P-1204B.']],
 'IR-26-118':[['Result','Two tubes in pass 2 are above the 705 °C limit.'],
  ['Reading the pictures','The hot band sits 2 m above the floor, opposite burner 4. It fits internal coke, not flame impingement.'],
  ['Recommendation','Cap firing at 90 % of design, survey every day, and replace both tubes at the March turnaround.']],
 'WEEKLY-OPS':[['Production','Propylene 8,640 t, 98 % of plan.'],
  ['BOG and flare','K-1202A ran all week without a standby. Flaring 0.6 h.'],
  ['Storage','Propane receipt stopped twice when LSHH-1401 closed XV-1404.'],
  ['Utilities','One cooling tower cell is out for a fan gearbox. Supply temperature is 1.5 °C higher.'],
  ['Next week','E-1203 cleaning, one propylene cargo at Berth 2, and the HAZOP revalidation of node 12-03.']],
 'SHIFT-LOG':[['Night shift','K-1202A fully loaded, PT-1213 at most 15.2 barg. TK-1201 at 62 %. LSHH-1004 float stuck at the 02:10 function check, so BYP-0412 was requested.'],
  ['Evening shift','Propane receipt into TK-1401 stopped twice by LSHH-1401. LT-1401 read 71 % both times.'],
  ['Morning shift, yesterday','Infrared survey on F-1001. Scaffold up beside P-1102A. SC-1290 sample cooler found with its water valve fully open.']],
 'VEN-K1202':[['Inspection','Inspect suction and discharge valves every 4,000 running hours. Replace plates and springs at 8,000 hours.'],
  ['Reading the symptoms','High second-stage discharge temperature at normal pressure points to a leaking valve. High discharge pressure at a normal temperature rise points downstream: look at the condenser and its cooling water.'],
  ['Fitting','Tighten valve covers in a cross pattern to 340 Nm.']],
 'CE-12':[['Trips','PSHH-1206, 2 out of 3, at 200 mbarg opens XV-1214 and closes XV-1207 (SIF-12-02).\nLSHH-1208 at 86 % closes XV-1207 (SIF-12-01).\nPSHH-1213 at 20.0 barg stops K-1202A and K-1202B (RIF-12-01).\nTSHH-1215 stops K-1202A and K-1202B (RIF-12-02).\nVSHH-1204A or VSHH-1204B stops that loading pump (RIF-12-03).\nMLA-1210 emergency release stops P-1204A and P-1204B.']],
 'ALM-SITE':[['Area 10','TSHH-1001 trip 655 °C. LAH-1004 alarm 60 %. LSHH-1004 trip 75 %. PT-1003 low alarm 0.25 barg.'],
  ['Area 11','PT-1103 low alarm 6.2 barg. FT-1102 low alarm 7,500 m³/h. LSHH-1104 trip 70 %.'],
  ['Area 12','PAH-1213 alarm 19.3 barg. PSHH-1213 trip 20.0 barg. LAH-1208 alarm 82 %. LSHH-1208 trip 86 %. PSHH-1206 trip 200 mbarg. FT-1203 has no alarm configured.'],
  ['Area 14','LAH-1401 alarm 85 %. LSHH-1401 trip 90 %.']],
 'TA-SCOPE':[['Area 10','F-1001: replace two radiant tubes in pass 2 and decoke.\nR-1002: change the catalyst.\nT-1005: inspect trays 40 to 60.'],
  ['Area 12','PSV-1205B: bench test.\nE-1203: eddy current on 20 % of the tubes.\nK-1202B: return-to-service checks.'],
  ['Asked for, not in scope','A low-flow alarm on FT-1203, from the 2023 RCA.']],
 'MIN-CW':[['Discussion','Utilities: header flow at the tower is steady at 8,200 m³/h, so the drop at E-1203 is local.\nLaboratory: SC-1290 runs with its valve fully open because no flow was ever set.'],
  ['Actions','Process: size an orifice for the branch (MOC-2026-058).\nLaboratory: throttle SC-1290 to 3 m³/h until the orifice is fitted.\nMaintenance: propose a cleaning window for E-1203.']],
 'MOC-2026-058':[['Change','Limit SC-1290 to 3 m³/h with an orifice plate, so that flow returns to E-1203.'],
  ['Waiting for','Process engineer: the orifice size, and a check on every other user of the header.']],
 'MOC-2025-112':[['Change','Connect the SC-1290 sample cooler package to cooling water header 12-CW-0310. Design draw 7.5 m³/h.'],
  ['Why','The laboratory needs a continuous cooled sample of the propylene rundown.'],
  ['Impact assessment','Hydraulics checked at SC-1290 only. No other user of the header is named.']],
 'MOC-2023-047':[['Change','Replace the manual valve HV-1211 with an actuated valve, XV-1211, on the BOG suction line.'],
  ['Why','To isolate the compressors from the control room in an emergency.'],
  ['Documents to update','12-PID-004, the cause and effect chart, and SOP-12-014.']],
 'RCA-2023-031':[['What happened','K-1202A tripped four times between 8 Aug and 14 Sep 2023 on PSHH-1213, each time while a carrier was loading. K-1202B started each time.'],
  ['Cause','Discharge pressure follows the condensing temperature in E-1203. The cooling-water side was fouled with a soft biological deposit, and flow was at the low end of its range. Heat transfer had fallen to about 480 W/m²K, against 837 when clean.'],
  ['Why it was not caught','Nobody trended heat transfer, and FT-1203 had no low-flow alarm.']],
 'RCA-2025-007':[['What happened','P-1204A stopped on high vibration. The drive-end bearing had failed.'],
  ['Cause','Water in the lube oil, drawn in through a damaged breather.'],
  ['Actions','Fit desiccant breathers on both pumps. Sample the oil every quarter.']],
 'RBI-E1203-TS':[['Basis','Copper-nickel tubes in treated cooling water. At low velocity deposits settle, and corrosion starts under them.'],
  ['Integrity operating windows','Keep cooling water flow at or above 38 m³/h, which holds tube velocity near 1.0 m/s. Keep the return at or below 45 °C. Time outside either window shortens the inspection interval.']],
 'RA-26-044':[['Scope','Run the BOG system on K-1202A alone while K-1202B waits for valves.'],
  ['Controls','Ship loading at or below 800 m³/h. PSV-1205B bench test before 30 Sep. Check E-1203 cooling water flow every day.']],
 'RA-24-012':[['Plan','E-1203 out of service for 30 hours. BOG to flare through PV-1206, about 13 t. No carrier at berth during the work.']],
 'XLS-HXMON':[['Monthly check','E-1203: overall U of 572, 566 and 560 W/m²K in the last three months. Clean value 837.\nE-1006: overall U of 910 W/m²K, steady.']],
 'RIS-2023-12':[['Scope','Trips that protect Area 12 machines from damage: high discharge pressure, high discharge temperature and high vibration. Each has an assumed demand rate, a target PFD and a proof-test interval.']]
};
Object.entries(SEC).forEach(([id, ss]) => { const x = RECS.find(q => q.id === id); if (x) x.sec = ss.map(([h, t]) => [h, shT(t)]); });
Object.entries(META).forEach(([id, [fmt, pg]]) => { const x = RECS.find(q => q.id === id); if (x) { x.fmt = fmt; x.pg = pg; } });
RECS.forEach(x => REC[x.id] = x);

/* ------------------------------------------------------------ time helpers for the mailbox and the calendar */
const HOUR = 36e5, NOW0 = Date.now();
const D0 = new Date(NOWD.getFullYear(), NOWD.getMonth(), NOWD.getDate()).getTime();             // local midnight today
const at = (day, h, m = 0) => { const d = new Date(D0); d.setDate(d.getDate() + day); d.setHours(h, m, 0, 0); return d.getTime(); };
const wday = n => { let k = 0, d = 0; while (k < n) { d++; const w = new Date(at(d, 12)).getDay(); if (w !== 5 && w !== 6) k++; } return d; };   // n working days on, Sunday to Thursday
const DOW = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const dowOf = t => DOW[new Date(t).getDay()];
const fH = t => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const fL = t => { const d = new Date(t); return `${d.getDate()} ${MON[d.getMonth()]}`; };                       // local date
const dayWord = t => { const k = Math.round((new Date(new Date(t).getFullYear(), new Date(t).getMonth(), new Date(t).getDate()).getTime() - D0) / DAY); return k === 0 ? 'today' : k === 1 ? 'tomorrow' : k === -1 ? 'yesterday' : k > 1 && k < 7 ? dowOf(t) : fL(t); };

/* ------------------------------------------------------------ calendar: my meetings, and what the plant is doing
   takes = equipment or functions the window removes; needs = what it depends on; hot = ignition source beside this equipment */
const CLEAN0 = at(4, 6), SHIP0 = at(5, 6), RECPT0 = NOW0 + 2 * HOUR;
let EVENTS = [
  {id:'EV-01', lane:'me', t:'Morning production meeting', s:at(0, 7, 30), e:at(0, 8, 0), where:'Control room', who:'Omar, Khalid, Layla', tags:[]},
  {id:'EV-02', lane:'me', t:'Change review board: orifice on the SC-1290 branch', s:at(0, 10, 0), e:at(0, 11, 0), where:'Meeting room 2', who:'Noura, Layla', tags:['SC-1290','E-1203'], ref:'MOC-2026-058'},
  {id:'EV-03', lane:'me', t:'Call with Kestrel: K-1202B valve delivery', s:at(0, 13, 30), e:at(0, 14, 0), where:'Teams', who:'Anand, Kestrel Compression', tags:['K-1202B'], ref:'ORD-K1202B'},
  {id:'EV-04', lane:'me', t:'F-1001 tube review with inspection', s:at(wday(1), 8, 30), e:at(wday(1), 9, 30), where:'Inspection office', who:'Yusuf', tags:['F-1001'], ref:'IR-26-118'},
  {id:'EV-05', lane:'me', t:'HAZOP revalidation, node 12-03', s:at(wday(2), 9, 0), e:at(wday(2), 12, 0), where:'Training room', who:'Noura, Omar, Anand', tags:['TK-1201','K-1202A'], ref:'PHA-12-03-01'},
  {id:'EV-06', lane:'me', t:'Safety walk, Area 14', s:at(wday(3), 9, 0), e:at(wday(3), 10, 0), where:'Area 14', who:'Omar', tags:['TK-1401']},
  {id:'EV-10', lane:'plant', t:'Propane receipt into TK-1401', s:RECPT0, e:RECPT0 + 10 * HOUR, tags:['TK-1401'], needs:['TK-1401','LT-1401','SIF-14-01','XV-1404'], ref:'SOP-14-006', short:'The propane receipt'},
  {id:'EV-11', lane:'plant', t:'E-1203 cooling-water side cleaning, 30 h', s:CLEAN0, e:CLEAN0 + 30 * HOUR, tags:['E-1203'], takes:['E-1203'], ref:'SOP-12-030', short:'E-1203 cleaning', plan:'Pencilled in, waiting for RA-0235'},
  {id:'EV-12', lane:'plant', t:'Carrier at Berth 2, about 3,500 t of propylene', s:SHIP0, e:SHIP0 + 12 * HOUR, tags:['MLA-1210','TK-1201'], needs:['MLA-1210','TK-1201','P-1204B','K-1202A','E-1203'], ref:'LOAD-26-50', short:'Ship loading'},
  {id:'EV-13', lane:'plant', t:'SIF-12-01 proof test', s:at(6, 9), e:at(6, 13), tags:['LSHH-1208'], takes:['SIF-12-01','LSHH-1208'], ref:'SAP-MP3202', short:'The SIF-12-01 proof test'}
];

/* ------------------------------------------------------------ mailbox. No tags are filed by hand: OnePlant finds them in the text. */
const PEOPLE = {khalid:['Khalid','Maintenance planning'], reem:['Reem','Marine terminal'], faisal:['Faisal','Instrumentation'], yusuf:['Yusuf','Inspection'], omar:['Omar','Shift supervisor'], noura:['Noura','Process safety'], anand:['Anand','Rotating equipment'], layla:['Layla','Utilities'], lab:['Laboratory','LIMS'], pi:['PI notifications','Automatic'], sap:['SAP PM','Automatic'], kestrel:['Kestrel Compression','Supplier'], permit:['Permit office','HSE']};
const HAZ = EVENTS.find(e => e.id === 'EV-05').s;
let MAIL = [
  {id:'M-01', p:'khalid', t:NOW0 - .7 * HOUR, s:'E-1203 cleaning: can we fix the dates?', need:1, un:1, att:['RA-24-012','SAP-WO40061234'],
   b:`Morning,\n\nThe hydrojet crew is free, so I have pencilled in the E-1203 cooling-water side cleaning for ${dowOf(CLEAN0)} at 06:00. It takes about 30 hours with both channel covers off.\n\nTwo things I need from you: RA-0235 approved, and your word that BOG can go to flare for that long. If we miss this window, the next one is four weeks out.\n\nKhalid`},
  {id:'M-02', p:'reem', t:NOW0 - 1.3 * HOUR, s:'Berth 2: carrier ETA and loading rate', need:1, un:1, att:['NOM-26-50'],
   b:`Hello,\n\nThe next propylene carrier is due at Berth 2 on ${dowOf(SHIP0)} at 06:00 for about 3,500 t. The master asks to load at 1,000 m³/h through MLA-1210.\n\nWhat rate can we promise with K-1202B still out? I have to answer the agent today.\n\nReem`},
  {id:'M-03', p:'faisal', t:NOW0 - 1.9 * HOUR, s:'LSHH-1401 radar: I need tonight’s receipt', need:1, un:1, att:[],
   b:`Two spurious high-high trips closed XV-1404 this week. I can only see the fault while TK-1401 is filling, so I asked for BYP-0415 from ${fH(NOW0 + HOUR)}.\n\nLT-1401 reads normally. The area manager and process safety still have to sign.\n\nFaisal`},
  {id:'M-04', p:'yusuf', t:NOW0 - 3.1 * HOUR, s:'F-1001 infrared survey: two tubes over the limit', need:0, un:1, att:['IR-26-118'],
   b:`Yesterday’s survey is attached. TMT-07 reads 712 °C and TMT-08 reads 709 °C, against a limit of 705 °C. The rest of pass 2 is below 690 °C.\n\nI can support running F-1001 to the March turnaround with firing capped at 90 % and a survey every day. HSE and the plant manager still have to approve RA-0238.\n\nYusuf`},
  {id:'M-05', p:'omar', t:NOW0 - 2.6 * HOUR, s:'LSHH-1004 float: back before handover', need:0, un:0, att:[],
   b:`The spare float is on site and the technician has started. K-1003 manual trip is manned while BYP-0412 is in force.\n\nI want LSHH-1004 tested and reinstated before the next shift takes over.\n\nOmar`},
  {id:'M-06', p:'noura', t:NOW0 - 20 * HOUR, s:'HAZOP node 12-03: what changed since the last study?', need:1, un:0, att:['PHA-12-03-01'],
   b:`Before ${dowOf(HAZ)}’s session I need the changes on the TK-1201 node since the last study: MOCs, trips, bypasses, and anything out of service, including K-1202B.\n\nCan you send the list the day before?\n\nNoura`},
  {id:'M-07', p:'anand', t:NOW0 - 22 * HOUR, s:'K-1202A: the machine is healthy', need:0, un:0, att:['VEN-K1202'],
   b:`Valve temperatures, rod load and vibration on K-1202A have been normal since the last trip. It stops because the discharge header reaches 20 barg on PT-1213, so I would look downstream of the machine, at E-1203.\n\nAnand`},
  {id:'M-08', p:'pi', t:NOW0 - 9 * HOUR, s:'12FI1203.PV low for 24 hours', need:0, un:0, att:[], auto:1,
   b:`Cooling water flow to E-1203 averaged ${num(mean(S.cwflow.slice(-1)), 1)} m³/h over the last 24 hours. Integrity window minimum: 38 m³/h.`},
  {id:'M-09', p:'sap', t:NOW0 - 26 * HOUR, s:'Overdue: PSV-1205B bench test', need:0, un:0, att:['SAP-MP3105','XLS-DR-26-019'], auto:1,
   b:shT('Maintenance plan 3105, PSV-1205B bench test, was due on 20 May 2026. The deferral DR-26-019 ended on 30 Sep 2026.')},
  {id:'M-10', p:'kestrel', t:NOW0 - 46 * HOUR, s:'K-1202B valve assemblies: shipping date', need:0, un:0, att:['ORD-K1202B'],
   b:shT('Second-stage valve assemblies and packing rings for K-1202B pass final inspection next week and ship on 12 Jan 2027. We expect them at site on 20 Jan 2027.')},
  {id:'M-11', p:'layla', t:NOW0 - 28 * HOUR, s:`Cooling tower cell back on ${dowOf(at(3, 9))}`, need:0, un:0, att:[],
   b:`The fan gearbox for CT-1101 has arrived. Until the cell is back, supply temperature at the header runs about 1.5 °C higher.\n\nHeader flow on FT-1102 is steady, so whatever is wrong at E-1203 is on your side of the header.\n\nLayla`},
  {id:'M-12', p:'lab', t:NOW0 - 24 * HOUR, s:'Propylene certificate, TK-1201', need:0, un:0, att:['LAB-26-3381'], auto:1, b:'TK-1201 sample passed: 99.62 mol % propylene, polymer grade.'},
  {id:'M-13', p:'permit', t:NOW0 - 7 * HOUR, s:'Hot work beside TK-1401 stays open', need:0, un:0, att:[],
   b:'The hot work permit on the pipe rack beside TK-1401 (RA-0233) runs through the week. Gas tests every 2 hours.'}
];
MAIL.forEach(m => { m.from = PEOPLE[m.p][0]; m.role = PEOPLE[m.p][1]; });
