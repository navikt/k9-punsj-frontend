# Playwright E2E-tester

Playwright kjører frontend i Chromium mot MSW-testmocker. Testene dekker samspill mellom skjermbilder og nettverkskall, men bekrefter ikke backendens kontrakter, beregninger eller persistens.

Bruk [Vitest-testene](../src/test/) for komponenter, regler og lokal tilstand. [Storybook](../src/storybook/stories/) er nyttig for visuell gjennomgang. `yarn test:storybook` åpner stories i headless Chromium og kjører interaksjonene deres, men sammenligner ikke skjermbilder.

## Før du kjører

- Installer avhengighetene fra repo-roten med `yarn install --immutable`. Root-README-en beskriver nødvendig tilgang til GitHub Packages for `@navikt`-pakkene.
- Repoet bruker Yarn 4.12.0. CI bruker Node 26.12.1.
- Installer Playwrights Chromium-nettleser én gang per lokalt miljø, eller når Playwright ber om det:

  ```bash
  yarn exec playwright install chromium
  ```

  CI installerer også Linux-avhengighetene med `yarn exec playwright install --with-deps chromium`.

## Kjør testene

Playwright starter appen automatisk med `yarn start:e2e`. Den bruker MSW i testmodus og port 8080. Konfigurasjonen gjenbruker aldri en server som allerede svarer på den porten.

```bash
# Hele suiten
yarn test:pw

# Én spesifikasjon eller én testtittel
yarn test:pw e2e/tests/home.spec.ts
yarn test:pw -g "søker opp journalpost fra Home"

# Begrens antall workers
yarn test:pw --workers=1

# Interaktiv kjøring
yarn test:pw:ui
```

For å se appen manuelt uten å kjøre Playwright kan du starte `yarn start:e2e` selv. Ikke la denne serveren kjøre når du starter Playwright: Playwright krever port 8080 og starter sin egen server. Storybook bruker port 6006 og er separat.

CI deler suiten i to shards, hver med to workers. PR-workflowen og produksjonsworkflowen bruker samme oppsett, og en aggregert jobb krever at begge shard-jobbene lykkes. CI laster opp `playwright-report/` og `test-results/` per shard i sju dager.

Du kan kjøre samme shards lokalt, men kjør dem etter hverandre, ikke samtidig: de deler port 8080.

```bash
yarn test:pw --workers=2 --shard=1/2
yarn test:pw --workers=2 --shard=2/2
```

En ny kjøring overskriver `playwright-report/` og `test-results/`. Åpne eller ta vare på feilrapport og spor før du starter en ny kjøring.

```bash
# Åpne HTML-rapporten fra siste kjøring
yarn exec playwright show-report

# Åpne sporet fra en feilet test
yarn exec playwright show-trace "test-results/<testmappe>/trace.zip"
```

Bytt `<testmappe>` med mappenavnet under `test-results/`.

## Skriv eller endre en test

Spesifikasjonene ligger i [e2e/tests](./tests/), med gjenbrukbare testhjelpere i [e2e/tests/helpers](./tests/helpers/). Felles MSW-fixtures ligger i [src/mocks/fixtures](../src/mocks/fixtures/), og standard test-handlere i [src/mocks/handlers.ts](../src/mocks/handlers.ts). Hold scenario-spesifikke data og handlere nær testen når de ikke skal deles.

Hver Playwright-test bruker en isolert nettleserkontekst med MSW. Installer scenario-handlere med `msw.worker.use(...)` i den aktuelle testen; ikke endre delte handlere eller fixtures for å få én test til å bestå. Hvis første GET må bruke scenario-data, sett opp handleren med `page.addInitScript(...)` før `page.goto(...)` slik at den er klar når MSW starter. Ellers kan du vente på den første responsen og installere handleren før handlingen som utløser neste kall. Se mønstrene i [PSB-skjemaet](./tests/psb-punch-form.spec.ts) og [OLP-saksflyten](./tests/olp-existing-applications.spec.ts).

Installer `waitForRequest` eller `waitForResponse` før du utfører handlingen som sender kallet. Kontroller relevante detaljer i API-kontrakten: HTTP-metode, sti, status, identitet i header eller body og payload. Verifiser også resultatet i brukergrensesnittet. En vellykket mock-respons alene viser ikke at skjermen brukte riktige data.

Lag presise handlere som svarer på forventet sti og bruker faktiske request-data der kontrakten krever det. Unngå brede suksess-handlere og fixtures som gjør at feil identitet eller payload likevel ser riktig ut. Modeller validering som skrivebeskyttet eller med lagring bare når det samsvarer med den konkrete kontrakten; ikke bruk én generell regel for alle søknadsfamilier.

Når du tester lagring før innsending, observer de faktiske lagrings- og sendekallene, og kontroller utkastet som finnes når mocken mottar innsendingen. Ikke anta at innsendingen inneholder hele søknaden: PSB sender for eksempel identiteter, mens det lagrede utkastet inneholder søknadsdataene.

## Feilsøking og avgrensninger

- Bruk `yarn test:pw:ui` for å gjenta en test trinnvis. Ved feil lagres spor og skjermbilde; åpne rapporten eller `trace.zip` for nettverkskall, handlinger og DOM-tilstand.
- I testmodus feiler ubehandlede kall under `/api/` i MSW i stedet for å gå videre til backend. Unntaket er PDF-forespørsler med `GET` eller `HEAD` til `/api/k9-punsj/journalpost/{id}/dokument/{id}`, som den lokale testserveren besvarer med en mock-PDF.
- Ved manglende respons: kontroller først at handleren matcher metode og sti. Appen kan fange nettverksfeil, så et ubehandlet API-kall gir ikke nødvendigvis en feilet Playwright-test av seg selv. Vent på resultatet og kontroller respons og synlig tilstand. Ikke anta at en advarsel er ufarlig.
- Test-mockene kan ha tilsiktede forsinkelser, blant annet ved journalpost- og personoppslag. At en knapp er aktiv eller at et skjermbilde viser en spinner, beviser ikke at oppslaget er ferdig. Vent på riktig respons og den ferdige visningen, ikke bruk faste pauser.

Spesifikasjonene eier detaljene i dekningen. Se [testmigreringens funn og oppfølging](../docs/test-migration-findings.md) for rettede og utsatte produktfunn og videre testbehov.
