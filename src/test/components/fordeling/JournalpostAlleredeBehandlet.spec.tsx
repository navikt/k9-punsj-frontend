import React from 'react';
import { configureStore } from '@reduxjs/toolkit';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ApiPath } from 'app/apiConfig';
import JournalpostAlleredeBehandlet from 'app/fordeling/Komponenter/JournalpostAlleredeBehandlet/JournalpostAlleredeBehandlet';
import messages from 'app/i18n/nb.json';
import journalpostStatus from 'app/models/enums/JournalpostStatus';
import { rootReducer } from 'app/state/RootState';
import { setJournalpostAction } from 'app/state/reducers/FellesReducer';
import barn from '../../../mocks/fixtures/barn.json';
import journalpost from '../../../mocks/fixtures/jpUkjent310.json';

const applicant = journalpost.norskIdent;
const child = barn.barn[2];
const otherApplicant = '02918496664';
const info = 'Det opprettes en ny oppgave i LOS. Original journalpost endres ikke.';
const copyPath = ApiPath.JOURNALPOST_KOPIERE.replace('{journalpostId}', journalpost.journalpostId);
const allowedIdents = [applicant, child.identitetsnummer, otherApplicant];

const fetchMock = vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>();

const setup = () => {
    fetchMock.mockImplementation(async (input, init) => {
        const path = String(input);
        const ident = new Headers(init?.headers).get('X-Nav-NorskIdent');
        if (path === ApiPath.BARN_GET && ident === applicant) {
            return Response.json({
                barn: barn.barn.map((b) => ({
                    ...b,
                    fødselsdato: '2000-01-01',
                    sammensattNavn: `${b.fornavn} ${b.etternavn}`,
                })),
            });
        }
        if (path === ApiPath.PERSON && ident && allowedIdents.includes(ident)) {
            return Response.json({
                identitetsnummer: ident,
                fornavn: 'Test',
                mellomnavn: '',
                etternavn: 'Person',
                sammensattNavn: 'Test Person',
                fødselsdato: '2000-01-01',
            });
        }
        throw new Error(`Uventet HTTP-kall: ${path}`);
    });
    vi.stubGlobal('fetch', fetchMock);
    const store = configureStore({ reducer: rootReducer });
    store.dispatch(
        setJournalpostAction({
            ...journalpost,
            journalpostStatus: journalpostStatus.MOTTATT,
            venter: undefined,
            sak: undefined,
        }),
    );
    render(
        <Provider store={store}>
            <MemoryRouter>
                <IntlProvider messages={messages} locale="nb">
                    <JournalpostAlleredeBehandlet />
                </IntlProvider>
            </MemoryRouter>
        </Provider>,
    );
    return userEvent.setup();
};

afterEach(() => {
    const copyRequested = fetchMock.mock.calls.some(([path]) => String(path) === copyPath);
    cleanup();
    vi.unstubAllGlobals();
    fetchMock.mockReset();
    expect(copyRequested).toBe(false);
});

const selectChoice = async (user: ReturnType<typeof userEvent.setup>, choice: string, omsorgspenger = false) => {
    if (omsorgspenger) {
        await user.click(screen.getByRole('radio', { name: 'Omsorgspenger/omsorgsdager' }));
    }
    await user.click(screen.getByRole('radio', { name: choice }));
    expect(screen.getByRole('button', { name: 'Kopier journalpost' })).toBeDisabled();
};

const copyButton = () => screen.getByRole('button', { name: 'Kopier journalpost' });

const enableTwoApplicants = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(screen.getByRole('checkbox', { name: 'Kopier journalpost til annen søker' }));
    expect(screen.getByText(info)).toBeVisible();
    expect(copyButton()).toBeDisabled();
    const input = screen.getByLabelText('Fødselsnummer annen søker:');
    expect(input).toHaveValue('');
    await user.type(input, otherApplicant);
    expect(input).toHaveValue(otherApplicant);
};

describe('Kopieringsvilkår for allerede behandlet journalpost', () => {
    it.each([
        ['PSB', 'Pleiepenger sykt barn', false],
        ['OMPKS', 'Ekstra omsorgsdager ved kronisk sykt eller funksjonshemmet barn', true],
        ['OMPAO', 'Ekstra omsorgsdager når du er alene om omsorgen', true],
    ])('%s følger barneliste, manuelt barn og to søkere', async (_type, choice, omsorgspenger) => {
        const user = setup();
        await selectChoice(user, choice, omsorgspenger);
        const select = await screen.findByLabelText('Velg hvilket barn det gjelder');
        await user.selectOptions(select, child.identitetsnummer);
        expect(select).toHaveValue(child.identitetsnummer);
        expect(copyButton()).toBeEnabled();

        const otherChild = screen.getByRole('checkbox', { name: 'Det gjelder et annet barn' });
        await user.click(otherChild);
        const manual = screen.getByLabelText('Pleietrengendes fødselsnummer:');
        expect(manual).toHaveValue('');
        expect(copyButton()).toBeDisabled();
        await user.type(manual, child.identitetsnummer);
        expect(manual).toHaveValue(child.identitetsnummer);
        expect(copyButton()).toBeEnabled();

        await user.click(otherChild);
        expect(select).toBeVisible();
        expect(select).toHaveValue('');
        expect(copyButton()).toBeDisabled();
        await enableTwoApplicants(user);
        await user.selectOptions(select, child.identitetsnummer);
        expect(select).toHaveValue(child.identitetsnummer);
        expect(copyButton()).toBeEnabled();
    });

    it('OMPMA krever annen part og beholder feltet med to søkere', async () => {
        const user = setup();
        await selectChoice(user, 'Ekstra omsorgsdager når du er midlertidig alene om omsorgen', true);
        const otherParty = screen.getByLabelText('Fødselsnummer annen part:');
        expect(otherParty).toHaveValue('');
        await user.type(otherParty, child.identitetsnummer);
        expect(otherParty).toHaveValue(child.identitetsnummer);
        expect(copyButton()).toBeEnabled();
        await enableTwoApplicants(user);
        expect(otherParty).toHaveValue(child.identitetsnummer);
        expect(copyButton()).toBeEnabled();
    });

    it.each([
        ['OMPUT', 'Omsorgspenger: direkte utbetaling av omsorgspenger'],
        ['KorrigeringIM', 'Korrigering av inntektsmelding omsorgspenger AG'],
    ])('%s krever behandlingsår og beholder året med to søkere', async (_type, choice) => {
        const user = setup();
        await selectChoice(user, choice, true);
        const year = screen.getByLabelText('Hvilket år gjelder dokumentet?');
        expect(year).toHaveValue('');
        const selectedYear = String(new Date().getFullYear());
        await user.selectOptions(year, selectedYear);
        expect(year).toHaveValue(selectedYear);
        expect(copyButton()).toBeEnabled();
        await enableTwoApplicants(user);
        expect(year).toHaveValue(selectedYear);
        expect(copyButton()).toBeEnabled();
    });

    it('PLS krever pleietrengende og tillater opprinnelig søker med to søkere', async () => {
        const user = setup();
        await selectChoice(user, 'Pleiepenger i livets sluttfase');
        const recipient = screen.getByLabelText('Pleietrengendes fødselsnummer:');
        expect(recipient).toHaveValue('');
        await user.type(recipient, child.identitetsnummer);
        expect(recipient).toHaveValue(child.identitetsnummer);
        expect(copyButton()).toBeEnabled();
        await enableTwoApplicants(user);
        expect(recipient).toHaveValue(child.identitetsnummer);
        expect(copyButton()).toBeEnabled();
        await user.clear(recipient);
        await user.type(recipient, applicant);
        expect(recipient).toHaveValue(applicant);
        expect(screen.queryByText(messages['ident.feil.ugyldigident'])).not.toBeInTheDocument();
        expect(
            screen.getByText(
                'Du korrigerer partsforholdet på en journalført journalpost. Kopien opprettes med annen søker som søker og nåværende søker som pleietrengende. Original journalpost endres ikke.',
            ),
        ).toBeVisible();
        expect(copyButton()).toBeEnabled();
    });

    it('sperrer manglende, ugyldig og sammenfallende annen søker for PSB', async () => {
        const user = setup();
        await selectChoice(user, 'Pleiepenger sykt barn');
        const select = await screen.findByLabelText('Velg hvilket barn det gjelder');
        await user.selectOptions(select, child.identitetsnummer);
        await user.click(screen.getByRole('checkbox', { name: 'Kopier journalpost til annen søker' }));
        const input = screen.getByLabelText('Fødselsnummer annen søker:');
        expect(copyButton()).toBeDisabled();
        await user.type(input, '11111111111');
        expect(input).toHaveValue('11111111111');
        expect(copyButton()).toBeDisabled();
        expect(screen.getByText(messages['ident.feil.ugyldigident'])).toBeVisible();
        await user.clear(input);
        await user.type(input, applicant);
        expect(screen.getByText(messages['ident.feil.annenSøkerJournalkopiSoker'])).toBeVisible();
        expect(copyButton()).toBeDisabled();
        await user.clear(input);
        await user.type(input, child.identitetsnummer);
        expect(screen.getByText(messages['ident.feil.annenSøkerJournalkopiBarn'])).toBeVisible();
        expect(copyButton()).toBeDisabled();
        await user.clear(input);
        await user.type(input, otherApplicant);
        expect(input).toHaveValue(otherApplicant);
        expect(copyButton()).toBeEnabled();
    });

    it('sperrer sammenfall mellom annen part, søker og annen søker for OMPMA', async () => {
        const user = setup();
        await selectChoice(user, 'Ekstra omsorgsdager når du er midlertidig alene om omsorgen', true);
        const otherParty = screen.getByLabelText('Fødselsnummer annen part:');
        await user.type(otherParty, applicant);
        expect(copyButton()).toBeDisabled();
        await user.clear(otherParty);
        await user.type(otherParty, child.identitetsnummer);
        expect(copyButton()).toBeEnabled();
        await enableTwoApplicants(user);
        const input = screen.getByLabelText('Fødselsnummer annen søker:');
        await user.clear(input);
        await user.type(input, child.identitetsnummer);
        expect(screen.getByText(messages['ident.feil.annenSøkerJournalkopiAnnenPart'])).toBeVisible();
        expect(copyButton()).toBeDisabled();
        await user.clear(input);
        await user.type(input, otherApplicant);
        expect(copyButton()).toBeEnabled();
    });

    it('sperrer opprinnelig søker som pleietrengende uten to søkere for PLS', async () => {
        const user = setup();
        await selectChoice(user, 'Pleiepenger i livets sluttfase');
        const recipient = screen.getByLabelText('Pleietrengendes fødselsnummer:');
        await user.type(recipient, applicant);
        expect(recipient).toHaveValue(applicant);
        expect(screen.getByText(messages['ident.feil.ugyldigident'])).toBeVisible();
        expect(copyButton()).toBeDisabled();
    });
});
