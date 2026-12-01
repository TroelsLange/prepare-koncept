// Fiktive data til konceptprototypen. Vestby Kommune findes ikke.
const USER = { name: 'Mette Holm', initials: 'MH', role: 'Byrådsmedlem', committees: 'Økonomiudvalget, Klima- og Miljøudvalget' };

const MEETINGS = [
  {
    id: 'ou', name: 'Økonomiudvalget', date: '09.12.2026', d: '9', mon: 'dec', time: '15:00 – 17:00',
    place: 'Rådhuset, mødelokale 1', pages: 112, status: ['t-green', 'Klar til forberedelse'],
    items: [
      {
        t: 'Godkendelse af dagsorden', type: 'Beslutningssag', pages: 1,
        ind: ['at dagsordenen godkendes.'],
        desc: ['Dagsordenen er udsendt i henhold til styrelsesvedtægten.'],
        bilag: [],
        sum: [['Formalia – ingen bemærkninger fra forvaltningen.', 'Indstilling']],
        qa: [], comments: [],
        vote: null, decision: 'Godkendt.', actions: []
      },
      {
        t: 'Budgetopfølgning 3. kvartal 2026', type: 'Beslutningssag', pages: 24,
        ind: ['at budgetopfølgningen tages til efterretning,', 'at der gives en tillægsbevilling på 4,2 mio. kr. til det specialiserede børneområde.'],
        desc: ['Budgetopfølgningen viser et forventet merforbrug på serviceudgifterne på 6,8 mio. kr., primært på det specialiserede børneområde og ældreområdet.',
               'Forvaltningen foreslår, at merforbruget på børneområdet dækkes af kassebeholdningen, mens ældreområdet håndterer merforbruget inden for egen ramme.'],
        econ: 'Kassebeholdningen nedskrives med 4,2 mio. kr. Den forventede gennemsnitlige likviditet er herefter 182 mio. kr.',
        bilag: [['Budgetopfølgning Q3 2026', 19], ['Notat om børneområdet', 5]],
        sum: [['Forventet merforbrug på <b>6,8 mio. kr.</b> på serviceudgifterne.', 'Bilag 1, s. 3'],
              ['Tillægsbevilling på <b>4,2 mio. kr.</b> til det specialiserede børneområde.', 'Indstilling'],
              ['Ældreområdet skal finde 2,6 mio. kr. inden for egen ramme.', 'Bilag 1, s. 11']],
        qa: [{ q: 'Hvorfor stiger udgifterne på børneområdet?', a: 'Stigningen skyldes primært 9 flere anbringelser end budgetteret og højere priser på private opholdssteder.', s: ['Bilag 2, s. 2'] },
             { q: 'Hvad betyder det for kassebeholdningen?', a: 'Kassebeholdningen falder med 4,2 mio. kr. til en forventet gennemsnitlig likviditet på 182 mio. kr., hvilket stadig er over kommunens politiske mål på 150 mio. kr.', s: ['Bilag 1, s. 15'] }],
        comments: [{ who: 'Lise Holm', time: '7.dec., 09:40', txt: 'Hvad er planen for at nedbringe antallet af anbringelser næste år?' }],
        vote: [9, 0, 0], decision: 'Taget til efterretning. Tillægsbevilling på 4,2 mio. kr. anbefales godkendt over for Byrådet.',
        actions: [['XF', 't-blue', 'Opgave: Handleplan for børneområdet', 'Til Børn og Unge · frist 1. februar 2027', 'XFlow']]
      },
      {
        t: 'Klimahandleplan 2027–2030', type: 'Beslutningssag', pages: 69, main: true,
        ind: ['at Klimahandleplan 2027–2030 godkendes,', 'at planen sendes i borgerhøring om de lokale delindsatser,', 'at der afrapporteres årligt til Byrådet.'],
        desc: ['Byrådet vedtog i 2022 kommunens første klimahandleplan. Forvaltningen har nu udarbejdet en ny plan, der skærper målet for CO₂-reduktion til <span class="mark-g">70 % i 2030 i forhold til 1990</span>.',
               'Planen har været i offentlig høring fra 15. september til 27. oktober 2026, og der er indkommet 46 høringssvar. Forvaltningen har på baggrund af høringen justeret indsatsen for kollektiv trafik i landdistrikterne.'],
        econ: 'Den samlede anlægsudgift udgør 38,5 mio. kr. over fire år. Heraf er 21 mio. kr. afsat i budget 2027.',
        bilag: [['Klimahandleplan 2027–2030', 42], ['Høringsnotat', 18], ['Økonomisk konsekvensvurdering', 9]],
        sum: [['Nyt mål: <b>70 % CO₂-reduktion i 2030</b> (før 60 %).', 'Bilag 1, s. 4'],
              ['Samlet pris <b>38,5 mio. kr.</b> – 17,5 mio. kr. er ikke finansieret efter 2027.', 'Bilag 3, s. 5'],
              ['46 høringssvar; mest kritik af kollektiv trafik i landdistrikter.', 'Bilag 2, s. 3'],
              ['Indstillingen kræver <b>borgerhøring</b> og <b>årlig afrapportering</b>.', 'Indstilling']],
        memory: 'Byrådet vedtog Klimahandleplan 2022–2026 d. 14.03.2022 (pkt. 7). Status: 4 af 6 indsatser gennemført, 2 forsinket.',
        qa: [{ q: 'Hvad koster planen?', a: 'Planen har en samlet anlægsudgift på 38,5 mio. kr. over fire år. Heraf er 21 mio. kr. allerede afsat i budget 2027, mens de resterende 17,5 mio. kr. kræver prioritering i budget 2028–2030.', s: ['Bilag 3, s. 2', 'Bilag 3, s. 5'] },
             { q: 'Hvad sagde høringssvarene?', a: 'Der kom 46 høringssvar. Hovedparten støtter planen. Kritikken handler især om kollektiv trafik i landdistrikterne (14 svar) og tempoet i udfasning af oliefyr (9 svar).', s: ['Bilag 2, s. 3–7'] },
             { q: 'Hvad er ændret siden 2022?', a: 'Målet er skærpet fra 60 % til 70 % CO₂-reduktion i 2030. Nyt er et særskilt spor for landbrug og krav om årlig afrapportering til Byrådet.', s: ['Bilag 1, s. 4', 'BY 14.03.2022, pkt. 7'] },
             { q: 'Hvilke risici er der?', a: 'Forvaltningen peger på afhængighed af statslige puljemidler, mangel på håndværkere til energirenoveringer og usikre priser på varmepumper.', s: ['Bilag 3, s. 8'] }],
        comments: [{ who: 'Anders Krogh', time: '8.dec., 14:25', txt: 'Kan vi få belyst konsekvenserne for landbruget inden Byrådet?' },
                   { who: 'Dig', time: '8.dec., 16:02', txt: 'Enig – og finansieringen efter 2027. Hvad hvis puljemidlerne udebliver?' }],
        vote: [7, 2, 0],
        decision: 'Anbefales godkendt over for Byrådet med 7 stemmer for og 2 imod (V). Udvalget bad forvaltningen om at belyse konsekvenserne for landbruget inden Byrådets behandling.<br><br>Planen sendes i borgerhøring om de lokale delindsatser i 8 uger. Der afrapporteres årligt til Byrådet, første gang i juni 2027.',
        actions: [['XF', 't-blue', 'Borgerhøring om lokale klimaindsatser', 'Selvbetjeningsløsning med høringsformular, 8 uger, publiceres på kommunens hjemmeside', 'XFlow'],
                  ['XF', 't-blue', 'Opgave: Konsekvensnotat for landbruget', 'Til Teknik og Miljø · frist 14. december 2026 · klar til Byrådets møde 16. december', 'XFlow'],
                  ['PD', 't-violet', 'Årlig afrapportering til Byrådet', 'Statusrapport lægges i årshjulet – første gang juni 2027', 'Plandisc']]
      },
      {
        t: 'Udbud af kantinedrift', type: 'Beslutningssag', pages: 12,
        ind: ['at kantinedriften på rådhuset sendes i udbud med krav om 60 % økologi.'],
        desc: ['Den nuværende kontrakt udløber 31. august 2027. Forvaltningen anbefaler et udbud med skærpede krav til økologi og madspild.'],
        econ: 'Forventet kontraktsum 3,1 mio. kr. årligt, svarende til nuværende niveau.',
        bilag: [['Udbudsstrategi', 12]],
        sum: [['Kontrakten udløber <b>31. august 2027</b>.', 'Sagsfremstilling'], ['Krav om <b>60 % økologi</b> og måling af madspild.', 'Bilag 1, s. 4']],
        qa: [{ q: 'Bliver det dyrere?', a: 'Forvaltningen forventer en uændret kontraktsum på ca. 3,1 mio. kr. årligt, fordi øget økologi modsvares af mindre madspild.', s: ['Bilag 1, s. 7'] }],
        comments: [],
        vote: [9, 0, 0], decision: 'Godkendt som indstillet.',
        actions: [['XF', 't-blue', 'Udbudsproces for kantinedrift', 'Til Indkøb · udbud offentliggøres 1. marts 2027', 'XFlow']]
      },
      { t: 'Personalesag', type: 'Lukket punkt', lock: true, pages: 3, ind: [], desc: [], bilag: [], sum: [], qa: [], comments: [], vote: null, decision: 'Godkendt.', actions: [] }
    ]
  },
  {
    id: 'kmu', name: 'Klima- og Miljøudvalget', date: '11.12.2026', d: '11', mon: 'dec', time: '16:00 – 18:00',
    place: 'Rådhuset, mødelokale 3', pages: 64, status: ['t-amber', 'Bilag tilføjet i dag'],
    items: [
      { t: 'Godkendelse af dagsorden', type: 'Beslutningssag', pages: 1, ind: ['at dagsordenen godkendes.'], desc: ['Dagsordenen er udsendt rettidigt.'], bilag: [], sum: [['Formalia.', 'Indstilling']], qa: [], comments: [], vote: null, decision: 'Godkendt.', actions: [] },
      {
        t: 'Plan for klimatilpasning ved Vestby Å', type: 'Beslutningssag', pages: 41,
        ind: ['at forslag til klimatilpasning ved Vestby Å sendes i høring.'],
        desc: ['Kraftige regnhændelser har tre gange siden 2023 givet oversvømmelser i den nordlige bydel. Forvaltningen foreslår et regnvandsbassin og forhøjede diger.'],
        econ: 'Anlægsudgift 12,4 mio. kr., heraf 60 % finansieret af forsyningen.',
        bilag: [['Projektbeskrivelse', 28], ['Miljøscreening', 13]],
        sum: [['Tre oversvømmelser siden 2023.', 'Sagsfremstilling'], ['Pris <b>12,4 mio. kr.</b>, 60 % betales af forsyningen.', 'Bilag 1, s. 9']],
        qa: [{ q: 'Hvem betaler?', a: 'Vestby Forsyning betaler 60 % via vandtaksterne. Kommunens andel er 4,96 mio. kr.', s: ['Bilag 1, s. 9'] }],
        comments: [], vote: [7, 0, 0], decision: 'Sendes i høring som indstillet.',
        actions: [['XF', 't-blue', 'Høring om klimatilpasning ved Vestby Å', 'Selvbetjeningsløsning, 6 uger', 'XFlow']]
      },
      {
        t: 'Orientering om affaldssortering', type: 'Orienteringssag', pages: 22,
        ind: ['at orienteringen tages til efterretning.'],
        desc: ['Sorteringsgraden for husholdningsaffald er steget fra 41 % til 53 % siden indførelsen af 10-fraktionsordningen.'],
        bilag: [['Statusrapport affald 2026', 22]],
        sum: [['Sorteringsgraden er steget til <b>53 %</b>.', 'Bilag 1, s. 2']],
        qa: [], comments: [], vote: null, decision: 'Taget til efterretning.', actions: []
      }
    ]
  },
  {
    id: 'by', name: 'Byrådet', date: '16.12.2026', d: '16', mon: 'dec', time: '17:00 – 21:00',
    place: 'Byrådssalen', pages: 38, status: ['t-grey', 'Udsendes 9. dec.'],
    items: [
      { t: 'Godkendelse af dagsorden', type: 'Beslutningssag', pages: 1, ind: ['at dagsordenen godkendes.'], desc: ['Dagsordenen er udsendt rettidigt.'], bilag: [], sum: [['Formalia.', 'Indstilling']], qa: [], comments: [], vote: null, decision: 'Godkendt.', actions: [] },
      {
        t: 'Klimahandleplan 2027–2030', type: 'Beslutningssag', pages: 2,
        ind: ['at Klimahandleplan 2027–2030 godkendes.'],
        desc: ['Økonomiudvalget behandlede sagen 9. december 2026 og anbefaler planen godkendt (7 for, 2 imod). Konsekvensnotat for landbruget eftersendes.'],
        bilag: [['Konsekvensnotat for landbruget (eftersendes)', 0]],
        sum: [['Anbefalet af Økonomiudvalget med 7 stemmer for og 2 imod.', 'ØU 09.12.2026, pkt. 3']],
        qa: [], comments: [], vote: [21, 4, 0], decision: 'Godkendt.', actions: []
      },
      {
        t: 'Tillægsbevilling til det specialiserede børneområde', type: 'Beslutningssag', pages: 2,
        ind: ['at der gives en tillægsbevilling på 4,2 mio. kr.'],
        desc: ['Økonomiudvalget anbefaler tillægsbevillingen godkendt.'],
        bilag: [], sum: [['Anbefalet enstemmigt af Økonomiudvalget.', 'ØU 09.12.2026, pkt. 2']],
        qa: [], comments: [], vote: [25, 0, 0], decision: 'Godkendt.', actions: []
      }
    ]
  }
];

const TRACK = [
  { t: 'Klimahandleplan 2022–2026', u: 'BY', d: '14.03.22', o: 'Teknik og Miljø', p: 67, s: ['t-amber', 'Forsinket'],
    log: [['#2fa84f', '2022', 'Energirenovering af 14 skoler – gennemført'], ['#2fa84f', '2023', 'Elbusser på 3 bybuslinjer – gennemført'], ['#2fa84f', '2024', 'Solceller på kommunale tage – gennemført'], ['#2fa84f', '2025', 'Grønne indkøbskrav – gennemført'], ['#f2a33a', '2026', 'Flextrafik i landdistrikter – forsinket'], ['#f2a33a', '2026', 'Udfasning af oliefyr – forsinket']] },
  { t: 'Ny skolestruktur, Nordområdet', u: 'BY', d: '27.05.25', o: 'Børn og Unge', p: 85, s: ['t-blue', 'I gang'],
    log: [['#2fa84f', 'Aug 2025', 'Høring gennemført (XFlow)'], ['#2fa84f', 'Jan 2026', 'Sammenlægning af to skoler'], ['#1777cf', 'Aug 2027', 'Ny overbygning åbner']] },
  { t: 'Digital borgerservice 2026', u: 'ØU', d: '12.02.26', o: 'Borgerservice', p: 100, s: ['t-grey', 'Gennemført'],
    log: [['#2fa84f', 'Mar 2026', '22 nye selvbetjeningsløsninger i XFlow'], ['#2fa84f', 'Okt 2026', 'Evaluering forelagt udvalget']] },
  { t: 'Udbud af ældremad', u: 'SSU', d: '03.09.25', o: 'Sundhed og Omsorg', p: 40, s: ['t-red', 'Frist overskredet'],
    log: [['#2fa84f', 'Okt 2025', 'Udbudsmateriale udarbejdet'], ['#e23b3b', 'Jun 2026', 'Kontraktstart – overskredet, klage behandles']] },
  { t: 'Ny cykelstiplan', u: 'TMU', d: '19.11.25', o: 'Teknik og Miljø', p: 30, s: ['t-blue', 'I gang'],
    log: [['#2fa84f', 'Feb 2026', 'Borgerinddragelse gennemført'], ['#1777cf', 'Maj 2027', 'Første etape anlægges']] }
];

const MEMORY = [
  { k: /trafik|bus|land/, t: 'kollektiv trafik i landdistrikterne', r: [
    ['Byrådet 14.03.2022', 'Pulje på 2 mio. kr. til flextrafik i landdistrikter', 'BY pkt. 7'],
    ['Klima- og Miljøudvalget 05.06.2024', 'Forsøg med samkørsel i 3 landsbyer – lav brug ved evaluering', 'KMU pkt. 4'],
    ['Økonomiudvalget 09.12.2026', 'Indsatsen justeret efter 14 høringssvar', 'ØU pkt. 3']] },
  { k: /skole|børn|anbring/, t: 'skoler og børneområdet', r: [
    ['Byrådet 27.05.2025', 'Ny skolestruktur i Nordområdet vedtaget', 'BY pkt. 12'],
    ['Økonomiudvalget 09.12.2026', 'Tillægsbevilling på 4,2 mio. kr. til det specialiserede børneområde', 'ØU pkt. 2']] },
  { k: /klima|co2|co₂|energi/, t: 'klima og energi', r: [
    ['Byrådet 14.03.2022', 'Klimahandleplan 2022–2026 vedtaget – mål om 60 % reduktion', 'BY pkt. 7'],
    ['Økonomiudvalget 09.12.2026', 'Klimahandleplan 2027–2030 anbefalet – mål om 70 % reduktion', 'ØU pkt. 3']] }
];

const WHEEL = [
  { m: 0, t: 'Budgetseminar', c: '#e23b3b' }, { m: 2, t: 'Regnskab 2026', c: '#1777cf' },
  { m: 5, t: 'Klimastatus til Byrådet', c: '#7a5af5' }, { m: 7, t: 'Budgetforhandlinger', c: '#2fa84f' },
  { m: 11, t: 'Økonomiudvalget 9. dec.', c: '#2fa84f', go: 'ou' }, { m: 11, t: 'Klima- og Miljøudvalget 11. dec.', c: '#f2a33a', go: 'kmu' },
  { m: 11, t: 'Byrådet 16. dec.', c: '#1777cf', go: 'by' }
];

/* Applikationsudvidelser under Indstillinger. status: 'active' (altid slået til), 'available' (kan aktiveres), 'soon' (kommer senere) */
const EXTENSIONS = [
  { id: 'ejd', name: 'Ejendomsøkonomi', vendor: 'Visma Public Technologies', logo: 'EØ', color: '#0f6dba', status: 'available', isNew: true,
    route: '#/ejendomme', tip: 'Ejendomsøkonomi',
    desc: 'Kommunen som bygherre: planlæg den kommende bygningsmasse og lav økonomiske scenarier for de bygninger, kommunen ejer.',
    features: ['Overblik over kommunens bygninger: areal, alder, stand og driftsudgifter',
      'Økonomiske scenarier: renovér, nybyg, sammenlæg eller afhænd – med anlægs- og driftsøkonomi over 10–30 år',
      'Sammenlign scenarier side om side, med AI-resumé og kildehenvisninger',
      'Send et scenarie som bilag til et dagsordenspunkt og præsentér det på byrådsmødet i FirstAgenda'],
    roles: [['sek', 'Sekretariat og Økonomi', 'Opretter og redigerer scenarier', true],
      ['ejd', 'Ejendomscenter (Teknik og Miljø)', 'Vedligeholder bygningsdata', true],
      ['pol', 'Byrådsmedlemmer', 'Ser scenarier, når de er sendt med på en dagsorden', true]],
    sources: [['bbr', 'Bygnings- og Boligregistret (BBR)', 'Areal, opførelsesår og anvendelse', true],
      ['oko', 'Økonomisystem', 'Faktiske drifts- og vedligeholdelsesudgifter', true],
      ['tilst', 'Tilstandsrapporter', 'Uploades manuelt som PDF', false]] },
  { id: 'xflow', name: 'XFlow', vendor: 'Visma Public Technologies', logo: 'XF', img: 'logo-xflow.webp', imgPad: true, color: '#2fa84f', status: 'active',
    desc: 'Beslutninger bliver til opgaver og sagsgange i XFlow, og fremdriften vises under Beslutninger.' },
  { id: 'plandisc', name: 'Plandisc', vendor: 'Visma Public Technologies', logo: 'PD', img: 'logo-plandisc.jpg', color: '#7a5af5', status: 'active',
    desc: 'Møder, budgetproces og afrapporteringer synkroniseres med kommunens årshjul.' },
  { id: 'borger', name: 'Borgerinddragelse', vendor: 'Visma Public Technologies', logo: 'BI', color: '#9aa5b1', status: 'soon',
    desc: 'Høringer og borgerinput knyttet direkte til dagsordenspunkter.' }
];

/* ---------- Ejendomsøkonomi ----------
   Bygninger ejet af Vestby Kommune. Beløb i mio. kr. (faste priser). stand: 1 God · 2 Middel · 3 Dårlig.
   drift = årlige drifts- og vedligeholdelsesudgifter · eft = vedligeholdelsesefterslæb · udn = udnyttelse af kapacitet i % */
const BUILDINGS = [
  { id: 'nord', n: 'Nordskolen', type: 'Skole', addr: 'Skolevej 4', m2: 6800, year: 1962, stand: 3, energi: 'E', udn: 58, drift: 7.1, eft: 48, cap: '410 af 700 elever' },
  { id: 'bakke', n: 'Bakkeskolen', type: 'Skole', addr: 'Bakkedraget 12', m2: 5200, year: 1971, stand: 2, energi: 'D', udn: 64, drift: 5.4, eft: 22, cap: '330 af 520 elever' },
  { id: 'aaskov', n: 'Åskov Skole', type: 'Skole', addr: 'Åvej 30', m2: 7400, year: 2004, stand: 1, energi: 'B', udn: 91, drift: 5.9, eft: 4, cap: '680 af 750 elever' },
  { id: 'solgaard', n: 'Plejecenter Solgården', type: 'Plejecenter', addr: 'Solsikkevej 2', m2: 4900, year: 1978, stand: 3, energi: 'E', udn: 96, drift: 4.6, eft: 31, cap: '48 af 50 boliger' },
  { id: 'engly', n: 'Plejecenter Engly', type: 'Plejecenter', addr: 'Englyvej 9', m2: 3600, year: 1989, stand: 2, energi: 'D', udn: 88, drift: 3.2, eft: 12, cap: '35 af 40 boliger' },
  { id: 'raadhus', n: 'Rådhuset', type: 'Administration', addr: 'Torvet 1', m2: 9100, year: 1974, stand: 2, energi: 'D', udn: 72, drift: 8.3, eft: 26, cap: '420 arbejdspladser' },
  { id: 'hallen', n: 'Vestby Hallen', type: 'Idræt', addr: 'Idrætsvej 5', m2: 4200, year: 1983, stand: 2, energi: 'D', udn: 80, drift: 2.6, eft: 14, cap: '2 haller' },
  { id: 'mariehoj', n: 'Børnehuset Mariehøj', type: 'Dagtilbud', addr: 'Mariehøj 3', m2: 1100, year: 1968, stand: 3, energi: 'F', udn: 70, drift: 1.1, eft: 9, cap: '62 af 88 børn' },
  { id: 'kilden', n: 'Børnehuset Kilden', type: 'Dagtilbud', addr: 'Kildevej 18', m2: 1400, year: 2015, stand: 1, energi: 'A', udn: 98, drift: 0.9, eft: 0.5, cap: '118 af 120 børn' },
  { id: 'bibl', n: 'Vestby Bibliotek', type: 'Kultur', addr: 'Torvet 6', m2: 2300, year: 1959, stand: 2, energi: 'E', udn: 65, drift: 1.7, eft: 11, cap: '–' },
  { id: 'depot', n: 'Materielgården', type: 'Teknik', addr: 'Industrivej 40', m2: 3800, year: 1966, stand: 3, energi: 'F', udn: 50, drift: 1.4, eft: 8, cap: '–' }
];

/* Sager samler de bygninger, scenarierne handler om. "Fortsæt som nu" beregnes for sagens bygninger. */
const CASES = [
  { id: 'skole', n: 'Skolestruktur i Vestby Nord', b: ['nord', 'bakke'],
    desc: 'Nordskolen og Bakkeskolen ligger 2,4 km fra hinanden og har begge faldende elevtal. Nordskolen har et stort vedligeholdelsesefterslæb, og begge skoler har lav udnyttelse af kapaciteten.' },
  { id: 'pleje', n: 'Fremtidens plejeboliger', b: ['solgaard', 'engly'],
    desc: 'Antallet af borgere over 80 år stiger med 38 % frem mod 2035. Solgården er nedslidt og har venteliste, og boligerne lever ikke op til nutidens krav.' }
];

/* type: renover · nybyg · sammenlaeg · afhaend. newM2 = nyt areal / tilbygning i m². cap = kapacitet efter (elever eller boliger). anlaeg og salg i mio. kr. (beregnet med NOGLETAL). eff = ændring i årlig drift efter ibrugtagning (%). co2 = ændring i CO₂-udledning (%) */
const SCENARIOS = [
  { id: 'A', cap: 1220, c: 'skole', n: 'Renovér begge skoler', type: 'renover', newM2: 0, anlaeg: 149, start: 2028, years: 3, eff: -10, salg: 0, salgAar: 2031, co2: -36,
    note: 'Nordskolen renoveres helt og Bakkeskolen delvist. Efterslæbet indhentes, men den lave udnyttelse fortsætter.', by: 'Ejendomscenteret', upd: '24.11.2026' },
  { id: 'B', cap: 700, c: 'skole', n: 'Ny fælles skole i Vestby Nord', type: 'sammenlaeg', newM2: 7800, anlaeg: 269, start: 2028, years: 3, eff: -53, salg: 9, salgAar: 2031, co2: -81,
    note: 'Ny skole på 7.800 m² ved Nordskolen erstatter begge skoler. Bakkeskolens grund sælges til boliger.', by: 'Ejendomscenteret', upd: '26.11.2026' },
  { id: 'C', cap: 860, c: 'skole', n: 'Renovér Nordskolen, afhænd Bakkeskolen', type: 'afhaend', newM2: 1200, anlaeg: 133, start: 2028, years: 2, eff: -42, salg: 14, salgAar: 2030, co2: -61,
    note: 'Nordskolen renoveres og udvides med 1.200 m². Bakkeskolens elever flytter, og bygningen sælges.', by: 'Økonomi', upd: '27.11.2026' },
  { id: 'D', cap: 100, c: 'pleje', n: 'Nyt fælles plejecenter', type: 'nybyg', newM2: 7500, anlaeg: 224, start: 2029, years: 2, eff: -28, salg: 2, salgAar: 2031, co2: -75,
    note: 'Nyt plejecenter med 100 boliger erstatter Solgården og Engly (i dag 90 boliger). De gamle bygninger rives.', by: 'Ejendomscenteret', upd: '20.11.2026' },
  { id: 'E', cap: 102, c: 'pleje', n: 'Renovér og udvid Solgården', type: 'renover', newM2: 900, anlaeg: 129, start: 2028, years: 2, eff: -1, salg: 0, salgAar: 2030, co2: -33,
    note: 'Solgården og Engly renoveres, og Solgården udvides med 12 boliger.', by: 'Ejendomscenteret', upd: '20.11.2026' }
];
const SCEN_TYPES = { renover: 'Renovér', nybyg: 'Nybyg', sammenlaeg: 'Sammenlæg', afhaend: 'Afhænd' };

/* Nøgletal bag beregningerne i Ejendomsøkonomi (2026-niveau, provinskommune, ekskl. moms).
   skon: true = skøn, hvor der ikke findes et officielt nøgletal. Vises under "Beregningsgrundlag". */
const NOGLETAL = {
  rente: { v: 3.5, u: '%', t: 'Kalkulationsrente', src: 'Finansministeriet, nøgletalskatalog juni 2026: samfundsøkonomisk diskonteringsrente 3,5 % i år 0–35 (2,5 % i år 36–70)' },
  renover: { v: 15000, u: 'kr./m²', t: 'Gennemgribende renovering/ombygning', src: 'Aarhus Kommune: standardpris for ombygning i skoleudbygningsprogrammet (ca. 15.000 kr./m²)' },
  udbyg: { v: 25800, u: 'kr./m²', t: 'Tilbygning/udbygning', src: 'Totalentreprise på skoleudbygning 2024: 158 mio. kr. for 6.119 m²' },
  nybygSkole: { v: 33000, u: 'kr./m²', t: 'Nybyggeri, skole og øvrige', skon: true, src: 'Skøn: udbygningspris tillagt ca. 25 % til rådgivning, udearealer og inventar' },
  nybygPleje: { v: 28740, u: 'kr./m²', t: 'Nybyggeri, plejecenter', src: 'Social- og Boligstyrelsen: maksimumsbeløb for ældreboliger 2026, øvrige provinskommuner' },
  nedriv: { v: 1000, u: 'kr./m²', t: 'Nedrivning og miljøsanering', skon: true, src: 'Skøn' },
  driftNy: { v: 750, u: 'kr./m² pr. år', t: 'Drift i nyt byggeri', skon: true, src: 'Skøn: ca. 30 % under kommunens gennemsnit for skoler (1.040 kr./m²)' },
  andel: { v: { 1: 0.2, 2: 0.6, 3: 1 }, t: 'Andel af arealet, der renoveres', skon: true, src: 'Skøn efter stand: God 20 %, Middel 60 %, Dårlig 100 %' },
  grund: { v: 1800, u: 'kr./m² bygningsareal', t: 'Salg af grund (nedrevet bygning)', skon: true, src: 'Skøn: grundværdi i provinsby' },
  salgBygn: { v: 2700, u: 'kr./m²', t: 'Salg af bygning til ny anvendelse', skon: true, src: 'Skøn: ældre institutionsbygning i provinsby' },
  energi: { v: { A: 50, B: 70, C: 110, D: 150, E: 190, F: 240, G: 300 }, u: 'kWh/m² pr. år', t: 'Energiforbrug efter energimærke', skon: true, src: 'Skøn ud fra energimærkeskalaen' },
  co2f: { v: 0.06, u: 'kg CO₂e/kWh', t: 'Udledning pr. kWh (fjernvarme og el)', skon: true, src: 'Skøn for dansk fjernvarme og el 2026' },
  co2pris: { v: 1168, u: 'kr./ton', t: 'CO₂e-pris', src: 'Finansministeriet, nøgletalskatalog juni 2026: CO₂e-pris uden for kvotesektoren 2026' }
};

/* ---------- Datakilder (dataøkosystem) ----------
   Simulerede forbindelser til eksterne og interne datakilder. g: off = offentlige grunddata · abo = abonnementer · egen = kommunens egne systemer.
   feeds = hvilke dele af modellen kilden fodrer (DATA_NODES). ov = nøgletal i NOGLETAL, som kilden overskriver, når den er forbundet. */
const DATA_NODES = {
  bygn: 'Bygningsdata', anlaeg: 'Anlægssum', drift: 'Drift og efterslæb', salg: 'Salgsindtægt',
  co2: 'Energi og CO₂', behov: 'Kapacitet og behov', risiko: 'Klimarisiko', rente: 'Rente og CO₂-pris'
};
const DATA_GROUPS = { off: 'Offentlige grunddata', abo: 'Abonnementer', egen: 'Kommunens egne systemer' };
const DATASOURCES = [
  { id: 'bbr', g: 'off', n: 'BBR', owner: 'Datafordeleren', on: true, sync: '30.11.2026 06:00', freq: 'Dagligt', feeds: ['bygn'],
    desc: 'Bygnings- og Boligregistret: areal, opførelsesår og anvendelse for alle kommunens bygninger.', fields: ['Bebygget areal', 'Samlet etageareal', 'Opførelsesår', 'Anvendelseskode', 'Ombygningsår'] },
  { id: 'vurd', g: 'off', n: 'Ejendomsvurdering', owner: 'Vurderingsstyrelsen via Datafordeleren', on: true, sync: '01.11.2026 06:00', freq: 'Ved ny vurdering', feeds: ['salg'],
    desc: 'Offentlige grund- og ejendomsværdier. Giver et bedre bud på salgsindtægten, når en bygning eller grund afhændes.', fields: ['Grundværdi', 'Ejendomsværdi', 'Vurderingsår'],
    ov: { grund: { v: 2100, src: 'Ejendomsvurdering 2024: gennemsnitlig grundværdi for kommunens institutionsgrunde' }, salgBygn: { v: 3100, src: 'Ejendomsvurdering 2024: ejendomsværdi for sammenlignelige institutionsbygninger' } } },
  { id: 'emo', g: 'off', n: 'Energimærker', owner: 'Energistyrelsen', on: true, sync: '29.11.2026 06:00', freq: 'Ugentligt', feeds: ['co2'],
    desc: 'Energimærke, beregnet forbrug og forslag til energibesparelser for hver bygning.', fields: ['Energimærke', 'Beregnet varmeforbrug', 'Besparelsesforslag', 'Gyldighed'],
    ov: { energi: { v: { A: 50, B: 70, C: 110, D: 150, E: 190, F: 240, G: 300 }, src: 'Energimærkedatabasen: beregnet forbrug pr. energimærke for kommunens bygninger' } } },
  { id: 'plan', g: 'off', n: 'Plandata.dk', owner: 'Statens plandata', on: false, sync: '–', freq: 'Dagligt', feeds: ['salg'],
    desc: 'Lokalplaner og kommuneplanrammer: hvad en grund må bruges til, og hvor meget der må bygges.', fields: ['Kommuneplanramme', 'Lokalplan', 'Anvendelse', 'Bebyggelsesprocent'] },
  { id: 'dst', g: 'off', n: 'Danmarks Statistik', owner: 'Danmarks Statistik (Statistikbanken)', on: true, sync: '15.11.2026 08:00', freq: 'Kvartalsvis', feeds: ['anlaeg', 'behov'],
    desc: 'Befolkningsfremskrivning og byggeomkostningsindeks. Indekset regulerer kvadratmeterpriserne til dagens niveau.', fields: ['Befolkningsfremskrivning', 'Byggeomkostningsindeks', 'Aldersfordeling'] },
  { id: 'klima', g: 'off', n: 'Klimaatlas', owner: 'DMI', on: true, sync: '01.10.2026 06:00', freq: 'Årligt', feeds: ['risiko'],
    desc: 'Risiko for skybrud og oversvømmelse frem mod 2050 for hver bygning.', fields: ['Skybrudsrisiko', 'Havvandsstigning', 'Grundvand'] },
  { id: 'fmnt', g: 'off', n: 'Finansministeriets nøgletal', owner: 'Finansministeriet', on: true, sync: '15.06.2026 08:00', freq: 'To gange om året', feeds: ['rente'],
    desc: 'Kalkulationsrente og CO₂e-pris til samfundsøkonomiske beregninger.', fields: ['Diskonteringsrente', 'CO₂e-pris', 'Nettoafgiftsfaktor'] },
  { id: 'molio', g: 'abo', n: 'Molio Prisdata', owner: 'Molio (V&S Prisdata) · kommunens abonnement', on: true, sync: '28.11.2026 02:00', freq: 'Månedligt', feeds: ['anlaeg'],
    desc: 'Byggebranchens prisdatabase. Erstatter skønnene for nybyggeri og nedrivning med aktuelle priser pr. bygningstype.', fields: ['Pris pr. m² efter bygningstype', 'Regionale tillæg', 'Nedrivning og sanering'],
    ov: { nybygSkole: { v: 34200, src: 'Molio Prisdata nov. 2026: skole, nybyggeri, provins (simuleret)' }, nedriv: { v: 950, src: 'Molio Prisdata nov. 2026: nedrivning inkl. miljøsanering (simuleret)' } } },
  { id: 'prognose', g: 'abo', n: 'Skole- og ældreprognose', owner: 'Ekstern rådgiver · kommunens abonnement', on: true, sync: '10.11.2026 09:00', freq: 'Årligt', feeds: ['behov'],
    desc: 'Elevtal pr. skoledistrikt og antal ældre pr. plejedistrikt de næste 15 år. Viser, hvor meget kapacitet der er brug for.', fields: ['Elevtal pr. skole og årgang', 'Borgere 80+ pr. distrikt', 'Behov for plejeboliger'] },
  { id: 'resights', g: 'abo', n: 'Ejendomsmarkedsdata', owner: 'Kommercielt ejendomsdata-abonnement', on: false, sync: '–', freq: 'Dagligt', feeds: ['salg'],
    desc: 'Handelspriser og markedsdata for sammenlignelige ejendomme i området.', fields: ['Handelspriser', 'Liggetider', 'Sammenlignelige salg'] },
  { id: 'oko', g: 'egen', n: 'Økonomisystem', owner: 'Vestby Kommune', on: true, sync: '30.11.2026 05:00', freq: 'Dagligt', feeds: ['drift'],
    desc: 'Faktiske drifts- og vedligeholdelsesudgifter pr. bygning fra regnskabet.', fields: ['Driftsudgifter pr. bygning', 'Forbrugsudgifter', 'Rengøring'] },
  { id: 'fmsys', g: 'egen', n: 'FM- og vedligeholdelsessystem', owner: 'Vestby Kommune · Ejendomscenteret', on: true, sync: '29.11.2026 22:00', freq: 'Dagligt', feeds: ['drift', 'bygn'],
    desc: 'Tilstandsvurderinger og vedligeholdelsesplaner. Giver stand og vedligeholdelsesefterslæb.', fields: ['Tilstandskarakter', 'Vedligeholdelsesplan', 'Efterslæb'] },
  { id: 'forbrug', g: 'egen', n: 'Forbrugsdata', owner: 'Eloverblik og forsyningsselskab', on: false, sync: '–', freq: 'Timevis', feeds: ['co2', 'drift'],
    desc: 'Målt el- og varmeforbrug i stedet for beregnet forbrug ud fra energimærket.', fields: ['Elforbrug pr. time', 'Fjernvarmeforbrug', 'Vandforbrug'] }
];
/* fra Skole- og ældreprognosen: behov pr. år 2026–2040 for sagens bygninger */
const PROGNOSE = {
  skole: { t: 'Elevtal i Nordskolen og Bakkeskolen', unit: 'elever', capNow: 1220, data: [740, 728, 715, 702, 690, 676, 664, 652, 643, 636, 629, 623, 618, 614, 610] },
  pleje: { t: 'Behov for plejeboliger (Solgården og Engly)', unit: 'boliger', capNow: 90, data: [86, 88, 90, 93, 95, 98, 101, 103, 105, 108, 110, 112, 114, 116, 118] }
};
/* fra Klimaatlas: skybrudsrisiko pr. bygning */
const KLIMARISIKO = { nord: 'Middel', bakke: 'Lav', aaskov: 'Lav', solgaard: 'Høj', engly: 'Lav', raadhus: 'Middel', hallen: 'Høj', mariehoj: 'Lav', kilden: 'Lav', bibl: 'Middel', depot: 'Høj' };
/* fra Plandata.dk: planforhold for grunde, der kan sælges */
const PLANFORHOLD = { bakke: 'Kommuneplanramme til boliger (åben-lav), bebyggelsesprocent 30', solgaard: 'Lokalplan til offentlige formål – kræver ny lokalplan før salg', engly: 'Kommuneplanramme til boliger (tæt-lav), bebyggelsesprocent 40', nord: 'Lokalplan til offentlige formål' };

/* ---------- Datadeling og udviklerportal (konceptforslag) ----------
   Eksterne partnere kan bygge egne kommercielle applikationer på de datasamlinger, Ejendomsøkonomi samler,
   via et data-API fra Visma Public Technologies. Kommunen bestemmer, hvad der deles, og godkender hver partner.
   lvl = standardniveau: luk (lukket) · partner (godkendte partnere) · aaben (åbne data). max = højeste tilladte niveau.
   lock = kan ikke deles (forklaring). from = datakilder i DATASOURCES. kommuner/rows = hele platformen (simuleret). */
const SHARE_LVL = { luk: ['Lukket', 't-grey'], partner: ['Godkendte partnere', 't-blue'], aaben: ['Åbne data', 't-green'] };
const DATASETS = [
  { id: 'bygninger', n: 'Bygningsmasse', ep: '/v1/bygninger', lvl: 'partner', from: ['bbr', 'fmsys'], freq: 'Dagligt', kommuner: 41, rows: '18.400 bygninger',
    desc: 'Kommunens bygninger med type, areal, opførelsesår, stand og udnyttelse.', fields: ['id', 'navn', 'type', 'areal_m2', 'opfoert', 'stand', 'udnyttelse_pct'] },
  { id: 'energi', n: 'Energi og CO₂', ep: '/v1/energi', lvl: 'aaben', from: ['emo', 'fmnt'], freq: 'Ugentligt', kommuner: 52, rows: '23.100 bygninger',
    desc: 'Energimærke, beregnet forbrug og CO₂e-udledning pr. bygning.', fields: ['id', 'navn', 'energimaerke', 'kwh_m2_aar', 'co2_ton_aar'] },
  { id: 'klima', n: 'Klimarisiko', ep: '/v1/klimarisiko', lvl: 'aaben', from: ['klima'], freq: 'Årligt', kommuner: 47, rows: '20.900 bygninger',
    desc: 'Risiko for skybrud og oversvømmelse frem mod 2050 pr. bygning.', fields: ['id', 'navn', 'skybrudsrisiko'] },
  { id: 'drift', n: 'Drift og vedligehold', ep: '/v1/drift', lvl: 'luk', from: ['oko', 'fmsys'], freq: 'Månedligt', kommuner: 17, rows: '7.600 bygninger',
    desc: 'Drift og vedligeholdelsesefterslæb som nøgletal pr. m² – aldrig enkeltposteringer fra økonomisystemet.', fields: ['id', 'navn', 'drift_kr_m2', 'efterslaeb_kr_m2'] },
  { id: 'scenarier', n: 'Offentliggjorte scenarier', ep: '/v1/scenarier', lvl: 'luk', max: 'partner', from: [], freq: 'Ved offentliggørelse', kommuner: 6, rows: '38 scenarier',
    desc: 'Scenarier, der er sendt med på en offentlig dagsorden. Kladder og interne scenarier deles aldrig.', fields: ['id', 'navn', 'type', 'anlaeg_mio', 'drift_aendring_pct', 'co2_aendring_pct', 'dagsorden'] },
  { id: 'prognose', n: 'Kapacitet og behov', from: ['prognose'], lock: 'Prognosen er købt hos en ekstern rådgiver, og licensen tillader ikke videredeling.',
    desc: 'Elevtal og behov for plejeboliger de næste 15 år.' },
  { id: 'priser', n: 'Pris- og nøgletal', from: ['molio'], lock: 'Molio Prisdata er et abonnement, som kun må bruges internt i kommunen.',
    desc: 'Kvadratmeterpriser for nybyggeri, renovering og nedrivning.' }
];
/* partnere på platformen. status: aktiv (har adgang hos Vestby) · anmodet (venter på kommunens svar). calls = API-kald hos Vestby de seneste 30 dage */
const PARTNERS = [
  { id: 'gront', n: 'Grønne Tal ApS', app: 'Energiplan', logo: 'EP', color: '#2e8b57', data: ['bygninger', 'energi'], status: 'aktiv', since: 'marts 2026', calls: 48200, kommuner: 23, rev: 26400,
    desc: 'Prioriterer energirenoveringer på tværs af kommunens bygninger og beregner mulige tilskud.', model: 'Abonnement for kommuner og energirådgivere' },
  { id: 'kapac', n: 'Kapacitet & Co. A/S', app: 'Skoleradar', logo: 'SR', color: '#c2571a', data: ['bygninger', 'klima'], status: 'aktiv', since: 'august 2026', calls: 12900, kommuner: 9, rev: 9800,
    desc: 'Sammenligner skolebygninger på tværs af kommuner, så skolechefer kan se, hvor andre har løst samme udfordring.', model: 'Licens pr. kommune' },
  { id: 'byggeklar', n: 'Byggeklar ApS', app: 'Udbudsassistent', logo: 'UA', color: '#5b6b7d', data: ['bygninger', 'drift'], status: 'anmodet', since: '28.11.2026', calls: 0, kommuner: 0,
    desc: 'Hjælper entreprenører med at forberede sig på kommende kommunale renoveringsopgaver.', model: 'Betalt abonnement for entreprenører',
    purpose: 'Vi vil vise entreprenører, hvilke kommunale bygninger der har stort vedligeholdelsesefterslæb, så de kan planlægge kapacitet før udbud.',
    ai: ['Formålet er kommercielt, og der indgår ingen personoplysninger. Men oplysninger om vedligeholdelsesefterslæb kan give én entreprenør et forspring før kommende udbud. Overvej at dele Drift og vedligehold som åbne data for alle i stedet, så alle tilbudsgivere står lige.',
      ['Udbudsloven § 2: ligebehandling og gennemsigtighed', 'Visma Public Data: partnervilkår, afsnit 4']] }
];
/* udviklerportalen ses fra en fiktiv ekstern partner */
const DEV = { partner: 'Nordlys Software ApS', app: 'Klimaklar Bygning', logo: 'KB', color: '#0b7a8a', key: 'vpd_test_4f9c…a71d',
  desc: 'Viser klimarisiko og energitilstand for offentlige bygninger og foreslår, hvilke tiltag der giver mest for pengene.',
  purpose: 'Vi vil hjælpe kommuner og deres forsikringsselskaber med at prioritere klimatilpasning ud fra bygningernes risiko og energitilstand.',
  model: 'Abonnement for kommuner og forsikringsselskaber',
  ai: ['Applikationen bruger kun bygningsdata uden personoplysninger. Formålet – at prioritere klimatilpasning – ligger i forlængelse af kommunens klimahandleplan. Ingen indvendinger.',
    ['Klimahandleplan 2027–2030 (Økonomiudvalget, punkt 3)', 'Visma Public Data: partnervilkår, afsnit 4']],
  stats: [['52', 'kommuner deler data'], ['5', 'datasamlinger'], ['14', 'godkendte partnere'], ['3,1 mio.', 'API-kald i november']] };
/* kald til åbne data hos Vestby Kommune de seneste 30 dage (anonyme, simuleret) */
const API_OPEN_CALLS = 61300;
const DEV_PLANS = [
  ['Åbne data', 'Gratis', ['Alle datasamlinger, kommunerne deler som åbne data', '10.000 kald pr. døgn', 'Kildeangivelse: "Data fra [kommune] via Visma Public Data"']],
  ['Partner', '2.500 kr./md.', ['Datasamlinger for godkendte partnere – kræver kommunens godkendelse', '250.000 kald pr. døgn og webhooks ved ændringer', 'Må bruges i kommercielle applikationer']],
  ['Partner Plus', '9.500 kr./md.', ['Alt i Partner', 'Udgiv applikationen på Prepares markedsplads', 'Teknisk sparring og fælles salg med Visma Public Technologies']]
];
const DEV_TERMS = ['Datasamlingerne indeholder ingen personoplysninger og må ikke kobles med data, der kan identificere personer.',
  'Kommunen kan til enhver tid lukke for en datasamling eller trække en partners adgang tilbage.',
  'Alle kald logges, og kommunen kan se, hvem der har hentet hvad.',
  '20 % af licensindtægten fra partnere går tilbage til de kommuner, der deler data – modregnet i Prepare-aftalen.',
  'Visma Public Technologies godkender partnere (sikkerhed, formål og forretningsmodel), før de kan anmode kommunerne om adgang.'];
/* seneste kald hos Vestby Kommune (simuleret) */
const API_LOG = [
  ['01.12.2026 09:42', 'Grønne Tal ApS', '/v1/energi', 11], ['01.12.2026 09:42', 'Grønne Tal ApS', '/v1/bygninger', 11],
  ['01.12.2026 08:15', 'Kapacitet & Co. A/S', '/v1/klimarisiko', 11], ['01.12.2026 07:03', 'Åbne data (anonym)', '/v1/energi', 11],
  ['30.11.2026 22:10', 'Kapacitet & Co. A/S', '/v1/bygninger', 3]
];
