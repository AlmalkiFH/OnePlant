/* OnePlant · mail: a demo mailbox read beside the plant it is about */
let MSEL = null;
const mline = t => String(t || '').replace(/\s+/g, ' ').trim();
const mailRow = m => `<li><button class="mr${MSEL === m.id ? ' on' : ''}${m.un ? ' un' : ''}" data-m="${esc(m.id)}"><span class="l1"><b>${esc(m.from)}</b><time>${whenOf(m.t)}</time></span><span class="su">${esc(m.s)}</span><span class="pv">${esc(mline(m.b).slice(0, 120))}</span>${m.tags.length ? `<span class="tgs">${m.tags.slice(0, 3).map(t => `<i class="tn">${esc(t)}</i>`).join('')}</span>` : ''}</button></li>`;
function vMail() {
  const ask = MAIL.filter(m => m.need && !m.done), rest = MAIL.filter(m => !(m.need && !m.done)).sort((a, b) => b.t - a.t);
  if (!MSEL && innerWidth >= 900) MSEL = (ask[0] || rest[0]).id;
  main.innerHTML = `<div class="mail${MSEL ? ' reading' : ''}"><section class="ml" aria-label="Messages"><header class="ph"><h1>Mail</h1></header>
    <div id="mlist">${ask.length ? `<h2>Needs a reply</h2><ul>${ask.map(mailRow).join('')}</ul>` : ''}<h2>${ask.length ? 'Everything else' : 'All messages'}</h2><ul>${rest.map(mailRow).join('')}</ul></div></section>
   <section class="mv" id="mv" aria-label="Message"></section></div>`;
  $('.ml').onclick = e => { const m = e.target.closest('[data-m]'); if (m) { MSEL = m.dataset.m; vMail(); if (innerWidth < 900) toTop(); } };
  readMail();
}
/* what the plant says about the equipment named in a message */
function factsFor(tags, max = 3) {
  const seen = new Set(), out = []; tags.map(t => [t, anchor(t)]).forEach(([t, a]) => { if (seen.has(a) || out.length >= max) return; seen.add(a); out.push([t, a]); });
  return out.map(([t, a]) => { const n = N.get(a) || N.get(t), k = seriesOf(t)[0] || seriesOf(a)[0], g = needs().find(x => x.tag === a), rk = riskWord(a), st = n.st && !/in service/i.test(n.st) ? n.st + (n.since ? ' since ' + fL(dt(n.since)) : '') : '';
    return `<li><button data-node="${esc(a)}">${photo(a, 40)}<span class="tx"><i class="tn">${esc(a)}</i><small>${esc(n.name || TYPE[n.type])}</small>${st ? `<b>${esc(st)}</b>` : ''}${k ? `<span>${esc(SER[k].n)} ${nowOf(k)}</span>` : ''}${g ? `<span class="late">${nbs(cap(g.head.say))}</span>` : ''}</span>${rk ? CHIP(rk) : ''}</button></li>`; }).join('');
}
/* for a reply without Claude: the questions in the message, each answered from the records */
function replyFacts(m) {
  const mw = new Set(words(m.s + ' ' + m.b).filter(w => !STOP.has(w))), qs = lines(m.b).filter(l => /\?$/.test(l)), out = [], seen = new Set();
  const push = (t, id) => { const k = t + id; if (!seen.has(k)) { seen.add(k); out.push([t, id]); } };
  clashes().filter(c => m.tags.some(t => anchor(t) === c.tag || [...(c.a.tags || []), ...(c.b.tags || [])].includes(t))).slice(0, 2).forEach(c => push(cap(dot(c.say)), c.a.id));
  REG.filter(e => isOpen(e) && m.tags.some(t => anchor(t) === anchor(e.tag))).slice(0, 4).forEach(e => { const miss = e.required.filter(r => !e.approvals.some(a => a.role === r)); if (miss.length) push(`${e.id} still needs ${miss.join(', ')}.`, e.id); (e.extra || []).filter(x => /\d/.test(x) && words(x).some(w => w.length > 3 && !/\d/.test(w) && mw.has(w))).forEach(x => push(dot(x), e.id)); });
  qs.concat(qs.length ? [] : [m.s]).forEach(q => { const r = search(q + ' ' + m.tags.join(' ')); const a = answerLocal(q, {...r, hits:r.hits.filter(h => h.id !== m.id)}); if (a && a.how === 'passages') a.text.split('\n').slice(0, 2).forEach(l => { const z = l.match(/^(.*) \[([^\]]+)\]$/); if (z) push(z[1], z[2]); }); });
  return out.slice(0, 6);
}
function readMail() {
  const el = $('#mv'), m = MAIL.find(x => x.id === MSEL); if (!m) { el.innerHTML = '<p class="empty big">Choose a message to read it beside the equipment it is about.</p>'; return; }
  m.un = 0; const tags = m.tags.filter(t => N.has(t));
  el.innerHTML = `<button class="bk" data-mback>${IC('back', 18)}All messages</button><h2 class="su">${esc(m.s)}</h2><p class="by"><b>${esc(m.from)}</b> ${esc(m.role)}<time>${fT(m.t)}</time></p>
   <div class="bodyt">${m.b.split(/\n{2,}/).map(p => `<p>${linkify(p).replace(/\n/g, '<br>')}</p>`).join('')}</div>
   ${m.att.length ? `<ul class="att">${m.att.map(id => `<li><button data-any="${esc(id)}">${IC('clip', 19)}<span>${esc(titleOf(id))}</span></button></li>`).join('')}</ul>` : ''}
   <div class="acts">${m.auto ? '' : `<button class="btn pri" data-reply>Draft a reply</button>`}<button class="btn" data-evfrom="${esc(m.id)}">Add to schedule</button>${tags.find(t => PLOTI[t]) ? `<button class="btn" data-ra="${esc(tags.find(t => PLOTI[t]))}">New risk assessment</button>` : ''}${m.need ? `<button class="btn" data-mdone>${m.done ? 'Mark as waiting' : 'Mark as done'}</button>` : ''}</div>
   <div id="rp"></div>
   ${tags.length ? `<h3>On the plant right now</h3><ul class="facts">${factsFor(tags)}</ul>` : ''}`;
  el.onclick = e => { if (e.target.closest('[data-mback]')) { MSEL = null; vMail(); } if (e.target.closest('[data-mdone]')) { m.done = !m.done; vMail(); badges(); } if (e.target.closest('[data-reply]')) draftReply({from:m.from, subject:m.s, body:m.b, tags:m.tags, id:m.id}, $('#rp')); };
}
async function draftReply(m, el) {
  const facts = () => replyFacts({s:m.subject, b:m.body, tags:m.tags, id:m.id}), src = l => `<ul class="fl">${l.map(([t, id]) => `<li>${esc(t)} <button class="rl" data-any="${esc(id)}">${esc(id)}</button></li>`).join('')}</ul>`;
  const show = (txt, busy, note, list) => { el.innerHTML = `<div class="reply"><label for="rpt">Your reply to ${esc(m.from)}</label><textarea id="rpt" rows="${Math.max(6, Math.min(16, txt.split('\n').length + Math.ceil(txt.length / 70)))}"${busy ? ' readonly' : ''}>${esc(txt)}</textarea><div class="acts"><button class="btn pri" data-copy${busy ? ' disabled' : ''}>Copy the reply</button><span class="muted">${esc(note)}</span></div>${list && list.length ? `<h4>Where it comes from</h4>${src(list)}` : ''}</div>`;
    $('[data-copy]', el).onclick = async ev => { try { await navigator.clipboard.writeText($('#rpt').value); ev.target.textContent = 'Copied'; } catch (x) { $('#rpt').select(); ev.target.textContent = 'Selected, now copy'; } }; };
  const f = facts(), plain = `Hello ${m.from},\n\n${f.length ? f.map(([t]) => t).join('\n') : ''}\n\n`;
  if (!SAMPLE) { show(plain, false, f.length ? 'The facts are from the records. Put them in your own words.' : 'Nothing in the records answers this yet.', f); el.scrollIntoView({block:'nearest'}); return; }
  show('', true, 'Writing…'); const r = search(m.subject + ' ' + m.body.slice(0, 400) + ' ' + m.tags.join(' '));
  try { const res = await SAMPLE(`You write a reply for a process and operations engineer. Use ONLY the material below. Write in the language of the message, in plain and friendly words, at most 110 words. Answer each question in the message first. Give the numbers. If something is not in the material or is the engineer’s own decision, write a short blank like "(your decision)". Do not invent approvals. End with "Regards,". After each fact put the id of its source in square brackets.\n\n${askContext(m.subject, {...r, tags:m.tags})}\n\nFACTS CHECKED\n${f.map(([t, id]) => `${t} [${id}]`).join('\n')}\n\nMESSAGE from ${m.from}, subject “${m.subject}”:\n${m.body}`, {onText:({text}) => { const t = $('#rpt'); if (t) t.value = text.replace(/\s*\[[^\]]{2,60}\]/g, ''); }});
    const ids = [...new Set([...res.text.matchAll(/\[([^\]]{2,60})\]/g)].flatMap(z => z[1].split(/\s*[,;]\s*/)))].filter(id => REC[id] || N.has(id) || REG.some(e => e.id === id) || EVENTS.some(v => v.id === id) || MAIL.some(q => q.id === id));
    show(res.text.replace(/\s*\[[^\]]{2,60}\]/g, ''), false, 'Written by Claude from the records. Read it before you send it.', ids.map(id => [titleOf(id), id])); }
  catch (e) { if (e && e.code === 'not_granted') SAMPLE = null; show(plain, false, failText(e), f); }
}

