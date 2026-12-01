/* Datadeling og udviklerportal – konceptforslag til Ejendomsøkonomi.
   Kommunens side (#/ejendomme/deling): hvilke datasamlinger der deles, anmodninger fra partnere, partnere med adgang og adgangslog.
   Partnerens side (#/udvikler): katalog, sandkasse med svar bygget af demodata, egne applikationer, priser og vilkår.
   Tilstand ligger i E (share, req, app, apiLog, dev) og gemmes sammen med resten af Ejendomsøkonomi ('pk-ejd').
   Indlæses efter ejendom.js og før app.js. */

const dset = id => DATASETS.find(d => d.id === id);
const shareLvl = id => { const d = dset(id); return d.lock ? 'lock' : E.share[id] || d.lvl; };
const lvlTag = id => { const l = shareLvl(id); return l === 'lock' ? '<span class="tag t-grey">Kan ikke deles</span>' : `<span class="tag ${SHARE_LVL[l][1]}">${SHARE_LVL[l][0]}</span>`; };
const pLogo = p => extLogo({ logo: p.logo, color: p.color, name: p.app });
const n0 = v => nf(v, 0);

/* alle partnere set fra kommunen – udviklerportalens partner kommer med, når den har anmodet om adgang */
function partners() {
  const list = PARTNERS.map(p => ({ ...p }));
  if (E.app) list.push({ id: 'dev', n: DEV.partner, app: DEV.app, logo: DEV.logo, color: DEV.color, desc: DEV.desc, model: DEV.model, ai: DEV.ai,
    data: E.app.ds, purpose: E.app.purpose, status: 'anmodet', since: E.app.at, kommuner: 0, rev: 0, calls: E.apiLog.filter(l => l.ok).length });
  return list;
}
/* pending · ok · nej (afvist) · revoked (adgang trukket tilbage) */
const pState = p => { const r = E.req[p.id]; return r ? r.st : p.status === 'aktiv' ? 'ok' : 'pending'; };
const pData = p => { const r = E.req[p.id]; return (r && r.ds) || (p.status === 'aktiv' ? p.data : []); };
/* må udviklerportalens partner hente datasamlingen hos Vestby? ok · kraever (godkendelse) · luk */
function apiAccess(id) {
  const l = shareLvl(id); if (l === 'aaben') return 'ok'; if (l !== 'partner') return 'luk';
  const p = partners().find(x => x.id === 'dev');
  return p && pState(p) === 'ok' && pData(p).includes(id) ? 'ok' : 'kraever';
}

/* ---------- kommunens side ---------- */
function eShare() {
  const ps = partners(), pend = ps.filter(p => pState(p) === 'pending'), act = ps.filter(p => pState(p) === 'ok'), rest = ps.filter(p => ['nej', 'revoked'].includes(pState(p)));
  const nShared = DATASETS.filter(d => !d.lock && shareLvl(d.id) !== 'luk').length;
  const calls = act.reduce((a, p) => a + p.calls, 0) + (DATASETS.some(d => shareLvl(d.id) === 'aaben') ? API_OPEN_CALLS : 0);
  const rev = act.reduce((a, p) => a + (p.rev || 0), 0);
  const log = [...E.apiLog.slice(-5).reverse().map(l => [l.t, DEV.partner, l.ep, l.ok ? l.n : 0, l.ok]), ...API_LOG.map(l => [...l, true])].slice(0, 8);
  return `<div class="wpanel" style="padding:16px 15px"><div class="row" style="justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:flex-start">
      <div style="max-width:760px"><b style="font-size:16px">Del kommunens datasamlinger med partnere</b>
        <div class="sub" style="font-size:14px;margin-top:4px;line-height:1.5">Godkendte virksomheder kan bygge egne applikationer på de data, Ejendomsøkonomi samler – via Visma Public Data. Vestby Kommune bestemmer, hvad der deles og med hvem. Der deles aldrig personoplysninger.</div></div>
      <button class="btn btn-o" onclick="go('#/udvikler')">Se udviklerportalen</button></div>
    <div class="ekpi" style="margin-top:14px">${[['Delte datasamlinger', `${nShared} af ${DATASETS.length}`, `${DATASETS.filter(d => d.lock).length} kan ikke deles pga. licens`],
      ['Partnere med adgang', act.length, pend.length ? `${pend.length} ${pend.length === 1 ? 'anmodning venter' : 'anmodninger venter'}` : 'Ingen anmodninger venter'],
      ['API-kald, 30 dage', n0(calls), 'Partnere og åbne data'], ['Kommunens andel 2026', n0(rev) + ' kr.', '20 % af licensindtægten · modregnes i Prepare-aftalen']]
      .map(k => `<div><span class="sub">${k[0]}</span><b>${k[1]}</b><small>${k[2]}</small></div>`).join('')}</div></div>
  ${pend.length ? `<div class="wpanel" style="margin-top:14px"><div class="wsec"><h5>Anmodninger <span class="tag t-amber">${pend.length}</span></h5>${pend.map(reqCard).join('')}</div></div>` : ''}
  <div class="wpanel" style="margin-top:14px"><div class="wsec"><h5>Datasamlinger</h5>
    <p class="sub" style="margin:-10px 0 14px;font-size:14px">Åbne data kan hentes af alle. Godkendte partnere får kun adgang til de datasamlinger, du godkender for den enkelte partner.</p>
    ${DATASETS.map(d => shareRow(d, act)).join('')}</div></div>
  <div class="wpanel" style="margin-top:14px"><div class="wsec"><h5>Partnere og applikationer</h5>
    ${act.length || rest.length ? [...act, ...rest].map(partnerRow).join('') : '<p class="sub">Ingen partnere har adgang endnu.</p>'}</div></div>
  <div class="wpanel" style="margin-top:14px"><div class="wsec"><h5>Adgangslog</h5>
    <div style="overflow:auto"><table class="ctab shlog"><thead><tr><th>Tidspunkt</th><th>Hvem</th><th>Datasamling</th><th class="num">Bygninger</th></tr></thead>
    <tbody>${log.map(l => `<tr><td>${l[0]}</td><td>${l[1]}</td><td><code>${l[2]}</code>${l[4] ? '' : ' <span class="tag t-red">Afvist</span>'}</td><td class="num">${l[3]}</td></tr>`).join('')}</tbody></table></div>
    <p class="sub" style="margin:10px 0 0">Alle kald logges i 5 år. Loggen kan eksporteres til kommunens revision.</p></div></div>`;
}
function shareRow(d, act) {
  const cur = shareLvl(d.id), users = act.filter(p => pData(p).includes(d.id) && cur !== 'luk');
  const ctl = d.lock ? `<span class="tag t-grey">Kan ikke deles</span><div class="sub" style="margin-top:6px">${d.lock}</div>`
    : `<div class="lvlseg" role="group" aria-label="Deling af ${d.n}">${['luk', 'partner', 'aaben'].map(l => { const dis = d.max === 'partner' && l === 'aaben';
      return `<button class="${cur === l ? 'on' : ''}" ${dis ? 'disabled title="Kan højst deles med godkendte partnere"' : ''} onclick="setShare('${d.id}','${l}')">${SHARE_LVL[l][0]}</button>`; }).join('')}</div>
      ${d.max ? '<div class="sub" style="margin-top:6px">Kan højst deles med godkendte partnere</div>' : ''}`;
  return `<div class="shrow ${d.lock ? 'lock' : ''}"><div class="shinfo"><div class="xname"><b>${d.n}</b>${d.ep ? `<code>${d.ep}</code>` : ''}</div>
      <p>${d.desc}</p><div>${d.from.map(id => `<span class="src">${dsName(id)}</span>`).join('')}${users.length ? `<span class="sub"> · Bruges af ${users.map(p => p.app).join(' og ')}</span>` : ''}</div></div>
    <div class="shlvl">${ctl}</div></div>`;
}
function reqCard(p) {
  return `<div class="shreq">${pLogo(p)}<div class="xinfo"><div class="xname"><b>${p.app}</b><span class="sub">fra ${p.n}</span><span class="tag t-amber">Afventer svar</span></div>
      <p>"${p.purpose}"</p><div class="sub">Ønsker adgang til: ${p.data.map(id => `${dset(id).n} ${lvlTag(id)}`).join(' &nbsp; ')}</div>
      <div class="sub" style="margin-top:4px">Forretningsmodel: ${p.model} · Modtaget ${p.since}</div></div>
    <div class="xacts"><button class="btn btn-o" onclick="reqDecide('${p.id}','nej')">Afvis</button><button class="btn btn-p" onclick="reqOpen('${p.id}')">Behandl</button></div></div>`;
}
function partnerRow(p) {
  const st = pState(p), cur = pData(p);
  const tag = st === 'ok' ? '<span class="tag t-green">Har adgang</span>' : st === 'nej' ? '<span class="tag t-grey">Afvist</span>' : '<span class="tag t-red">Adgang trukket tilbage</span>';
  const chips = cur.map(id => shareLvl(id) === 'luk' ? `<span class="src off" title="Datasamlingen er lukket">${dset(id).n} · lukket</span>` : `<span class="src">${dset(id).n}</span>`).join('');
  const act = st === 'ok' ? `<button class="btn btn-o" onclick="reqDecide('${p.id}','revoked')">Træk adgang tilbage</button>`
    : st === 'revoked' ? `<button class="btn btn-o" onclick="reqDecide('${p.id}','ok')">Giv adgang igen</button>` : `<button class="btn btn-o" onclick="delete E.req['${p.id}'];render()">Fortryd afvisning</button>`;
  return `<div class="shreq ${st !== 'ok' ? 'off' : ''}">${pLogo(p)}<div class="xinfo"><div class="xname"><b>${p.app}</b><span class="sub">fra ${p.n}</span>${tag}</div>
      <p>${p.desc}</p><div>${chips}</div>
      <div class="sub" style="margin-top:4px">${st === 'ok' ? `${n0(p.calls)} kald de seneste 30 dage · ` : ''}${p.kommuner ? `Bruges i ${p.kommuner} kommuner · ` : ''}Siden ${p.since}</div></div>
    <div class="xacts">${act}</div></div>`;
}
function setShare(id, l) {
  const d = dset(id), lost = l === 'luk' ? partners().filter(p => pState(p) === 'ok' && pData(p).includes(id)) : [];
  E.share[id] = l; render();
  toast(l === 'luk' ? `${d.n} er lukket${lost.length ? ' – ' + lost.map(p => p.n).join(' og ') + ' mister adgang' : ''}` : `${d.n} deles nu ${l === 'aaben' ? 'som åbne data' : 'med godkendte partnere'}`);
}
function reqOpen(id) {
  const p = partners().find(x => x.id === id);
  S.modal = { req: id, ds: p.data.filter(d => shareLvl(d) === 'partner') }; render();
}
function reqModal() {
  const m = S.modal, p = partners().find(x => x.id === m.req);
  const rows = p.data.map(id => { const d = dset(id), l = shareLvl(id), can = l === 'partner';
    const note = l === 'aaben' ? 'Åbne data – kræver ikke godkendelse' : l === 'luk' ? `Lukket for partnere. <a onclick="setShare('${id}','partner');S.modal.ds.push('${id}');render()">Åbn for godkendte partnere</a>` : d.desc;
    return `<label class="xchk"><input type="checkbox" ${m.ds.includes(id) ? 'checked' : ''} ${can ? '' : 'disabled'} onchange="extPick('ds','${id}',this.checked)"><span><b>${d.n}</b> ${lvlTag(id)}<br><span class="sub">${note}</span></span></label>`; }).join('');
  return `<div class="modal" onclick="if(event.target===this){S.modal=null;render()}"><div class="box xmodal">
    <div class="mh">${pLogo(p)}<span style="margin-left:12px">Anmodning fra ${p.n}</span><button onclick="S.modal=null;render()" aria-label="Luk">×</button></div>
    <div class="mb"><p style="margin-top:0"><b>${p.app}</b> – ${p.desc}</p>
      <div class="xstep"><h5>Formål</h5><p style="margin:0">"${p.purpose}"</p><div class="sub">Forretningsmodel: ${p.model}</div></div>
      ${p.ai ? `<div class="aibox" style="margin:14px 0"><div class="spark">✦ AI-vurdering</div><p style="margin:6px 0">${p.ai[0]}</p>${srcs(p.ai[1])}</div>` : ''}
      <div class="xstep"><h5>Hvilke datasamlinger må ${p.app} bruge?</h5>${rows}</div>
      <p class="sub" style="margin:0">Partneren kan kun hente data for Vestby Kommune, og du kan til enhver tid trække adgangen tilbage.</p>
      <div class="row" style="margin-top:18px;gap:10px;justify-content:flex-end;flex-wrap:wrap"><button class="btn btn-o" onclick="S.modal=null;render()">Annullér</button>
        <button class="btn btn-o" onclick="reqDecide('${p.id}','nej')">Afvis</button>
        <button class="btn btn-p" ${m.ds.length ? '' : 'disabled'} onclick="reqDecide('${p.id}','ok',S.modal.ds)">Godkend ${m.ds.length === p.data.length ? '' : 'valgte'}</button></div></div></div></div>`;
}
function reqDecide(id, st, ds) {
  const p = partners().find(x => x.id === id), prev = E.req[id];
  E.req[id] = { st, ds: ds || (prev && prev.ds) || pData(p), at: today() };
  S.modal = null; render();
  toast({ ok: `${p.app} har nu adgang til ${E.req[id].ds.map(d => dset(d).n).join(' og ')}`, nej: `Anmodningen fra ${p.n} er afvist`, revoked: `${p.app} har ikke længere adgang til kommunens data` }[st]);
}

/* ---------- partnerapplikationer under Indstillinger ---------- */
function partnerApps() {
  const list = PARTNERS.filter(p => p.status === 'aktiv');
  if (E.app && E.app.pub) list.push({ id: 'dev', n: DEV.partner, app: DEV.app, logo: DEV.logo, color: DEV.color, desc: DEV.desc, data: E.app.ds, isNew: true });
  return list;
}
function partnerCard(p) {
  return `<div class="xcard">${pLogo(p)}<div class="xinfo"><div class="xname"><b>${p.app}</b>${p.isNew ? '<span class="tag t-violet">Ny</span>' : ''}<span class="tag t-grey">Partnerapplikation</span></div>
      <div class="sub">${p.n} · bygget på Visma Public Data</div><p>${p.desc}</p>
      <div class="sub">Bruger: ${(p.data || []).map(id => dset(id).n).join(' · ')}</div></div>
    <div class="xacts"><button class="btn btn-o" onclick="toast('Partnerapplikationer købes direkte hos ${p.n} – ikke en del af konceptet')">Læs mere</button>
      <button class="btn btn-p" onclick="toast('Prøveperiode på ${p.app} – ikke en del af konceptet')">Prøv i 30 dage</button></div></div>`;
}

/* ---------- udviklerportalen (partnerens side) ---------- */
function vDev() {
  const t = E.dev.tab, tabs = [['katalog', 'Katalog'], ['sandkasse', 'Sandkasse'], ['apps', 'Mine applikationer'], ['priser', 'Priser og vilkår']];
  const body = { katalog: devCatalog, sandkasse: devSandbox, apps: devApps, priser: devPrices }[t] || devCatalog;
  return `<div class="devbar"><span>Prototype · Du ser udviklerportalen som den eksterne partner <b>${DEV.partner}</b></span><button onclick="go('#/ejendomme/deling')">← Tilbage til Prepare</button></div>
  <header class="dhead"><div class="dbrand"><span class="dmark">{ }</span><div><small>Visma Public Technologies</small><b>Public Data · Udviklerportal</b></div></div>
    <span class="sp"></span><button class="duser" onclick="toast('Konto og teammedlemmer – ikke en del af konceptet')" aria-label="Logget ind som ${DEV.partner}">${pLogo(DEV)}<span class="dwho"><small>Logget ind som</small><b>${DEV.partner}</b></span></button></header>
  <main class="dmain"><div class="pad">
    <div class="dhero"><div><h1>Byg applikationer på kommunernes data</h1><div class="sub" style="font-size:15px;max-width:640px;line-height:1.5">Bygningsmasse, energi, klimarisiko og scenarier fra kommunernes Ejendomsøkonomi – samlet i ét API. Kommunerne bestemmer selv, hvad de deler.</div></div>
      <div class="dstats">${DEV.stats.map(s => `<div><b>${s[0]}</b><span>${s[1]}</span></div>`).join('')}</div></div>
    <div class="wtabs settabs" style="margin-top:20px">${tabs.map(x => `<button class="${t === x[0] ? 'on' : ''}" onclick="E.dev.tab='${x[0]}';render()">${x[1]}</button>`).join('')}</div>
    ${body()}</div></main>${modal()}`;
}
function devStatusBand() {
  if (!E.app) return '';
  const st = E.req.dev ? E.req.dev.st : 'pending';
  const names = ds => ds.map(d => dset(d).n).join(' og ');
  const txt = { pending: ['t-amber', 'Afventer svar', `Din anmodning til Vestby Kommune om ${names(E.app.ds)} er sendt ${E.app.at}.`],
    ok: ['t-green', 'Godkendt', `Vestby Kommune har godkendt ${DEV.app}: ${names(st === 'ok' ? E.req.dev.ds : [])}.`],
    nej: ['t-grey', 'Afvist', 'Vestby Kommune har afvist anmodningen. Du kan sende en ny med et uddybet formål.'],
    revoked: ['t-red', 'Adgang trukket tilbage', 'Vestby Kommune har trukket adgangen tilbage.'] }[st];
  return `<div class="dband ${st}"><span class="tag ${txt[0]}">${txt[1]}</span><span style="flex:1">${txt[2]}</span>
    ${st === 'pending' ? `<button class="btn btn-o" onclick="go('#/ejendomme/deling')">Skift til kommunens side og svar</button>` : ''}</div>`;
}
function devCatalog() {
  const acc = { ok: ['t-green', 'Adgang'], kraever: ['t-blue', 'Kræver godkendelse'], luk: ['t-grey', 'Deler ikke'] };
  const pend = E.app && !E.req.dev;
  return `${devStatusBand()}<div class="dgrid">${DATASETS.filter(d => !d.lock).map(d => { const a = apiAccess(d.id), asked = pend && E.app.ds.includes(d.id);
    return `<div class="wpanel dcard"><div class="xname"><b style="font-size:16px">${d.n}</b></div><code>GET ${d.ep}</code>
      <p>${d.desc}</p><div class="sub">${d.kommuner} kommuner deler · ${d.rows} · opdateres ${d.freq.toLowerCase()}</div>
      <div class="chips">${d.fields.map(f => `<span class="chip mono">${f}</span>`).join('')}</div>
      <div class="dacc"><span class="sub">Vestby Kommune:</span> <span class="tag ${asked ? 't-amber' : acc[a][0]}">${asked ? 'Anmodet' : acc[a][1]}</span><span class="sp"></span>
        <button class="btn btn-o" onclick="E.dev.ds='${d.id}';E.dev.res=null;E.dev.tab='sandkasse';render()">Prøv i sandkassen</button>
        ${a === 'kraever' && !asked ? `<button class="btn btn-p" onclick="devReqOpen('${d.id}')">Anmod om adgang</button>` : ''}</div></div>`; }).join('')}</div>
    <p class="sub" style="margin-top:14px">Ikke alle data kan deles: prognoser og prisdata, som kommunerne køber hos andre, er ikke med i API'et.</p>`;
}
function devReqOpen(id) {
  const ds = DATASETS.filter(d => apiAccess(d.id) === 'kraever').map(d => d.id);
  S.modal = { devreq: true, ds: E.app && E.req.dev && E.req.dev.st === 'ok' ? [...new Set([...E.req.dev.ds, id])] : [id], purpose: (E.app && E.app.purpose) || DEV.purpose, ok: false, can: ds };
  render();
}
function devReqModal() {
  const m = S.modal;
  const rows = DATASETS.filter(d => !d.lock).map(d => { const l = shareLvl(d.id), can = l === 'partner';
    return `<label class="xchk"><input type="checkbox" ${m.ds.includes(d.id) ? 'checked' : ''} ${can ? '' : 'disabled'} onchange="extPick('ds','${d.id}',this.checked)"><span><b>${d.n}</b><br><span class="sub">${l === 'aaben' ? 'Åbne data – ingen anmodning nødvendig' : l === 'luk' ? 'Vestby Kommune deler ikke denne datasamling' : d.desc}</span></span></label>`; }).join('');
  return `<div class="modal" onclick="if(event.target===this){S.modal=null;render()}"><div class="box xmodal">
    <div class="mh">${pLogo(DEV)}<span style="margin-left:12px">Anmod om adgang</span><button onclick="S.modal=null;render()" aria-label="Luk">×</button></div>
    <div class="mb"><div class="xstep"><h5>Applikation</h5><b>${DEV.app}</b> · ${DEV.partner}<div class="sub">${DEV.desc}</div></div>
      <div class="xstep"><h5>Formål – hvad skal data bruges til?</h5><textarea class="dta" rows="3" oninput="S.modal.purpose=this.value">${esc(m.purpose)}</textarea></div>
      <div class="xstep"><h5>Kommune</h5><div class="chips" style="margin:0"><span class="chip on">Vestby Kommune</span></div><div class="sub" style="margin-top:6px">I prototypen kan du kun anmode Vestby Kommune. Hver kommune svarer selv.</div></div>
      <div class="xstep"><h5>Datasamlinger</h5>${rows}</div>
      <label class="xchk xok"><input type="checkbox" ${m.ok ? 'checked' : ''} onchange="S.modal.ok=this.checked;render()"><span>Vi accepterer Visma Public Data-vilkårene og vil ikke koble data med oplysninger, der kan identificere personer.</span></label>
      <div class="row" style="margin-top:18px;gap:10px;justify-content:flex-end"><button class="btn btn-o" onclick="S.modal=null;render()">Annullér</button>
        <button class="btn btn-p" ${m.ok && m.ds.length && m.purpose.trim() ? '' : 'disabled'} onclick="devReqSend()">Send anmodning</button></div></div></div></div>`;
}
function devReqSend() {
  const m = S.modal;
  E.app = { ds: m.ds, purpose: m.purpose.trim(), at: today(), pub: E.app ? E.app.pub : false };
  delete E.req.dev; S.modal = null; render();
  toast('Anmodningen er sendt til Vestby Kommune');
}

/* sandkasse: svar bygges af demodata og følger kommunens delingsvalg */
const DEV_TYPES = ['Alle', ...new Set(BUILDINGS.map(b => b.type))];
function apiBody(id, q) {
  const a = apiAccess(id), d = dset(id);
  if (a === 'luk') return [403, { fejl: 'ikke_delt', besked: 'Vestby Kommune deler ikke denne datasamling.' }];
  if (a === 'kraever') return [403, { fejl: 'kraever_godkendelse', besked: 'Vestby Kommune skal godkende din applikation, før du kan hente denne datasamling. Anmod om adgang under Katalog.' }];
  const bs = BUILDINGS.filter(b => q.type === 'Alle' || b.type === q.type), r1 = v => Math.round(v * 10) / 10;
  let rows, extra = {};
  if (id === 'bygninger') rows = bs.map(b => ({ id: b.id, navn: b.n, type: b.type, areal_m2: b.m2, opfoert: b.year, stand: STAND[b.stand][1].toLowerCase(), udnyttelse_pct: b.udn }));
  else if (id === 'energi') rows = bs.map(b => ({ id: b.id, navn: b.n, energimaerke: b.energi, kwh_m2_aar: NT('energi')[b.energi], co2_ton_aar: r1(co2Of(b.m2, b.energi)) }));
  else if (id === 'klima') rows = bs.map(b => ({ id: b.id, navn: b.n, skybrudsrisiko: (KLIMARISIKO[b.id] || 'Lav').toLowerCase() }));
  else if (id === 'drift') rows = bs.map(b => ({ id: b.id, navn: b.n, drift_kr_m2: Math.round(b.drift * 1e6 / b.m2), efterslaeb_kr_m2: Math.round(b.eft * 1e6 / b.m2) }));
  else {
    rows = Object.entries(E.sent).flatMap(([cid, s]) => cmpList(ecase(cid)).map(sc => ({ id: 'vestby-' + sc.id, navn: sc.n, type: SCEN_TYPES[sc.type], anlaeg_mio: sc.anlaeg, drift_aendring_pct: sc.eff, co2_aendring_pct: sc.co2, dagsorden: `${meeting(s.m).name}, punkt ${s.n}` })));
    if (!rows.length) extra = { bemaerkning: 'Vestby Kommune har ikke offentliggjort scenarier på en dagsorden endnu.' };
  }
  const src = d.from[0] && E.ds[d.from[0]];
  return [200, { kommune: 'vestby', datasamling: id, licens: shareLvl(id) === 'aaben' ? 'CC BY 4.0 – kildeangivelse påkrævet' : 'Visma Public Data partnervilkår',
    opdateret: src && src.on ? src.sync : today(), antal: rows.length, ...extra, data: rows.slice(0, q.limit), ...(rows.length > q.limit ? { naeste: `${d.ep}?kommune=vestby&side=2` } : {}) }];
}
const devQuery = () => { const d = dset(E.dev.ds); return `${d.ep}?kommune=vestby${d.id !== 'scenarier' && E.dev.type !== 'Alle' ? '&type=' + encodeURIComponent(E.dev.type) : ''}&limit=${E.dev.limit}`; };
function devSend() {
  E.dev.busy = true; render();
  setTimeout(() => {
    const [status, body] = apiBody(E.dev.ds, E.dev);
    E.dev.busy = false; E.dev.res = { status, body, ms: 28 + Math.round(Math.random() * 40), q: devQuery() };
    E.apiLog.push({ t: nowStr(), ep: dset(E.dev.ds).ep, ok: status === 200, n: status === 200 ? body.data.length : 0 }); E.apiLog = E.apiLog.slice(-20);
    render();
  }, 550);
}
/* simpel farvelægning af JSON */
const jsonHtml = o => esc(JSON.stringify(o, null, 2)).replace(/(&quot;[^&]*?&quot;)(\s*:)?|\b(-?\d+(?:\.\d+)?)\b|\b(true|false|null)\b/g,
  (m, s, colon, num, kw) => s ? `<span class="${colon ? 'jk' : 'js'}">${s}</span>${colon || ''}` : num ? `<span class="jn">${num}</span>` : `<span class="jb">${kw}</span>`);
function devSandbox() {
  const d = dset(E.dev.ds), res = E.dev.res, q = devQuery();
  const code = E.dev.code === 'curl' ? `curl -H "Authorization: Bearer $VPD_NOEGLE" \\\n  "$VPD_URL${q}"`
    : `const res = await fetch(\`\${VPD_URL}${q}\`, {\n  headers: { Authorization: \`Bearer \${VPD_NOEGLE}\` }\n});\nconst { data } = await res.json();`;
  return `<div class="dsand"><div class="wpanel"><div class="wsec"><h5>Forespørgsel</h5>
      <div class="eplist">${DATASETS.filter(x => !x.lock).map(x => { const a = apiAccess(x.id); return `<button class="${x.id === d.id ? 'on' : ''}" onclick="E.dev.ds='${x.id}';E.dev.res=null;render()"><code>GET ${x.ep}</code><i class="dot ${a}"></i></button>`; }).join('')}</div>
      <div class="dparams"><label>kommune<select disabled><option>vestby</option></select></label>
        ${d.id !== 'scenarier' ? `<label>type<select onchange="E.dev.type=this.value;render()">${DEV_TYPES.map(t => `<option ${t === E.dev.type ? 'selected' : ''}>${t}</option>`).join('')}</select></label>` : ''}
        <label>limit<select onchange="E.dev.limit=+this.value;render()">${[1, 3, 5, 20].map(n => `<option ${n === E.dev.limit ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
      <button class="btn btn-p" style="margin-top:14px;width:100%;justify-content:center" onclick="devSend()">${E.dev.busy ? '<span class="spinner"></span> Henter…' : 'Send forespørgsel'}</button>
      <div class="sub" style="margin-top:10px">Sandkassen bruger din test-nøgle og rigtige svar fra Vestby Kommune. <i class="dot ok"></i> adgang <i class="dot kraever"></i> kræver godkendelse <i class="dot luk"></i> deles ikke</div></div></div>
    <div class="dright"><div class="wpanel"><div class="codehd"><div class="seg mini">${[['curl', 'cURL'], ['js', 'JavaScript']].map(c => `<button class="${E.dev.code === c[0] ? 'on' : ''}" onclick="E.dev.code='${c[0]}';render()">${c[1]}</button>`).join('')}</div>
        <button class="btn btn-o" onclick="toast('Kopieret')">Kopiér</button></div><pre class="code">${esc(code)}</pre></div>
      <div class="wpanel" style="margin-top:14px"><div class="codehd"><b>Svar</b>${res ? `<span class="tag ${res.status === 200 ? 't-green' : 't-red'}">${res.status} ${res.status === 200 ? 'OK' : 'Forbudt'}</span><span class="sub">${res.ms} ms · GET ${res.q}</span>` : ''}</div>
        ${res ? `<pre class="code json">${jsonHtml(res.body)}</pre>${res.status === 403 && res.body.fejl === 'kraever_godkendelse' && !(E.app && !E.req.dev && E.app.ds.includes(d.id)) ? `<div style="padding:0 15px 15px"><button class="btn btn-p" onclick="devReqOpen('${d.id}')">Anmod om adgang</button></div>` : ''}`
          : '<p class="sub" style="padding:0 15px 15px">Send en forespørgsel for at se svaret.</p>'}</div></div></div>`;
}
function devApps() {
  const st = !E.app ? 'none' : E.req.dev ? E.req.dev.st : 'pending', ok = st === 'ok';
  const lab = { none: ['t-grey', 'Ikke anmodet'], pending: ['t-amber', 'Afventer svar'], ok: ['t-green', 'Godkendt'], nej: ['t-grey', 'Afvist'], revoked: ['t-red', 'Adgang trukket tilbage'] }[st];
  const nCalls = E.apiLog.filter(l => l.ok).length;
  return `${devStatusBand()}<div class="wpanel"><div class="wsec">
    <div class="row" style="gap:14px;align-items:flex-start;flex-wrap:wrap">${pLogo(DEV)}<div style="flex:1;min-width:220px"><div class="xname"><b style="font-size:18px">${DEV.app}</b>${E.app && E.app.pub ? '<span class="tag t-violet">På markedspladsen</span>' : ''}</div>
      <div class="sub">${DEV.partner}</div><p style="margin:8px 0;font-size:15px;line-height:1.5">${DEV.desc}</p></div>
      <div class="row" style="gap:10px">${ok && !E.app.pub ? `<button class="btn btn-p" onclick="E.app.pub=true;render();toast('${DEV.app} er udgivet og vises nu for kommunerne under Applikationsudvidelser')">Udgiv på Prepares markedsplads</button>` : ''}
        ${E.app && E.app.pub ? `<button class="btn btn-o" onclick="S.setTab='apps';go('#/indstillinger')">Se den i Prepare</button>` : ''}</div></div>
    <dl class="kv dkv">${[['Test-nøgle', `<code>${DEV.key}</code> <a onclick="toast('Kopieret')">Kopiér</a>`], ['Produktionsnøgle', ok ? '<code>vpd_live_8b31…02ce</code>' : 'Udstedes, når en kommune har godkendt applikationen'],
      ['Kald i sandkassen', n0(E.apiLog.length) + (nCalls < E.apiLog.length ? ` (${E.apiLog.length - nCalls} afvist)` : '')], ['Forretningsmodel', DEV.model]].map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl></div>
    <div class="wsec"><h5>Kommuner</h5><div style="overflow:auto"><table class="ctab"><thead><tr><th>Kommune</th><th>Datasamlinger</th><th>Status</th></tr></thead><tbody>
      <tr><td>Vestby Kommune</td><td>${E.app ? (ok ? E.req.dev.ds : E.app.ds).map(id => dset(id).n).join(', ') : '–'}</td><td><span class="tag ${lab[0]}">${lab[1]}</span></td></tr></tbody></table></div>
      ${st === 'none' || st === 'nej' ? `<button class="btn btn-p" style="margin-top:14px" onclick="devReqOpen('bygninger')">Anmod Vestby Kommune om adgang</button>` : ''}</div></div>`;
}
function devPrices() {
  return `<div class="dplans">${DEV_PLANS.map((p, i) => `<div class="wpanel dplan ${i === 1 ? 'pop' : ''}">${i === 1 ? '<span class="tag t-blue">Mest valgt</span>' : ''}<b>${p[0]}</b><div class="price">${p[1]}</div>
      <ul class="xfeat">${p[2].map(f => `<li>${chk}<span>${f}</span></li>`).join('')}</ul>
      <button class="btn ${i === 1 ? 'btn-p' : 'btn-o'}" onclick="toast('Abonnement – ikke en del af konceptet')">${i === 0 ? 'Kom i gang' : 'Vælg ' + p[0]}</button></div>`).join('')}</div>
    <div class="wpanel" style="margin-top:14px"><div class="wsec"><h5>Vilkår</h5><ul class="xfeat">${DEV_TERMS.map(t => `<li>${chk}<span>${t}</span></li>`).join('')}</ul></div></div>`;
}
