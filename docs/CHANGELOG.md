# Changelog

Kort logg over merkbare repo-endringer og oppsettendringer.

### Delt månedskalender i arbeidstid, tilsyn og fravær (2026-12-18)

- Beholder valgte dager på tvers av måneder og samler registrering og sletting i én felles handlingsrad. Gjelder arbeidstid i PSB og PLS, omsorgstilbud i PSB og fravær i OLP.
- Teller hver dag én gang ved valg med Shift. Escape fjerner valget også når alle årskort er lukket.
- La til hjelpetekst om lengre perioder over kalenderne for arbeidstid og omsorgstilbud. Hjelpeteksten under måneden følger handlingen som er tilgjengelig.
- Fremhever faktisk tid, viser antall registrerte dager per år og åpner paneler med registreringer automatisk. Viser månedene direkte ved ett år med høyst seks måneder.
- Justerte linjebrytingen i arbeidsgivervalget og rettet en oppdatering av React-tilstand under visning av feltfeil i PLS.

### Rettet Node.js-sårbarhet (2026-12-18)

- Oppdaterte de sju GitHub Actions-pinnene til Node.js 26.15.1 for å rette CVE-2026-143945. Container-imaget beholder `node:26-slim`-taggen; produksjonsruntime må verifiseres etter rebuild og utrulling.

### Ukentlig pakkevedlikehold (2026-12-17)

- Oppdaterte 24 kvalifiserte direkte patch- og minorpakker i root og `server`, inkludert React-verktøy, ESLint, Vite og serverpakker.
- Oppdaterte Storybook til 11.0.3. Den innebygde TypeScript-analysen erstatter docgen-pluginen som trakk inn de sårbare versjonene av `glob` og `minimatch`.
- Beholdt Faro 2.12.1 fordi `@nais/apm` 0.7.5 laster den versjonen. Funnene for `tar` via `node-gyp` gjenstår.

### Bekreftelse ved opprettelse av Gosys-oppgave (2026-12-14)

- Begge Fordeling-flytene bekrefter nå opprettelse av Gosys-oppgave. Ved avvik vises advarselen i dialogen, og bekreftelsen gjelder bare valgt person og journalpost.

### Ukentlig pakkevedlikehold (2026-12-08)

- Oppdaterte 19 kvalifiserte direkte pakker i root og `server`, samordnet Storybook 10.6.10 og regenererte MSW-workeren.
- Fjernet fem audit-funn med oppdateringer i `cross-spawn`, `minimatch` og `tar`. Resterende `tar`-funn krever en versjon som ikke fungerer med `node-gyp` 13.1.0. Storybook-funnene venter på en 11.x-versjon utenfor nedkjølingstiden, og Faro ble stående på 2.12.1 fordi `@nais/apm` låser den versjonen.

### Migrering fra Cypress til Playwright og komponenttester (2026-12-04)

#### Testoppsett

- Cypress-testene, verktøyene og avhengighetene er fjernet. Playwright kjører nettleserflyter i Chromium for journalpost, Fordeling, søknader og brev; Vitest dekker komponenter og regler, mens Storybook viser visuelle tilstander og kjører interaksjonstester.
- Delte fixtures kombineres med isolert MSW-oppsett per nettlesertest. I testmodus avviser MSW ubehandlede `/api/`-kall, med unntak for GET og HEAD på den lokale mock-PDF-ruten.
- Testene verifiserer frontend mot mocker, ikke backendkontrakter eller faktisk persistens. Appen kan fange nettverksfeil, så testene må kontrollere synlig resultat.

#### CI

- PR- og produksjonsworkflowene bruker samme Playwright-kjøring med to shards og en felles Playwright-sjekk som krever at begge lykkes; rapporter og spor lastes opp som artifacts. Storybook-bygging og interaksjonstester inngår i PR-kontroller, ikke produksjonsworkflowen.

#### Produksjonsrettinger

- PSB-autosave beholder ulagrede redigeringer ved feil og hindrer gamle svar i å overskrive nyere klienttilstand.
- Validering bruker søkerens identitet i OMPAO, OMPMA, OMPKS og PLS; OLP-oppretting sender også barnets identitet.
- Fordeling sperrer handlinger når identiteten til søker nummer to mangler eller er ugyldig. Første gyldige innsending av Korrigering IM sender én validering.
- OMPMA-validering tar med tidligere journalposter og gjeldende journalpost én gang. PLS viser mappede backendfeil eller en generell melding; journalpostlasting og brevforhåndsvisning viser generelle feilmeldinger når mer presis informasjon mangler.

#### Avgrensninger

- Ved feil i PSB-listesøk kan manuell oppretting fortsatt være tilgjengelig.
- Se [Playwright-veiledningen](../e2e/README.md) for praktisk oppsett og [oppfølgingslisten](test-migration-findings.md) for gjenstående funn og testbehov.

### Oppdatert test- og CSS-lintverktøy (2026-12-02)

- Oppdaterte jest-dom til 8.0.0, jsdom til 31.0.1 og Stylelint til 18.1.0 med standard config 41.1.0. Stylelint ser fortsatt etter ugyldige preludes, men hopper over Tailwind `@apply`.
- Oppdaterte Vitest fra 5.1.1 til 5.1.2.
- Oppdaterte transitive node-gyp til 13.1.0, som fjerner glob-stien via make-fetch-happen og cacache. Storybook 10.6.9 sin docgen-sti og audit-funn for tar 7.x gjenstår.
- Fjernet sju versjonsoverstyringer i Yarn. `cosmiconfig` bruker nå `js-yaml@5.5.0`, som er innenfor det deklarerte versjonsintervallet.

### Ukentlig pakkevedlikehold (2026-12-02)

- Oppdaterte kvalifiserte patch- og minorversjoner i root og `server`, inkludert samordnede Aksel- og Storybook-pakker, og regenererte MSW-workeren.
- Fjernet fem audit-funn med oppdateringer i `glob`, `minimatch` og `ws`. `tar`-funn gjenstår på grunn av nedkjølingstid eller krav om en ny majorversjon. Resterende `glob`- og `minimatch`-funn går både via Storybook sin låste docgen-avhengighet og `make-fetch-happen` → `cacache`; Faro ble utsatt fordi `@nais/apm` låser versjon 2.12.1.
- Utsatte `cross-spawn@7.1.0` fordi den sju dager lange nedkjølingstiden ikke var over. Den kritiske sårbarheten gjelder kjøring av batchfiler på Windows. Vi bruker macOS til lokal utvikling og Linux i CI og produksjon.

### Modia-lenke med kode i prod (2026-12-02)

- Fjernet miljøvariabelen `MODIA_SOK_FNR_CODE_ENABLED`. Punsj henter nå alltid kode fra modiacontextholder, også i prod.

### Rettet outbound-regler uten namespace i dev (2026-12-01)

- Deploy til dev-gcp feilet fordi Nais-templatingen (raymond) ga feil innrykk når en outbound-regel manglet `namespace`. `{{#if namespace}}` står nå på samme linje som verdien. Prod-manifestet er uendret.

### Modia med engangskode fra modiacontextholder (2026-11-30)

- La til proxy-rute `/api/modiacontextholder` med OBO-token, outbound-regel til `modiacontextholder` i `personoversikt` og `proxyRedirects` i dev og prod. Proxyen slipper bare gjennom `POST /fnr-code/generate`.
- Outbound-regler i Nais-malen støtter nå valgfritt `namespace`.
- Ny miljøvariabel `MODIA_SOK_FNR_CODE_ENABLED`: `'true'` i dev-gcp og lokalt, `'false'` i prod-gcp.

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
