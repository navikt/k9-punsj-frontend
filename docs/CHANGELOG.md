# Changelog

Kort logg over merkbare repo-endringer og oppsettendringer.

### Oppdatert test- og CSS-lintverktøy (2026-12-02)

- Oppdaterte jest-dom til 8.0.0, jsdom til 31.0.1 og Stylelint til 18.1.0 med standard config 41.1.0. Stylelint ser fortsatt etter ugyldige preludes, men hopper over Tailwind `@apply`.
- Oppdaterte Vitest fra 5.1.1 til 5.1.2.
- Oppdaterte transitive node-gyp til 13.1.0, som fjerner glob-stien via make-fetch-happen og cacache. Storybook 10.6.9 sin docgen-sti og audit-funn for tar 7.x gjenstår.
- Fjernet sju versjonsoverstyringer i Yarn. `cosmiconfig` bruker nå `js-yaml@5.5.0`, som er innenfor det deklarerte versjonsintervallet.

### Ukentlig pakkevedlikehold (2026-12-02)

- Oppdaterte kvalifiserte patch- og minorversjoner i root og `server`, inkludert samordnede Aksel- og Storybook-pakker, og regenererte MSW-workeren.
- Fjernet fem audit-funn med oppdateringer i `glob`, `minimatch` og `ws`. `tar`-funn gjenstår på grunn av nedkjølingstid eller krav om en ny majorversjon. Resterende `glob`- og `minimatch`-funn går både via Storybook sin låste docgen-avhengighet og `make-fetch-happen` → `cacache`; Faro ble utsatt fordi `@nais/apm` låser versjon 2.12.1.
- Utsatte `cross-spawn@7.1.0` fordi den sju dager lange nedkjølingstiden ikke var over. Den kritiske sårbarheten gjelder kjøring av batchfiler på Windows. Vi bruker macOS til lokal utvikling og Linux i CI og produksjon.

### Rettet outbound-regler uten namespace i dev (2026-12-01)

- Deploy til dev-gcp feilet fordi Nais-templatingen (raymond) ga feil innrykk når en outbound-regel manglet `namespace`. `{{#if namespace}}` står nå på samme linje som verdien. Prod-manifestet er uendret.

### Modia med engangskode fra modiacontextholder (2026-11-30)

- La til proxy-rute `/api/modiacontextholder` med OBO-token, outbound-regel til `modiacontextholder` i `personoversikt` og `proxyRedirects` i dev og prod. Proxyen slipper bare gjennom `POST /fnr-code/generate`.
- Outbound-regler i Nais-malen støtter nå valgfritt `namespace`.
- Ny miljøvariabel `MODIA_SOK_FNR_CODE_ENABLED`: `'true'` i dev-gcp og lokalt, `'false'` i prod-gcp.

### Verifiserte PSB-autosave etter omlasting (2026-11-24)

- B53 verifiserer at PSB-formen etter en reell omlasting henter og viser DTO-en fra vellykket PUT. Testen isolerer MSW-snapshot i sidens `sessionStorage` og kontrollerer at lagringen ikke validerer eller sender søknaden. Dette beviser ikke backend-persistens eller rekkefølgen backend skriver endringer.
- Validering: `yarn test:pw e2e/tests/psb-punch-form.spec.ts` bestod med 6 tester; `yarn lint`, `git diff --check` og whitespace-kontrollen av task-filen bestod. `sif-code-scan` kjøres i CI.

### Migrerte bekreftet innsending og retry for OMPUT og PSB (2026-11-24)

- Playwright-reisene dekker 500 etter bekreftelse, reell retry gjennom skjemaets gjennomgang, identisk innsending på nytt og kvittering etter 202.
- Validering: `yarn test:pw e2e/tests/omput-punch-form.spec.ts e2e/tests/psb-punch-form.spec.ts`, `yarn lint`, `git diff --check` og pinned sif-code-scan.

### Beholdt ulagrede PSB-endringer ved autosave (2026-11-24)

- Neste autosave beholder bare patcher som er sendt til lagring. Lokal aktivering av arbeidsforhold følger ikke med i urelaterte lagringer. PUT 200 kvitterer sendte verdier, mens nyere patcher beholdes og eldre kvitteringer ikke erstatter den siste lagrede basen.
- Request-ID hindrer eldre PUT 200/500 i å erstatte nyere Redux-snapshot eller lagringsstatus, også når JSON-lesingen fullføres senere. Snapshot og status oppdateres samlet. Dette sikrer klienttilstanden, ikke rekkefølgen på skriving i backend.
- Nullstilling av søknad/skjema, global reset og start av innlasting ugyldiggjør forrige lagring og fjerner lagringsstatus og feil.
- Tester med produksjonens root reducer dekker eldre svar etter nyere PUT 200, etter reset og under/etter innlasting av en annen søknad. Komponenttestene beholder dekning av lokale frilanserfelter, payloadfelter og kvitteringer i feil rekkefølge. B51-reisen krever fortsatt begge endringene i gjenopprettingspayload og lagret utkast, men låser ikke antall PUT-kall.
- Validering: `yarn test:pw e2e/tests/psb-punch-form.spec.ts` bestod med 4 tester; `yarn test src/test/containers/pleiepenger/PSBPunchForm.spec.tsx src/test/state/actions/PSBPunchFormActions.spec.ts` bestod med 69 tester; `yarn lint`, `git diff --check` og whitespace-kontrollen av task-filen bestod.

### Oppdaterte Playwright-veiledningen for agenter (2026-11-20)

- Playwright-skillen viser til prosjektets eksisterende testoppsett, kjørekommandoer og PR-workflow.

### Rettet tomme outbound-regler i prod (2026-11-18)

- Utelater `accessPolicy.outbound.rules` når `outboundRules` mangler eller er tom, slik at prod-manifestet ikke inneholder `rules: null`. Eksisterende nettverkstilgang er uendret.

### Oppdatering av Nais-actions (2026-11-17)

- Oppdaterte Nais deploy og CDN-upload til v3-referansen og Docker build/push til ny v0-referanse i prod- og preprod-workflowene.

### Ukentlig pakkevedlikehold (2026-11-17)

- Oppdaterte kvalifiserte patch- og minorversjoner i root og `server`, inkludert samordnede Aksel-, Storybook- og Tailwind-pakker, og regenererte MSW-serviceworkeren. Nyere versjoner innenfor nedkjølingstiden ble utsatt.
- Samordnet `jose` til 6.2.17 for server og `@navikt/oasis`.
- Beholdt Faro fordi `@nais/apm` låser versjonen. Sårbarheter i transitive `glob` og `minimatch` gjenstår fordi avhengighetene krever eldre majorversjoner.

### Sikkerhetsskills for gjennomgang (2026-11-11)

- La til Nav-skillene `threat-model` og `nav-auth` i `.github/skills/` fra `navikt/copilot` (commit `12943d7`) som forberedelse til sikkerhetsgjennomgang av kategori B-frontenden.
- Installert manuelt, så de er ikke registrert i `.github/.nav-pilot-state.json`.

### Tilgangsavslag ved fagsakoppslag (2026-11-10)

- Viser en egen melding ved manglende tilgang til å hente fagsaker i Fordeling, Opprett journalpost og Send brev i avsluttet sak.

### Ukentlig pakkevedlikehold (2026-11-10)

- Oppdaterte 20 kvalifiserte patch- og minorversjoner i root og `server`, med samordnede Aksel-, Storybook- og Tailwind-pakker.
- Beholdt Faro 2.12.1 fordi `@nais/apm` 0.7.3 låser Faro SDK og tracing til 2.12.1.
- Oppdaterte den direkte `glob`-avhengigheten til 14.0.3. Revisjonen viser fortsatt sårbare transitive versjoner av `glob` og `minimatch`, som avhengighetene fortsatt krever.

### Fjernet foreldet manuell barneregistrering etter vellykket oppslag (2026-11-06)

- Nullstiller feilstatus for barn ved vellykket oppslag og nullstilling.

### Nullstilte valg om manglende fødselsnummer ved kontekstbytte (2026-11-06)

- Knyttet checkbox, identfelt og informasjon til samme state som Vent-regelen. Nullstiller tillatelsen ved relevante bytter av søker, dokumenttype, sak og barn.
- La til en isolert regresjonstest for søkerbytte og komponentdekning for remount.

### Rettet backend-adressen i dev-proxyen (2026-11-06)

- La til `http://` i backend-adressen for dev, slik at proxyen sender API-stien uten tjenestenavnet som prefiks.

### Migrering fra Cypress til Playwright og komponenttester

#### 2026-12-04 — Praktisk Playwright-veiledning

- Erstattet migreringshistorikken i `e2e/README.md` med en aktuell guide for kjøring, testmønstre, CI og feilsøking. Den genererte Storybook-rapporten ignoreres av Git; CI beholder opplasting av rapporten.

#### 2026-12-04 — Flyttet gjentatte kopieringsvilkår til komponenttester

- Komponenttester dekker alle sju dokumentvalg for behandlet journalpost. Playwright beholder oppstart og fire representative varianter; ingen test utfører kopiering.

#### 2026-12-04 — Testet nullstilling av brevstatus

- Komponenttester dekker nullstilling av sendestatus ved bytte av mal eller mottaker og bevarer informasjon om usendt brev ved sendefeil.

#### 2026-12-04 — Kontrollerte lagrede verdier ved videreføring

- OLP-, PLS- og PSB-reisene kontrollerer at lagrede kurs- og søknadsperioder vises etter henting, uten å skrive til søknaden.

#### 2026-12-04 — Testet venting og lukking i brevmodalen

- Komponenttester dekker venting og lukking, feil med nytt forsøk, avbrytelse og retur til LOS.

#### 2026-12-04 — Kontrollerte OLP-lagring før innsending

- OLP-testen kontrollerer at bekreftet lagring svarer før innsending, og at kvitteringen bygger på lagret utkast. Valideringsmocken endrer ikke utkastet.

#### 2026-12-04 — Testet retur ved manglende søknad

- Playwright tester feilmelding og retur til startsiden når henting av en OMPAO- eller PSB-søknad gir 404, uten skrivekall til søknaden.

#### Oppfølgingsliste (2026-12-04)

- Dokumenterte rettede funn med regresjonsdekning, samt gjenstående funn, usikkerhet, mulige rettinger og nødvendige regresjonstester i [oppfølgingslisten](test-migration-findings.md).

#### 2026-12-03 — Testet feil ved manuell PSB-opprettelse

- En Playwright-reise kontrollerer HTTP 500, feilmelding og at mislykket opprettelse ikke åpner eller lagrer et søknadsskjema.
- Kjent begrensning: Ved feil i listeoppslaget kan «Start ny registrering» fortsatt være aktiv. Dette er ikke rettet her.

#### 2026-12-03 — Beholdt valgt barn ved OLP-opprettelse

- OLP-oppretting sender nå `pleietrengendeIdent`. Playwright-mockene bygger opprettet utkast fra requesten og kontrollerer at valgt barn finnes i svar, etterfølgende GET og skjemaets første lagring.

#### 2026-12-03 — Verifiserte OMPAO-autolagring etter feil

- En Playwright-reise kontrollerer at en lagringsfeil bevarer datoen, og at neste endring lagrer både datoen og avkryssingen i mock-utkastet.

#### 2026-12-03 — Rettet identifikatorheader ved OMPAO-validering

- Validering sender nå `soekerId` i `X-Nav-NorskIdent`. Eksisterende Playwright-reiser kontrollerer headeren uten å endre søknads-DTO-en.

#### 2026-12-03 — Rettet identifikatorheader ved OMPMA-, PLS- og OMPKS-validering

- Validering sender nå søkerens `soekerId` i `X-Nav-NorskIdent`. Eksisterende Playwright-reiser kontrollerer faktiske headere ved vellykket validering, backendavslag og gjenopptatt OMPMA-forhåndsvisning.

#### 2026-12-03 — Fjernet dobbeltvalidering ved første innsending av korrigering

- Første gyldige innsending sender nå én valideringsforespørsel. Playwright kontrollerer også at redigering etter avslag fortsatt autolagrer og validerer, og at eksplisitt nytt forsøk uten redigering fortsatt validerer.

#### 2026-12-03 — Verifiserte nytt OMPAO-innsendingsforsøk

- En Playwright-reise kontrollerer at feil ved innsending bevarer skjemaet, og at et nytt forsøk gjennom brukergrensesnittet gir kvittering fra lagret utkast.

#### 2026-11-25 — Verifiserte bevarte journalposter ved gjenopptatte søknader

- Playwright-reisene for PSB, OMPAO og OMPMA starter fra en påbegynt søknad som bare har en tidligere journalpost, og kontrollerer at gjeldende journalpost legges til uten å miste den tidligere i PUT-kroppen, i utkastet ved innsending og i kvitteringen som utledes fra utkastet. Innsendingskroppen er uendret (`norskIdent`, `soeknadId`).
- OMPMA har en egen gjenopptatt reise, siden opprettelsen i hovedreisen alltid returnerer en ny søknad med bare gjeldende journalpost.

#### 2026-12-03 — OMPMA-validering bevarer og kompletterer journalposter

- Forhåndsvisningsvalideringen kopierer nå tidligere journalposter fra Formik-verdiene og legger gjeldende journalpost til nøyaktig én gang, uten å mutere Formik-samlingen. PUT, autosave, innsending og submit-kontrakten er uendret.
- Playwright-reisen for gjenopptatt OMPMA-søknad kontrollerer nå at den faktiske validerings-POST-en beholder den tidligere journalposten og inkluderer gjeldende journalpost én gang sammen med søker- og søknads-ID.

#### 2026-11-25 — Avviste ubehandlede API-kall i Playwright-testmodus

- MSW 3.0.4-policyen bruker `HttpNetworkFrame` fra `msw/experimental`. `defaults.error()` skriver metode- og stidiagnostikk; `frame.errorWith(Response.error())` avviser forespørselen som en nettverksfeil. Testmodus avviser ubehandlede `/api/`-kall, med unntak for GET og HEAD på den lokale mock-PDF-ruten. Vanlig utvikling og ikke-API-ressurser bruker fortsatt bypass; produksjon starter ikke MSW.
- Nettleserprøven verifiserer nettverksfeil for ukjent API-kall og POST til mock-PDF-ruten, vellykket GET av PDF, håndterte 403/500-svar, `/apiConfig.ts` og side-lokale `worker.use`-handlere. Applikasjonskode kan fange nettverksfeilen; testene må fortsatt kontrollere brukerutfallet.
- Validering: policytester bestod med 8 tester, nettleserprøven med 1 og slutt-shardene med 88 og 84 tester (172 totalt, ingen hoppet over eller retries). `yarn lint`, `yarn build` og `git diff --check` bestod. Bygget viser fortsatt varselet om en JavaScript-chunk over 500 kB.

#### 2026-11-25 — Samlet OMPAO-kontroller for tom fagsaksliste

- Reisen med Nei → Ja og refetch av tom barneliste kontrollerer også listebarn, manuell ID og manglende ID før refetch. Den separate duplikatreisen er fjernet; svar, handlingsgating og fravær av skrivekall beholdes.

#### 2026-11-25 — Fjernet reserverte modalavbrudd for eksisterende OMP-saker

- Fjernet ti reserverte avbruddsreiser i OMPUT, OMPMA, OMPKS og OMPAO. De ordinære reisene for samme ytelse og handling beholder dialogkontrollene for sakstype, IDer, saksnummer, periode, advarsel, ingen LOS-knapp, bevart valg og ingen skrivekall. Saksvalgsreisene beholder reservert sak-ID, panelverdier, manglende K9-lenke, handlingsgating og foreldede detaljer.
- Begrensning: saksnummeret til en reservert sak og bevart valg etter avbrudd kontrolleres ikke lenger direkte i dialogen. Testene bekrefter ikke dialogen og dekker ikke skriving eller navigasjon etter bekreftelse. Ingen tidsbesparelse er målt.
- Validering: `yarn test:pw` for de fire OMP-saksvalgsspecene bestod med 38 tester (48 før; hele suiten 182 → 172, ti fjernede og ingen nye eller omdøpte titler); `yarn test src/test/components/fordeling/KlassifiserModal.spec.tsx` bestod med 21 tester; `yarn lint` og `git diff --check` bestod.

#### 2026-11-25 — Fjernet gjentatte startkontroller i OMP-fordelingsreiser

- OMPAO, OMPKS, OMPMA og OMPUT sjekker ikke lenger dokumentvalg, to-søkere-avkrysning og skjuling av PDF i første valgreise. `fordeling-psb.spec.ts` eier dokumentvalg og avkrysningen, og `journalpost-loader.spec.ts` eier PDF-visning og Skjul. Ytelseseffekt er ikke målt.
- Validering: `yarn test:pw` for de fire OMP-specene, `fordeling-psb.spec.ts` og `journalpost-loader.spec.ts` bestod med 54 tester; `yarn lint` og `git diff --check` bestod.

#### 2026-11-25 — Krever annen søker ved kopiering for alle ytelser

- Fortsett og Vent er nå sperret når journalposten kan kopieres, to søkere er valgt og annen søker mangler eller er ugyldig, uavhengig av ytelse. Tidligere gjaldt kontrollen bare ytelser med pleietrengende, så OMPUT og OMPMA kunne åpne dialogene uten annen søker.
- Enhetstester dekker UT og MA, og de eksisterende to-søkere-reisene for OMPUT og OMPMA kontrollerer sperren med alle andre krav gyldige. Dialogtekst og kopierings-API er uendret; ingen dialog bekreftes.

#### 2026-11-25 — Styrket tre brevkontroller i Vitest

- Tilbake-knappen på behandlet journalpost testes nå med en reell forrige historikkoppføring og eksakte stier før og etter klikket.
- Organisasjonsoppslaget i brevskjemaet kontrollerer at Send brev er deaktivert mens svaret venter og aktivert etter svaret.
- Varselet om usendt brev kontrolleres mot den åpne ferdigstillingsdialogen etter vellykket sending.
- Validering: `yarn test src/test/components/brev/BrevIntegrations.spec.tsx src/test/components/brev/BrevComponent.spec.tsx` (35 bestod), `yarn lint` og `git diff --check`.

#### 2026-11-25 — Fjernet Cypress-infrastruktur

- Flyttet delte fixtures uendret fra `cypress/fixtures` til `src/mocks/fixtures` (33 filer, identiske blob-hasher mot 848cef15) og oppdaterte importene i e2e, MSW, Vitest og Storybook.
- Fjernet `cypress/`, `cypress.config.ts`, Cypress-avhengigheter og -skript, ubrukt `glob`, `run-e2e`-skriptet med test og tilhørende steg i `test.yml`, samt Cypress-hooks i `App.tsx`. `start:e2e` og Playwright `webServer` er beholdt.
- Oppdaterte gjeldende dokumentasjon til Playwright-kommandoer.

#### 2026-11-25 — Playwright i PR- og produksjons-CI

- Delte den eksisterende Playwright-kjøringen med to shards og to workers mellom PR og produksjon. Begge caller-workflowene beholder `Playwright`-sjekken som krever vellykkede shards; produksjonsdeploy krever også at sjekken lykkes.
- Fjernet Cypress-kjøringene i CI, den ubrukte workflowen og den siste paritetskontrollerte spesifikasjonen `OMPKS.cy.js` sammen. Ingen Cypress-spesifikasjoner gjenstår.
- Beholdt delte fixtures, Cypress-infrastruktur og livssyklustestene. Fjerning av infrastrukturen og endelig revisjon av dekning og overlapp gjenstår.
- Validering: Begge fulle Playwright-shards bestod med henholdsvis 93 og 89 tester; inventarene dekker alle 182 tester nøyaktig én gang. `yarn lint`, YAML- og gatekontroller og whitespace-kontroller bestod. `actionlint` var ikke tilgjengelig; gjenkjenning av påkrevd sjekk og kjøring i GitHub Actions må verifiseres i CI. `sif-code-scan` er beholdt i CI.

#### 2026-11-25 — Endelig paritet for OMPKS

- Fylte de gjenstående hullene i OMPKS-dekningen i Playwright: startpanelet, dokumentvalgene, avkryssingsboksen for to søkere på papirsøknad, deaktiverte handlinger og skjuling av PDF i en eksisterende saksvalgsreise.
- Dokumenterte mappingen for de 11 gjenværende Cypress-blokkene. Lot `OMPKS.cy.js` stå uendret fram til den samordnede CI-overgangen.
- Validering: Den påkrevde Playwright-kommandoen bestod med 27 tester. `yarn lint`, `git diff --check`, kontroll av Cypress-baselinen og inventarkontroll av konfigurert `specPattern` bestod.

#### 2026-11-25 — OMPKS tomme saks- og barnelister

- Migrerte tomlisteflytene med manuell ID, manglende fødselsnummer og Nei → Ja-refetch til Playwright.
- Fjernet de to erstattede Cypress-beskrivelsene; elleve oppstarts- og saksvalgsblokker og CI-konfigurasjonen er beholdt.

#### 2026-11-25 — OMPKS med to søkere

- Migrerte kontrollene for to søkere, barn og avbrudd av begge modalene til en isolert Playwright-reise.
- Fjernet de erstattede Cypress-blokkene og reservasjonsoppsettet. Saksvalg og tomlisteflytene er beholdt.

#### 2026-11-25 — OMPKS søkerbytte

- Migrerte nullstilling, søkerbytte, modalavbrudd og ny bekreftelse til en isolert Playwright-reise.
- Beholdt Cypress-reservasjon og innlasting av barn uten barnevalg som oppsett for to søkere.

#### 2026-11-25 — OMPKS manuelt barn og manglende fødselsnummer

- Utvidet OMPKS-reisen med manuell barn-ID, manglende fødselsnummer og tre modalavbrudd uten sak eller skriving.
- Fjernet de erstattede Cypress-kontrollene og beholdt manuell registrering og manglende fødselsnummer som oppsett for nullstilling av søker.
- Validering: `yarn test:pw e2e/tests/fordeling-ompks-case-selection.spec.ts` bestod før opprydding og på sluttkoden med 11 tester hver gang (0 feil, 0 hoppet over). `yarn test:e2e --spec cypress/e2e/fordeling/OMPKS.cy.js` bestod etter opprydding med 32 tester (0 feil, 0 hoppet over); `yarn lint`, `yarn tsc --noEmit` og `git diff --check` bestod. Det uendrede Cypress-mønsteret matcher bare `cypress/e2e/fordeling/OMPKS.cy.js`.

#### 2026-11-25 — OMPKS ny sak og barn fra liste

- Utvidet `fordeling-ompks-case-selection.spec.ts` med reservasjon, konflikt og fritt barn fra liste samt avbrudd av begge modalene uten sak.
- Fjernet de erstattede Cypress-kontrollene, men beholdt reservasjon og barnvalg som oppsett for kontrollen av manuelt barn. Den siste Cypress-filen og CI-konfigurasjonen er beholdt.
- Validering: `yarn test:pw e2e/tests/fordeling-ompks-case-selection.spec.ts` bestod før opprydding med 11 tester (0 feil, 0 hoppet over). `yarn test:e2e --spec cypress/e2e/fordeling/OMPKS.cy.js` bestod etter opprydding med 35 tester (0 feil, 0 hoppet over); `yarn lint`, `yarn tsc --noEmit` og `git diff --check` bestod. Det uendrede Cypress-mønsteret matcher bare `cypress/e2e/fordeling/OMPKS.cy.js`.

#### 2026-11-25 — OMPKS-saksvalg og modalavbrudd

- La til `fordeling-ompks-case-selection.spec.ts` med dekning for ordinære og reserverte OMPKS-saker med og uten barn, foreldede saks-/barnedetaljer og de seks modalavbruddene.
- Fjernet bare de seks erstattede modalblokkene fra `OMPKS.cy.js`. Beholdt alle fire saksvalgsblokkene og den øvrige stateful Cypress-flyten.
- Validering før opprydding: `yarn test:pw e2e/tests/fordeling-ompks-case-selection.spec.ts e2e/tests/ompks-existing-applications.spec.ts e2e/tests/ompks-punch-form.spec.ts` bestod med 16 tester (0 feil, 0 hoppet over). Etter siste testendring bestod `yarn test:pw e2e/tests/fordeling-ompks-case-selection.spec.ts` med 10 tester (0 feil, 0 hoppet over). Etter opprydding bestod `yarn test:e2e --spec cypress/e2e/fordeling/OMPKS.cy.js` med 39 tester (0 feil, 0 hoppet over), `yarn lint` og `git diff --check`. Det uendrede Cypress-mønsteret `cypress/e2e/**/*.{js,jsx,ts,tsx}` matcher nå bare `cypress/e2e/fordeling/OMPKS.cy.js`.

#### 2026-11-25 — Fjernet siste OMPAO-Fordeling-Cypress

- Mappet alle elleve gjenstående blokkene til eksisterende OMPAO-reise. La til manglende kontroller for synlig og skjult PDF, dokumentvalg, avkryssing for to søkere og deaktiverte handlinger før søkerbekreftelse.
- Fjernet bare `OMPAO.cy.js` etter at de to berørte Playwright-spesifikasjonene bestod. Delte fixtures og Cypress-verktøy samt `OMPKS.cy.js` er beholdt.
- Validering før sletting: `yarn test:pw e2e/tests/fordeling-ompao-case-selection.spec.ts e2e/tests/fordeling-entry.spec.ts` bestod med 25 tester (0 feil, 0 hoppet over).
- Etter sletting bestod `yarn lint` og `git diff --check`. Det uendrede Cypress-mønsteret `cypress/e2e/**/*.{js,jsx,ts,tsx}` matcher nøyaktig `cypress/e2e/fordeling/OMPKS.cy.js`.

#### 2026-11-25 — OMPAO tomme saks- og barnelister

- La til tre isolerte Playwright-reiser for tomme og ikke-tomme OMPAO-saks-/barnelister, manuell barn-ID, manglende-ID-gating og Nei → Ja-refetch. Saks-, barn- og PERSON-svar kontrollerer søkerheader og body; reisene sender ingen skrivekall.
- Fjernet bare de to tomlistebeskrivelsene og ubrukte Cypress-importer/konstanter. Beholdt alle elleve tidligere blokkene i `OMPAO.cy.js`; OMPKS og testkonfigurasjonen er uendret.
- Validering: `yarn test:pw e2e/tests/fordeling-ompao-case-selection.spec.ts` bestod med 13 tester før opprydding og på sluttkoden (0 feil, 0 hoppet over). `yarn test:e2e --spec cypress/e2e/fordeling/OMPAO.cy.js` bestod med 11 tester (0 feil, 0 hoppet over); `yarn lint` og `git diff --check` bestod. Fordeling-mønsteret `OMP*.cy.js` matcher bare `OMPAO.cy.js` og `OMPKS.cy.js`; `sif-code-scan` kjøres i CI.

#### 2026-11-25 — OMPAO to søkere og barn fra liste

- La til en isolert Playwright-reise for OMPAO-gating med to søkere og listebarn, inkludert avbrudd av Fortsett- og Vent-modalene. Den kontrollerer det faktiske PERSON-oppslaget og fravær av skriving. Fjernet bare de tre erstattede Cypress-blokkene, reservasjonsoppsettet og ubrukte konstanter; beholdt de elleve tidligere saksvalgblokkene og begge tomlistebeskrivelsene.
- Validering: `yarn test:pw e2e/tests/fordeling-ompao-case-selection.spec.ts` bestod før Cypress-opprydding med 10 tester (0 feil, 0 hoppet over); Playwright-filen ble ikke endret etter kjøringen, så resultatet gjelder sluttkoden. `yarn test:e2e --spec cypress/e2e/fordeling/OMPAO.cy.js` bestod etter opprydding med 21 tester (0 feil, 0 hoppet over). `yarn lint` og `git diff --check` bestod. Cypress-konfigurasjonens uendrede `specPattern` er `cypress/e2e/**/*.{js,jsx,ts,tsx}`; Fordeling-mønsteret `OMP*.cy.js` matcher bare `OMPAO.cy.js` og `OMPKS.cy.js`. `sif-code-scan` kjøres i CI.

#### 2026-11-25 — OMPAO søkerbytte og bekreftelse

- La til en isolert Playwright-reise for reset fra manglende-ID-modus, ny søker og listebarn, avbrudd av begge modalene og bekreftelse av opprinnelig søker. Saks- og barnesvar bruker ikke-tomme OMPAO-fixtures; begge avbruddene skriver ikke data. Fjernet bare de erstattede Cypress-blokkene og oppsettet for barn/manuell ID/manglende ID. Reservasjonen står igjen for den senere to-søker-flyten.
- Validering: `yarn test:pw e2e/tests/fordeling-ompao-case-selection.spec.ts` bestod med 9 tester før opprydding og 9 tester etterpå; `yarn test:e2e --spec cypress/e2e/fordeling/OMPAO.cy.js` bestod med 25 tester (0 hoppet over); `yarn lint` og `git diff --check` bestod. Cypress-konfigurasjonens uendrede `specPattern` er `cypress/e2e/**/*.{js,jsx,ts,tsx}`; Fordeling-mønsteret `OMP*.cy.js` treffer `OMPAO.cy.js` og `OMPKS.cy.js`. `sif-code-scan` kjøres i CI.

#### 2026-11-25 — OMPAO manuell barneregistrering

- La til Playwright-dekning for manuell OMPAO-barneregistrering, det faktiske søkeravgrensede PERSON-oppslaget og manglende fødselsnummer. Testen avbryter Fortsett og Vent med manuell ID og Vent uten ID, og kontrollerer at modalene ikke skriver data. Fjernet bare de tre erstattede Cypress-modalblokkene; manuell-ID- og manglende-ID-oppsettet står igjen for søkerreseten.
- Validering: `yarn test:pw e2e/tests/fordeling-ompao-case-selection.spec.ts` bestod med 8 tester før Cypress-opprydding; Playwright-spesifikasjonen ble ikke endret etter kjøringen. `yarn test:e2e --spec cypress/e2e/fordeling/OMPAO.cy.js` bestod med 33 tester etter opprydding (0 hoppet over); `yarn lint` og `git diff --check` bestod. Cypress-konfigurasjonens uendrede mønster er `cypress/e2e/**/*.{js,jsx,ts,tsx}`; Fordeling-mønsteret `OMP*.cy.js` matcher fortsatt bare `OMPAO.cy.js` og `OMPKS.cy.js`. `sif-code-scan` kjøres i CI.

#### 2026-11-25 — OMPAO ny sak og barn fra liste

- La til en Playwright-reise for ny OMPAO-sak, konflikt- og barnevalg uten fagsak fra listen og avbrudd av Fortsett- og Vent-modal uten valgt sak. Testen kontrollerer søkeravgrensede MSW-svar og fravær av skrivekall. Fjernet bare erstattede Cypress-påstander og modalblokker; reservasjon og barnevalg står igjen som oppsett for senere kontroller av manuell barneregistrering.
- Validering: `yarn test:pw e2e/tests/fordeling-ompao-case-selection.spec.ts` bestod med 8 tester; `yarn test:e2e --spec cypress/e2e/fordeling/OMPAO.cy.js` bestod med 36 tester etter opprydding; `yarn lint` og `git diff --check` bestod. Cypress-konfigurasjonen er uendret, og Fordeling-mønsteret matcher fortsatt `OMPAO.cy.js` og `OMPKS.cy.js`. `sif-code-scan` kjøres i CI.

#### 2026-11-25 — OMPAO-saksvalg og modalavbrudd

- La til Playwright-dekning for ordinære og reserverte OMPAO-saker med og uten barn, og avbrøt de seks tilhørende modalbanene. Fjernet bare de seks erstattede Cypress-modalblokkene; saksvalgene og øvrige stateful kontroller står igjen.
- Validering: `yarn test:pw e2e/tests/fordeling-ompao-case-selection.spec.ts e2e/tests/ompao-existing-applications.spec.ts e2e/tests/ompao-punch-form.spec.ts` bestod med 14 tester før Cypress-opprydding; den endelige fokuserte spesifikasjonen bestod på nytt med 7 tester. `yarn test:e2e --spec cypress/e2e/fordeling/OMPAO.cy.js` bestod med 39 tester etter opprydding; `yarn lint` og `git diff --check` bestod. Den brede Cypress-konfigurasjonen er uendret; de gjenværende Fordeling `OMP*.cy.js`-filene er OMPAO og OMPKS.

#### 2026-11-25 — Fjernet siste OMPMA-Fordeling-Cypress

- Mappet alle ni gjenværende OMPMA-blokker til eksisterende Playwright-reiser og la til manglende starttilstandskontroller før søkerbekreftelse. Testen bekrefter automatisk valgt OMPMA-undertype uten å velge den i oppsettet. Fjernet bare `OMPMA.cy.js`; delte fixtures og de to øvrige Fordeling-Cypress-spesifikasjonene er beholdt.
- Validering: `yarn test:pw e2e/tests/fordeling-ompma-case-selection.spec.ts e2e/tests/fordeling-entry.spec.ts` bestod med 23 tester før sletting. `yarn lint` og `git diff --check` bestod etter sletting. Det uendrede Cypress-mønsteret matcher nøyaktig `cypress/e2e/fordeling/OMPAO.cy.js` og `cypress/e2e/fordeling/OMPKS.cy.js`. Cypress ble ikke kjørt fordi målspesifikasjonen er slettet; `sif-code-scan` kjøres i CI.

#### 2026-11-25 — OMPMA med to søkere

- La til én isolert Playwright-reise for papirsøker-gating, manuell annen part og avbrudd av Fortsett- og Vent-modalene. Fjernet bare den erstattede fireblokkbeskrivelsen og ubrukte konstanter fra `OMPMA.cy.js`; de ni øvrige blokkene er beholdt.
- Validering: `yarn test:pw e2e/tests/fordeling-ompma-case-selection.spec.ts` bestod med 11 tester, også etter gjenbruk av eksisterende modalhjelper. `yarn test:e2e --spec cypress/e2e/fordeling/OMPMA.cy.js` bestod med 9 tester etter Cypress-oppryddingen; testen ble ikke kjørt på nytt etter den senere Playwright-refaktoreringen. `yarn lint` og `git diff --check` bestod. Cypress-mønsteret matcher OMPMA, OMPAO og OMPKS. `sif-code-scan` kjøres i CI.

#### 2026-11-25 — OMPMA-saksvalg og modalavbrudd

- La til Playwright-dekning for ordinært og reservert OMPMA-saksvalg og avbrudd av Fortsett- og Vent-modalene. Fjernet bare de fire erstattede modalblokkene fra `OMPMA.cy.js`; saksvalg og gjenværende stateful Cypress-dekning står igjen.
- Validering: de tre berørte Playwright-spesifikasjonene bestod med 12 tester før Cypress-opprydding; `yarn test:e2e --spec cypress/e2e/fordeling/OMPMA.cy.js` bestod med 23 tester; `yarn lint` og `git diff --check` bestod. `sif-code-scan` kjøres i CI.

#### 2026-11-25 — OMPMA ny sak og tomt oppslag

- Migrerte ny-sak-reservasjon, manuell annen part, Fortsett/Vent-avbrudd uten valgt sak og tomt fagsakoppslag til Playwright. Fjernet bare de to dekkede modalblokkene, tomt-oppslag-describen og erstattede påstander; beholdt reservasjon og ID-inntasting som oppsett for søkerskifte-testene.
- Validering: `yarn test:pw e2e/tests/fordeling-ompma-case-selection.spec.ts` bestod med 9 tester; `yarn test:e2e --spec cypress/e2e/fordeling/OMPMA.cy.js` bestod med 19 tester etter oppryddingen; `yarn lint` og `git diff --check` bestod. `sif-code-scan` kjøres i CI.

#### 2026-11-25 — OMPMA-søkerbytte og manuell annen part

- Playwright dekker nå OMPMA-nullstilling og søkerskifte med beholdt manuell annen part, samt avbrutt Fortsett- og Vent-modal uten skrivekall. De fire erstattede Cypress-blokkene og to tilstandsavhengige setup-blokker er fjernet; tidligere casevalg og separat to-søker-dekning er beholdt.

#### 2026-11-25 — Fjernet siste OMPUT-Fordeling-Cypress

- Kartla de sju gjenværende blokkene mot faktiske Playwright-assertions, la til manglende starttilstandskontroller i den eksisterende to-søkerreisen og fjernet bare `OMPUT.cy.js`. Delte fixtures og de tre andre Fordeling-spesifikasjonene er beholdt.
- Validering: de to berørte Playwright-spesifikasjonene bestod med 21 tester før sletting; `yarn lint` og `git diff --check` bestod. Cypress-mønsteret matcher nøyaktig OMPMA, OMPAO og OMPKS. Cypress ble ikke kjørt fordi målspesifikasjonen er slettet; `sif-code-scan` kjøres i CI.

#### 2026-11-25 — Delte Playwright i to CI-sharder

- PR-workflowen kjører hele Playwright-suiten i to sharder med separate rapporter og en felles `Playwright`-kontroll. CI-tidsbesparelsen er ikke målt.

#### 2026-11-25 — OMPUT søkerbytte og modalavbrudd

- La til en isolert Playwright-reise for nullstilling, søkerbytte og avbrudd av Fortsett- og Vent-modalene. Fjernet bare de fire dekkede Cypress-blokkene og deres ubrukte reservasjon/år-oppsett; de øvrige OMPUT-kontrollene og alle fire Cypress-spesifikasjonene står igjen.
- Validering: `yarn test:pw e2e/tests/fordeling-omput-case-selection.spec.ts` bestod med 8 tester før opprydding og på endelig testkode; `yarn test:e2e --spec cypress/e2e/fordeling/OMPUT.cy.js` bestod med 11 tester; `yarn lint` og `git diff --check` bestod. `sif-code-scan` kjøres i CI.

#### 2026-11-25 — OMPUT-gating og modalavbrudd med to søkere

- La til en isolert Playwright-reise for søkeroppslag, manglende-data-gating og avbrudd av Fortsett og Vent for ny OMPUT-sak. Klassifisering og kopiering for to søkere forblir i de eksisterende inngangsreisene. Fjernet bare den erstattede Cypress-gruppen og konstanter som ikke lenger brukes; hovedbeskrivelsens sju blokker og alle fire Cypress-spesifikasjonene står igjen.
- Validering: `yarn test:pw e2e/tests/fordeling-omput-case-selection.spec.ts e2e/tests/fordeling-entry.spec.ts` bestod to ganger med 21 tester hver; `yarn test:e2e --spec cypress/e2e/fordeling/OMPUT.cy.js` bestod med 7 tester; `yarn lint` og `git diff --check` bestod. Fire Cypress-spesifikasjoner står igjen. `sif-code-scan` kjøres i CI.

#### 2026-11-25 — OMPUT ny sak, modalavbrudd og tomt oppslag

- Migrerte ny-sak-årsgating, avbrudd av Fortsett- og Vent-modal uten fagsak og tomt OMPUT-oppslag til Playwright. Fjernet bare de erstattede Cypress-modalene og tomt-oppslag-describen; reservasjon og valg av ledig år står igjen som stateful oppsett for søkerresetten.
- Validering: `yarn test:pw e2e/tests/fordeling-omput-case-selection.spec.ts e2e/tests/fordeling-entry.spec.ts` bestod med 19 tester; `yarn test:e2e --spec cypress/e2e/fordeling/OMPUT.cy.js` bestod med 16 tester; `yarn lint` og `git diff --check` bestod. Alle fire Cypress-spesifikasjonene står igjen. `sif-code-scan` kjøres i CI.

#### 2026-11-25 — Kjørte gjenværende Cypress-tester i én jobb

- Fjernet Cypress-sharding og splitter-skriptet. Den gjenbrukbare workflowen kjører nå alle gjenværende spesifikasjoner gjennom den eksisterende wrapperen; PR- og produksjonsportene er uendret.

#### 2026-11-25 — OMPUT-saksvalg og modalavbrudd

- La til fem Playwright-tester for ordinært/reservert OMPUT-saksvalg og avbrudd av Fortsett- og Vent-modalene. Overgangen fra ordinær til reservert sak kontrollerer at foreldede detaljer forsvinner.
- Fjernet bare de fire erstattede modalblokkene fra `OMPUT.cy.js`; saksvalg, stateful oppsett og resterende kontroller er beholdt. Cypress-testen bestod med 20 tester, og Cypress-mønsteret treffer fortsatt fire spesifikasjoner.
- Validering: `yarn test:pw e2e/tests/fordeling-omput-case-selection.spec.ts` bestod med 5 tester; `yarn test:e2e --spec cypress/e2e/fordeling/OMPUT.cy.js` bestod med 20 tester; `yarn lint` og `git diff --check` bestod. `sif-code-scan` kjøres i CI.

#### 2026-11-24 — Fullførte Korrigering IM Fordeling

- Kartla de sju gjenværende Cypress-kontrollene mot Playwright. Papirreisen kontrollerer nå skjuling av dokumentpanelet, dokumentvalg, oppsummering, to-søkerfelt og deaktiverte handlinger før søker bekreftes.
- Fjernet bare `KorrigeringIM.cy.js` etter at begge berørte Playwright-filer bestod med 21 tester. Eksisterende dekning av ordinær og reservert sak og delte fixtures er beholdt.

#### 2026-11-24 — Korrigering IM med to søkere

- Migrerte årsvalg og avbrudd av Fortsett og Vent for to søkere til Playwright. Fjernet den erstattede Cypress-gruppen og beholdt de øvrige kontrollene.

#### 2026-11-24 — Korrigering IM søkerbytte

- Migrerte nullstilling, søkerbytte og avbrudd av begge dialogene uten fagsak til Playwright. Beholdt øvrige Korrigering IM-scenarier i Cypress.

#### 2026-11-24 — Korrigering IM ny sak og tomt saksoppslag

- Migrerte reservasjon, årsvalg, avbrutte Fortsett- og Vent-dialoger og tomt saksoppslag til isolerte Playwright-tester. Fjernet erstattede Cypress-kontroller og beholdt oppsettet som søkerbyttet trenger.

#### 2026-11-24 — PSB autosavefeil og gjenoppretting

- La til en isolert Playwright-reise som verifiserer PUT 500, synlig feil, beholdte inputverdier og uendret utkast ved GET. Reisen avdekket en produksjonsfeil som ble rettet separat: neste PUT 200 og lagret utkast beholder nå både dato- og klokkeslettendringen.

#### 2026-11-24 — OMPUT autosavefeil og gjenoppretting

- La til en Playwright-reise som verifiserer synlig lagringsfeil, beholdte skjemaverdier og uendret MSW-utkast etter PUT 500. Neste brukerendring lagres med PUT 200, og feilen forsvinner.
- Oppdaterte Playwright-veiledningen. Produksjonskode, Cypress-dekning og delte MSW-fixtures er uendret.

#### 2026-11-24 — OMPKS-skjema, validering og innsending

- La til isolerte Playwright-reiser for lagring, bekreftet innsending og syntetisk valideringsavslag gjennom journalpost og skjema. Testene leser lagret utkast etter PUT og vellykket validering; send-kvitteringen bygges fra utkastet.
- MSW modellerer backendens separate lagring og bevarer entitetens saksnummer ved GET. Testene kjører ikke backend og verifiserer ikke faktisk persistens. Valideringsheaderen inneholder fortsatt søknads-ID i frontend.

#### 2026-11-24 — OLP-skjema, validering og innsending

- La til to isolerte Playwright-reiser gjennom journalpostklassifisering og OLP-skjema: bekreftet innsending og backendavslag med beholdte verdier uten innsending.
- Beholdt frontendens reelle opprettingspayload og start-DTO med null barnidentitet. Testen verifiserer identitetshydrering i lagrings- og valideringspayload, separat lagring ved PUT og vellykket validering, avslag uten persistens og kvittering fra lagret utkast ved send.
- Saksidentiteten verifiseres i opprettings-DTO, initial DTO/form-GET og K9-periodeoppslag. MSW holder saksnummeret separat på applikasjonsentiteten; GET etter PUT og vellykket validering returnerer lagret DTO med `k9saksnummer: null`.
- Backendkilden bekrefter at `utfyllendeInnsendingOlp` lagrer DTO-en som JSON, mens `tilOlpvisning` ikke legger entitetens saksnummer tilbake i responsen. Avslagsverdiene er syntetiske; MSW-testene verifiserer ikke backendens runtime eller faktiske persistens.

#### 2026-11-24 — PLS-skjema, validering og innsending

- La til to isolerte Playwright-reiser gjennom journalpost og PLS-skjema: lagring, validering, oppsummering, bekreftet innsending og backendavslag med beholdte verdier uten innsending.
- MSW returnerer hele opprettings-DTO-et og lagrer utkastet separat ved PUT og vellykket validering. GET-kontroller sjekker lagret DTO, og send bygger kvitteringen fra dette utkastet. Kvitteringene har standarduttak `PT7H30M` for søknadsperioden. Produksjonskode, delte fixtures, Cypress og andre ytelsesfamilier er uendret.
- Frontendsporet viser søknads-ID i valideringens ident-header, men søkerident ved innsending. Testen krever ikke den feilaktige valideringsheaderen. Feilkoden i avslagsscenarioet er syntetisk.
- Codex verifiserte opprettingssvaret og standarduttaket i backendkilden; offentlig service-, DTO- og mapperkode viser også lagring ved vellykket validering og mapping fra lagret utkast ved send. MSW-testene verifiserer ikke backendens runtime eller faktiske lagring.
- Validering: `yarn test:pw e2e/tests/pls-punch-form.spec.ts e2e/tests/pls-existing-applications.spec.ts` bestod med 5 tester; `yarn lint` og whitespace-kontrollene bestod.

#### 2026-11-20 — Eksisterende OLP-søknader

- La til fire Playwright-reiser for OLP-listen, videreføring, manuell oppretting, retur og automatisk oppretting fra tom liste. Opprettingssvaret og etterfølgende GET bruker et eksplisitt nytt DTO med null identitet og fødselsdato for barnet; skjemaet åpnes fortsatt. Cypress, delte mocks og produksjonskode er uendret.
- Kildesporet bekrefter at backend godtar `pleietrengendeIdent`/`barnIdent`, mens frontend sender `pleietrengendeId`. `førsteInnsendingOlp` lager et `BarnDto` med null identitet når `barnIdent` mangler. Dette bekrefter en mismatch i kontrakten; MSW-testene verifiserer ikke deserialisering, runtime-svar eller lagring.
- Validering: `yarn test:pw e2e/tests/olp-existing-applications.spec.ts` bestod med 4 tester; `yarn lint`, `git diff --check` og whitespace-kontrollene bestod.

#### 2026-11-20 — Eksisterende PLS-søknader

- La til tre Playwright-reiser for liste og videreføring, manuell oppretting fra en full liste og retur til registreringsvalget. Beholdt tom-liste auto-oppretting i eksisterende Fordeling-test; ingen Cypress-spesifikasjon eller produksjonskode ble endret.
- Validering: `yarn test:pw e2e/tests/pls-existing-applications.spec.ts` bestod med 3 tester; `yarn lint` og `git diff --check` bestod.

#### 2026-11-20 — Eksisterende OMPUT-søknader

- Flyttet journalpostpanelet og fem kommenterte sjekker til fire uavhengige Playwright-reiser for liste, avbrutt og vellykket videreføring, manuell oppretting, tilbakeknapp og automatisk oppretting fra tom liste. Fjernet bare den erstattede Cypress-spesifikasjonen; sju gjenstår.
- Validering før fjerning: `yarn test:pw e2e/tests/omput-existing-applications.spec.ts` bestod med 4 tester.

#### 2026-11-20 — Eksisterende OMPAO-søknader

- Gjenopprettet fire Playwright-reiser for liste, avbrutt og vellykket videreføring, manuell oppretting, tilbakeknapp og automatisk oppretting fra tom liste. Fjernet bare den erstattede Cypress-spesifikasjonen; åtte gjenstår.
- Validering: `yarn test:pw e2e/tests/ompao-existing-applications.spec.ts` bestod med 4 tester; `yarn lint` og `git diff --check` bestod.

#### 2026-11-20 — Eksisterende OMPKS-søknader

- La til fire Playwright-reiser for kompatibilitet, avbrutt og bekreftet videreføring, manuell oppretting, tilbakeknapp og automatisk oppretting fra tom liste. Beholdt delte mocks, Cypress-dekning og produksjonskode.
- Validering: `yarn test:pw e2e/tests/ompks-existing-applications.spec.ts` bestod med 4 tester; `yarn lint` og `git diff --check` bestod.

#### 2026-11-20 — Eksisterende OMPMA-søknader

- La til fire Playwright-reiser for kompatibilitet etter sak og annen part, avbrutt og bekreftet videreføring, manuell oppretting, tilbakeknapp og automatisk oppretting fra tom liste. Beholdt delte mocks, OMPMA Fordeling-Cypress-dekning og produksjonskode.
- Validering: `yarn test:pw e2e/tests/ompma-existing-applications.spec.ts` bestod med 4 tester; `yarn lint`, `git diff --check` og whitespace-kontroll av untracked filer bestod.

#### 2026-11-24 — OMPMA-skjema

- La til tre Playwright-reiser for klientsidefeil, backendens `SøknadFeil` og lagring, validering, bekreftelse og innsending med isolerte, tilstandsbaserte MSW-handlere. Dokumenterte dekningen før jeg fjernet den foreldede, kommenterte Cypress-spesifikasjonen; produksjonskode og delte fixturer er uendret.
- Validering: `yarn test:pw e2e/tests/ompma-punch-form.spec.ts e2e/tests/ompma-existing-applications.spec.ts` bestod med 7 tester; `yarn lint` og `git diff --check` bestod.

#### 2026-11-24 — Korrigering IM-skjema

- La til tre isolerte Playwright-reiser for full innsending, manglende fravær og nytt forsøk etter backendfeil. Dokumenterte begge gamle scenarioene før jeg fjernet den erstattede Cypress-spesifikasjonen; delte fixtures og produksjonskode er uendret.
- Kjent produksjonsfeil: første innsending kan sende dupliserte valideringsforespørsler via klikkhandleren og `FormChangeObserver`. Testen krever ikke dette; den bruker 400 under første forsøk og bytter scenarioets MSW-handler til 202 rett før retry.
- Validering: `yarn test:pw e2e/tests/korrigering-im-punch-form.spec.ts` bestod med 3 tester; `yarn lint` bestod.

#### 2026-11-20 — Eksisterende PSB-søknader

- Gjenopprettet tre Playwright-reiser for eksisterende PSB-søknader: liste og videreføring, manuell oppretting fra en full liste og tilbake til Fordeling. Tom-listen er dokumentert mot eksisterende auto-opprettingsdekning. Fjernet bare den erstattede Cypress-spesifikasjonen; ni gjenstår.
- Validering: `yarn test:pw e2e/tests/psb-existing-applications.spec.ts` bestod med 3 tester; `yarn lint` og `git diff --check` bestod.

#### 2026-11-20 — OMPAO-skjema

- Flyttet B43s tre OMPAO-sjekker til uavhengige Playwright-tester med kontrollert kvittering, payload-assertions og verifisert lagring før innsending. Fjernet bare den erstattede `nySoknad.cy.js`; 12 Cypress-spesifikasjoner gjenstår.
- Validering: `yarn test:pw e2e/tests/ompao-punch-form.spec.ts` bestod med 3 tester; `yarn lint` og `git diff --check` bestod.

#### 2026-11-20 — OMPUT-skjema

- Flyttet B44s åtte aktive OMPUT-sjekker til seks uavhengige nye søknads- og korrigeringsløp og to valideringstester. Fjernet bare de to erstattede Cypress-spesifikasjonene; 10 gjenstår.
- Validering: `yarn test:pw e2e/tests/omput-punch-form.spec.ts` bestod med 8 tester; `yarn lint` og `git diff --check` bestod.

#### 2026-11-20 — Arbeidstid for PSB

- Flyttet B40–B42 til to Playwright-tester: frilanservalidering og én arbeidstidsreise som kontrollerer to perioder, tidsformat og lagrede dager. Fjernet den erstattede Cypress-spesifikasjonen etter at hele PSB-spesifikasjonen bestod.
- Validering: `yarn test:pw e2e/tests/psb-punch-form.spec.ts` bestod med 3 tester; `yarn lint` og `git diff --check` bestod.

#### 2026-11-20 — Endret mottaksdato i PSB-skjema

- La til én Playwright-reise som kontrollerer lagring på blur, validering, innsending med søker- og søknads-ID og datoen på kvitteringen. Fjernet de to erstattede Cypress-testene og beholdt de tre øvrige.
- Validering: Playwright bestod med én test, Cypress med tre tester, og `yarn lint` samt `git diff --check` bestod.

#### 2026-11-20 — Brev for inntektsmelding uten krav

- Erstattet fem Cypress-blokker med én trinnvis Playwright-reise som kontrollerer brevskjema, avbrutt sending og Vent-advarsel før en vellykket bestilling til generell sak.
- Verifiserte før sletting og på endelig diff med fire beståtte Playwright-tester, `yarn lint` og `git diff --check`.

#### 2026-11-20 — Brev for journalpost med uavklart ytelse

- Erstattet to Cypress-blokker med én skrivefri Playwright-reise som verifiserer sperren for direkte brevtilgang og malforespørselen etter valg av PSB. Beholdt fixturen.
- Validering før fjerning av Cypress-fila: `yarn test:pw e2e/tests/send-brev.spec.ts` bestod med 3 tester; `yarn lint` og `git diff --check` bestod.

#### 2026-11-20 — Brev på fagsak og lukking av oppgave

- Erstattet sju Cypress-blokker med én Playwright-reise som kontrollerer brevbestilling, duplikatvern, nytt forsøk på lukking og lokal LOS-navigering. Beholdt fixturene.

#### 2026-11-19 — Fosterbarn i direkte utbetaling

- Flyttet de sju blokkene fra `TestFosterbarn.cy.js` til seks isolerte scenarioer i den eksisterende Fordeling-spesifikasjonen. Utvidet OMPMA- og KorrigeringIM-inngangstestene, og beholdt de delte fixturene.
- Verifiserer mottak med `OMP`, oppfrisket sak med `OMP`, og kopieringskontrakten med `OMP_UT` i forespørselen og `OMP` i HTTP 201-svaret. Fortsett går til direkteutbetalingsregistreringen.
- Validering: `yarn test:pw e2e/tests/fordeling-entry.spec.ts` bestod med 12 tester; `yarn lint` og `git diff --check` bestod.

#### 2026-11-19 — Starttilstand og tomt fagsakoppslag for PLS

- La til én Playwright-reise for PLS-starttilstand, tomt fagsakoppslag, manuell pleietrengende og valg uten fødselsnummer. Fjernet den siste kartlagte Fordeling PLS-Cypress-filen og beholdt de delte JSON-fixturene.

#### 2026-11-19 — Søkerbytte for PLS

- La til én Playwright-reise for nullstilling av journalpostpanelet, PLS-sak for alternativ søker, avbrutte Fortsett- og Vent-dialoger og retur til opprinnelig søker. Dialogene kontrollerer søker- og saksdetaljer, og avbrytelse sender ingen mutasjon.
- Fjernet de fem erstattede Cypress-blokkene og la nødvendig oppsett for opprinnelig søker inn i den beholdte testen med to søkere.
- Validering: Playwright bestod med 12 tester, Cypress med 13 tester, og `yarn lint` samt `git diff --check` bestod.

#### 2026-11-19 — To søkere for PLS

- La til én Playwright-reise for klargjøring av to søkere med manuelt registrert pleietrengende og avbrytelse av Fortsett- og Vent-dialogene.
- Fjernet de tre erstattede Cypress-blokkene ved startlinje 60, 103 og 134. Beholdt de sju åpningstestene og testen for tomt fagsakoppslag.
- Validering: Playwright bestod med 13 tester, Cypress med 10 tester, og `yarn lint` samt `git diff --check` bestod.

#### 2026-11-19 — Saksvalg for PLS

- La til to selvstendige Playwright-reiser for de fire eksisterende og reserverte PLS-sakene og manuell pleietrengende i ny sak, inkludert valg uten fødselsnummer.
- Fjernet de sju erstattede saksvalgsblokkene fra `cypress/e2e/fordeling/PILS.cy.js`. Beholdt modal-, søkerbytte-, reset-, to-søker- og tomt-oppslag-dekning med nødvendig oppsett i modaltestene.

#### 2026-11-19 — Klassifiseringsmodaler for PLS

- La til ni Playwright-scenarioer som åpner og avbryter PLS-modalene for eksisterende, reserverte og nye saker. De kontrollerer sammendragsfeltene og at avbrytelse ikke sender mutasjoner.
- Fjernet de ni erstattede blokkene fra `cypress/e2e/fordeling/PILS.cy.js` og la til eksplisitt startoppsett for den beholdte reset-testen.
- Validering: PLS Playwright-spesifikasjonen bestod med 11 tester, og den beholdte Cypress-spesifikasjonen bestod med 18 tester.

#### 2026-11-19 — Klassifisering av PLS

- La til Playwright-reiser for Vent med nytt forsøk og Fortsett fram til automatisk opprettet PLS-skjema. Gjenbrukte modal- og Storybook-dekning for klassifiserings- og kopieringsfeil.
- Fjernet PLS-klassifiseringens Cypress-fil etter å ha kartlagt alle sju blokkene. Vent med to søkere gjenstår.
- Samlet valideringsfeil fra backend nederst i PLS-skjemaet med norske feilmeldinger. Lokal validering vises ved feltene.

#### 2026-11-19 — Gosys-oppgave for Annet

- Flyttet alle seks Cypress-blokkene til én Playwright-reise med Gosys-feil, nytt forsøk og eksplisitt retur til lokal LOS. Fjernet Cypress-filen etter bekreftet dekning.

#### 2026-11-19 — Inngang til Fordeling

- Gjenbrukte Gosys-reisen for dokumentvalgene på toppnivå og erstattet de seks øvrige aktive blokkene i `cypress/e2e/fordeling/Fordeling.cy.js` med Playwright-kontroller av Omsorgspenger-valg, søkerbekreftelse, tomt fagsaksoppslag og gyldig identitet. Testene stanser på journalposten; videre navigering og søknadsskjema var ikke aktive i Cypress-blokkene.
- Den gamle tittelen for tomt fagsaksoppslag hevdet at behandlingsår ble vist, men aktiv Cypress-kode kontrollerte bare at «Velg fagsak» manglet. Playwright kontrollerer behandlingsår etter tomt oppslag og aktiv reservert ny sak.

#### 2026-11-19 — Allerede behandlet journalpost

- Flyttet fem oppstarts-/UI-blokker og sju ytelsesvarianter til en Playwright-spesifikasjon. Testene kontrollerer når Kopier aktiveres uten å sende en kopi. Fjernet Cypress-filen etter å ha kartlagt alle 12 blokkene.
- Validering: alle åtte Playwright-testene, `yarn lint` og `git diff --check` bestod.

#### 2026-11-18 — Klassifisering av PSB

- Erstattet de sju Cypress-blokkene med Playwright-, Vitest- og Storybook-dekning. Vent med to søkere gjenstår; LOS er kontrollert mot en lokal testdestinasjon.

#### 2026-11-18 — Saks- og barnevalg i Fordeling PSB

- Kompletterte eksisterende Playwright-reiser med dokumentvalg, saks- og barnevalg, overgang til ny sak og begge flaggverdier. Fjernet `cypress/e2e/fordeling/PSB.cy.js` etter å ha kartlagt alle 13 gjenværende blokker, inkludert PDF-handlingen Skjul. Øvrige Cypress-spesifikasjoner er uendret.

#### 2026-11-18 — Søkerbytte i PSB

- Utvidet den eksisterende Playwright-reisen med panel- og modaletiketter, handlingstekster og beholdt søker/barn etter avbrytelse. Fjernet de fem dekkede Cypress-blokkene for søkerbytte; den tidligere valgkjeden og reset-varianten med tomt saksoppslag er beholdt.

#### 2026-11-18 — To søkere med ny PSB-sak

- La til en selvstendig Playwright-reise for to søkere, ny sak og barn fra listen. Fjernet de tre dekkede Cypress-blokkene; faktisk Vent med to søkere gjenstår.

#### 2026-11-18 — Nullstilling i Fordeling

- Flyttet tre kontroller for manglende fødselsnummer til Playwright: søkerbytte med tomt saksoppslag, PSB → Omsorgspenger → PSB og bytte mellom ny og eksisterende sak. Fjernet Cypress-filen etter å ha sjekket tilsvarende dekning.

#### 2026-11-18 — Fjernet erstattede Cypress-kontroller

- Fjernet ni tester for fagsakoppslag i journalpostoppretting og brev etter kartlegging mot komponenttestene. Beholdt kontroll av tomme svar og feilnullstilling ved endret ident.
- Fjernet fire PSB-startkontroller som dekkes av Playwright, og sikret feltetikettene i journalpostpanelet. Den gjenværende Cypress-valgkjeden er beholdt.

#### 2026-11-18 — Playwright i PR-kontroller

- Kjører hele Playwright-suiten i en egen PR-jobb ved åpning og synkronisering av pull requests. Feilrapporter lastes opp som Actions-artifact i sju dager.

#### 2026-11-18 — Storybook-interaksjonstester i PR

- Bygger Storybook og kjører rendering og eksisterende `play`-assertions i Chromium via en egen Vitest-konfigurasjon i PR-jobben.

#### 2026-11-18 — Klassifiseringsmodal for ny PSB-sak

- Styrket kontrollene ved avbrutt klassifisering og fjernet fem tilsvarende Cypress-modaltester etter kartlegging. Testene for valg og søkerbytte er beholdt.

#### 2026-11-18 — Klassifiseringsmodal for reserverte PSB-saker

- Utvidet sammendragskontrollen i Playwright-filen for nye og reserverte saker med feltetiketter, varselblokk, aktiv Avbryt og beholdt saksvalg. Fjernet de tre tilsvarende modalblokkene for reserverte saker i `PSB.cy.js`; saksvalgene er beholdt.

#### 2026-11-18 — Klassifiseringsmodal for eksisterende PSB-saker

- Utvidet modalkontrollen i den eksisterende Playwright-reisen for saksvalg med feltetiketter, varselblokk og aktiverte knapper. Fjernet de tre tilsvarende modalblokkene i `PSB.cy.js` etter kartlegging; søkerbekreftelse og saksvalg er beholdt.

#### 2026-11-18 — Tomme PSB-oppslag og manuell ident

- Utvidet de tre eksisterende Playwright-reisene med eksakt panelinformasjon og overgangen fra fylt barneliste til tom liste via Nei → Ja etter valgt manglende fødselsnummer. Fjernet de to tilsvarende Cypress-blokkene etter kartlegging.

#### 2026-11-18 — Feilmeldinger ved fagsakoppslag

- Kontrollerte at tomt fagsaksvar ikke viser feilmeldinger, og fjernet `fordeling/FagsakLookupErrors.cy.js` etter kartlegging mot Playwright. Den separate Cypress-filen er beholdt.

#### 2026-11-18 — Gjenoppretting etter barnesøk

- Fjernet `ChildLookupRecovery.cy.js` etter kartlegging mot Playwright. Utvidet kontrollen av mutasjoner til alle journalpost-ID-er.

#### 2026-11-18 — Ferdigstilt PSB: kopier og lukk

- La til en Playwright-reise, modaltester og en interaktiv historie for kopiering til eksisterende barnesak og lukking av originalen. Beskrev at lukkeknappen vises ved feil og at retur er deaktivert mens lukking pågår.
- Utvidet tester for søkervalg, første barnevalg og kopifeil med 202 ved nytt forsøk og påfølgende lukkefeil. Fjernet Cypress-blokken for ferdigstilt PSB uten barn etter kartlegging av assertions.

#### 2026-11-17 — PSB med to søkere

- La til en Playwright-reise for journalføring, kopiering til annen søker og eksplisitt videreføring av originalen, samt modaltester for kopieringsfeil og refresh. La til en interaktiv historie med nytt forsøk og avgrenset dekningen i Playwright-README.

#### 2026-11-17 — Nye og reserverte PSB-saker

- La til fem isolerte Playwright-tester for reserverte saksvalg, ny-sak-modus med begge frontendflaggverdier, ny reservasjon og backendformet 409. Kontrollerer request-felter, returnert nummer, full journalpostrefresh og PSB-registreringsvalg.
- Utvidet modaltestene med reserverte sammendrag, Vent med barn uten fagsak og callback med nytt nummer. La til to interaktive historier, kjørt og kjørt på nytt i nettleser, og assertion-mapping i Playwright-README. Produksjonskode, Cypress og delt infrastruktur er uendret; full B25/B26/B34-paritet gjenstår.

#### 2026-11-17 — Tilpasning etter oppdatering fra master

- Beholdt tilgangsmeldingen ved fagsakoppslag fra master og utvidet komponent- og nettlesertester for 403 og øvrige feil. Oppdaterte Home-testen til å tillate PDF-parametre i URL-en og samordnet Storybook-serviceworkeren med MSW-versjonen.

#### 2026-11-06 — Fordeling uten fagsaker og oppslagsfeil

- La til Playwright-reiser for tomme og filtrerte saksresultater, barnelister og feil ved fagsak- og barnesøk. La til avbrutte modaltilfeller uten fagsak i Vitest og to interaktive Storybook-historier. Cypress og produksjonskode er uendret.
- Porterte Cypress-gjenopprettingsreisene for 403 og 500 ved barnesøk til Playwright: Nei → Ja henter barnelisten på nytt, viser barnet fra listen og bevarer manuell registrering.

#### 2026-11-06 — Fordeling-PSB-pilot

- La til modaltester, fem interaktive Storybook-historier og to Playwright-reiser for eksisterende PSB-saker med og uten barn. Beholdt Cypress og brevtilkoblingstestene.

#### 2026-11-06 — Fordeling-knappregler

- La til Vitest-beslutningstabeller for Fordeling-reglene for behandlingsår, journalføring og videreføring. Beholdt Cypress for UI-wiring og faktiske brukerflyter.

#### 2026-11-06 — Fordeling-nullstilling

- La til Playwright-reiser for nullstilling ved bytte av søker og dokumenttype, med assertion-mapping til Cypress. Etter fiksen i #3973 passerer regresjonen normalt: Vent er deaktivert etter søkerbytte, før barn velges eller «Det gjelder et annet barn» klikkes, og etter kontroll av nullstilt checkbox. Beholdt modalavbryt og kontroll av at ingen mutasjoner sendes; begge reset- og begge PSB-testene passerer. Øvrig Fordeling-migrering gjenstår.

#### 2026-11-05 — Oppfølging av testdekning

- Forhåndsvisning av brev som feiler uten statustekst viser nå «Forhåndsvisning av brev feilet.». La til test for LOS-redirect tre sekunder etter sending i avsluttet sak.
- Kontrollerte PDF-visning og **Skjul** etter reload. Samlet journalpostoppretting, feil, nytt forsøk og åpning i én Playwright-reise og lasting/suksess i én Vitest-test for JournalpostLoader.
- Forenklet Home-historiene ved å fjerne store-registeret; hver historie beholder egen store.

#### 2026-11-05 — Home

- Dekket Home-søket med Vitest, seks interaktive Storybook-historier og én Playwright-reise. Fjernet erstattet Forside-Cypress-spesifikasjon etter assertion-paritet og viste generell feil ved ukjent eller manglende 409-type.

#### 2026-11-05 — JournalpostLoader

- La komponentmatrisen for lasting, feilvisninger og GET-basert lukking i Vitest; beholdt tre Playwright-integrasjoner og ni Storybook-historier med `play`-handlinger og komplette MSW-grupper ved storybytte. Fjernet erstattet Cypress-spesifikasjon etter assertion-paritet, egne suksess- og LOS-destinasjonshistorier samt ubrukte test-ID-er. LOS-knappen gir trygg Actions-feedback uten å navigere bort. Samlet generelle feilvisninger og kjente 409-/200-lukkeflyter. Forenklet det manuelle lasting-scenariet og fjernet skjult browser-event-synkronisering. Rettet fallback ved ukjent eller manglende 409-type.

#### 2026-11-04 — Testoppsett, journalpostoppretting og brev

- La til en separat Chromium-smoketest i MSW-testmodus, med egen TypeScript-kontroll og rapportering.
- La til åtte journalpostscenarier i Storybook, med manuell oppretting og synlig navigasjon i normaltilstanden, 14 fokuserte komponenttester og to Playwright-reiser. Fjernet den gamle Cypress-spesifikasjonen for journalpostoppretting etter kontroll av tilsvarende dekning, samt ubrukte Storybook-eksporter og testattributter. Øvrige Cypress-tester og delte fixtures er uendret.
- Avgrenset opprettingstesten til en egen ferdigstilt journalpost med komplett fagsak og kontroll av ferdig skjermbilde. Sentrerte lasteindikatoren ved fagsaksvalget og ga den norsk beskrivelse.
- La til målrettede brevtester for felles skjema og seks innganger, klargjorte Storybook-historier med fast PDF-mock og én Playwright-reise med forhåndsvisning og nytt sendeforsøk. Fjernet utdaterte Storybook-mocks og sikret MSW-kontroll ved første åpning av preview-iframe. Fjernet den erstattede Cypress-flyten for brev i avsluttet sak etter kontroll mot komponent-, integrasjons- og Playwright-dekningen. Beholdt øvrige Cypress-flyter, delte MSW-handlere og fixtures.

### ESLint 10 og React Hooks-regler (2026-11-03)

- Oppdaterte ESLint til 10.13.0 med kompatible React- og import-pluginer og aktiverte React Hooks-regler og TypeScript-kontroll i lint.
- Rettet avdekkede kode- og testfeil. Eksisterende advarsler følges opp separat; state-oppdateringer i effekter varsles foreløpig fordi endringer krever gjennomgang av skjemaatferd.

### Stabiliserte oppstarten av Cypress i CI (2026-11-03)

- Samlet serveroppstart og Cypress i samme steg med readiness-sjekk, overvåking av serverprosessen og opprydding ved feil eller avbrudd. Beholdt fire testgrupper.

### Oppdaterte GitHub Actions-pinner (2026-11-03)

- Oppdaterte Nais- og Trivy-pinner og Cypress-handlingen til v7.4.7. CI- og deploy-oppsettet er uendret; deploy og skanning må bekreftes i GitHub CI.

### Ukentlig pakkevedlikehold (2026-11-03)

- Oppdaterte tillatte patch- og minorversjoner i root og `server`. Nyere versjoner innenfor nedkjølingstiden og majorløft ble utsatt.
- Rettet sårbarheter i body-parser, undici, fast-uri, qs, systeminformation og zod. Funn i glob og minimatch gjenstår fordi fiksene krever majorløft og fortsatt er innenfor nedkjølingstiden. GitHub-varsler må bekreftes etter merge og ny image-skanning.
- Beholdt Faro og OpenTelemetry på grunn av versjonskravene i APM- og tracing-pakkene.

### Sikkerhetsoppdatering av Node.js (2026-10-23)

- Oppdaterte CI til Node.js 26.12.1 for å rette Node2Shell (CVE-2026-111497) og samordnet CI og produksjon på Node.js 26.

### Majoroppdateringer av pakker (2026-10-20)

- Oppdaterte dotenv til 18.0.7 i root og server, React Intl til 12.1.4 med samsvarende FormatJS-overstyringer og MSW til 3.0.3. Respekterte sju dagers nedkjølingstid.
- Tilpasset MSW-importer og oppstart, regenererte service worker og flyttet viewport-størrelser til testgruppenes konfigurasjon.
- Beholdt ESLint 9.39.5 fordi React- og import-pluginene ikke støtter v10, og TypeScript 6.0.3 fordi typescript-eslint krever TypeScript <6.1. Redux Logger 4.0.0 ligger på beta-taggen og ble ikke tatt inn.
- Beholdt Cypress 15.21.1. Oppgraderingen til 16.1.1 utsettes på grunn av ustabile fokusfeil i `select` og `type` som krever egen oppfølging.
- Eksisterende sikkerhetsfunn i `braces@3.0.3` via `micromatch@4.0.8` (GHSA-vfj7-8cjw-p6xm, high) består.

### Oppdaterte GitHub Actions-pinner (2026-10-20)

- Oppdaterte pinnen for `actions/setup-node` til v7.1.0, artifact-handlingenes pinninger til v7.0.2 og v8.0.2, Cypress-handlingen til v7.4.6, Nais-handlingene og `navikt/sif-gha-workflows` til verifiserte upstream-commits. Oppdaterte også checkout-kommentaren til v7.0.1; SHA-en var allerede lik.
- Beholdt applikasjonens Node-versjon 22.22.3, eksisterende artifact-overlevering og deploy-rekkefølge.
- Lot `nais/deploy` v3 stå utenfor denne oppdateringen. Overgangen fra Docker-handling til composite med Nais CLI må verifiseres separat.

### Rydding av oppgaver og utvikleroppsett (2026-10-20)

- Fjernet tidligere oppgavefiler og mappen `copilot-tasks/completed/`. Beholdt ukentlig pakkevedlikehold og forenklet oppgavemalen.
- Oppdaterte Copilot-instruksjonene til Aksel v8, Vitest og Cypress, rettet filmaskene for testinstruksjoner og samordnet changelog-reglene.
- Fjernet ubrukt Tailwind-konfigurasjon og Prettier-innstillinger uten tilhørende plugin.
- Presiserte hvor Docker Compose henter miljøvariablene for lokal autentisering.

### Pakkevedlikehold og Copilot-ferdighet (2026-10-20)

- Oppdaterte tillatte patch- og minorversjoner i root og `server` og rettet transitive sikkerhetsfunn.
- Samordnet `@nais/apm` 0.7.3, Faro 2.12.1 og OpenTelemetry-overstyringene på 2.11.0.
- La til Copilot-ferdigheten `package-maintenance` med et skript for versjonsvalg ut fra publiseringsdatoer og Yarn-konfigurasjonen, rekursiv sikkerhetskontroll og en kort oppgavemal. Utfylte arbeidsnotater beholdes lokalt og nullstilles bare på forespørsel.
- Lot majorløft for Cypress, ESLint, MSW, React Intl og TypeScript stå til egne oppgaver.
- Beholdt React 19.3.0 og fast-uri 3.1.8 fordi henholdsvis 19.3.1 og 3.1.9 fortsatt var innenfor sju dagers nedkjølingstid ved denne kjøringen.
- Gjenværende sikkerhetsfunn: `braces@3.0.3` via `micromatch@4.0.8` (GHSA-vfj7-8cjw-p6xm, high), uten fikset versjon i major 3. Lukking av GitHub-varsler må bekreftes etter merge og ny image-skanning; den lokale audit-kontrollen bekrefter ikke dette.

### Vite og Vitest erstatter Webpack og Jest (2026-10-19)

- Byttet app-bygg, lokal dev-server og Storybook til Vite (`vite@8.3.0`, `@storybook/react-vite@10.6.0`) og enhets- og komponenttester til Vitest (`vitest@5.0.1`, `jsdom@30.1.1`). Fjernet Webpack-, Jest- og Babel-oppsett og tilhørende avhengigheter.
- Vite-bygget er tilpasset det eksisterende CDN-oppsettet: JavaScript, uttrukket CSS og sourcemaps legges i `dist/js`. CSP tillater CSS fra CDN.
- Lokal dev-server på port 8080 beholder API-proxy, lokale endepunkter og MSW-oppsett for Cypress. E2E-skriptet stopper hele Yarn/Vite-prosessgruppen etter kjøring.
- `yarn test` kjører Vitest med `vi.*`-mocks og `@testing-library/jest-dom/vitest`; CI beholder `--maxWorkers=2`. Fjernet også en ugyldig CSS-regel som stoppet Vite-minifiseringen.
- Nais APM initialiseres direkte uten `nais.js`. SDK-et velger kollektor ut fra appens adresse, og CSP tillater dev- og prod-kollektorene. Personvernfilteret beholdes, mens sesjonssporing er deaktivert slik at tillatte feil og journalposthendelser sendes.

### Nais APM og CDN erstatter Sentry-oppsettet (2026-09-28)

- Byttet til én Nais APM-initialisering med personvernfilter for feil, produkt- og ruteeventer. Fjernet Sentry fra runtime, bygg og deploy, og beholdt SHA-basert versjon. Nettlesersporing er deaktivert inntil trace-headere kan avgrenses til relevante API-kall.
- La til `@nais/apm@0.7.0-beta.3` og GitHub Packages-oppsett for `@nais` i Yarn og CI.
- Begge deploy-workflows laster JavaScript med innholdsbaserte filnavn og sourcemaps opp til CDN før pod-deploy; HTML og `nais.js` blir i poden. CSP tillater CDN-scripts og sourcemap-tilkoblinger, og scripts lastes med anonym CORS.
- React-feilgrensen beholder opprinnelig JS-stakk for sourcemap-oppslag.

### Weekly package maintenance (2026-09-25)

- Oppdaterte eligible patch- og minorversjoner i root og `server`, blant annet React, React Intl, Sentry, testverktøy, typepakker, Webpack og Morgan. Lot majorløft og cooldown-blokkerte versjoner stå.
- Løftet deretter `react-router` til `8.4.0` og lot Jest transformere den nye `@remix-run/route-pattern`-avhengigheten.
- Samordnet FormatJS-overstyringene og lockfilen med de eksakte avhengighetene i `react-intl@10.2.2`.
- Løftet `js-yaml`-overstyringen fra `4.3.1` til `4.3.2` for å lukke Dependabot-funnet.

### Dependabot alert follow up (2026-09-16)

- Oppdaterte transitive patch- og minoravhengigheter for åpne Dependabot alerts, blant annet Browserslist, fast-uri, Colord, HumanFS, postcss-selector-parser og SVGO.

### OpenTelemetry i utviklingsmodus (2026-09-16)

- Lar Webpack dev server bygge Faro og OpenTelemetry uten feil fra manglende source maps og extensionless ESM-importer.

### Weekly package maintenance (2026-09-15)

- Løftet cooldown-eligible patch-versjoner i root og `server`, inkludert Aksel, React Intl, React Router, test- og CSS-verktøy, `jose` og `uuid`, uten å ta inn minor- eller majorløft.
- Løftet deretter eligible minor-versjoner for Faro, Sentry, React Query, React Hook Form, Storybook, Jest, TypeScript ESLint, Webpack og serverpakkene Oasis og Morgan.
- Oppdaterte FormatJS- og `tar`-overstyringer til neste patch og `qs` til neste minor. Holder OpenTelemetry tracing-grafen på `2.10.0`, som matcher Faro sin fortsatt gjeldende `0.221.x` instrumentation-serie. Lot `js-yaml` stå fordi neste eligible løft er major.

### Validering av frilanserperiode (2026-09-08)

- Validerer at en frilanserperiode ikke har sluttdato før startdato i PSB, PLS, OLP og omsorgspenger utbetaling. Like datoer er gyldige, og sluttdato kan være tom når frilanser fortsatt jobber.
- Lar PSB, PLS og OLP sende til backendvalidering ved innsending selv om frontend har funnet en ugyldig periode. PSB og PLS venter med automatisk ny validering til datoene er korrigert.
- Viser fortsatt frontendfeil i skjemaet før forhåndsvisning eller innsending.

### Opprydding i resolutions (2026-08-24)

- Fjernet 15 overstyringer der underliggende versjonsområder nå resolver til samme eller nyere trygge versjon, blant annet for `body-parser`, `form-data`, `brace-expansion`, `postcss`, `undici` og `tmp`.
- Beholdt FormatJS-pinnene som hindrer et utilgjengelig parser-versjonskrav, `@opentelemetry/core` for å unngå splittet versjonsgraf, `js-yaml` og `qs` som sikkerhetsgulv, samt den eksplisitte kritiske `tar`-overstyringen.

### React Router 8-migrering (2026-08-24)

- Løftet `react-router` fra `7.18.2` til `8.3.0`, fjernet `react-router-dom` og flyttet app-, Storybook- og testimporter til `react-router`.
- Byttet Sentry til versjonsuavhengige routing-API-er og oppdaterte Jest-transformen for React Router og den ESM-baserte `cookie-es`-avhengigheten.

### Valgte majorløft for test og build tooling (2026-08-24)

- Løftet `postcss-import` fra `16.2.0` til `17.0.0`, `@types/node` fra `25.9.5` til `26.2.0`, og `@testing-library/jest-dom` fra `6.10.0` til `7.0.1` i en kontrollert major-runde på egen branch.
- Rettet samtidig `tsconfig.spec.json` slik at testkonfigen igjen inkluderer `globals.d.ts` og `src/@types/**/*.d.ts`, etter at en smal TypeScript-kontroll viste at testsporet manglet `JSX`, `window.nais` og `*.css`-deklarasjoner selv om hovedkonfigen var grønn.
- Holdt `react-router`, `eslint` og `typescript` utenfor denne runden, fordi de fortsatt krever egne migrerings- eller økosystemavklaringer i repoet.

### Dependabot lockfile follow up (2026-08-24)

- La inn en smal lockfile-oppfølging for åpne Dependabot-funn ved å løfte transitive spor for `brace-expansion`, `fast-uri`, `js-yaml`, `postcss` og `undici`.
- Fjernet samtidig den gamle `postcss@8.5.20 -> nanoid@3.3.16`-pathen ved å tvinge de berørte postcss-pathene over på `8.5.26`.

### Weekly package maintenance (2026-08-24)

- Kjørte en samlet dependency-runde i root og `server` med cooldown-eligible patch- og minorløft, blant annet for Storybook, `@testing-library/user-event`, `postcss`, `webpack`, `server/jose`, Faro, Sentry React, TypeScript ESLint, Cypress, lint-staged, Aksel, React Hook Form, React Intl, Jest DOM, Day.js, typepakker og ESLint.
- Brukte nærmeste tillatte versjon utenfor repoets 7 dagers cooldown, inkludert eldre eligible minorer i samme major og målrettede FormatJS-resolutions for React Intl (`@formatjs/intl@4.1.18`, `intl-messageformat@11.2.13`, `@formatjs/icu-messageformat-parser@3.5.16`).
- Lot nyere cooldown-blokkerte patch- og minorversjoner stå urørt, lot major-spor bli egne oppfølginger, og lot `@navikt/oasis` stå fordi tilgjengelig registry-metadata ikke kunne verifiseres i denne runden.

### React Router 7.18.2 security follow up (2026-08-03)

- Løftet `react-router` og `react-router-dom` fra `7.18.0` til `7.18.2` som en smal oppfølging for den åpne `react-router`-advisoryen, uten å starte den større `v8`-migreringen i samme pass.
- Kjørte løftet som en bevisst exception til repoets `npmMinimalAgeGate: 7d`, siden `7.18.2` ble publisert 28.07.2026 og brukeren ønsket å ta den inn før cooldown-vinduet var helt ute.
- Lot resten av `react-router`-migreringsvurderingen stå uendret. Appen bruker fortsatt declarative routing på `7.x`, og en eventuell overgang til `8.x` blir fortsatt et eget spor med importopprydding fra `react-router-dom` og kontroll av Sentry-routingintegrasjonen.

### webpack-dev-server 6 uten React Fast Refresh (2026-08-03)

- Løftet `webpack-dev-server` fra `5.2.6` til `6.0.0` etter at repoets Node-baseline allerede var flyttet til `22.22.3`.
- Fjernet `@pmmmwh/react-refresh-webpack-plugin` og `react-refresh`, og tok samtidig bort `react-refresh/babel` og plugin-hooken i webpack dev-configen.
- Ryddet samtidig bort stale `resolutions` for gamle `sockjs` og eldre dev-server-paths som ikke lenger finnes i lockfilen etter løftet til `webpack-dev-server@6`.
- Bakgrunnen er at `react-refresh-webpack-plugin` fortsatt dokumenterer støtte for `webpack-dev-server` `4.8+` og `5.x`, mens `webpack-dev-server@6` har fjernet SockJS-transporten som pluginen prøver å koble seg mot i denne setupen. Dev-serveren kjøres derfor videre uten React Fast Refresh, men med vanlig webpack HMR der det støttes, og full reload som fallback.

### Node 22 baseline i CI og repo-workflows (2026-08-03)

- Løftet GitHub Actions-workflows fra `node-version: 20.x` til `22.22.3`, slik at CI-baselinen følger repoets valgte Node 22-spor og ikke lenger ligger bak produksjonsruntime på Node 22.
- Oppdaterte den tilhørende Copilot-tasknoten for package maintenance, siden `webpack-dev-server@6` ikke lenger er blokkert av den gamle Node 20-baselinen i CI. Selve dev-server-løftet holdes fortsatt som en separat oppfølging.

### Kritiske security overrides for tar og websocket-driver (2026-07-30)

- La inn målrettede `resolutions` for `tar@7.5.21` og `websocket-driver@0.7.5` for å lukke to åpne kritiske advisories i transitive dependencies, uten å dra inn bredere oppgraderinger i build- eller dev-server-stakken.
- `tar` løftes her kun som transitiv dependency under `node-gyp`, mens `websocket-driver` løftes for pathene via `sockjs` og `faye-websocket`.
- Verifiserte etterpå med ny `yarn npm audit` at de to opprinnelige `critical` funnene er borte fra lockfile-grafen, og lot `tar` lande på `7.5.21` fordi `7.5.22` fra 24.07.2026 fortsatt lå innenfor repoets 7 dagers cooldown da oppdateringen ble gjort 30.07.2026.

### Videre dependency alert-opprydding uten major-løft (2026-07-30)

- Løftet `react-router` og `react-router-dom` fra `7.17.0` til `7.18.0`, og `webpack-dev-server` fra `5.2.5` til `5.2.6`, fordi disse versjonene lå utenfor repoets 7 dagers cooldown og lukket åpne advisories uten å kreve nye major-spor.
- La samtidig inn målrettede `resolutions` for `body-parser`, `fast-uri`, `js-yaml`, `shell-quote` og `svgo`, og tok `brace-expansion` så langt cooldown-vinduet tillot for `1.x`- og `2.x`-pathene.
- Verifiserte med ny `yarn npm audit` at disse advisories er borte.
- Lot `react-router` stoppe på `7.18.0` i denne runden. Videre løft til `8.3.0` ble ikke gjort, fordi den åpne advisoriesporet peker på `react-router@8.3.0`, mens `react-router-dom` fortsatt bare finnes på `7.x` i registry. Et slikt løft blir derfor en egen migreringsoppgave med importopprydding og kontroll av `@sentry/react`-integrasjonen, ikke en vanlig dependency-bump.
- Åpne rester etter passet er dermed `react-router`-sporet som krever egen migrering, `uuid` under `sockjs` der det ikke finnes noen nyere `sockjs`-utgave å løfte til, og `brace-expansion`-fikser som fortsatt lå innenfor cooldown-vinduet da denne runden ble gjort.

### Weekly package maintenance follow up (2026-07-30)

- Løftet et kontrollert sett patch- og minor-oppdateringer i dependency-runden, blant annet rundt `Aksel`, `Faro`, `Sentry`, `react-hook-form`, `react-query`, `Storybook`, `Cypress`, `postcss` og annet frontend-tooling, uten å trekke inn egne major-spor.
- Tok også med den tilhørende `msw@2.15.0`-oppfølgingen ved å oppdatere generert `mockServiceWorker.js`, inkludert den nye håndteringen for `text/event-stream` i worker-filen.
- Ryddet samtidig `copilot-tasks/weekly-package-maintenance.md` tilbake til neste kjørbare utgave og presiserte at `yarn test:e2e` skal godkjennes eksplisitt før Copilot kjører den.
- Lot `webpack-dev-server` bli stående på `5.2.5` i selve denne weekly-runden. `v6` krever en egen oppfølging fordi repoet fortsatt bruker Node `20.x` som baseline i CI og lokal oppstart. Pakken ble senere samme dag løftet videre til `5.2.6` i en egen dependency alert-oppfølging.

### Stabilisering av delvis fravær i korrigering av inntektsmelding (2026-07-07)

- Fikset `Korrigering av inntektsmelding` slik at feltet `Timer` i `delvis fravær` ikke lenger sender ugyldige mellomtilstander som `.` eller andre ufullstendige desimalverdier videre til `PUT /api/omsorgspenger-soknad/oppdater`.
- La inn lokal validering og serialiseringsguard som holder feltet til timer og desimaltimer i gyldig format, slik at ugyldig mellominput stoppes i frontend i stedet for å gi backend-feil som `Ugyldig tid`.
- Strammet samtidig inn formatstøtten i feltet til vanlige timer- og desimaltimerverdier, og la til målrettede unit tester for payload-bygging og validering av delvis fravær.

### UI-opprydding i punchskjemaer (2026-07-03)

- La inn felles toppnivå-titler i punchskjemaene basert på samme dokumenttypenavn som i `Fordeling`, blant annet for `PSB`, `PLS`, `OMPKS`, `OMPMA`, `OMPUT`, `OMPAO`, `OLP` og `Korrigering av inntektsmelding`, og strammet samtidig inn vertikal rytme rundt disse overskriftene.
- Fjernet en ekstra ytre innrykning i `Korrigering av inntektsmelding`, slik at seksjonene flukter bedre med `PSB` i stedet for å se unødvendig innskjøvet ut i formen.
- Strammet samtidig inn strukturen i `Korrigering av inntektsmelding` ved å la seksjonene styres av felles `VStack`-spacing i stedet for lokale `toggleSection`-marginer og andre eldre layout-hjelpere.
- Ryddet opp i periodepanelene på tvers av skjemaene, slik at hver periode nå ligger i sin egen `neutral-soft` boks med luft mellom kortene og `Legg til ny periode` utenfor kortflaten. Dette ble brukt i shared `Periodepaneler` og fulgt opp i berørte flyter som `PSB`, `OMPUT`, `Korrigering av inntektsmelding` og øvrige periodebaserte lister.
- Standardiserte add- og delete-knapper i punchskjemaene mot Aksel `Button`. Gamle link-lignende add-knapper og gammel `slett-knapp-med-icon` ble fjernet, delete-handlinger ble flyttet til `variant="tertiary"` med `data-color="danger"`, og resterende layoutklasse for feltlinjer ble beholdt kun for plassering.
- Strammet inn `Opplysninger om søknaden`-panelene mot samme visuelle mønster som `PSB`, inkludert manglende seksjonstitler, ens `borderRadius`, jevnere spacing og fjerning av lokal panel-CSS som ikke lenger trengtes.
- Samlet like `Fjern periode`-tekster på shared `skjema.perioder.fjern`, oppdaterte brukere som tidligere pekte til egne duplikatnøkler i `PSB`, `OMPUT` og `Korrigering av inntektsmelding`, og fjernet overflødige i18n-nøkler fra `nb.json`.
- Justerte også ikon-only delete-knapper i periodmodals, blant annet `Periode med jobb` i `PSB`, slik at de bruker vanlig Aksel-styling og riktig størrelse i forhold til feltene. `PSB`-lignende periodrader bruker nå standard knappestørrelse, mens `OLP` beholdt `small` der selve periodefeltene også er små.
- Ryddet videre i `Korrigering av inntektsmelding` ved å gjøre seksjonene `Trekk perioder`, `Refusjon av dag skal endres til timer` og submit-området mer like `PSB`, inkludert jevnere bunnluft, submit-spacing og en feilvisning for `Dato` og `Timer` som nå ligger i en egen reservert meldingsrad i stedet for å dytte kortlayouten ved valideringsfeil.
- Fulgt opp samme UI-spor i `OMPMA` og `OMPUT` ved å gi `Barn` og `Annen forelder` tydeligere seksjonsrammer, rette opp add-knappplassering og ikonbruk i `Medlemskap` og `Utenlandsopphold`, samt legge inn manglende luft under `Informasjon om fraværsperioder` i frilans- og selvstendig-blokkene. Oppdaterte samtidig en berørt Cypress-selector i `PleiepengerPunsj.cy.js` til nytt knappetekstnivå.
- Tok deretter et eget oppfølgingspass i `OLP`, der `ferie`, `utenlandsopphold` og `bosted` nå viser én grå kortflate per periode med mellomrom imellom og `Legg til` utenfor kortene. Samtidig ble flere felt i `arbeidsforhold`, `fravær` og omsorgsrelasjon strammet inn til mindre eller mer passende bredder der feltene tidligere ble stående for brede.
- Harmoniserte også flere enkeltdetaljer i `PSB` og `PLS`, blant annet bredde på `Land`-felt, bredde på `Relasjon til barnet` i `PSB`, og overskriften `Når startet virksomheten?` i shared `arbeidsforhold`, slik at disse feltene følger samme visuelle rytme bedre og ikke ser større ut enn resten av skjemaet.

### Resolution cleanup for transitive uuid major override (2026-07-03)

- Fjernet `uuid@npm:^8.3.2 -> 14.0.1` fra `resolutions`, fordi overstyringen tvang `sockjs` over på en annen major enn pakken selv ba om.
- Lot root beholde direkte `uuid@14.0.1`, mens `sockjs` igjen resolver sin egen `uuid@8.3.2`. Lokal audit etterpå viste ikke noe nytt `uuid`-varsel.
- Lot resten av `resolutions` stå urørt i denne runden, fordi de fortsatt oppfører seg som bevisste security- eller lockfile-pins. Åpent audit-spor er fortsatt `webpack-dev-server < 5.2.5`.
- Løftet samtidig `webpack-dev-server` fra `5.2.4` til `5.2.5` som en separat dev-server oppfølging. `webpack` ble ikke rørt i samme steg, siden PSB-regresjonen fortsatt er knyttet til production bundling på `webpack >= 5.107.2`.
- La deretter inn målrettede `resolutions` for `form-data@4.0.6`, `http-proxy-middleware@2.0.10`, `undici@6.27.0` og `@opentelemetry/core@2.8.0`, slik at de åpne security-funnene i transitive dev- og observability-spor lukkes uten å presse inn nye direct dependency-bumps.
- Lot `@sentry/cli` stå på `3.5.1`, fordi `3.6.0` fortsatt lå innenfor repoets 7 dagers cooldown da denne runden ble gjort. `undici` ble derfor løftet via targeted override i stedet for direkte package bump.

### Opprydding i legacy dato og periodeadaptere (2026-06-30)

- Fjernet gamle wrappers som `DatoInputFormikNew`, `NewDateInput`, `PeriodInput`, gammel `PeriodevelgerControlled` og gammel `skjema/Datovelger/Periodevelger`, og samlet aktiv bruk rundt `Datovelger`, `DatovelgerFormik`, `Periodevelger` og `PeriodevelgerFormik`.
- Flyttet resterende skjemaer over på de aktive adapterne, inkludert berørte flyter i `pleiepenger`, `pleiepenger livets sluttfase`, `omsorgspenger kronisk sykt barn`, `omsorgspenger midlertidig alene`, `omsorgspenger utbetaling`, `opplæringspenger` og `korrigering av inntektsmelding`.
- Stabiliserte feilvisning for dato, klokkeslett og perioder slik at feltfeil og periodemeldinger vises under feltene uten å dra layouten ut av posisjon, samtidig som submit-drevne backend-feil fortsatt vises i samme flyt.

### Felles k9sak perioder endepunkt for PSB, OLP, PLS og OMP_UT (2026-06-23)

- Flyttet periodoppslagene i `PSB`, `OLP`, `PLS` og `OMP_UT` fra søknadstype-spesifikke `k9sak/info`-endepunkter til ett felles frontend path, `POST /api/k9-punsj/saker/perioder?saksnummer=...`.
- Frontend bruker nå samme proxy-path for alle disse flytene, mens backend mottar kallene på `POST /api/saker/perioder?saksnummer=...`.
- Fjernet de gamle route-konstantene og den utgåtte request-bodyen for periodoppslag, siden kallene nå bruker `saksnummer` som query-parameter og `X-Nav-NorskIdent` som header.
- Oppdaterte testmocks og OMP_UT-korrigeringstesten slik at de følger det nye felles perioder-endepunktet.

### Rollback av buildkjeden etter tom landliste i PSB (2026-06-23)

- Rullet tilbake `@babel/runtime`, sentrale `@babel/*` buildpakker, `webpack` og `terser-webpack-plugin` til de forrige versjonene etter at `PSB` fikk tom landliste i `utenlandsopphold` i bygd runtime.
- Feilen slo ut ved at `i18n-iso-countries` fortsatt lastet locale-data, men mistet codedata i production bundle, slik at landfeltet bare viste `Velg land`.
- Verifiserte rollback-sporet med grønn `yarn build`, og deploy-test viste at landlisten kom tilbake.

### Dependency security follow up with safe lockfile fixes (2026-06-18)

- Løftet `js-yaml` til `4.2.0` i `resolutions` og ryddet samtidig flere sårbare transitive avhengigheter i lockfile, blant annet `tar`, `launch-editor`, `ws`, `brace-expansion` og eldre `@babel/core`-grener.
- Lot `form-data` og `webpack-dev-server` stå urørt i denne runden, fordi fix-versjonene fortsatt ligger innenfor repoets 7 dagers cooldown og derfor krever en eksplisitt security exception hvis de skal tas før vinduet passerer.

### Package updates follow up for missed cooldown eligible bumps (2026-06-18)

- Løftet den åpne Aksel-gruppen fra `8.10.6` til `8.12.1` for `@navikt/aksel`, `@navikt/aksel-icons`, `@navikt/ds-css`, `@navikt/ds-react` og `@navikt/ds-tailwind`, fordi disse versjonene allerede var utenfor repoets 7 dagers cooldown.
- Tok samtidig opp den åpne patch- og minor-gruppen som var blitt stående igjen, med `storybook`, `@storybook/react`, `@storybook/react-webpack5`, `helmet` og `morgan`.
- Verifiserte follow up-passet med grønn `yarn lint`, grønn `yarn tsc --noEmit`, grønn `yarn test --maxWorkers=2` og grønn `yarn build`. `yarn test:e2e` ble bevisst ikke kjørt i denne runden.

### Weekly package maintenance: patch + minor + sentry-cli alignment (2026-06-18)

- Løftet et større sett direkte avhengigheter i patch- og minor-pass innenfor repoets 7 dagers cooldown-regel, inkludert blant annet `react`, `react-dom`, `react-router`, `react-router-dom`, `@sentry/react`, `@sentry/cli`, `cypress`, `storybook` og `webpack`.
- Harmoniserte `@sentry/cli` i `server/package.json` til samme versjon som root-workspace (`3.5.0`) for konsistent deploy- og release-oppsett.

### tmp security override for CVE-2026-44705 (2026-05-27)

- La inn targeted `resolutions` for `tmp` til `0.2.7`, fordi lockfile fortsatt holdt `0.2.5` mens et nytt path traversal-problem i `prefix` og `postfix` ble publisert samme dag. Dette er en bevisst security exception til repoets normale 7 dagers cooldown.

### Faro 2.7.0 bump after cooldown (2026-05-27)

- Løftet `@grafana/faro-web-sdk` og `@grafana/faro-web-tracing` fra `2.6.3` til `2.7.0` etter at begge versjonene passerte repoets 7 dagers cooldown-vindu.

### Sentry release script ESM fix (2026-05-27)

- Byttet `src/build/scripts/sentry-release.js` til default-import fra `@sentry/cli`, fordi repoet kjører ESM mens `@sentry/cli` eksponerer `SentryCli` fra en CommonJS-pakke. Dette fjerner CI-feilen i `yarn sentry-release` på Node 20.

### Weekly patch maintenance pass (2026-05-27)

- Løftet flere direkte patch-avhengigheter og `resolutions`, blant annet `react-router`, `react-intl`, `postcss`, `qs` og `protobufjs`, etter repoets 7 dagers cooldown-regel.
- Tok deretter et kontrollert minor-pass for utvalgte runtime- og tooling-pakker, blant annet `@reduxjs/toolkit`, `@sentry/react`, `date-fns`, `react-hook-form`, `react-redux`, `cypress`, `msw`, `storybook` og `webpack`, og verifiserte passet med grønn `yarn lint`, grønn `yarn tsc --noEmit`, grønn `yarn test --maxWorkers=2`, grønn `yarn build` og grønn `yarn test:e2e`.
- Retestet `msw` etter e2e-stabilisering og beholdt oppdateringen til `2.14.6` etter at full Cypress-kjøring gikk grønt, inkludert `SendBrevIAvsluttetSak`.

### Weekly package maintenance task file (2026-05-27)

- La til `copilot-tasks/weekly-package-maintenance.md` som en gjenbrukbar weekly task for dependency maintenance med eksplisitt 7 dagers cooldown precheck, bevisst gjennomgang av `resolutions`, og stage gates mellom patch, minor og eventuell major.

### Distroless runtime moved to Debian 13 (2026-05-19)

- Løftet produksjonsbildet fra `gcr.io/distroless/nodejs22-debian12:nonroot` til `gcr.io/distroless/nodejs22-debian13:nonroot` for å få med nyere `openssl`- og `glibc`-fikser i runtime-imaget som Trivy scanner etter deploy.

### TypeScript 6.0.3 compiler upgrade (2026-05-15)

- Løftet `typescript` til `6.0.3` etter å ha ryddet de siste repo-spesifikke TS6-kompatibilitetsfeilene i validering, søknadsflyter og testoppsett.

### TypeScript 6 union narrowing batch (2026-05-12)

- La til eksplisitte type-guard-filtre etter `removeDatesFromPeriods` i `ArbeidstidKalender.tsx` og `tilsyn/utils.ts` for å fikse TS6 union narrowing-feil.

### TypeScript 6 standalone batch for PdfVisning og Personvelger (2026-05-11)

- Fullførte en liten oppfølgingsbatch for `TypeScript 6` ved å rydde typingen i `PdfVisning` og `Personvelger` uten å blande inn større spor som union narrowing, `Formik` eller `Yup`.
- Arkiverte den tilhørende Copilot-taskfilen i `copilot-tasks/completed/`.

### TypeScript 6 useReducer batch og kortere Copilot taskfiler (2026-05-11)

- Fullførte neste forberedende `TypeScript 6`-batch ved å gjøre de tre `pfArbeidstakerReducer`-variantene kompatible med strengere `useReducer`-typing uten endringer i runtime-flyt.
- Strammet inn `copilot-tasks/template-task.md` og `AGENTS.md` slik at repo-taskfiler skal være korte, operative og inneholde en ferdig copy paste prompt i stedet for lange beskrivelser.

### Patch remediation for postcss og ip-address (2026-05-11)

- Løftet `postcss` til `8.5.13` og la inn targeted resolutions for `postcss` og `ip-address@npm:^10.0.1` for å lukke den tillatte patch-delen av package security-oppfølgingen.
- Oppdaterte `yarn.lock` slik at lokal audit ikke lenger viser `postcss` eller `ip-address`, mens `fast-uri` og Babel-sporet fortsatt venter på at 7 dagers cooldown skal passere.

### Tillatte patch updates for direkte dependencies (2026-05-11)

- Løftet `@tanstack/react-query` til `5.100.9`, `@babel/preset-env` til `7.29.3`, `@eslint/js` til `10.0.1` og `@types/react` til `19.2.14`, fordi disse patch-versjonene allerede var utenfor repoets 7 dagers cooldown.
- Ryddet samtidig tre `no-useless-assignment`-feil i `src/app/api/api.ts` som ble synlige etter `@eslint/js`-oppdateringen, uten å endre feilflyten funksjonelt.

### Nærmeste tillatte minor updates (2026-05-11)

- Løftet `react-hook-form` til `7.75.0`, `msw` til `2.14.2` og `stylelint` til `17.10.0`, fordi dette var de nærmeste minor-versjonene som allerede lå utenfor repoets 7 dagers cooldown.
- Oppdaterte `yarn.lock` med den tilhørende transitive halen, særlig rundt `msw`, uten å blande inn andre minor- eller major-løft fra backloggen.

### Resolutions ryddet og løftet (2026-05-11)

- Fjernet `follow-redirects` fra `resolutions`, fordi dependency graphen nå naturlig resolver pakken til `1.16.0` uten override.
- Beholdt `glob` og `js-yaml` som targeted overrides for å unngå at eldre transitive grener kommer tilbake i lockfile, og løftet samtidig `qs` til `6.15.1`, `ip-address` til `10.2.0`, `path-to-regexp` til `8.4.2` og `systeminformation` til `5.31.5`.

### Browserslist data oppdatert (2026-05-11)

- Oppdaterte `caniuse-lite` og `baseline-browser-mapping` i `yarn.lock` med `update-browserslist-db`, slik at `Browserslist`-warningen om gammel browserdata forsvant uten endringer i repoets målbrowserliste.

### Copilot task archive folder (2026-05-07)

- Opprettet `copilot-tasks/completed/` for ferdige repo-taskfiler.
- La til en arkivplassering for ferdige Copilot-taskfiler i `copilot-tasks/completed/`, mens `template-task.md` fortsatt ligger i roten sammen med øvrige taskfiler.

### Package cooldown guidance (2026-05-07)

- Presiserte i `AGENTS.md` at repoets 7 dagers cooldown for npm-oppdateringer skal respekteres under package maintenance.
- Presiserte at en tilsynelatende manglende fersk versjon i Yarn under cooldown ikke skal tolkes som at pakken mangler, og at man i stedet skal velge nyeste eldre stabile versjon som allerede er utenfor cooldown-vinduet.

### Punsj submit analytics for alle flyter (2026-05-07)

- Sender nå et trygt `Faro` volume-event for hver fullførte punsj-innsending, med `source=opprett_journalpost` eller `source=other` og `sakstype`.
- Beholder detaljerte snapshot- og feltgruppe-events bare for manuelt opprettede journalposter.

### README-grenser oppdatert (2026-05-06)

- Rot-README er gjort kortere og tydeligere som contributor-entrypoint.
- Detaljert lokal dev-oppsett (docker-oppsett, journalpost-tabeller, mock-scenarioliste) er flyttet til `dev/README.md`.
- Mock-scenariotabellen i `dev/README.md` utvidet med spesifikke sakstyper og scenario-beskrivelser fra fixtures.
- PAT-scope-ordlyd harmonisert til `read:packages` i begge filer.
- Overflødig ekstern bilde-URL fjernet fra rot-README; `logo.png` beholdt.

### K9 saksnummer for create requests (2026-05-04)

- Stopper create søknad-kall når `k9saksnummer` mangler eller er blankt, i stedet for å sende en request som backend ikke kan decode.
- Leser `k9saksnummer` fra `fordelingState.fagsak` først og bruker `journalpost.sak` som fallback etter journalføring eller reload.
- Prioriterer `journalpost.sak` når journalposten er ferdigstilt, og bruker `søknad.k9saksnummer` som fallback i OLP og PSB punch ved reload.
- Bruker samme resolver i OLP kursperiodeoppslag og i eksisterende-søknad-tabellenes fagsak-sammenligning.

### OMPAO manual journalpost analytics (2026-04-24)

- Sender nå `Faro` start- og submit-måling for `OMPAO` når flyten kommer fra manuelt opprettet journalpost.
- Mapper `OMPAO` submit-kvitteringen til trygge feltgrupper for `barn` og `periode`.

### OMPUT manual journalpost analytics (2026-04-24)

- Sender nå `Faro` start- og submit-måling for `OMPUT` når flyten kommer fra manuelt opprettet journalpost.
- Mapper `OMPUT` submit-kvitteringen til trygge feltgrupper for `arbeidstaker`, `frilanser` og `selvstendig`.

### OLP manual journalpost analytics (2026-04-24)

- Sender nå `Faro` start- og submit-måling for `OLP` når flyten kommer fra manuelt opprettet journalpost.
- Mapper `OLP` submit-kvitteringen til trygge feltgrupper for `arbeidstid`, `trekk_av_periode`, `periode`, `kurs`, `reise`, `ferie`, `utenlandsopphold`, `bosted`, `uttak`, `omsorg` og `opptjening`.

### OMPMA manual journalpost analytics (2026-04-24)

- Sender nå `Faro` start- og submit-måling for `OMPMA` når flyten kommer fra manuelt opprettet journalpost.
- Mapper `OMPMA` submit-kvitteringen til trygge feltgrupper for `barn` og `annen_forelder`.

### OMPKS manual journalpost analytics (2026-04-24)

- Sender nå `Faro` start- og submit-måling for `OMPKS` når flyten kommer fra manuelt opprettet journalpost.
- Mapper `OMPKS` submit-kvitteringen til den trygge feltgruppen `kronisk_eller_funksjonshemming`.

### PLS manual journalpost analytics (2026-04-24)

- Sender nå samme type `Faro` start- og submit-måling for `PLS` når flyten kommer fra manuelt opprettet journalpost.
- Mapper `PLS` submit-kvitteringen til trygge feltgrupper for `arbeidstid`, `trekk_av_periode`, `periode`, `ferie`, `utenlandsopphold`, `bosted` og `opptjening`.

### PSB manual journalpost analytics field groups (2026-04-24)

- Deler nå `PSB` submit-analytics for manuelt opprettede journalposter i flere trygge feltgrupper, blant annet `tilsyn`, `beredskap`, `nattevaak`, `ferie`, `utenlandsopphold`, `bosted`, `uttak`, `omsorg` og `opptjening`.
- Beholder samme `Faro` eventmodell og source-gating mot manuell `Opprett journalpost`.

### Faro analytics skips SDK dedupe for manual punsj events (2026-04-20)

- Lar nå manuelle `Faro`-events for `Opprett journalpost` og `PSB`-submit gå med `skipDedupe`, slik at gjentatte men legitime analytics-hendelser ikke lettere faller bort i frontend-SDK-et.
- Holder custom analytics-sporet smalt, men gjør det tryggere å sammenligne flere manuelle journalpost-innsendinger over tid i Grafana.

### Faro initialization waits for nais config (2026-04-20)

- Venter nå eksplisitt på at `nais.js` skal lastes ferdig før `initializeFaro(...)` kjøres i frontend.
- Gjør frontend-observability mer stabil ved direkte inngang i appen, der `window.nais` tidligere kunne være utilgjengelig akkurat når appen startet.

### Faro custom events for manual journalpost flow (2026-04-13)

- La til en liten `Faro` helper for manuelle frontend-events, som første steg mot produktmåling i stedet for bare teknisk observability.
- Sender nå et første trygt custom `Faro` event når brukeren åpner `Opprett journalpost`, slik at vi kan verifisere at custom `Faro` events er synlige i dev og kan brukes i egne Grafana-panels senere.
- Lagrer nå hvilke journalposter som blir opprettet manuelt i sesjonen, slik at videre punsjflyt kan kobles tilbake til `Opprett journalpost` uten å sende persondata eller interne payload-verdier til analytics.
- Sender nå `Faro` submit-events for `PSB` basert på kvitteringen fra backend, men med bevisst smal taksonomi. Foreløpig måles bare `arbeidstid`, `trekk_av_periode`, `periode` og samlet `annet`, slik at vi kan teste hypotesen uten å sende unødvendig detaljgrad til analytics.
- La til en smal enhetstest for helperen, inkludert guard når `telemetryCollectorURL` mangler og verifisering av forventet payload for det første eventet.

### Package maintenance follow up (2026-04-10)

- Lot `axios@1.15.0` vente foreløpig, fordi repoets `npmMinimalAgeGate: 7d` i `.yarnrc.yml` blokkerer den versjonen frem til minst 2026-04-15, og vi ønsket ikke å omgå den policyen i samme pass.
- Løftet direkte `lodash` og pinned `lodash-es` fra `4.17.23` til `4.18.1` etter at begge versjonene var eldre enn repoets `npmMinimalAgeGate: 7d`, slik at de kjente advisories for `_.template`, `_.unset` og `_.omit` ikke lenger treffer repoets manifest.
- Løftet `react-hook-form` fra `7.72.0` til `7.72.1` som et lite patch-pass etter at versjonen hadde passert repoets `npmMinimalAgeGate: 7d`.
- Løftet `react-router` og `react-router-dom` fra `7.13.2` til `7.14.0` som et lite maintenance-pass etter at minor-versjonen hadde passert repoets `npmMinimalAgeGate: 7d`.
- Fjernet ubrukt direkte `axios` fra `server/package.json` etter at gjennomgang av repoet og git-historikken ikke viste noen faktisk bruk i `server/**` eller `src/**`. Dermed forsvinner den direkte server-avhengigheten i stedet for å bli bumpet uten grunn.
- Fjernet også ubrukte direkte server-avhengigheter `@sentry/cli`, `node-cache` og `openid-client`, siden de ikke brukes i dagens serverkode eller scripts.
- Fjernet stale `eslintConfig` med `plugin:storybook/recommended`, fjernet `eslint-plugin-storybook` og den redundante direkte `@typescript-eslint/eslint-plugin`-avhengigheten, siden repoet nå styres av `eslint.config.js` og `typescript-eslint`.
- Erstattet `start-server-and-test` for lokale `test:e2e` og `test:e2eUI` med et lite repo-lokalt Node-script som starter `start:e2e`, venter på `/health/isReady`, kjører Cypress og stopper dev-serveren etterpå.
- La tilbake `@sentry/cli` i `server/package.json` etter at prod-deploy viste at `yarn sentry-release` fortsatt kjøres etter `yarn workspaces focus @k9-punsj-frontend/server --production`. Avhengigheten er dermed fortsatt nødvendig i dagens deployflyt, selv om den ikke brukes av serverkoden direkte.

### TypeScript config and Tailwind cleanup (2026-04-10)

- Fjernet deprecated `baseUrl` fra `tsconfig.json` og lot aliasen `app/*` peke eksplisitt til `./src/app/*`, slik at TypeScript 5.9 ikke varsler om oppsett som slutter å fungere i TypeScript 7.
- La tilbake en Cypress-spesifikk `baseUrl` i `cypress/tsconfig.json`, slik at e2e-spesifikasjonene fortsatt kan løse `app/*` uten å reintrodusere deprecated oppsett i hovedkonfigurasjonen.
- Byttet `max-w-[28.125rem]` til kanonisk Tailwind klasse `max-w-112.5` i `TidsbrukKalender`.
- Fulgte opp reviewfunn med guard for tomme kalenderperioder, stabil `useOnClickOutside`-listener, tryggere immutability rundt `lodash/set` i skjemaoppdateringer og mer typesikker oppbygging av test-store i `src/test/testUtils.tsx`.

### Send brev for handled journalpost (2026-04-08)

- Strammet inn `Send brev` for ferdig håndterte journalposter med uavklart `sakstype`, slik at brukeren må velge en konkret ytelsestype før brevflyten kan åpnes videre.
- Viser nå tydelig warning når journalposten mangler avklart ytelsestype, og stopper direkte navigasjon til brevflyten når verken journalpost eller valgt dokumenttype gir en gyldig `sakstype`.
- La til egen mock-journalpost og målrettet Cypress-dekning for handled journalpost med `sakstype = '-'`, slik at scenariet kan verifiseres visuelt i testmodus.
- Finjusterte oppfølgingen med mer presis warning-tekst, flyttet warning nærmere handlingene på skjermen, rettet spacing i kopieringsvelgeren og gjorde mock-journalposten mer konsistent ved å sette `erFerdigstilt = true` for handled-scenariet.

### Workflow action pinning (2026-03-30)

- Pinned eksterne GitHub Actions og reusable workflows i `.github/workflows/**` til konkrete commit SHA-er, blant annet `actions/*`, `cypress-io/github-action`, `nais/*` og `navikt/sif-gha-workflows` sin `trivy`-workflow.
- Fjernet flytende referanser som `@main` og brede versjonstaggar fra workflowene, slik at CI-oppsettet ikke automatisk følger nye upstream-endringer.
- Justerte `trivy`-workflowen til SHA for daværende `main` i `navikt/sif-gha-workflows`, slik at pinningen beholder samme oppførsel som før og ikke låser repoet til en eldre `v1`-variant.

### Dependency remediation (2026-03-30)

- La til målrettede `resolutions` for `ajv`, `minimatch`, `path-to-regexp`, `picomatch`, `serialize-javascript`, `svgo`, `terser-webpack-plugin` og `yaml`, slik at dagens security alerts kan ryddes uten major-løft for React eller Aksel.
- Fjernet stale eller overflødige manifest-oppføringer, blant annet gamle router- og logger-typer, `baseline-browser-mapping`, `jest-extended` og `eject`-scriptet. `redux-logger` ble beholdt kun for ikke-produksjonsmiljøer.
- Byttet legacy form compat-komponentene fra udeklarert `clsx` til eksisterende `classnames`, og verifiserte endringen med grønn `yarn lint`, grønn `yarn test --maxWorkers=2`, grønn `yarn build` og grønn `yarn build-storybook`.
- Løftet `eslint` og `@eslint/js` videre innenfor `9.x`, fra `9.39.2` til `9.39.4`, som en trygg oppfølging mens `ESLint 10` fortsatt er blokkert av plugin-økosystemet.

### Package cleanup (2026-03-30)

- Fjernet ni ubrukte eller redundante devDependencies fra rotmanifestet, blant annet gamle typepakker og ubrukt Jest, Babel og webpack-relatert tooling.
- Verifiserte cleanupen med grønn `yarn lint` og grønn `yarn test --maxWorkers=2`.

### Opprett journalpost (2026-03-30)

- Viser `behandlingsår` i fagsak-valgene på `Opprett journalpost` når verdien finnes på fagsaken.
- Bruker `behandlingsår` fra API som kilde i stedet for å utlede år i frontend.
- Oppdaterte mocken for `api/k9-punsj/saker/hent` slik at feltet samsvarer med frontend-kontrakten.

### Copilot setup (2026-03-16 to 2026-03-18)

- La til repo-oppsett med `AGENTS.md` og `.github/copilot-instructions.md`.
- La til repo-tilpassede agents, skills, prompts og file-specific instructions.
- La til `.vscode/mcp.json` og oppdaterte `copilot-setup-steps.yml` for GitHub coding agent.
- La til `copilot-tasks/template-task.md` og etablerte et tydelig task file protocol med `Plan`, `Progress notes` og `Outcome`.
- La til `docs/copilot-workflow.md` og oppdaterte README med kort guide til arbeidsformer, taskfiler, agents og GitHub cloud-flyt.
- Presiserte regler for lokal bruk versus GitHub cloud, inkludert branch, PR og push-flyt.
- Strammet inn Copilot-guidance og reduserte overlapp mellom `AGENTS.md` og `.github/copilot-instructions.md`.
- Ryddet opp i etterfolgende review-tilbakemeldinger for språkregler, taskfil-scope og dokumentasjonskonsistens.
- Presiserte at ASCII-regelen bare gjelder commit-meldinger, mens norsk dokumentasjon, prompts og taskfiler skal bruke vanlig skrivemåte.
- La til kort testkontekst i `AGENTS.md` om mock-basert e2e-flyt versus backend-integrert lokal validering.
- La til `docs/CHANGELOG.md` som logg for merkbare repo- og oppsettendringer.
