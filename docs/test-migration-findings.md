# Funn fra testmigreringen

Oppdatert 2026-12-04. Dette er oppfølging av produktkode og brukerflyt som ble oppdaget under migreringen fra Cypress til Playwright. Listen omfatter rettede feil, gjenstående observerte feil og hypoteser; den er ikke en oversikt over bekreftede produksjonshendelser.

Gjenstående funn er utsatt fra migreringsarbeidet og er ikke i seg selv nye krav for å fullføre det avtalte testomfanget. Vurder alvorlighet og aktualitet på nytt før en retting. En mock-test bekrefter frontendoppførsel under de angitte forholdene, ikke faktisk lagring eller konsekvenser i produksjon.

## Rettede funn i migreringsbranchen

Disse åtte funnene er rettet og har innchecket regresjonsdekning i `test/frontend-test-migration`. Dette beskriver branchens innhold, ikke bekreftet utrulling til produksjon. Ved merge oppdateres referansen til den samlede pull requesten; listen er ikke avhengig av enkeltcommits som kan bli slått sammen ved squash.

| Funn og retting | Regresjonsdekning |
| --- | --- |
| OMPAO sendte `undefined` i valideringsheaderen. Bruker nå søkerens `soekerId`. | [OMPAO-skjema](../e2e/tests/ompao-punch-form.spec.ts): faktisk header på valideringsforespørsler. |
| OLP sendte barnets identitet som `pleietrengendeId`, som backend ikke leser ved opprettelse. Sender nå `pleietrengendeIdent`. | [Eksisterende OLP-søknader](../e2e/tests/olp-existing-applications.spec.ts) og [OLP-skjema](../e2e/tests/olp-punch-form.spec.ts): request og barn i svar, etterfølgende GET og lagring. Mock-svaret utledes fra requesten. |
| OMPMA brukte søknads-ID i valideringsheaderen. Bruker nå søkerens `soekerId`. | [OMPMA-skjema](../e2e/tests/ompma-punch-form.spec.ts): faktisk header, inkludert gjenopptatt søknad. Det bredere spørsmålet om lagret versjon ved innsending er fortsatt åpent nedenfor. |
| Korrigering av inntektsmelding sendte to valideringskall ved første innsending. Observeren reagerer nå på endrede skjemaverdier fremfor bare endrede flagg eller callbacks. | [Korrigeringsskjema](../e2e/tests/korrigering-im-punch-form.spec.ts): ett initialt kall, fortsatt validering ved redigering og eksplisitt nytt forsøk uten redigering. |
| PLS brukte søknads-ID i valideringsheaderen. Bruker nå søkerens `soekerId`. | [PLS-skjema](../e2e/tests/pls-punch-form.spec.ts): faktiske headere ved vellykket validering og backendavslag. |
| OMPKS brukte søknads-ID i valideringsheaderen. Bruker nå søkerens `soekerId`. | [OMPKS-skjema](../e2e/tests/ompks-punch-form.spec.ts): faktiske headere ved vellykket validering og backendavslag. |
| PSB kunne miste en tidligere ulagret endring etter en autosave-feil. Bevarer nå lokale endringer gjennom feil og påfølgende lagring. | [PSB-skjema](../e2e/tests/psb-punch-form.spec.ts), [komponenttest](../src/test/containers/pleiepenger/PSBPunchForm.spec.tsx) og [action-tester](../src/test/state/actions/PSBPunchFormActions.spec.ts): feil, neste lagring og sene svar. |
| OMPUT/OMPMA kunne tillate handlinger og bekreftelse uten identiteten til søker nummer to. Krever nå gyldig annen søker. | [Felles regler](../src/test/components/fordeling/fordelingUtils.spec.ts), [OMPUT](../e2e/tests/fordeling-omput-case-selection.spec.ts) og [OMPMA](../e2e/tests/fordeling-ompma-case-selection.spec.ts): sperrede handlinger ved manglende identitet. |

## Oppfølging og tester

Legg til nye funn etter hvert som de oppdages, med observasjon, bevisgrunnlag, usikkerhet, mulig følge og neste steg. Små, entydige rettinger med lav risiko kan gjøres fortløpende med passende kontroll. Endringer som krever produktavklaring, større omfang eller endret kontrakt vurderes separat. For hvert funn: gjenskap det på aktuell kode, avklar forventet oppførsel, og velg en avgrenset retting. Oppdater denne listen i samme PR med status, løsning og lenke til relevante tester. Avkreftede hypoteser skal merkes som avkreftet med begrunnelse.

Legg til eller oppdater en regresjon som feiler på den bekreftede feilen og består etter rettingen. Bruk Vitest for lokal tilstand og komponentlogikk, Playwright når navigasjon, nettverksrekkefølge eller flere komponenter må samvirke, og backendtest når kontrakt eller persistens er avgjørende. Gjenbruk eksisterende tester fremfor å duplisere hele flyter. Ikke gjør feilaktig oppførsel til forventet resultat eller tilpass mock-data for å skjule et problem. Ikke legg uavklarte, bevisst feilende forventninger i vanlig CI.

## Tidligere valgt sak vises etter bytte av søker i PLS

- **Kjent:** Etter bytte av søker og retur viser saksvelgeren fortsatt tidligere valgt sak. Oppsummeringen er tømt og handlingene deaktivert. Dette er gjenskapt i nettlesertest; årsaken er ikke endelig fastslått.
- **Mulig følge:** Visningen kan få saksbehandler til å tro at den gamle saken fortsatt er valgt. Bruk av feil sak i en innsending er ikke påvist.
- **Neste steg:** Undersøk samspillet mellom `src/app/fordeling/Fordeling.tsx`, saksvelgerens verdi og reset ved identitetsbytte. Synkroniser visning og faktisk valg uten å slette et gyldig nytt valg. Ikke anta at dette skyldes en nettverksrace.
- **Regresjon:** Utvid `e2e/tests/fordeling-pls-case-selection.spec.ts`: velg sak, bytt søker, gå tilbake, kontroller at gammelt valg er borte og handlingene sperret, og velg deretter ny sak.

## Kopiering av PSB kan tillate nye handlinger før svaret kommer

- **Kjent:** Tidligere kodegjennomgang fant at en thunk ikke returnerte HTTP-promiset, slik at loading kunne avsluttes før kopieringen var ferdig. Flere faktisk opprettede kopier er ikke gjenskapt. Aktualiteten må kontrolleres.
- **Mulig følge:** Gjentatte klikk eller avbrudd kan sende flere forespørsler og gi uklar tilstand.
- **Neste steg:** Følg copy-and-close-kjeden fra `src/app/fordeling/Fordeling.tsx`. Hvis risikoen bekreftes, la pending vare til forespørselen er avsluttet, og avklar avbrudd uten å love at et sendt backendkall kan kanselleres.
- **Regresjon:** Utvid `e2e/tests/fordeling-psb-copy-and-close.spec.ts` med kontrollert forsinkelse, gjentatte klikk og opptelling av kopieringsforespørsler. Kontroller suksess og feil etter at pending avsluttes.

## Feilstatus fra tidligere PSB-kopiering kan overleve et vellykket nytt forsøk

- **Kjent:** Statisk gjennomgang fant reset som ikke ryddet alle forbidden/conflict/success-flagg. Faktisk gjenoppretting etter 403/409 er ikke verifisert.
- **Mulig følge:** Gammel feilmelding eller feil dialogtilstand etter at et senere forsøk lykkes.
- **Neste steg:** Undersøk copy-status i actions/reducer og kallende komponent. Nullstill foreldet status på riktig tidspunkt; behold resultatet som gjelder den aktuelle forespørselen.
- **Regresjon:** Test 403 → nytt forsøk → suksess og 409 → nytt forsøk → suksess. Bruk reelle brukerhandlinger og reducer-overganger; ikke rydd Redux manuelt for å få testen grønn. Gjenbruk copy-and-close-testene.

## Manglende React-nøkler for modaler i søknadslister

- **Kjent:** React-advarsler er observert, og manglende nøkler på modaler i en array er funnet i lister for PSB, PLS, OMPKS, OMPMA og OLP. Feil som rammer brukeren er ikke dokumentert. En intern `modalKey` erstatter ikke Reacts nøkkel på elementet i arrayen.
- **Mulig følge:** Usikker gjenbruk av komponenttilstand når listen endres, i tillegg til advarsler.
- **Neste steg:** Kontroller aktuelle `Eksisterende* Soknader`-komponenter under `src/app/søknader/`. Bruk stabile nøkler basert på søknads-ID på arrayelementet; unngå indeks som identitet når rekkefølgen kan endres.
- **Regresjon:** Velg en liten komponenttest med flere rader og endret rekkefølge hvis tilstandsrisikoen bekreftes. Kontroller at riktig søknad åpnes i dialogen og at key-advarselen forsvinner. Ikke legg til fem like komplette e2e-reiser.

## Forklaringsteksten i OMPAO samsvarer ikke med tilgjengelige handlinger

- **Kjent:** Ved tidligere gjennomgang sendte `OMPAORegistreringsValg.tsx` ikke beregnet `kanStarteNyRegistrering` til `EksisterendeOMPAOSoknader.tsx`. Dermed kunne teksten si at ny registrering var sperret samtidig som knappen var tilgjengelig. Ikke gjenskapt i nettleser.
- **Mulig følge:** Motstridende veiledning til saksbehandler.
- **Neste steg:** Kontroller prop-kjeden i `src/app/søknader/omsorgspenger-alene-om-omsorgen/containers/` og la teksten følge samme faktiske beslutning som handlingen.
- **Regresjon:** Komponenttest for både gjeldende journalpost tilknyttet en søknad og journalpost uten tilknytning. Kontroller tekst og knapp sammen; gjenbruk eksisterende listeoppsett.

## PLS laster listen over påbegynte søknader flere ganger ved inngang

- **Kjent:** En tidligere test rapporterte duplisert GET. Både `PLSRegistreringsValg.tsx` og `EksisterendePLSSoknader.tsx` hadde lookup ved montering med samme argumenter. Nåværende nettverkseffekt må verifiseres.
- **Mulig følge:** Unødvendige kall og flere tilstandsoverganger. Brukerfeil er ikke påvist.
- **Neste steg:** Avklar én eier av initial lasting under `src/app/søknader/pleiepenger-livets-sluttfase/containers/`. Bevar reload ved relevante identitetsendringer, feilhåndtering og automatisk opprettelse.
- **Regresjon:** Kontroller antall og parametere for lookup i eksisterende `e2e/tests/pls-existing-applications.spec.ts`. Test at et reelt søkerbytte fortsatt laster riktig liste, uten å telle legitime separate oppslag som feil.

## Mulig manglende initialisering av OMPMA-skjema etter lasting

- **Kjent:** Formik ble ved en tidligere gjennomgang montert før søknaden var lastet, uten eksplisitt `enableReinitialize`. Loading kan føre til remontering. De aksepterte create/resume-testene viste riktige felt etter GET; tap av data er ikke gjenskapt.
- **Mulig følge:** Hvis hypotesen bekreftes i andre sekvenser, kan lagrede verdier mangle i skjemaet. Dette er ikke en bekreftet feil.
- **Neste steg:** Undersøk forsinket lasting og remontering i `src/app/søknader/omsorgspenger-midlertidig-alene/containers/OMPMAPunchFormContainer.tsx`. Ikke legg til generell reinitialisering uten behov: det kan overskrive brukerens endringer.
- **Regresjon:** Bruk `e2e/tests/ompma-existing-applications.spec.ts` og eksisterende komponenttester. Gjenskap først med forsinket GET og uten forhåndslastet store. Hvis ingen feil finnes, dokumenter avkreftelsen fremfor å legge til en spekulativ retting.

## OMPMA kan validere og sende ulike versjoner av søknaden

- **Kjent:** Backendgjennomgang viste at validering bruker request-body, mens innsending leser lagret søknad. Det avtalte suksessforløpet etter PUT er dekket; feil ved overlappende lagring/validering/innsending er ikke gjenskapt. Tidligere retting av journalpostene i valideringspayload lukker ikke dette bredere spørsmålet.
- **Mulig følge:** Valideringsresultatet kan gjelde nyere data enn dem som faktisk sendes hvis lagringen ikke er fullført eller har feilet.
- **Neste steg:** Prioriter en kontrollert reproduksjon. Følg autosave, preview og send i frontend og `OmsorgspengerMidlertidigAleneService` i backend. Avklar hvilken lagret versjon som skal sendes; velg en liten sekvenseringsretting hvis behovet bekreftes. Ikke endre kontrakt eller datamodell uten separat vurdering.
- **Regresjon:** Forsink eller feil siste PUT, og kontroller både valideringsdata og faktisk lagret utkast ved send. Bruk en mock som lagrer mottatte endringer, ikke et fast suksessvar. Backendtest er nødvendig hvis garantien skal ligge der. Bevar vanlig suksess og retry.

## PSB tillater opprettelse etter feil ved lasting av eksisterende søknader

- **Kjent:** GET av listen med 500 viste feilmelding, men lot manuell opprettelse være tilgjengelig. Reducer beholder gamle data; et gammelt tomt resultat kan også gi automatisk opprettelse uten error-guard. Gjentatte production-hendelser eller tap av data er ikke dokumentert.
- **Backend og betydning:** Opprettelse lagrer et Punsj-utkast med ny UUID, ikke en innsending til K9. Flere utkast er tillatt. Etter vellykket innsending markeres journalposten behandlet; senere sekvensiell innsending uten andre gyldige journalposter avvises med 409. Eksisterende backendtest dekker gjentatt innsending, ikke to samtidige forespørsler eller alle tilfeller med to utkast. Risikoen som hittil er underbygget, er ekstra utkast og uklar brukerflyt.
- **Status og neste steg:** Utsatt. En PSB-prototype med retry, varsel og eksplisitt manuell fortsettelse etter 5xx er bevart i en separat branch, men inngår ikke i migreringsbranchen og er ikke visuelt godkjent. Avklar behovet og tilsvarende flyter i andre ytelser før videre arbeid. Backend krever ikke et vellykket listeoppslag før opprettelse; full manuell sperre er derfor en produktbeslutning, ikke et fastslått kontraktskrav.
- **Mulig løsning:** Skill feil fra vellykket tomt svar, unngå automatisk opprettelse ved feil, og tilby tydelig retry. Vurder manuell fortsettelse med varsel ved teknisk feil. Ikke bruk tilgangsavslag som grunnlag for omgåelse. Bevar saksnummer, kjent journalposttilknytning og pending-vern.
- **Regresjon:** Oppdater `e2e/tests/psb-existing-applications.spec.ts` eller relevante komponenttester etter at oppførselen er avtalt: 500 uten automatisk POST, gammelt tomt resultat, gjentatt feil, retry til tom/ikke-tom liste, eksplisitt manuell handling hvis tillatt, 401/403 og pending. Et tidligere diagnostisk krav om sperret manuell knapp skal ikke automatisk bli endelig kontrakt. De eksisterende fire PSB-listetestene, inkludert feil ved opprettelse, beholdes.

## Andre observasjoner som trenger avklaring

### Søkerbytte kan motta et forsinket søkeresultat for tidligere identitet

Tidligere kildekodegjennomgang av `src/app/fordeling/Fordeling.tsx` fant callback for `finnFagsaker` uten synlig vern mot foreldede svar. Dette er en hypotese, ikke forklaringen på det observerte gamle PLS-valget. Test omvendt svarrekkefølge for ulike søkere eller dokumenttyper. Hvis et gammelt svar faktisk overskriver gjeldende resultat, bind resultatet til aktiv forespørsel og legg til en kontrollert race-regresjon.

### Ulike lengdegrenser i brevfelt og validering

Tidligere gjennomgang fant `maxLength=100000` i `src/app/components/brev/brevComponent/BrevComponent.tsx`, mens `src/app/components/brev/useValidationRules.ts` avviser mer enn 10000 tegn. Gjeldende valideringstest beskytter grensen 10000. Avklar riktig grense mot ønsket kontrakt før endring; funksjonell skade er ikke påvist. Samordne felt og validering hvis avviket fortsatt finnes, og test grensen samt ett tegn over. Ikke endre forventningen bare for å få grensene til å se like ut.
