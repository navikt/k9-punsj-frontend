import { http, HttpResponse } from 'msw/http';
import { ApiPath } from 'app/apiConfig';
import journalpost from '../../fixtures/jpOMPUT305.json';

const dokumenttype = 'Omsorgspenger';
const valgteDokumentType = 'Annet';

const journalpostId = journalpost.journalpostId;
const norskIdent = journalpost.norskIdent;
const gosysBekreftelseSpørsmål = 'Er du sikker på at du vil opprette journalføringsoppgave i Gosys?';

const bekreftGosysOppgave = () => {
    cy.findByRole('dialog', { name: gosysBekreftelseSpørsmål }).within(() => {
        cy.findByRole('button', { name: 'Opprett oppgave' }).click();
    });
};

const åpneOgBekreftGosysOppgave = () => {
    cy.get('[data-test-id="oppretteGosysOppgaveBtn"]').should('exist').should('not.be.disabled').click();
    cy.findByRole('dialog', { name: gosysBekreftelseSpørsmål }).should('be.visible');
    bekreftGosysOppgave();
};

describe(`Fordeling ${dokumenttype}`, { testIsolation: false, viewportWidth: 1280, viewportHeight: 1450 }, () => {
    it(`Åpne journalpost ${journalpostId} fra LOS`, () => {
        cy.visit(`/journalpost/${journalpostId}`);
        cy.findByText(/Skjul/i).should('exist').click();
        cy.findByText(valgteDokumentType).should('exist').click();
    });

    it('Journalpost pannel med riktig data', () => {
        cy.get('.journalpostpanel').within(() => {
            cy.findByText(/Journalpostnummer/i).should('exist');
            cy.findByText(journalpostId).should('exist');
            cy.findByText(/Søkers ID/i).should('exist');
            cy.findByText(norskIdent).should('exist');
            cy.findByText(/Sakstype/i).should('exist');
            cy.findByText(dokumenttype).should('exist');
        });
    });

    it('Test ytelse har checkboks for 2 søkere', () => {
        cy.get('[data-test-id="toSokereCheckbox"]').should('not.exist');
    });

    it('Viser dokumentvalg', () => {
        cy.contains(/Dette gjelder:?/i).should('exist');
        cy.contains('Pleiepenger').should('exist');
        cy.contains('Omsorgspenger/omsorgsdager').should('exist');
        cy.contains('Pleiepenger i livets sluttfase').should('exist');
        cy.contains('Annet').should('exist');
    });

    it('Test Opprett journalføringsoppgave i Gosys med feil svar fra serveren', () => {
        cy.window().then(({ msw }) => {
            msw.worker.use(http.post(ApiPath.OPPRETT_GOSYS_OPPGAVE, () => new HttpResponse(null, { status: 500 })));
        });

        cy.findByText(valgteDokumentType).should('exist').click();

        cy.findByLabelText('Søkers fødselsnummer eller D-nummer:').should('exist').should('have.value', norskIdent);
        cy.get('[data-test-id="gosysKategoriSelect"]').should('exist').select('Omsorgspenger');

        åpneOgBekreftGosysOppgave();

        cy.get('[data-test-id="okGåTilLosModal"]').should('not.exist');

        cy.get('[data-test-id="opprettIGosysFeil"]').should('contain.text', 'Det oppsto en feil. Prøv igjen senere.');
    });

    it('viser at valgt person avviker fra journalposten når Gosys svarer med personkonflikt', () => {
        cy.window().then(({ msw }) => {
            msw.worker.use(
                http.post(ApiPath.OPPRETT_GOSYS_OPPGAVE, () =>
                    HttpResponse.json({ type: 'punsj://person-avviker-fra-journalpost' }, { status: 409 }),
                ),
            );
        });

        åpneOgBekreftGosysOppgave();
        cy.get('[data-test-id="opprettIGosysFeil"]').should(
            'contain.text',
            'Oppgaven ble ikke opprettet. Personen du har valgt, er ikke den samme som på journalposten.',
        );
    });

    for (const { status, melding } of [
        { status: 403, melding: 'Du har ikke tilgang til å opprette en journalføringsoppgave i Gosys.' },
        { status: 404, melding: 'Fant ikke personen eller journalposten. Kontroller opplysningene.' },
        { status: 409, melding: 'Det oppsto en feil. Prøv igjen senere.' },
    ]) {
        it(`viser riktig feilmelding ved ${status} uten svarinnhold`, () => {
            cy.window().then(({ msw }) => {
                msw.worker.use(http.post(ApiPath.OPPRETT_GOSYS_OPPGAVE, () => new HttpResponse(null, { status })));
            });

            åpneOgBekreftGosysOppgave();
            cy.get('[data-test-id="opprettIGosysFeil"]').should('contain.text', melding);
        });
    }

    it('Test Opprett journalføringsoppgave i Gosys', () => {
        cy.window().then((window) => {
            const { worker } = window.msw;
            worker.use(http.post(ApiPath.OPPRETT_GOSYS_OPPGAVE, () => HttpResponse.json({ status: 200 })));
        });

        åpneOgBekreftGosysOppgave();

        cy.get('[data-test-id="opprettIGosysFeil"]').should('not.exist');

        cy.get('[data-test-id="okGåTilLosModal"]').should('exist');
        cy.get('[data-test-id="okGåTilLosModalInfo"]').should('exist');
        cy.get('[data-test-id="okGåTilLosModalOKBtn"]').should('exist').click();

        cy.get('[data-test-id="okGåTilLosModal"]').should('not.exist');
    });
});
