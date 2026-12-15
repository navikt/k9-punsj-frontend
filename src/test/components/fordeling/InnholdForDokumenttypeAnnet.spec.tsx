import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';

import InnholdForDokumenttypeAnnet from '../../../app/fordeling/Komponenter/InnholdForDokumenttypeAnnet';
import messages from '../../../app/i18n/nb.json';
import JournalpostStatus from '../../../app/models/enums/JournalpostStatus';

type Props = React.ComponentProps<typeof InnholdForDokumenttypeAnnet>;

const createProps = (): Props => ({
    journalpost: {
        journalpostId: '123',
        dokumenter: [],
        journalpostStatus: JournalpostStatus.MOTTATT,
        kanSendeInn: false,
        erSaksbehandler: true,
    },
    sokersIdent: '',
    identState: { søkerId: '', pleietrengendeId: '', annenSokerIdent: null, annenPart: '' },
    fordelingState: {
        erSøkerIdBekreftet: false,
        omfordelingDone: false,
        isAwaitingOmfordelingResponse: false,
        isAwaitingLukkOppgaveResponse: false,
        lukkOppgaveDone: false,
        valgtGosysKategori: '',
        isAwaitingGosysGjelderResponse: false,
    },
    kanJournalforingsoppgaveOpprettesiGosys: false,
    handleSøkerIdChange: vi.fn(),
    handleSøkerIdBlur: vi.fn(),
    lukkJournalpostOppgave: vi.fn<Props['lukkJournalpostOppgave']>(),
    omfordel: vi.fn<Props['omfordel']>(),
    hentGjelderKategorier: vi.fn<Props['hentGjelderKategorier']>(),
    setValgtGosysKategori: vi.fn<Props['setValgtGosysKategori']>(),
});

const renderContent = (props: Props) => (
    <IntlProvider locale="nb" messages={messages} onError={() => undefined}>
        <InnholdForDokumenttypeAnnet {...props} />
    </IntlProvider>
);

describe('InnholdForDokumenttypeAnnet', () => {
    it('henter kategorier først når Gosys er tillatt og tåler at tillatelsen endres', () => {
        const props = createProps();
        const { rerender } = render(renderContent(props));
        expect(props.hentGjelderKategorier).not.toHaveBeenCalled();

        rerender(renderContent({ ...props, kanJournalforingsoppgaveOpprettesiGosys: true }));
        expect(props.hentGjelderKategorier).toHaveBeenCalledTimes(1);

        rerender(renderContent(props));
        expect(props.hentGjelderKategorier).toHaveBeenCalledTimes(1);
    });

    it('henter ikke kategorier som allerede er lastet', () => {
        const props = createProps();
        render(
            renderContent({
                ...props,
                kanJournalforingsoppgaveOpprettesiGosys: true,
                fordelingState: { ...props.fordelingState, gosysGjelderKategorier: { test: 'Testkategori' } },
            }),
        );
        expect(props.hentGjelderKategorier).not.toHaveBeenCalled();
    });

    describe('når valgt person avviker fra journalposten', () => {
        const identPåJournalpost = '24420167209';
        const annenIdent = '18410162721';

        const createGosysProps = (søkerId: string): Props => {
            const props = createProps();
            return {
                ...props,
                journalpost: { ...props.journalpost, norskIdent: identPåJournalpost },
                sokersIdent: søkerId,
                identState: { ...props.identState, søkerId },
                kanJournalforingsoppgaveOpprettesiGosys: true,
                fordelingState: {
                    ...props.fordelingState,
                    valgtGosysKategori: 'Annet',
                    gosysGjelderKategorier: { Annet: 'Annet' },
                },
            };
        };

        const opprettKnapp = () =>
            screen.getByRole('button', { name: 'Opprett journalføringsoppgave i Gosys' });

        it('viser advarselen i én dialog og sender true først etter bekreftelse', async () => {
            const user = userEvent.setup();
            const props = createGosysProps(annenIdent);
            render(renderContent(props));

            expect(opprettKnapp()).toBeEnabled();
            expect(screen.queryByText(messages['fordeling.gosys.avvikendePerson.info'])).not.toBeInTheDocument();

            await user.click(opprettKnapp());

            const dialog = await screen.findByRole('dialog', {
                name: messages['fordeling.inntektsmeldingUtenKrav.erDuSikkerModal.opprettOppgaveIGosys'],
            });
            expect(screen.getAllByRole('dialog')).toHaveLength(1);
            expect(dialog).toHaveTextContent(
                messages['fordeling.inntektsmeldingUtenKrav.erDuSikkerModal.opprettOppgaveIGosys'],
            );
            expect(within(dialog).getByTestId('gosysPersonMismatchWarning')).toHaveTextContent(
                messages['fordeling.gosys.avvikendePerson.info'],
            );
            expect(screen.getAllByText(messages['fordeling.gosys.avvikendePerson.info'])).toHaveLength(1);
            expect(dialog).not.toHaveTextContent(annenIdent);
            expect(dialog).not.toHaveTextContent(identPåJournalpost);
            expect(props.omfordel).not.toHaveBeenCalled();
            expect(within(dialog).getByRole('button', { name: 'Bekreft og opprett oppgave' })).toBeInTheDocument();
            expect(within(dialog).getByRole('button', { name: 'Avbryt' })).toBeInTheDocument();

            const bekreftKnapp = within(dialog).getByRole('button', { name: 'Bekreft og opprett oppgave' });
            act(() => {
                fireEvent.click(bekreftKnapp);
                fireEvent.click(bekreftKnapp);
            });

            expect(props.omfordel).toHaveBeenCalledTimes(1);
            expect(props.omfordel).toHaveBeenCalledWith('123', annenIdent, 'Annet', true);
        });

        it('avbryter uten å sende opprettelse og returnerer fokus etter Escape', async () => {
            const user = userEvent.setup();
            const props = createGosysProps(annenIdent);
            render(renderContent(props));

            await user.click(opprettKnapp());
            expect(
                await screen.findByRole('dialog', {
                    name: messages['fordeling.inntektsmeldingUtenKrav.erDuSikkerModal.opprettOppgaveIGosys'],
                }),
            ).toBeInTheDocument();

            await user.keyboard('{Escape}');

            expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
            expect(props.omfordel).not.toHaveBeenCalled();
            expect(opprettKnapp()).toHaveFocus();
        });

        it('avbryter en åpen dialog når valgt person endres og krever ny bekreftelse ved retur', async () => {
            const user = userEvent.setup();
            const props = createGosysProps(annenIdent);
            const { rerender } = render(renderContent(props));

            await user.click(opprettKnapp());
            expect(
                await screen.findByRole('dialog', {
                    name: messages['fordeling.inntektsmeldingUtenKrav.erDuSikkerModal.opprettOppgaveIGosys'],
                }),
            ).toBeInTheDocument();

            rerender(renderContent(createGosysProps('01410150057')));
            expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
            expect(props.omfordel).not.toHaveBeenCalled();

            rerender(renderContent(props));
            expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

            await user.click(opprettKnapp());
            expect(
                await screen.findByRole('dialog', {
                    name: messages['fordeling.inntektsmeldingUtenKrav.erDuSikkerModal.opprettOppgaveIGosys'],
                }),
            ).toBeInTheDocument();
            expect(props.omfordel).not.toHaveBeenCalled();
        });

        it('avbryter en åpen dialog når journalposten endres', async () => {
            const user = userEvent.setup();
            const props = createGosysProps(annenIdent);
            const { rerender } = render(renderContent(props));

            await user.click(opprettKnapp());
            expect(
                await screen.findByRole('dialog', {
                    name: messages['fordeling.inntektsmeldingUtenKrav.erDuSikkerModal.opprettOppgaveIGosys'],
                }),
            ).toBeInTheDocument();

            rerender(
                renderContent({
                    ...props,
                    journalpost: { ...props.journalpost, journalpostId: '456' },
                }),
            );

            expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
            expect(props.omfordel).not.toHaveBeenCalled();
        });

        it('viser samme bekreftelsesspørsmål uten varsel og sender false etter bekreftelse ved treff', async () => {
            const user = userEvent.setup();
            const props = createGosysProps(identPåJournalpost);
            render(renderContent(props));

            await user.click(opprettKnapp());

            const dialog = await screen.findByRole('dialog', {
                name: messages['fordeling.inntektsmeldingUtenKrav.erDuSikkerModal.opprettOppgaveIGosys'],
            });
            expect(screen.getAllByRole('dialog')).toHaveLength(1);
            expect(within(dialog).getByText(messages['fordeling.inntektsmeldingUtenKrav.erDuSikkerModal.opprettOppgaveIGosys']))
                .toBeInTheDocument();
            expect(within(dialog).queryByTestId('gosysPersonMismatchWarning')).not.toBeInTheDocument();
            expect(props.omfordel).not.toHaveBeenCalled();
            expect(within(dialog).getByRole('button', { name: 'Opprett oppgave' })).toBeInTheDocument();
            expect(within(dialog).getByRole('button', { name: 'Avbryt' })).toBeInTheDocument();

            await user.click(within(dialog).getByRole('button', { name: 'Opprett oppgave' }));

            expect(props.omfordel).toHaveBeenCalledTimes(1);
            expect(props.omfordel).toHaveBeenCalledWith('123', identPåJournalpost, 'Annet', false);
        });

        it('beholder inputvalideringen for ugyldig ident', () => {
            const props = createGosysProps('ugyldig');
            render(renderContent(props));

            expect(opprettKnapp()).toBeDisabled();
            expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
            expect(props.omfordel).not.toHaveBeenCalled();
        });
    });
});
