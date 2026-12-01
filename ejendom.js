/* Ejendomsøkonomi – applikationsudvidelse til Prepare 2027.
   Bygningsoversigt, scenariebygger og sammenligning med afsendelse til dagsorden.
   Datadeling og udviklerportal ligger i deling.js.
   Indlæses før app.js og bruger dens hjælpere (shell, S, go, toast, render) ved kald. */

const Y0 = 2027;                                   // første år i beregningen
const SC_COL = ['#0071c3', '#e0761c', '#7a5af5'];  // valideret kategorisk palet (fast rækkefølge)
const BASE_COL = '#7b8590';                        // "Fortsæt som nu" – neutral grå, stiplet
const STAND = { 1: ['t-green', 'God'], 2: ['t-amber', 'Middel'], 3: ['t-red', 'Dårlig'] };

const E = { scen: SCENARIOS.map(s => ({ ...s })), cases: CASES.map(c => ({ ...c, b: [...c.b] })), bsel: null, btype: 'Alle',
  hor: 30, rate: NOGLETAL.rente.v, cmp: {}, sent: {}, items: [], ver: 2,
  ds: Object.fromEntries(DATASOURCES.map(d => [d.id, { on: d.on, sync: d.sync }])), dsSel: 'molio', dsBusy: null,
  // datadeling: niveau pr. datasamling, kommunens svar på partneranmodninger, udviklerens egen applikation (null = ikke anmodet)
  share: Object.fromEntries(DATASETS.filter(d => !d.lock).map(d => [d.id, d.lvl])), req: {}, app: null, apiLog: [],
  dev: { tab: 'katalog', ds: 'bygninger', type: 'Alle', limit: 3, code: 'curl', res: null, busy: false } };

/* scenarier, sager og punkter sendt til dagsordener gemmes i browseren (localStorage 'pk-ejd'),
   så de overlever genindlæsning. Gemmes ved hver render(); nulstilles med "Nulstil demo". */
const EJD_KEYS = ['scen', 'cases', 'sent', 'items', 'cmp', 'hor', 'rate', 'ver', 'ds', 'share', 'req', 'app', 'apiLog'];
(function loadEjd() {
  try {
    const d = JSON.parse(localStorage.getItem('pk-ejd')); if (!d) return;
    const fresh = E.scen;
    EJD_KEYS.forEach(k => { if (d[k] !== undefined && k !== 'ver') E[k] = k === 'ds' || k === 'share' ? { ...E[k], ...d[k] } : d[k]; });
    // ældre gemte data (før kalibrering med nøgletal): de faste scenarier A–E erstattes, egne scenarier bevares
    if (d.ver !== 2) { const ids = SCENARIOS.map(x => x.id); E.scen = [...fresh, ...E.scen.filter(x => !ids.includes(x.id))]; E.rate = NOGLETAL.rente.v; }
    E.items.forEach(x => { const m = MEETINGS.find(mm => mm.id === x.m); if (m) m.items.push(x.it); });
  } catch (e) { }
})();
let ejdLast = '';
function saveEjd() {
  try { const j = JSON.stringify(Object.fromEntries(EJD_KEYS.map(k => [k, E[k]]))); if (j !== ejdLast) { localStorage.setItem('pk-ejd', j); ejdLast = j; } } catch (e) { }
}
const today = () => new Date().toLocaleDateString('da-DK', { day: '2-digit', month: '2-digit', year: 'numeric' });
const bld = id => BUILDINGS.find(b => b.id === id);
const ecase = id => E.cases.find(c => c.id === id);
const escen = id => E.scen.find(s => s.id === id);
const nf = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toLocaleString('da-DK', { maximumFractionDigits: d });
const mio = (v, d = 1) => nf(v, d) + ' mio. kr.';

/* ---------- beregning ----------
   Fortsæt som nu: drift + efterslæbet indhentes over 10 år, derefter løbende vedligehold (efterslæb/15 pr. år).
   Scenarie: indtil ibrugtagning drift + nødvedligehold (3 % af efterslæbet); anlæg fordeles over byggeperioden;
   efter ibrugtagning drift × (1 + eff); salg som engangsindtægt. Nutidsværdi med kalkulationsrenten E.rate. */
function caseBase(c) {
  const bs = c.b.map(bld);
  return { drift: bs.reduce((a, b) => a + b.drift, 0), eft: bs.reduce((a, b) => a + b.eft, 0), m2: bs.reduce((a, b) => a + b.m2, 0), bs };
}
function calc(sc, H = E.hor) {
  const { drift, eft, bs } = caseBase(ecase(sc.c)), r = E.rate / 100;
  const co2Now = bs.reduce((a, b) => a + co2Of(b.m2, b.energi), 0), co2Saved = -co2Now * (sc.co2 || 0) / 100;
  const base = [], scen = [];
  for (let t = 0; t < H; t++) {
    const y = Y0 + t, done = y >= sc.start + sc.years;
    base.push(drift + (t < 10 ? eft / 10 : eft / 15));
    const inv = y >= sc.start && y < sc.start + sc.years ? sc.anlaeg / sc.years : 0;
    const op = done ? drift * (1 + sc.eff / 100) : drift + eft * 0.03;
    scen.push(inv + op - (sc.salg && y === sc.salgAar ? sc.salg : 0));
  }
  const cum = a => a.reduce((o, v) => (o.push((o[o.length - 1] || 0) + v), o), []);
  const npv = a => a.reduce((s, v, t) => s + v / (1 + r) ** t, 0);
  const cumB = cum(base), cumS = cum(scen);
  let pay = null;
  for (let t = 0; t < H; t++) if (Y0 + t >= sc.start + sc.years - 1 && cumS[t] <= cumB[t]) { pay = Y0 + t; break; }
  return { base, scen, cumB, cumS, totB: cumB[H - 1], totS: cumS[H - 1], npvB: npv(base), npvS: npv(scen), driftNow: drift, driftAfter: drift * (1 + sc.eff / 100), pay,
    co2Now, co2Saved, co2Val: co2Saved * NT('co2pris') / 1e6 };
}
/* forslag til tal ud fra bygningerne, scenarietypen og NOGLETAL. Returnerer også en forklaring (hvordan) */
/* et nøgletal kan overskrives af en forbundet datakilde (DATASOURCES[].ov) */
const dsOn = id => !!(E.ds[id] && E.ds[id].on);
const dsName = id => DATASOURCES.find(d => d.id === id).n;
function ntInfo(k) {
  const d = DATASOURCES.find(x => x.ov && x.ov[k] && dsOn(x.id));
  return d ? { ...NOGLETAL[k], v: d.ov[k].v, src: d.ov[k].src, skon: false, ds: d.id } : NOGLETAL[k];
}
const NT = k => ntInfo(k).v;
function co2Of(m2, mark) { return m2 * NT('energi')[mark] * NT('co2f') / 1000; } // ton pr. år
function suggest(sc) {
  const { drift, m2, bs } = caseBase(ecase(sc.c));
  const big = bs.slice().sort((a, b) => b.m2 - a.m2)[0], rest = bs.filter(b => b !== big), restM2 = m2 - big.m2;
  const pleje = bs.some(b => b.type === 'Plejecenter'), nyPris = NT(pleje ? 'nybygPleje' : 'nybygSkole');
  const renov = b => b.m2 * NT('renover') * NT('andel')[b.stand];
  const co2Now = bs.reduce((a, b) => a + co2Of(b.m2, b.energi), 0);
  const r100 = v => Math.round(v / 100) * 100, k = v => nf(v, 0);
  let newM2 = sc.newM2, anlaeg, driftAfter, salg = 0, co2After, how;
  if (sc.type === 'renover') {
    newM2 = newM2 || 0;
    anlaeg = bs.reduce((a, b) => a + renov(b), 0) + newM2 * NT('udbyg');
    driftAfter = drift * 0.9 + newM2 * NT('driftNy') / 1e6;
    co2After = bs.reduce((a, b) => a + co2Of(b.m2, 'C'), 0) + co2Of(newM2, 'A');
    how = bs.map(b => `${b.n}: ${k(b.m2)} m² × ${k(NT('renover'))} kr. × ${NT('andel')[b.stand] * 100} %`).concat(newM2 ? [`tilbygning ${k(newM2)} m² × ${k(NT('udbyg'))} kr.`] : []);
  } else if (sc.type === 'afhaend') {
    newM2 = newM2 == null ? (bs.length > 1 ? r100(restM2 * 0.25) : 0) : newM2;
    anlaeg = renov(big) + newM2 * NT('udbyg');
    driftAfter = big.drift * 0.9 + newM2 * NT('driftNy') / 1e6;
    salg = restM2 * NT('salgBygn');
    co2After = co2Of(big.m2, 'C') + co2Of(newM2, 'A');
    how = [`${big.n}: ${k(big.m2)} m² × ${k(NT('renover'))} kr. × ${NT('andel')[big.stand] * 100} %`].concat(newM2 ? [`tilbygning ${k(newM2)} m² × ${k(NT('udbyg'))} kr.`] : []);
  } else { // nybyg og sammenlæg: nyt byggeri, de gamle bygninger rives
    newM2 = newM2 || r100(m2 * (sc.type === 'sammenlaeg' ? 0.65 : 0.9));
    anlaeg = newM2 * nyPris + m2 * NT('nedriv');
    driftAfter = newM2 * NT('driftNy') / 1e6;
    salg = (sc.type === 'sammenlaeg' ? restM2 : m2 - newM2 > 0 ? m2 - newM2 : 0) * NT('grund');
    co2After = co2Of(newM2, 'A');
    how = [`nyt byggeri ${k(newM2)} m² × ${k(nyPris)} kr.`, `nedrivning ${k(m2)} m² × ${k(NT('nedriv'))} kr.`];
  }
  return { anlaeg: Math.round(anlaeg / 1e6), eff: Math.round(100 * (driftAfter / drift - 1)), salg: Math.round(salg / 1e6), co2: Math.round(100 * (co2After / co2Now - 1)), newM2, how };
}
const applySuggest = sc => { const g = suggest(sc); delete g.how; Object.assign(sc, g); };

/* ---------- graf: akkumulerede udgifter ---------- */
const CH = {};
function lineChart(id, series, H = E.hor, W = 680, ratio = 0.4, o = {}) {
  const y0 = o.y0 || Y0, unit = o.unit || 'mio.', axis = o.axis || 'mio. kr. (akkumuleret)';
  if (window.innerWidth < 600) W = Math.min(W, 440);
  const Ht = Math.round(W * ratio), L = 52, R = 150, T = 14, B = 30, pw = W - L - R, ph = Ht - T - B;
  const max = Math.max(...series.map(s => Math.max(...s.data)));
  const step = [10, 20, 25, 50, 100, 200, 250].find(v => max / v <= 6) || 500, top = Math.ceil(max / step) * step;
  const x = t => L + (H === 1 ? 0 : t / (H - 1) * pw), y = v => T + ph - (v / top) * ph;
  CH[id] = { series, H, x, L, pw, W, y0, unit };
  const grid = []; for (let v = 0; v <= top; v += step) grid.push(`<line x1="${L}" x2="${L + pw}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${nf(v, 0)}</text>`);
  const xt = []; for (let t = 0; t < H; t += H > 12 ? 5 : 2) xt.push(`<text x="${x(t)}" y="${Ht - 8}" text-anchor="middle">${y0 + t}</text>`);
  // direkte etiketter ved linjens ende, skubbet fra hinanden så de ikke overlapper
  const ends = series.map((s, i) => ({ i, yy: y(s.data[H - 1]) })).sort((a, b) => a.yy - b.yy);
  for (let k = 1; k < ends.length; k++) if (ends[k].yy - ends[k - 1].yy < 30) ends[k].yy = ends[k - 1].yy + 30;
  const lab = ends.map(e => { const s = series[e.i]; return `<g><line x1="${L + pw + 6}" x2="${L + pw + 16}" y1="${e.yy}" y2="${e.yy}" stroke="${s.c}" stroke-width="2" ${s.dash ? 'stroke-dasharray="4 3"' : ''}/>
    <text x="${L + pw + 20}" y="${e.yy - 2}" class="el">${esc(s.short || s.n)}</text><text x="${L + pw + 20}" y="${e.yy + 12}" class="ev">${nf(s.data[H - 1], 0)} ${unit}</text></g>`; }).join('');
  const lines = series.map(s => `<path d="${s.data.map((v, t) => (t ? 'L' : 'M') + x(t).toFixed(1) + ' ' + y(v).toFixed(1)).join('')}" fill="none" stroke="${s.c}" stroke-width="2" stroke-linejoin="round" ${s.dash ? 'stroke-dasharray="5 4"' : ''}/>`).join('');
  return `<div class="chwrap" id="ch-${id}">
    <div class="chleg">${series.map(s => `<span><i style="border-top:2px ${s.dash ? 'dashed' : 'solid'} ${s.c}"></i>${esc(s.n)}</span>`).join('')}</div>
    <svg viewBox="0 0 ${W} ${Ht}" class="chart" role="img" aria-label="${axis} ${y0}–${y0 + H - 1}">
      <text x="${L}" y="10" class="ax">${axis}</text>${grid.join('')}${xt.join('')}${lines}${lab}
      <line class="cx" x1="0" x2="0" y1="${T}" y2="${T + ph}" style="display:none"/>
      <rect x="${L}" y="${T}" width="${pw}" height="${ph}" fill="transparent" onmousemove="chHover(event,'${id}')" onmouseleave="chOut('${id}')"/></svg>
    <div class="chtip" style="display:none"></div></div>`;
}
function chHover(ev, id) {
  const c = CH[id], w = document.getElementById('ch-' + id); if (!c || !w) return;
  const svg = w.querySelector('svg'), rc = svg.getBoundingClientRect(), sx = (ev.clientX - rc.left) * c.W / rc.width;
  const t = Math.max(0, Math.min(c.H - 1, Math.round((sx - c.L) / c.pw * (c.H - 1))));
  const ln = w.querySelector('.cx'); ln.style.display = ''; ln.setAttribute('x1', c.x(t)); ln.setAttribute('x2', c.x(t));
  const tip = w.querySelector('.chtip'); tip.style.display = '';
  tip.innerHTML = `<b>${c.y0 + t}</b>${c.series.map(s => `<div><i style="border-top:2px ${s.dash ? 'dashed' : 'solid'} ${s.c}"></i>${esc(s.short || s.n)}<b>${nf(s.data[t], 0)} ${c.unit}</b></div>`).join('')}`;
  const px = c.x(t) * rc.width / c.W; tip.style.left = (px > rc.width * 0.55 ? px - tip.offsetWidth - 12 : px + 12) + 'px';
}
function chOut(id) { const w = document.getElementById('ch-' + id); if (!w) return; w.querySelector('.cx').style.display = 'none'; w.querySelector('.chtip').style.display = 'none'; }
const cmpSeries = (c, list) => [{ n: 'Fortsæt som nu', short: 'Fortsæt som nu', c: BASE_COL, dash: true, data: calc(list[0] || { c: c.id, anlaeg: 0, start: 2100, years: 1, eff: 0 }).cumB },
  ...list.map((s, i) => ({ n: s.id + ': ' + s.n, short: 'Scenarie ' + s.id, c: SC_COL[i], data: calc(s).cumS }))];

/* ---------- visning ---------- */
function vEjd() {
  const x = EXTENSIONS.find(e => e.id === 'ejd');
  if (!extOn('ejd')) return shell(`<div class="pad"><div class="crumbs"><a onclick="go('#/')">Overblik</a> / ${x.name}</div>
    <div class="wpanel"><div class="wsec xempty">${extLogo(x)}<h2>${x.name} er ikke aktiveret</h2><p class="sub">En administrator kan aktivere applikationen under Indstillinger.</p>
    <button class="btn btn-p" onclick="S.setTab='apps';go('#/indstillinger')">Gå til Indstillinger</button></div></div></div>`, 'indstillinger');
  const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const sub = p[1] || 'bygninger', id = p[2];
  const tabs = [['bygninger', 'Bygninger', '#/ejendomme'], ['scenarier', 'Scenarier', '#/ejendomme/scenarier'], ['sammenlign', 'Sammenlign og præsentér', '#/ejendomme/sammenlign/' + (E.lastCase || 'skole')], ['data', 'Datakilder', '#/ejendomme/data'], ['deling', 'Datadeling', '#/ejendomme/deling']];
  const on = sub === 'scenarie' ? 'scenarier' : sub;
  const body = { bygninger: eBuildings, scenarier: eScenList, scenarie: () => eBuilder(id), sammenlign: () => eCompare(id || 'skole'), data: eData, deling: eShare }[sub] || eBuildings;
  return shell(`<div class="pad"><div class="crumbs"><a onclick="go('#/')">Overblik</a> / <a onclick="go('#/ejendomme')">${x.name}</a>${sub !== 'bygninger' ? ' / ' + tabs.find(t => t[0] === on)[1] : ''}</div>
    <h1>${x.name}</h1><div class="sub">Vestby Kommune som bygherre · økonomiske scenarier for kommunens bygninger</div>
    <div class="wtabs settabs" style="margin-top:20px">${tabs.map(t => `<button class="${on === t[0] ? 'on' : ''}" onclick="go('${t[2]}')">${t[1]}</button>`).join('')}</div>
    ${body()}</div>`, 'ejd');
}

/* 1 · bygningsoversigt */
function eBuildings() {
  const types = ['Alle', ...new Set(BUILDINGS.map(b => b.type))];
  const rows = BUILDINGS.filter(b => E.btype === 'Alle' || b.type === E.btype);
  const sum = k => BUILDINGS.reduce((a, b) => a + b[k], 0);
  const sel = bld(E.bsel);
  const inCases = sel ? E.cases.filter(c => c.b.includes(sel.id)) : [];
  return `<div class="wpanel" style="padding:18px 15px 6px">
    <div class="stat estat">${[[BUILDINGS.length, 'bygninger'], [nf(sum('m2') / 1000, 1) + 'k m²', 'samlet areal'], [mio(sum('drift')), 'drift pr. år'], [mio(sum('eft'), 0), 'vedligeholdelsesefterslæb']].map(s => `<div><b>${s[0]}</b><span class="sub">${s[1]}</span></div>`).join('')}</div>
    <div class="chips" style="margin:14px 0 6px">${types.map(t => `<button class="chip ${E.btype === t ? 'on' : ''}" onclick="E.btype='${t}';render()">${t}</button>`).join('')}</div></div>
    <div class="tw etw"><div class="wpanel" style="padding:6px 10px;overflow:auto"><table class="etab"><thead><tr><th>Bygning</th><th class="hm">Type</th><th class="hm num">Areal</th><th class="hm num">Opført</th><th>Stand</th><th class="hm">Energi</th><th class="hm">Udnyttelse</th><th class="num">Drift/år</th><th class="num">Efterslæb</th>${dsOn('klima') ? '<th class="hm">Klimarisiko</th>' : ''}</tr></thead>
      <tbody>${rows.map(b => `<tr class="${E.bsel === b.id ? 'on' : ''}" onclick="E.bsel='${b.id}';render()"><td><b>${b.n}</b><div class="sub">${b.addr}</div></td><td class="hm">${b.type}</td><td class="hm num">${nf(b.m2, 0)} m²</td><td class="hm num">${b.year}</td>
        <td><span class="tag ${STAND[b.stand][0]}">${STAND[b.stand][1]}</span></td><td class="hm"><span class="emk e-${b.energi}">${b.energi}</span></td>
        <td class="hm"><div class="row" style="gap:8px"><div class="bar" style="width:70px"><i style="width:${b.udn}%"></i></div><span class="sub">${b.udn} %</span></div></td>
        <td class="num">${nf(b.drift)} mio.</td><td class="num">${nf(b.eft, 1)} mio.</td>${dsOn('klima') ? `<td class="hm">${riskTag(b.id)}</td>` : ''}</tr>`).join('')}</tbody></table>
      <div class="sub" style="padding:10px 6px">Kilder: ${dsChips(['bbr', 'oko', 'fmsys', 'emo', 'klima'])} <a class="lnk" onclick="go('#/ejendomme/data')">Datakilder →</a></div></div>
    <div class="detail">${sel ? `<span class="tag ${STAND[sel.stand][0]}">Stand: ${STAND[sel.stand][1]}</span>
      <h2 style="margin:8px 0 2px;font-size:18px">${sel.n}</h2><div class="sub">${sel.type} · ${sel.addr}</div>
      <dl class="kv">${[['Areal', nf(sel.m2, 0) + ' m²'], ['Opført', sel.year + ' (' + (2026 - sel.year) + ' år)'], ['Energimærke', sel.energi], ['Kapacitet', sel.cap], ['Udnyttelse', sel.udn + ' %'], ['Drift pr. år', mio(sel.drift)], ['Drift pr. m²', nf(sel.drift * 1e6 / sel.m2, 0) + ' kr.'], ['Efterslæb', mio(sel.eft)], ...(dsOn('klima') ? [['Skybrudsrisiko', KLIMARISIKO[sel.id] + ' (Klimaatlas)']] : []), ...(dsOn('plan') && PLANFORHOLD[sel.id] ? [['Planforhold', PLANFORHOLD[sel.id]]] : [])].map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl>
      ${inCases.length ? `<div class="h2" style="margin-top:14px">Indgår i</div>${inCases.map(c => `<a class="elink" onclick="go('#/ejendomme/sammenlign/${c.id}')">${c.n} · ${E.scen.filter(s => s.c === c.id).length} scenarier</a>`).join('')}` : ''}
      <button class="btn btn-p" style="margin-top:14px" onclick="newScen(null,'${sel.id}')">+ Nyt scenarie med bygningen</button>`
      : '<div class="sub">Vælg en bygning for at se nøgletal og scenarier.</div>'}</div></div>`;
}

/* 2 · scenarier */
function eScenList() {
  return `<div class="wpanel">${E.cases.map(c => {
    const list = E.scen.filter(s => s.c === c.id);
    return `<div class="wsec"><h5>${c.n}</h5><p class="sub" style="margin:-10px 0 14px;font-size:14px">${c.b.map(b => bld(b).n).join(' · ')}</p>
      <div class="xlist">${list.map(s => { const r = calc(s); const d = r.npvS - r.npvB; return `<div class="xcard escard">
        <span class="xlogo" style="background:var(--navy)">${s.id}</span>
        <div class="xinfo"><div class="xname"><b>${esc(s.n)}</b><span class="tag t-blue">${SCEN_TYPES[s.type]}</span></div>
          <div class="sub">${s.by} · opdateret ${s.upd}</div><p>${esc(s.note || '')}</p>
          <div class="enums"><span>Anlæg <b>${mio(s.anlaeg, 0)}</b></span><span>Drift efter <b>${mio(r.driftAfter)}/år</b></span><span>Nutidsværdi ${E.hor} år <b>${mio(r.npvS, 0)}</b></span>
          <span>Ift. fortsæt som nu <b>${d <= 0 ? '−' : '+'}${mio(Math.abs(d), 0)}</b></span></div></div>
        <div class="xacts"><button class="btn btn-o" onclick="go('#/ejendomme/scenarie/${s.id}')">Redigér</button></div></div>`; }).join('')}</div>
      <div class="row" style="gap:10px;margin-top:6px"><button class="addpt" onclick="newScen('${c.id}')">+ Nyt scenarie</button>
        <button class="btn btn-o" onclick="go('#/ejendomme/sammenlign/${c.id}')">Sammenlign scenarier</button></div></div>`;
  }).join('')}</div>`;
}
function newScen(cid, bid) {
  if (!cid) { // ny sag ud fra en bygning
    const b = bld(bid), ex = E.cases.find(c => c.b.length === 1 && c.b[0] === bid);
    cid = ex ? ex.id : 'c' + Date.now(); if (!ex) E.cases.push({ id: cid, n: 'Fremtiden for ' + b.n, b: [bid], desc: '' });
  }
  const used = E.scen.map(s => s.id), id = 'FGHIJKLMNOPQRSTUVWXYZ'.split('').find(l => !used.includes(l)) || 'S' + used.length;
  const s = { id, c: cid, n: 'Nyt scenarie', type: 'renover', start: 2028, years: 2, salgAar: 2030, by: USER.name, upd: today(), note: '' };
  applySuggest(s); E.scen.push(s); go('#/ejendomme/scenarie/' + id);
}
const scSet = (k, v) => { const s = escen(E.edit); s[k] = v; s.upd = today(); render(); };

/* scenariebygger */
function eBuilder(id) {
  const s = escen(id); if (!s) return `<div class="wpanel"><div class="wsec">Scenariet findes ikke. <a onclick="go('#/ejendomme/scenarier')">Til scenarier</a></div></div>`;
  E.edit = id; E.lastCase = s.c;
  const c = ecase(s.c), r = calc(s), sg = suggest(s), d = r.npvS - r.npvB;
  const yrs = [2027, 2028, 2029, 2030, 2031, 2032, 2033];
  const sel = (k, opts, fmt = v => v) => `<select onchange="scSet('${k}',+this.value)">${opts.map(o => `<option value="${o}" ${s[k] === o ? 'selected' : ''}>${fmt(o)}</option>`).join('')}</select>`;
  const num = (k, unit) => `<span class="einp"><input type="number" min="0" step="1" value="${s[k] ?? 0}" onchange="scSet('${k}',Math.max(0,+this.value||0))"><em>${unit}</em></span>`;
  const rng = (k, mn, mx, unit) => `<div class="row" style="gap:12px"><input type="range" min="${mn}" max="${mx}" value="${s[k]}" oninput="this.nextElementSibling.textContent=(this.value>0?'+':'')+this.value+' ${unit}'" onchange="scSet('${k}',+this.value)"><b class="rv">${s[k] > 0 ? '+' : ''}${s[k]} ${unit}</b></div>`;
  return `<div class="egrid">
    <div class="wpanel">
      <div class="wsec"><h5>Scenarie ${s.id}</h5>
        <label class="ef"><span>Navn</span><input value="${esc(s.n)}" onchange="scSet('n',this.value)"></label>
        <label class="ef"><span>Beskrivelse</span><textarea rows="2" onchange="scSet('note',this.value)">${esc(s.note || '')}</textarea></label>
        <div class="ef"><span>Scenarietype</span><div class="eseg">${Object.entries(SCEN_TYPES).map(([k, v]) => `<button class="${s.type === k ? 'on' : ''}" onclick="scType('${k}')">${v}</button>`).join('')}</div></div></div>
      <div class="wsec"><h5>Bygninger i sagen</h5><p class="sub" style="margin:-12px 0 10px">${esc(c.n)} · gælder alle scenarier i sagen</p>
        ${BUILDINGS.map(b => `<label class="xchk"><input type="checkbox" ${c.b.includes(b.id) ? 'checked' : ''} onchange="caseBld('${c.id}','${b.id}',this.checked)"><span><b>${b.n}</b> <span class="sub">· ${b.type} · ${nf(b.m2, 0)} m² · drift ${nf(b.drift)} mio. · efterslæb ${nf(b.eft)} mio.</span></span></label>`).filter((_, i) => c.b.includes(BUILDINGS[i].id) || E.allB).join('')}
        <a class="elink" onclick="E.allB=!E.allB;render()">${E.allB ? 'Vis kun valgte bygninger' : '+ Tilføj flere bygninger'}</a></div>
      <div class="wsec"><h5>Økonomi</h5>
        <div class="ef"><span>${s.type === 'nybyg' || s.type === 'sammenlaeg' ? 'Nyt areal' : 'Tilbygning'}</span>${num('newM2', 'm²')}${s.type === 'nybyg' || s.type === 'sammenlaeg' ? `<small class="sub">I dag ${nf(caseBase(c).m2, 0)} m² i sagens bygninger</small>` : ''}</div>
        <div class="ef"><span>Anlægssum</span>${num('anlaeg', 'mio. kr.')}<button class="lnk" onclick="scSet('anlaeg',${sg.anlaeg})">Forslag: ${sg.anlaeg} mio. kr.</button><small class="sub">${sg.how.join(' + ')}</small></div>
        <div class="ef2"><div class="ef"><span>Byggestart</span>${sel('start', yrs)}</div><div class="ef"><span>Byggeperiode</span>${sel('years', [1, 2, 3, 4], v => v + (v === 1 ? ' år' : ' år'))}</div></div>
        <div class="ef"><span>Ændring i årlig drift efter ibrugtagning</span>${rng('eff', -60, 20, '%')}<small class="sub">Drift i dag ${mio(r.driftNow)} → ${mio(r.driftAfter)} pr. år · forslag ${sg.eff} %</small></div>
        <div class="ef2"><div class="ef"><span>Salgsindtægt</span>${num('salg', 'mio. kr.')}</div><div class="ef"><span>Salgsår</span>${sel('salgAar', yrs)}</div></div>
        <div class="ef"><span>Ændring i CO₂-udledning</span>${rng('co2', -90, 10, '%')}<small class="sub">I dag ca. ${nf(r.co2Now, 0)} ton CO₂e pr. år · forslag ${sg.co2} % · sparet ${nf(r.co2Saved, 0)} ton/år ≈ ${nf(r.co2Val * 1000, 0)} t.kr. pr. år</small></div>
        <div class="row" style="gap:10px;margin-top:16px;flex-wrap:wrap"><button class="btn btn-p" onclick="toast('Scenarie ${s.id} er gemt')">Gem scenarie</button>
          <button class="btn btn-o" onclick="applySuggest(escen(E.edit));render();toast('Forslag indsat ud fra bygningsdata')">Foreslå alle tal</button>
          <button class="btn btn-o" onclick="dupScen()">Duplikér</button><span class="sp" style="flex:1"></span>
          <button class="btn btn-o" onclick="delScen()">Slet</button></div></div></div>
    <div class="eres">
      <div class="wpanel" style="padding:16px 15px">
        <div class="ekpi">${[['Anlæg', mio(s.anlaeg, 0), s.start + '–' + (s.start + s.years - 1)], ['Nutidsværdi ' + E.hor + ' år', mio(r.npvS, 0), 'Fortsæt som nu: ' + mio(r.npvB, 0)],
          ['Forskel', (d <= 0 ? '−' : '+') + mio(Math.abs(d), 0), d <= 0 ? 'billigere end at fortsætte som nu' : 'dyrere end at fortsætte som nu'], ['Tjent hjem', r.pay || 'Ikke inden ' + (Y0 + E.hor - 1), r.pay ? 'akkumuleret ift. fortsæt som nu' : 'inden for perioden']]
          .map(k => `<div><span class="sub">${k[0]}</span><b>${k[1]}</b><small>${k[2]}</small></div>`).join('')}</div></div>
      <div class="wpanel" style="padding:16px 15px;margin-top:14px"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:6px"><b style="font-size:15px">Akkumulerede udgifter</b>${horSel()}</div>
        ${lineChart('b' + s.id, [{ n: 'Fortsæt som nu', c: BASE_COL, dash: true, data: r.cumB }, { n: 'Scenarie ' + s.id, c: SC_COL[0], data: r.cumS }])}
        <p class="sub" style="margin:8px 0 0">Faste priser, ekskl. moms. Fortsæt som nu: drift + efterslæbet indhentes over 10 år. Kalkulationsrente ${nf(E.rate)} %.</p></div>
      <div class="wpanel" style="padding:14px 15px;margin-top:14px">${grundlag()}</div>
      <div class="wpanel" style="padding:14px 15px;margin-top:14px"><div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap"><span class="sub">Sammenlign med de øvrige scenarier i ${esc(c.n)}</span>
        <button class="btn btn-o" onclick="go('#/ejendomme/sammenlign/${c.id}')">Sammenlign og præsentér</button></div></div>
    </div></div>`;
}
function horSel() {
  return `<div class="row" style="gap:10px"><div class="eseg sm">${[10, 20, 30].map(h => `<button class="${E.hor === h ? 'on' : ''}" onclick="E.hor=${h};render()">${h} år</button>`).join('')}</div>
    <select class="esel" onchange="E.rate=+this.value;render()" aria-label="Kalkulationsrente">${[2, 3.5, 5].map(v => `<option value="${v}" ${E.rate === v ? 'selected' : ''}>Rente ${nf(v)} %${v === NOGLETAL.rente.v ? ' (FM)' : ''}</option>`).join('')}</select></div>`;
}
function scType(t) { const s = escen(E.edit); s.type = t; s.newM2 = null; applySuggest(s); s.upd = today(); render(); toast('Tal foreslået for ' + SCEN_TYPES[t].toLowerCase()); }
function caseBld(cid, bid, on) {
  const c = ecase(cid); if (!on && c.b.length === 1) { toast('Sagen skal have mindst én bygning'); render(); return; }
  c.b = on ? [...c.b, bid] : c.b.filter(b => b !== bid); render();
}
function dupScen() {
  const s = escen(E.edit), used = E.scen.map(x => x.id), id = 'FGHIJKLMNOPQRSTUVWXYZ'.split('').find(l => !used.includes(l));
  E.scen.push({ ...s, id, n: s.n + ' (kopi)', by: USER.name, upd: today() }); go('#/ejendomme/scenarie/' + id); toast('Scenarie ' + id + ' oprettet som kopi');
}
function delScen() { const s = escen(E.edit); E.scen = E.scen.filter(x => x !== s); go('#/ejendomme/scenarier'); toast('Scenarie ' + s.id + ' er slettet'); }

/* 3 · sammenlign og præsentér */
function cmpList(c) {
  const all = E.scen.filter(s => s.c === c.id);
  if (!E.cmp[c.id]) E.cmp[c.id] = all.slice(0, 3).map(s => s.id);
  return all.filter(s => E.cmp[c.id].includes(s.id)).slice(0, 3);
}
function aiCompare(c, list) {
  if (!list.length) return [];
  const rs = list.map(s => ({ s, r: calc(s) })), b = caseBase(c);
  const best = rs.slice().sort((a, z) => a.r.npvS - z.r.npvS)[0], big = rs.slice().sort((a, z) => z.s.anlaeg - a.s.anlaeg)[0];
  const lowD = rs.slice().sort((a, z) => a.r.driftAfter - z.r.driftAfter)[0], co = rs.slice().sort((a, z) => a.s.co2 - z.s.co2)[0];
  const pays = rs.filter(x => x.r.pay).sort((a, z) => a.r.pay - z.r.pay);
  const out = [[`<b>Scenarie ${best.s.id}</b> har den laveste nutidsværdi over ${E.hor} år: ${mio(best.r.npvS, 0)}, hvilket er ${mio(Math.abs(best.r.npvS - best.r.npvB), 0)} ${best.r.npvS <= best.r.npvB ? 'mindre' : 'mere'} end at fortsætte som nu.`, `Beregning · rente ${nf(E.rate)} %`]];
  if (big.s.id !== best.s.id || rs.length === 1) out.push([`<b>Scenarie ${big.s.id}</b> kræver den største investering (${mio(big.s.anlaeg, 0)})${lowD.s.id === big.s.id ? ' men giver også den laveste drift fremover: ' + mio(lowD.r.driftAfter) + ' om året' : ''}.`, 'Scenarie ' + big.s.id]);
  if (lowD.s.id !== big.s.id) out.push([`<b>Scenarie ${lowD.s.id}</b> giver den laveste årlige drift: ${mio(lowD.r.driftAfter)} mod ${mio(b.drift)} i dag.`, 'Økonomisystem, regnskab 2025']);
  if (pays.length) out.push([`<b>Scenarie ${pays[0].s.id}</b> er tjent hjem hurtigst – i ${pays[0].r.pay} – sammenlignet med at fortsætte som nu.`, 'Beregning']);
  out.push([`Fortsætter kommunen som nu, skal efterslæbet på ${mio(b.eft, 0)} stadig indhentes, og udnyttelsen forbliver ${Math.round(b.bs.reduce((a, x) => a + x.udn * x.m2, 0) / b.m2)} %.`, 'Tilstandsvurdering 2026']);
  dataInsights(c, list).forEach(x => out.push(x));
  out.push([`<b>Scenarie ${co.s.id}</b> reducerer CO₂-udledningen mest (${co.s.co2} %, ca. ${nf(co.r.co2Saved, 0)} ton om året). Med Finansministeriets CO₂e-pris svarer det til ${nf(co.r.co2Val * 1000, 0)} t.kr. om året – lidt i forhold til anlæg og drift.`, 'Energimærker · FM nøgletalskatalog 2026']);
  return out;
}
function cmpTable(c, list, compact) {
  const rs = list.map(s => ({ s, r: calc(s) })), b = rs[0] ? rs[0].r : calc({ c: c.id, anlaeg: 0, start: 2100, years: 1, eff: 0 });
  const rows = [['Type', () => '–', x => SCEN_TYPES[x.s.type]], ['Anlæg', () => '–', x => mio(x.s.anlaeg, 0), x => x.s.anlaeg],
    ['Byggeperiode', () => '–', x => x.s.start + '–' + (x.s.start + x.s.years - 1)], ['Drift pr. år efter', () => mio(b.driftNow), x => mio(x.r.driftAfter), x => x.r.driftAfter],
    ['Udgifter i alt, ' + E.hor + ' år', () => mio(b.totB, 0), x => mio(x.r.totS, 0), x => x.r.totS], ['Nutidsværdi, ' + E.hor + ' år', () => mio(b.npvB, 0), x => mio(x.r.npvS, 0), x => x.r.npvS],
    ['Ift. fortsæt som nu', () => '–', x => { const d = x.r.npvS - x.r.npvB; return (d <= 0 ? '−' : '+') + mio(Math.abs(d), 0); }, x => x.r.npvS - x.r.npvB],
    ...(dsOn('prognose') && PROGNOSE[c.id] ? [['Udnyttelse 2035', () => udn(c, PROGNOSE[c.id].capNow), x => udn(c, x.s.cap)]] : []),
    ['Tjent hjem', () => '–', x => x.r.pay || 'Nej'], ['Salgsindtægt', () => '–', x => x.s.salg ? mio(x.s.salg, 0) : '–'], ['CO₂', () => nf(b.co2Now, 0) + ' t/år', x => `${x.s.co2} %<small>−${nf(x.r.co2Saved, 0)} t/år · ${nf(x.r.co2Val * 1000, 0)} t.kr./år</small>`, x => x.s.co2]];
  const use = compact ? rows.filter(r => /Anlæg|Drift|Nutidsværdi|Ift\.|CO/.test(r[0])) : rows;
  return `<div style="overflow:auto"><table class="ctab"><thead><tr><th></th><th><span class="lk" style="border-top:2px dashed ${BASE_COL}"></span>Fortsæt som nu</th>${rs.map((x, i) => `<th><span class="lk" style="border-top:2px solid ${SC_COL[i]}"></span>${x.s.id}: ${esc(x.s.n)}</th>`).join('')}</tr></thead>
    <tbody>${use.map(r => { const lo = r[3] && rs.length > 1 ? Math.min(...rs.map(r[3])) : null;
      return `<tr><td>${r[0]}</td><td>${r[1]()}</td>${rs.map(x => `<td class="${lo !== null && r[3](x) === lo ? 'best' : ''}">${r[2](x)}${lo !== null && r[3](x) === lo ? '<small>laveste</small>' : ''}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div>`;
}
function eCompare(cid) {
  const c = ecase(cid) || E.cases[0]; E.lastCase = c.id;
  const all = E.scen.filter(s => s.c === c.id), list = cmpList(c), sent = E.sent[c.id];
  const ai = aiCompare(c, list);
  return `<div class="wpanel" style="padding:16px 15px"><div class="row" style="gap:12px;flex-wrap:wrap;justify-content:space-between">
      <div class="row" style="gap:10px;flex-wrap:wrap"><select class="esel big" onchange="go('#/ejendomme/sammenlign/'+this.value)">${E.cases.map(x => `<option value="${x.id}" ${x.id === c.id ? 'selected' : ''}>${esc(x.n)}</option>`).join('')}</select>
        <span class="sub">${c.b.map(b => bld(b).n).join(' · ')}</span></div>${horSel()}</div>
      <div class="chips" style="margin:14px 0 2px">${all.map(s => `<button class="chip ${E.cmp[c.id].includes(s.id) ? 'on' : ''}" onclick="cmpTog('${c.id}','${s.id}')">${E.cmp[c.id].includes(s.id) ? '✓ ' : ''}${s.id}: ${esc(s.n)}</button>`).join('')}
        <button class="chip" onclick="newScen('${c.id}')">+ Nyt scenarie</button></div><div class="sub" style="margin-top:6px">Vælg op til tre scenarier</div></div>
    ${list.length ? `<div class="egrid cmp">
      <div><div class="wpanel" style="padding:16px 15px"><b style="font-size:15px">Akkumulerede udgifter</b>${lineChart('c' + c.id, cmpSeries(c, list), E.hor, 760)}</div>
        ${behovPanel(c, list)}
        <div class="wpanel" style="padding:16px 15px;margin-top:14px">${cmpTable(c, list)}</div>
        <div class="wpanel" style="padding:14px 15px;margin-top:14px">${grundlag()}</div></div>
      <div><div class="aibox"><span class="spark">✦ AI-resumé af scenarierne</span><ul class="ai-list">${ai.map(a => `<li>${a[0]}<br><span class="src">${a[1]}</span></li>`).join('')}</ul></div>
        <div class="wpanel" style="padding:16px 15px;margin-top:14px"><div class="wsec" style="padding:0"><h5>Præsentér for politikerne</h5>
          ${sent ? `<p style="margin:0 0 12px;line-height:1.5"><span class="okc" style="display:inline-grid;margin-right:6px">✓</span>Sendt til <b>${meeting(sent.m).name} ${meeting(sent.m).date}</b>, punkt ${sent.n}.</p>
            <button class="btn btn-p" onclick="go('#/moede/${sent.m}/${sent.n}')">Åbn i Prepare</button>`
          : `<p class="sub" style="margin:0 0 12px;font-size:14px;line-height:1.5">Send sammenligningen til en dagsorden. Den vises med graf, tabel og AI-resumé på punktet, så byrådsmedlemmerne kan forberede sig og stille spørgsmål.</p>
            <button class="btn btn-p" onclick="sendOpen('${c.id}')">Send til dagsorden</button>`}</div></div></div></div>`
    : `<div class="wpanel" style="margin-top:14px"><div class="wsec">Vælg mindst ét scenarie.</div></div>`}`;
}
function cmpTog(cid, sid) {
  const a = E.cmp[cid];
  if (a.includes(sid)) E.cmp[cid] = a.filter(x => x !== sid);
  else if (a.length >= 3) { toast('Du kan sammenligne op til tre scenarier'); return; }
  else E.cmp[cid] = [...a, sid];
  render();
}

/* send til dagsorden → nyt punkt i Prepare */
function sendOpen(cid) { const c = ecase(cid); S.modal = { send: cid, mtg: 'by', title: c.n + ' – økonomiske scenarier', rec: cmpList(c)[0].id }; render(); }
function sendModal() {
  const m = S.modal, c = ecase(m.send), list = cmpList(c);
  return `<div class="modal" onclick="if(event.target===this){S.modal=null;render()}"><div class="box xmodal">
    <div class="mh">Send til dagsorden<button onclick="S.modal=null;render()" aria-label="Luk">×</button></div>
    <div class="mb"><div class="xstep"><h5>Møde</h5>${['by', 'ou'].map(id => { const mt = meeting(id); return `<label class="xchk"><input type="radio" name="mt" ${m.mtg === id ? 'checked' : ''} onchange="S.modal.mtg='${id}'"><span><b>${mt.name}</b><br><span class="sub">${mt.date} · ${mt.time} · ${mt.items.length} punkter</span></span></label>`; }).join('')}</div>
      <div class="xstep"><h5>Nyt punkt</h5><label class="ef"><span>Titel</span><input value="${esc(m.title)}" onchange="S.modal.title=this.value"></label>
        <label class="ef"><span>Forvaltningen anbefaler</span><select onchange="S.modal.rec=this.value">${list.map(s => `<option value="${s.id}" ${m.rec === s.id ? 'selected' : ''}>Scenarie ${s.id}: ${esc(s.n)}</option>`).join('')}<option value="" ${!m.rec ? 'selected' : ''}>Ingen anbefaling – til drøftelse</option></select></label></div>
      <div class="xstep"><h5>Med på punktet</h5><ul class="xfeat">${['Sammenligning af scenarie ' + list.map(s => s.id).join(', ') + ' med graf og tabel', 'AI-resumé med kildehenvisninger', 'Bilag: Scenarieanalyse (PDF) og bygningsdata', 'Byrådsmedlemmer får læseadgang til scenarierne'].map(f => `<li>${chk}<span>${f}</span></li>`).join('')}</ul></div>
      <div class="row" style="gap:10px;justify-content:flex-end"><button class="btn btn-o" onclick="S.modal=null;render()">Annullér</button><button class="btn btn-p" onclick="sendDo()">Opret punkt</button></div></div></div></div>`;
}
function sendDo() {
  const m = S.modal, c = ecase(m.send), list = cmpList(c), mt = meeting(m.mtg), rec = escen(m.rec);
  const ai = aiCompare(c, list), b = caseBase(c), rs = list.map(s => ({ s, r: calc(s) }));
  const it = {
    t: m.title, type: rec ? 'Beslutningssag' : 'Drøftelsessag', pages: 16,
    ind: rec ? [`at forvaltningen arbejder videre med scenarie ${rec.id}: ${rec.n},`, 'at der udarbejdes et anlægsforslag til budget 2028.'] : ['at scenarierne drøftes,', 'at forvaltningen på baggrund af drøftelsen kommer med en indstilling.'],
    desc: [c.desc || ('Sagen omfatter ' + b.bs.map(x => x.n).join(' og ') + '.'),
      `Ejendomscenteret har udarbejdet ${list.length} økonomiske scenarier, som sammenlignes med at fortsætte som nu. Bygningerne har i dag en samlet drift på ${mio(b.drift)} om året og et vedligeholdelsesefterslæb på ${mio(b.eft, 0)}.`],
    econ: rs.map(x => `Scenarie ${x.s.id}: anlæg ${mio(x.s.anlaeg, 0)}, nutidsværdi over ${E.hor} år ${mio(x.r.npvS, 0)}.`).join(' ') + ` Fortsæt som nu: ${mio(rs[0].r.npvB, 0)}.`,
    bilag: [['Scenarieanalyse: ' + c.n, 12], ['Bygningsdata (BBR, økonomi og tilstand)', 4]],
    sum: ai.slice(0, 4),
    qa: [{ q: 'Hvad koster det at fortsætte som nu?', a: `Over ${E.hor} år koster det ${mio(rs[0].r.totB, 0)} i faste priser, svarende til en nutidsværdi på ${mio(rs[0].r.npvB, 0)}. Heri indgår at indhente efterslæbet på ${mio(b.eft, 0)}.`, s: ['Bilag 1, s. 4'] },
      { q: 'Hvilket scenarie er billigst på lang sigt?', a: ai[0][0].replace(/<\/?b>/g, ''), s: ['Bilag 1, s. 7'] },
      { q: 'Hvad er usikkerhederne?', a: 'Anlægssummerne er overslag ud fra kvadratmeterpriser: renovering 15.000 kr./m² (Aarhus Kommunes standardpris), tilbygning 25.800 kr./m² (skoleudbygning 2024), plejeboliger 28.740 kr./m² (Social- og Boligstyrelsens maksimumsbeløb 2026) og et skøn på 33.000 kr./m² for ny skole. Usikkerheden er ±15 %. Salgsindtægterne afhænger af lokalplan og marked.', s: ['Bilag 1, s. 11'] }],
    comments: [], vote: [21, 4, 2], decision: rec ? `Byrådet besluttede, at forvaltningen arbejder videre med scenarie ${rec.id}: ${rec.n}.` : 'Scenarierne blev drøftet.',
    actions: rec ? [['XF', 't-blue', 'Opgave: Anlægsforslag – ' + rec.n, 'Til Ejendomscenteret · frist 1. april 2028', 'XFlow'], ['PD', 't-violet', 'Milepæl: Budget 2028', 'Årshjul · august 2027', 'Plandisc']] : [],
    scen: { c: c.id, ids: list.map(s => s.id) }
  };
  mt.items.push(it); E.items.push({ m: mt.id, it });
  const n = mt.items.length; S.comments[key(mt.id, n)] = [];
  E.sent[c.id] = { m: mt.id, n }; S.modal = null; render(); toast('Punkt ' + n + ' er oprettet på dagsordenen for ' + mt.name);
}

/* vises på dagsordenspunktet i Forbered */
function scenEmbed(sc) {
  const c = ecase(sc.c); if (!c) return '';
  const list = sc.ids.map(escen).filter(Boolean);
  return `<h4>Scenarier fra Ejendomsøkonomi:</h4><div class="embed">${lineChart('p' + c.id, cmpSeries(c, list), E.hor, 520)}${cmpTable(c, list, true)}
    <a class="elink" onclick="go('#/ejendomme/sammenlign/${c.id}')">Åbn scenarierne i Ejendomsøkonomi →</a></div>`;
}

/* vises i Afvikl (sekretariatet) og på storskærmen */
function scenAfvikl(sc) {
  const list = sc.ids.map(escen).filter(Boolean); if (!list.length) return '';
  return `<div class="wsec"><h5>Scenarier fra Ejendomsøkonomi</h5>
    <div class="bilist">${list.map((s, i) => { const r = calc(s); return `<button onclick="bigOpen('${s.id}')"><span class="lk" style="border-top:2px solid ${SC_COL[i]};width:18px;margin:0"></span>${s.id}: ${esc(s.n)}<small>${mio(r.npvS, 0)}</small></button>`; }).join('')}</div>
    <div class="row" style="gap:10px;flex-wrap:wrap"><button class="btn btn-p" onclick="bigOpen()">Vis scenarier på storskærm</button>
    <button class="btn btn-o" onclick="go('#/ejendomme/sammenlign/${sc.c}')">Åbn i Ejendomsøkonomi</button></div></div>`;
}
/* f = scenarie i fokus (null = alle), set = navn på funktion der skifter fokus, pre = præfiks til graf-id */
function bigFocus(id) { S.big.focus = id; render(); }
function scenBig(sc, f = S.big && S.big.focus, set = 'bigFocus', pre = 's') {
  const c = ecase(sc.c), list = sc.ids.map(escen).filter(Boolean); if (!c || !list.length) return '';
  const fi_ = list.findIndex(s => s.id === f);
  const tabs = `<div class="btabs"><button class="${fi_ < 0 ? 'on' : ''}" onclick="${set}(null)">Alle scenarier</button>${list.map((s, i) => `<button class="${fi_ === i ? 'on' : ''}" onclick="${set}('${s.id}')"><span class="lk" style="border-top:3px solid ${SC_COL[i]};width:20px;margin:0"></span>Scenarie ${s.id}</button>`).join('')}</div>`;
  if (fi_ < 0) {
    const ai = aiCompare(c, list).slice(0, 3);
    return `${tabs}<div class="bgrid"><div>${lineChart(pre + c.id, cmpSeries(c, list), E.hor, 700, 0.42)}</div>
      <div><div class="bai"><span class="spark">✦ Det vigtigste</span><ul>${ai.map(a => `<li>${a[0]}<br><span class="src">${a[1]}</span></li>`).join('')}</ul></div></div></div>
      <div class="btab">${cmpTable(c, list, true)}</div>`;
  }
  const s = list[fi_], r = calc(s), d = r.npvS - r.npvB;
  return `${tabs}<div class="bfocus"><h2>${s.id}: ${esc(s.n)} <span class="tag t-blue">${SCEN_TYPES[s.type]}</span></h2><p>${esc(s.note || '')}</p>
    <div class="ekpi bkpi">${[['Anlæg', mio(s.anlaeg, 0), s.start + '–' + (s.start + s.years - 1)], ['Drift pr. år efter', mio(r.driftAfter), 'I dag ' + mio(r.driftNow)],
      ['Nutidsværdi ' + E.hor + ' år', mio(r.npvS, 0), 'Fortsæt som nu ' + mio(r.npvB, 0)], ['Ift. fortsæt som nu', (d <= 0 ? '−' : '+') + mio(Math.abs(d), 0), d <= 0 ? 'billigere' : 'dyrere'], ['CO₂', s.co2 + ' %', 'ændring i udledning']]
      .map(k => `<div><span class="sub">${k[0]}</span><b>${k[1]}</b><small>${k[2]}</small></div>`).join('')}</div>
    ${lineChart(pre + 'f' + s.id, [{ n: 'Fortsæt som nu', c: BASE_COL, dash: true, data: r.cumB }, { n: 'Scenarie ' + s.id, c: SC_COL[fi_], data: r.cumS }], E.hor, 1100, 0.3)}</div>`;
}

/* beregningsgrundlag: nøgletal med kilder, skøn markeret */
function grundlag() {
  const val = x => typeof x.v === 'object' ? Object.entries(x.v).map(([k, v]) => x.t === NOGLETAL.andel.t ? STAND[k][1] + ' ' + v * 100 + ' %' : k + ' ' + nf(v, 0)).join(' · ') : nf(x.v, 2) + ' ' + (x.u || '');
  return `<details class="egrund"><summary>Beregningsgrundlag og kilder</summary>
    <table class="ctab"><tbody>${Object.keys(NOGLETAL).map(k => ntInfo(k)).map(x => `<tr><td>${x.t}</td><td>${val(x)}</td><td>${x.ds ? `<span class="tag t-blue">${dsName(x.ds)}</span> ` : x.skon ? '<span class="tag t-amber">Skøn</span> ' : ''}<span class="sub">${x.src}</span></td></tr>`).join('')}</tbody></table>
    <p class="sub" style="margin:8px 0 0">Priser i 2026-niveau for en provinskommune, ekskl. moms (kommunen får momsen refunderet). Drift og efterslæb pr. bygning: økonomisystem og tilstandsvurdering (fiktive tal for Vestby Kommune).</p></details>`;
}

/* ---------- datakilder og dataøkosystem ---------- */
const riskTag = id => { const r = KLIMARISIKO[id]; return `<span class="tag ${r === 'Høj' ? 't-red' : r === 'Middel' ? 't-amber' : 't-green'}">${r}</span>`; };
const dsChips = ids => ids.filter(dsOn).map(id => `<span class="src">${dsName(id)}</span>`).join('');
function udn(c, cap) { const p = PROGNOSE[c.id]; if (!p || !cap) return '–'; const u = Math.round(100 * p.data[9] / cap); return `${u} %<small>${nf(p.data[9], 0)} af ${nf(cap, 0)} ${p.unit}</small>`; }
function behovPanel(c, list) {
  const p = PROGNOSE[c.id]; if (!p || !dsOn('prognose')) return '';
  const capS = list.filter(s => s.cap && s.cap !== p.capNow).slice(0, 2);
  const series = [{ n: 'Prognose', c: '#123151', data: p.data }, { n: 'Kapacitet i dag', c: BASE_COL, dash: true, data: p.data.map(() => p.capNow) },
    ...capS.map(s => ({ n: 'Kapacitet ' + s.id, short: 'Kapacitet ' + s.id, c: SC_COL[list.indexOf(s)], dash: true, data: p.data.map(() => s.cap) }))];
  return `<div class="wpanel" style="padding:16px 15px;margin-top:14px"><div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><b style="font-size:15px">${p.t}</b><span>${dsChips(['prognose', 'dst'])}</span></div>
    ${lineChart('pr' + c.id, series, p.data.length, 760, 0.34, { y0: 2026, unit: p.unit, axis: p.unit })}</div>`;
}
function dataInsights(c, list) {
  const out = [], p = PROGNOSE[c.id];
  if (p && dsOn('prognose')) {
    const first = p.data[0], y35 = p.data[9], fall = y35 < first;
    const us = list.filter(s => s.cap).map(s => ({ s, u: y35 / s.cap })), ok = us.filter(x => x.u <= 1);
    const fit = ok.length ? ok.sort((a, z) => z.u - a.u)[0] : us.sort((a, z) => a.u - z.u)[0];
    const why = !fit ? '' : ok.length ? ` <b>Scenarie ${fit.s.id}</b> passer bedst til behovet med en udnyttelse på ${Math.round(fit.u * 100)} %.`
      : ` Ingen af scenarierne har kapacitet nok i 2035 – <b>scenarie ${fit.s.id}</b> kommer tættest (${Math.round(fit.u * 100)} % udnyttelse).`;
    out.push([`${p.t} ${fall ? 'falder' : 'stiger'} fra ${first} til ${y35} ${p.unit} i 2035.${why}`, 'Skole- og ældreprognose 2026']);
  }
  if (dsOn('klima')) { const hi = caseBase(c).bs.filter(b => KLIMARISIKO[b.id] === 'Høj'); if (hi.length) out.push([`${hi.map(b => b.n).join(' og ')} ligger i et område med høj risiko for skybrud. Det taler for at bygge nyt et andet sted frem for at renovere.`, 'Klimaatlas (DMI)']); }
  if (dsOn('plan')) { const pl = caseBase(c).bs.filter(b => PLANFORHOLD[b.id] && /boliger/.test(PLANFORHOLD[b.id])); if (pl.length) out.push([`${pl.map(b => b.n).join(' og ')} kan sælges til boliger uden ny lokalplan (${PLANFORHOLD[pl[0].id].toLowerCase()}).`, 'Plandata.dk']); }
  return out;
}
function eData() {
  const sel = DATASOURCES.find(d => d.id === E.dsSel) || DATASOURCES[0], st = E.ds[sel.id], on = st.on;
  const nOn = DATASOURCES.filter(d => dsOn(d.id)).length;
  const fed = new Set(sel.feeds);
  const col = g => `<div class="dgrp"><h6>${DATA_GROUPS[g]}</h6>${DATASOURCES.filter(d => d.g === g).map(d => `<button class="dsrc ${d.id === sel.id ? 'sel' : ''} ${dsOn(d.id) ? 'on' : ''}" onclick="E.dsSel='${d.id}';render()"><i class="dot"></i><span><b>${d.n}</b><small>${d.owner}</small></span></button>`).join('')}</div>`;
  const ovs = sel.ov ? Object.entries(sel.ov).filter(([, o]) => typeof o.v === 'number') : [];
  return `<div class="wpanel" style="padding:16px 15px"><div class="row" style="justify-content:space-between;gap:12px;flex-wrap:wrap">
      <div><b style="font-size:16px">Dataøkosystem</b><div class="sub">${nOn} af ${DATASOURCES.length} datakilder er forbundet · forbindelserne er simulerede i prototypen</div></div>
      <button class="btn btn-o" onclick="dsSyncAll()">${E.dsBusy === 'all' ? '<span class="spinner"></span> Synkroniserer…' : 'Synkronisér alle'}</button></div>
    <div class="deco">
      <div class="dcol">${['off', 'abo', 'egen'].map(col).join('')}</div>
      <div class="darr" aria-hidden="true">→</div>
      <div class="dcol dmodel"><h6>Ejendomsøkonomi</h6>${Object.entries(DATA_NODES).map(([k, v]) => { const n = DATASOURCES.filter(d => d.feeds.includes(k) && dsOn(d.id)).length; return `<div class="dnode ${fed.has(k) ? 'hit' : ''}"><b>${v}</b><small>${n} ${n === 1 ? 'kilde' : 'kilder'}</small></div>`; }).join('')}</div>
      <div class="darr" aria-hidden="true">→</div>
      <div class="dcol dout"><h6>FirstAgenda · Visma Public Technologies</h6>
        <div class="dnode out"><b>Prepare</b><small>Scenarier på dagsordenen, storskærm og Live</small></div><div class="dsub">↓</div>
        <div class="dnode out dlogo">${vLogo('xflow', 'vlogo lg')}<span><b>XFlow</b><small>Beslutninger bliver til opgaver</small></span></div><div class="dsub">↓</div>
        <div class="dnode out dlogo">${vLogo('plandisc', 'vlogo lg')}<span><b>Plandisc</b><small>Milepæle i årshjulet</small></span></div></div>
    </div></div>
  <div class="wpanel" style="margin-top:14px"><div class="wsec">
    <div class="row" style="gap:14px;align-items:flex-start;flex-wrap:wrap"><div style="flex:1;min-width:240px">
      <div class="xname"><b style="font-size:18px">${sel.n}</b><span class="tag ${on ? 't-green' : 't-grey'}">${on ? 'Forbundet' : 'Ikke forbundet'}</span><span class="tag t-blue">${DATA_GROUPS[sel.g]}</span></div>
      <div class="sub">${sel.owner}</div><p style="margin:10px 0;font-size:15px;line-height:1.5;color:var(--text)">${sel.desc}</p></div>
      <div class="row" style="gap:10px">${on ? `<button class="btn btn-o" onclick="dsToggle('${sel.id}')">Afbryd</button><button class="btn btn-p" onclick="dsSync('${sel.id}')">${E.dsBusy === sel.id ? '<span class="spinner"></span> Synkroniserer…' : 'Synkronisér nu'}</button>`
        : `<button class="btn btn-p" onclick="dsToggle('${sel.id}')">${E.dsBusy === sel.id ? '<span class="spinner"></span> Forbinder…' : 'Tilslut'}</button>`}</div></div>
    <dl class="kv dkv">${[['Opdateres', sel.freq], ['Sidst synkroniseret', on ? st.sync : '–'], ['Fodrer', sel.feeds.map(f => DATA_NODES[f]).join(', ')]].map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl>
    <div class="h2" style="margin-top:16px">Felter</div><div class="chips">${sel.fields.map(f => `<span class="chip" style="cursor:default">${f}</span>`).join('')}</div>
    ${ovs.length ? `<div class="h2" style="margin-top:10px">Påvirker beregningen</div><ul class="xfeat">${ovs.map(([k, o]) => `<li>${chk}<span><b>${NOGLETAL[k].t}:</b> ${nf(o.v, 0)} ${NOGLETAL[k].u} ${on ? '' : `<span class="sub">(i stedet for ${NOGLETAL[k].skon ? 'skøn på' : ''} ${nf(NOGLETAL[k].v, 0)} – kræver forbindelse)</span>`}</span></li>`).join('')}</ul>` : ''}
    ${dsUse(sel.id)}</div></div>`;
}
function dsUse(id) {
  const use = { klima: 'Klimarisiko vises i bygningsoversigten og i AI-resuméet.', prognose: 'Behovsprognose og udnyttelse i 2035 vises under Sammenlign og præsentér.', dst: 'Befolkningsfremskrivningen ligger bag prognosen for behov.', plan: 'Planforhold vises på bygningerne, og AI-resuméet nævner grunde, der kan sælges til boliger.', bbr: 'Areal og opførelsesår i bygningsoversigten.', oko: 'Drift pr. bygning i bygningsoversigten og i alle scenarier.', fmsys: 'Stand og efterslæb i bygningsoversigten og i "Fortsæt som nu".', fmnt: 'Kalkulationsrente og CO₂e-pris i alle beregninger.', resights: 'Kan give markedspriser til salgsindtægten.', forbrug: 'Kan erstatte beregnet energiforbrug med målt forbrug.' }[id];
  return use ? `<div class="h2" style="margin-top:10px">Bruges i appen</div><p style="margin:0;font-size:14px;color:var(--text)">${use}</p>` : '';
}
const nowStr = () => { const d = new Date(), p = x => String(x).padStart(2, '0'); return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`; };
function dsSync(id) { E.dsBusy = id; render(); setTimeout(() => { E.dsBusy = null; E.ds[id].sync = nowStr(); render(); toast(dsName(id) + ' er synkroniseret'); }, 900); }
function dsSyncAll() { E.dsBusy = 'all'; render(); setTimeout(() => { E.dsBusy = null; DATASOURCES.forEach(d => { if (dsOn(d.id)) E.ds[d.id].sync = nowStr(); }); render(); toast('Alle forbundne datakilder er synkroniseret'); }, 1300); }
function dsToggle(id) {
  if (dsOn(id)) { E.ds[id].on = false; render(); toast(dsName(id) + ' er afbrudt – beregningen bruger nu standardværdier'); return; }
  E.dsBusy = id; render(); setTimeout(() => { E.dsBusy = null; E.ds[id] = { on: true, sync: nowStr() }; render(); toast(dsName(id) + ' er forbundet'); }, 1000);
}
