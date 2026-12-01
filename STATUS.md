# Status – Prepare 2027 konceptprototype

Sidst opdateret: 01.12.2026 (session #3)

**Live:** https://prepare-koncept.netlify.app · **Session-overblik i Notion:** [Session #1](https://app.notion.com/p/41d9a7cfeaf98035be3bdb2b9eb32824) · [Session #2](https://app.notion.com/p/4289a7cfeaf9801fb287f8aa7773294a) · [Session #3](https://app.notion.com/p/4299a7cfeaf98080bf53fdd5ebc6c3ae)

## Færdigt

| Område | Beskrivelse | PR |
| --- | --- | --- |
| Logo | Officielt FirstAgenda Prepare-logo (`logo.png`) i headeren; HTML-tekst kun som reserve | [#1](https://github.com/TroelsLange/prepare-koncept/pull/1) |
| Header og sidemenu | Som i Prepare: kommunevælger, initial-badge, sidemenu med fyldte ikoner. Søgning/klokke fjernet fra header (notifikationer i profilmenu) | [#2](https://github.com/TroelsLange/prepare-koncept/pull/2) |
| Afvikling (`#/afvikl`) | 1:1 med Prepare-skærmbillede: mødeboks, faner, Sortér, punktliste med pil, Tilføj nyt punkt, Bilag-sektion, gemt-status | [#2](https://github.com/TroelsLange/prepare-koncept/pull/2) |
| Designsystem | Prepare-farver (`#0071c3`, `#123151`, `#0f6dba`, `#f4f8fb`) og Roboto | [#2](https://github.com/TroelsLange/prepare-koncept/pull/2) |
| Forbered (`#/moede`) | Samme Prepare-stil: mødeboks, punktliste, hvid værktøjslinje, blå overskrifter, AI-panel med faner | [#3](https://github.com/TroelsLange/prepare-koncept/pull/3) |
| Indstillinger (`#/indstillinger`) | Ny side med fanen Applikationsudvidelser: Ejendomsøkonomi (kan aktiveres), XFlow og Plandisc (aktive), Borgerinddragelse (kommer snart). Aktivering via dialog med adgang pr. rolle og datakilder; aktiveret app får eget punkt i sidemenuen og kan deaktiveres igen. Indstillinger findes også i profilmenuen (mobil) | session #2 |
| Ejendomsøkonomi – bygninger (`#/ejendomme`) | 11 fiktive bygninger med areal, opførelsesår, stand, energimærke, udnyttelse, drift og efterslæb; nøgletal, filter pr. type og detaljepanel | session #2 |
| Ejendomsøkonomi – scenarier (`#/ejendomme/scenarier`, `/scenarie/:id`) | Scenarier grupperet i sager (Skolestruktur i Vestby Nord, Fremtidens plejeboliger). Scenariebygger med type (renovér/nybyg/sammenlæg/afhænd), anlæg, byggestart, driftseffekt, salg, CO₂, "Foreslå tal" ud fra bygningsdata, nøgletal (nutidsværdi, forskel, tjent hjem) og graf mod "Fortsæt som nu". Opret, duplikér og slet | session #2 |
| Ejendomsøkonomi – sammenlign (`#/ejendomme/sammenlign/:sag`) | Op til tre scenarier side om side: graf med hover, tabel med laveste værdier markeret, AI-resumé med kilder, 10/20/30 år og kalkulationsrente. "Send til dagsorden" opretter et nyt punkt (Byrådet eller ØU) med indstilling, bilag, AI-resumé, spørgsmål/svar, beslutning og opgaver; scenarierne vises med graf og tabel på punktet i Forbered | session #2 |
| Afvikl – storskærm | "Vis på storskærm" viser punktet som mødesalen ser det (16:9): titel, indstilling/beslutning og afstemningsresultat; ← → skifter punkt, Esc afslutter. På punkter fra Ejendomsøkonomi viser Afvikl en sektion med scenarierne, og storskærmen viser graf, AI-hovedpunkter og tabel – eller ét scenarie i fokus med nøgletal | session #2 |
| Live (`#/live/:møde/:punkt`) | Ny deltagervisning under mødet, åbnes med Live-knappen i Forbered. Følger storskærmen (også hvilket scenarie der er i fokus); deltageren kan selv kigge på et andet scenarie og vende tilbage til "Følg storskærmen". Sidepanel med afstemning (stem For/Imod/Undlad), Spørg sagen/scenarierne og egne noter. Øvrige punkter viser indstilling og AI-resumé | session #2 |
| Ejendomsøkonomi – gemning | Scenarier, sager, valgte sammenligninger og punkter sendt til dagsordener gemmes i browseren (`localStorage` `pk-ejd`) og overlever genindlæsning. "Nulstil demo" i profilmenuen sletter dem. Gemmes kun i den enkelte browser | session #2 |
| Gemning af mødeforløb | Afstemninger, egne stemmer i Live, godkendte beslutninger og redigerede udkast, gemt-status, noter i Live, kommentarer i Forbered og opgaver oprettet fra beslutninger (XFlow/Plandisc og Beslutningssporing) gemmes i browseren (`localStorage` `pk-moede`). Afbrudte afstemninger/opgaveoprettelser starter forfra. "Nulstil demo" sletter alt | session #2 |
| Ejendomsøkonomi – kalibrering | Nøgletal med kilder i `NOGLETAL` (data.js): FM's kalkulationsrente 3,5 % og CO₂e-pris 1.168 kr./ton (nøgletalskatalog juni 2026), renovering 15.000 kr./m² (Aarhus Kommune), tilbygning 25.800 kr./m², plejeboliger 28.740 kr./m² (SBST maksimumsbeløb 2026); øvrige markeret som skøn. Forslag regnes ud fra areal (nyt felt "Nyt areal/Tilbygning") og viser udregningen. CO₂ i ton og kr. Scenarie A–E genberegnet; gamle gemte data opdateres automatisk. "Beregningsgrundlag og kilder" i scenariebygger og sammenligning | session #2 |
| Ejendomsøkonomi – datakilder (`#/ejendomme/data`) | Dataøkosystem med 13 simulerede kilder i tre grupper (offentlige grunddata, abonnementer, egne systemer) → modellens dele → Prepare/XFlow/Plandisc. Tilslut, afbryd og synkronisér (gemmes). Forbundne kilder overskriver nøgletal (fx Molio Prisdata, Ejendomsvurdering) og vises som kilde i "Beregningsgrundlag". Prognose for elevtal/plejeboliger med kapacitet og udnyttelse 2035, klimarisiko pr. bygning, planforhold og nye AI-pointer fra data | session #2 |
| Indstillinger – logoer | XFlow og Plandisc vises med deres officielle logoer (`logo-xflow.webp`, `logo-plandisc.jpg`) under Applikationsudvidelser. Mangler en fil, vises bogstavmærket | session #3 |
| Logoer i flow og årshjul | XFlow- og Plandisc-logo i flowet på Beslutning → handling og i dataøkosystemet; Plandisc-logo i årshjulets midte og på "Plandisc"-mærkerne (Årshjul og Overblik) | session #3 |
| Datadeling og udviklerportal (`#/ejendomme/deling`, `#/udvikler`) | Konceptforslag: eksterne partnere bygger kommercielle apps på Ejendomsøkonomis datasamlinger via "Visma Public Data". Kommunen vælger niveau pr. datasamling (lukket · godkendte partnere · åbne data; licensbundne kilder kan ikke deles), behandler anmodninger med AI-vurdering (fx udbudsrisiko), trækker adgang tilbage og ser adgangslog. Udviklerportalen har katalog, sandkasse med rigtige JSON-svar fra demodata (403, når kommunen ikke deler), egne apps med udgivelse til markedspladsen og priser/vilkår. Fuldt forløb: anmod → godkend → hent data → udgiv → vises under Indstillinger → Fra partnere | session #3 |
| Udviklerportal i sidemenuen | Eget ikon (`fi.code`) i sidemenuen, når Ejendomsøkonomi er aktiveret | session #3 |
| Udviklerportal: hvem er logget ind | Kontofelt "Logget ind som Nordlys Software ApS" i portalens header, og prototype-båndet nævner partneren | session #3 |

Uændret fra før sessionen: Overblik, Beslutning → handling, Beslutningssporing og Årshjul (har fået ny header og sidemenu, men ikke detaljeret restyling).

## Åbne punkter

- [ ] Datadeling: forretningsmodel (pris, kommunens andel), juridisk afklaring (udbud, licenser) og hvilke kommuner/partnere der skal med, er konceptforslag – afklares med produkt og jura

- [ ] Datakilder: rigtige integrationer (Datafordeleren, Energimærker, Molio, prognoser) – i dag simuleret

- [ ] Ejendomsøkonomi: erstat skøn (nybyggeri skole, drift i nyt byggeri, nedrivning, grundpriser, energi/CO₂-faktor) med kommunens egne tal

- [ ] Verificér live-sitet efter Netlify-deploy (kunne ikke tjekkes fra cloud-containeren)
- [ ] Ret Forbered-visningen helt ind efter et skærmbillede af Prepares egen deltagervisning
- [ ] Restyle Overblik, Beslutning → handling, Beslutningssporing og Årshjul i detaljer
- [ ] Beslut om Roboto skal hentes fra Google Fonts eller lægges lokalt i repoet

## Sådan testes

Åbn `index.html` i en browser. Tjek mindst 1440px, 1120px og 390px (mobil). Demo-forløb: Overblik → Forbered (ØU punkt 3) → Live (deltager) → Sekretariatets visning (Afvikl) → Næste skridt → Beslutningssporing.

Demo af Ejendomsøkonomi: Indstillinger → Applikationsudvidelser → Aktivér Ejendomsøkonomi → Bygninger (vælg Nordskolen) → Scenarier → Redigér B → Sammenlign og præsentér → Send til dagsorden → Åbn i Prepare → Afvikl (Byrådet, punkt 4) → Vis scenarier på storskærm → Forbered (Byrådet, punkt 4) → Live.

Demo af datadeling: Ejendomsøkonomi → Datadeling → Se udviklerportalen → Katalog: Anmod om adgang (Bygningsmasse) → Sandkasse: 403 → Skift til kommunens side → Behandl → Godkend → Udviklerportal → Sandkasse: 200 med data → Mine applikationer → Udgiv på Prepares markedsplads → Se den i Prepare. Prøv også Byggeklar ApS' anmodning (AI-vurderingen advarer om udbud), og luk en datasamling for at se en partner miste adgang.
