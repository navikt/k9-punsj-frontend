import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';

import InnholdForDokumenttypeAnnet from '../../../app/fordeling/Komponenter/InnholdForDokumenttypeAnnet';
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
    <IntlProvider locale="nb" messages={{}} onError={() => undefined}>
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

        const opprettKnapp = () => screen.getByRole('button', { name: 'fordeling.sakstype.ANNET' });
        const bekreftCheckbox = () =>
            screen.queryByRole('checkbox', { name: 'fordeling.gosys.avvikendePerson.bekreft' });

        it('krever bekreftelse før oppgaven kan opprettes', async () => {
            const props = createGosysProps(annenIdent);
            render(renderContent(props));

            expect(opprettKnapp()).toBeDisabled();

            await userEvent.click(bekreftCheckbox()!);
            await userEvent.click(opprettKnapp());

            expect(props.omfordel).toHaveBeenCalledWith('123', annenIdent, 'Annet', true);
        });

        it('krever ny bekreftelse ved personbytte og ved retur til den første personen', async () => {
            const props = createGosysProps(annenIdent);
            const { rerender } = render(renderContent(props));
            await userEvent.click(bekreftCheckbox()!);
            expect(opprettKnapp()).toBeEnabled();

            rerender(renderContent(createGosysProps('01410150057')));

            expect(bekreftCheckbox()).not.toBeChecked();
            expect(opprettKnapp()).toBeDisabled();

            rerender(renderContent(props));

            expect(bekreftCheckbox()).not.toBeChecked();
            expect(opprettKnapp()).toBeDisabled();
        });

        it('viser ikke bekreftelse når identen er den samme som på journalposten', async () => {
            const props = createGosysProps(identPåJournalpost);
            render(renderContent(props));

            expect(bekreftCheckbox()).not.toBeInTheDocument();

            await userEvent.click(opprettKnapp());

            expect(props.omfordel).toHaveBeenCalledWith('123', identPåJournalpost, 'Annet', false);
        });
    });
});
