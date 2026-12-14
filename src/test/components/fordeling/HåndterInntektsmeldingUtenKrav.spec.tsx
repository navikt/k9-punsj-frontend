import React from 'react';

import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';
import { useDispatch, useSelector } from 'react-redux';
import type { Dispatch } from 'redux';

import HåndterInntektsmeldingUtenKrav from '../../../app/fordeling/Komponenter/HåndterInntektsmeldingUtenKrav';
import * as GosysOppgaveActions from '../../../app/state/actions/GosysOppgaveActions';
import { rootReducer } from '../../../app/state/RootState';
import messages from '../../../app/i18n/nb.json';
import { GosysOppgaveActionKeys } from '../../../app/models/enums/GosysOppgaveActionKeys';
import JournalpostStatus from '../../../app/models/enums/JournalpostStatus';

vi.mock('react-redux', async (importOriginal) => ({
    ...(await importOriginal<typeof import('react-redux')>()),
    useDispatch: vi.fn(),
    useSelector: vi.fn(),
}));

vi.mock('app/components/brev/brevComponent/BrevComponent', () => ({
    default: ({
        setVisBrevIkkeSendtInfoboks,
    }: {
        setVisBrevIkkeSendtInfoboks?: (vis: boolean) => void;
    }) => (
        <button type="button" onClick={() => setVisBrevIkkeSendtInfoboks?.(true)}>
            Vis varsel om usendt brev
        </button>
    ),
}));

const journalpost = {
    journalpostId: '123',
    norskIdent: '24420167209',
    dokumenter: [],
    journalpostStatus: JournalpostStatus.MOTTATT,
    kanSendeInn: false,
    erSaksbehandler: true,
};

const søkerId = '18410162721';
const dispatch = vi.fn();

const renderFlow = (
    gjeldendeJournalpost = journalpost,
    gjeldendeSøkerId = søkerId,
) =>
    render(
        <IntlProvider locale="nb" messages={messages} onError={() => undefined}>
            <HåndterInntektsmeldingUtenKrav journalpost={gjeldendeJournalpost} søkerId={gjeldendeSøkerId} />
        </IntlProvider>,
    );

const velgGosys = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(screen.getByRole('radio', { name: 'Opprett journalføringsoppgave i Gosys' }));
};

const opprettKnapp = () => screen.getByRole('button', { name: 'Opprett journalføringsoppgave i Gosys' });

beforeEach(() => {
    const state = rootReducer(undefined, { type: GosysOppgaveActionKeys.OPPRETT_OPPGAVE_RESET });
    dispatch.mockClear();
    vi.mocked(useDispatch).mockClear();
    vi.mocked(useSelector).mockClear();
    vi.mocked(useDispatch).mockReturnValue(dispatch as Dispatch<any>);
    vi.mocked(useSelector).mockImplementation((selector) => selector(state));
    vi.spyOn(GosysOppgaveActions, 'opprettGosysOppgave').mockReturnValue(() => undefined);
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe('HåndterInntektsmeldingUtenKrav', () => {
    it('beholder vanlig bekreftelse og varselet om usendt brev ved treff', async () => {
        const user = userEvent.setup();
        renderFlow(journalpost, journalpost.norskIdent);
        await velgGosys(user);
        await user.click(screen.getByRole('checkbox', { name: 'Send brev til søker, arbeidsgiver eller tredjepart' }));
        await user.click(screen.getByRole('button', { name: 'Vis varsel om usendt brev' }));
        await user.click(opprettKnapp());

        const dialog = await screen.findByRole('dialog', {
            name: messages['fordeling.inntektsmeldingUtenKrav.erDuSikkerModal.opprettOppgaveIGosys'],
        });
        expect(screen.getAllByRole('dialog')).toHaveLength(1);
        expect(
            within(dialog).getByText(messages['fordeling.inntektsmeldingUtenKrav.erDuSikkerModal.opprettOppgaveIGosys']),
        ).toBeInTheDocument();
        expect(within(dialog).getByText(messages['fordeling.inntektsmeldingUtenKrav.brevIkkeSendt'])).toBeInTheDocument();
        expect(within(dialog).queryByTestId('gosysPersonMismatchWarning')).not.toBeInTheDocument();
        expect(GosysOppgaveActions.opprettGosysOppgave).not.toHaveBeenCalled();

        await user.click(within(dialog).getByRole('button', { name: 'Opprett oppgave' }));

        expect(GosysOppgaveActions.opprettGosysOppgave).toHaveBeenCalledTimes(1);
        expect(GosysOppgaveActions.opprettGosysOppgave).toHaveBeenCalledWith(
            journalpost.journalpostId,
            journalpost.norskIdent,
            'Annet',
            false,
        );
        expect(dispatch).toHaveBeenCalledTimes(1);
    });

    it('viser én avviksdialog med varsel om usendt brev og sender true etter bekreftelse', async () => {
        const user = userEvent.setup();
        renderFlow();
        await velgGosys(user);
        await user.click(screen.getByRole('checkbox', { name: 'Send brev til søker, arbeidsgiver eller tredjepart' }));
        await user.click(screen.getByRole('button', { name: 'Vis varsel om usendt brev' }));
        await user.click(opprettKnapp());

        const dialog = await screen.findByRole('dialog', {
            name: messages['fordeling.inntektsmeldingUtenKrav.erDuSikkerModal.opprettOppgaveIGosys'],
        });
        expect(screen.getAllByRole('dialog')).toHaveLength(1);
        expect(
            within(dialog).getByText(messages['fordeling.inntektsmeldingUtenKrav.erDuSikkerModal.opprettOppgaveIGosys']),
        ).toBeInTheDocument();
        expect(within(dialog).getByTestId('gosysPersonMismatchWarning')).toHaveTextContent(
            messages['fordeling.gosys.avvikendePerson.info'],
        );
        expect(within(dialog).getByText(messages['fordeling.inntektsmeldingUtenKrav.brevIkkeSendt'])).toBeInTheDocument();
        expect(within(dialog).getByRole('button', { name: 'Bekreft og opprett oppgave' })).toBeInTheDocument();
        expect(screen.getAllByText(messages['fordeling.gosys.avvikendePerson.info'])).toHaveLength(1);
        expect(dialog).not.toHaveTextContent(søkerId);
        expect(dialog).not.toHaveTextContent(journalpost.norskIdent);
        expect(GosysOppgaveActions.opprettGosysOppgave).not.toHaveBeenCalled();

        const bekreftKnapp = within(dialog).getByRole('button', { name: 'Bekreft og opprett oppgave' });
        act(() => {
            fireEvent.click(bekreftKnapp);
            fireEvent.click(bekreftKnapp);
        });

        expect(GosysOppgaveActions.opprettGosysOppgave).toHaveBeenCalledTimes(1);
        expect(GosysOppgaveActions.opprettGosysOppgave).toHaveBeenCalledWith(
            journalpost.journalpostId,
            søkerId,
            'Annet',
            true,
        );
        expect(dispatch).toHaveBeenCalledTimes(1);
    });

    it('sender ingenting ved avbryt eller Escape og returnerer fokus til opprettknappen', async () => {
        const user = userEvent.setup();
        renderFlow();
        await velgGosys(user);
        await user.click(opprettKnapp());

        const dialog = await screen.findByRole('dialog', {
            name: messages['fordeling.inntektsmeldingUtenKrav.erDuSikkerModal.opprettOppgaveIGosys'],
        });
        await user.click(within(dialog).getByRole('button', { name: 'Avbryt' }));
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(GosysOppgaveActions.opprettGosysOppgave).not.toHaveBeenCalled();

        await user.click(opprettKnapp());
        expect(
            await screen.findByRole('dialog', {
                name: messages['fordeling.inntektsmeldingUtenKrav.erDuSikkerModal.opprettOppgaveIGosys'],
            }),
        ).toBeInTheDocument();
        await user.keyboard('{Escape}');

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(GosysOppgaveActions.opprettGosysOppgave).not.toHaveBeenCalled();
        expect(opprettKnapp()).toHaveFocus();
    });

    it('beholder inputvalideringen for ugyldig ident', async () => {
        const user = userEvent.setup();
        renderFlow(journalpost, 'ugyldig');
        await velgGosys(user);

        expect(opprettKnapp()).toBeDisabled();
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(GosysOppgaveActions.opprettGosysOppgave).not.toHaveBeenCalled();
    });

    it('lukker åpen avviksdialog ved endret person eller journalpost', async () => {
        const user = userEvent.setup();
        const { rerender } = renderFlow();
        await velgGosys(user);
        await user.click(opprettKnapp());
        expect(
            await screen.findByRole('dialog', {
                name: messages['fordeling.inntektsmeldingUtenKrav.erDuSikkerModal.opprettOppgaveIGosys'],
            }),
        ).toBeInTheDocument();

        rerender(
            <IntlProvider locale="nb" messages={messages} onError={() => undefined}>
                <HåndterInntektsmeldingUtenKrav journalpost={journalpost} søkerId="01410150057" />
            </IntlProvider>,
        );
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(GosysOppgaveActions.opprettGosysOppgave).not.toHaveBeenCalled();

        rerender(
            <IntlProvider locale="nb" messages={messages} onError={() => undefined}>
                <HåndterInntektsmeldingUtenKrav journalpost={journalpost} søkerId={søkerId} />
            </IntlProvider>,
        );
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        await user.click(opprettKnapp());
        expect(
            await screen.findByRole('dialog', {
                name: messages['fordeling.inntektsmeldingUtenKrav.erDuSikkerModal.opprettOppgaveIGosys'],
            }),
        ).toBeInTheDocument();

        rerender(
            <IntlProvider locale="nb" messages={messages} onError={() => undefined}>
                <HåndterInntektsmeldingUtenKrav
                    journalpost={{ ...journalpost, journalpostId: '456' }}
                    søkerId={søkerId}
                />
            </IntlProvider>,
        );
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(GosysOppgaveActions.opprettGosysOppgave).not.toHaveBeenCalled();
    });
});
