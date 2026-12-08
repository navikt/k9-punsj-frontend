import React from 'react';

import { screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { legacy_createStore as createStore } from 'redux';

import { IOLPSoknadKvittering } from '../../../app/søknader/opplæringspenger/OLPSoknadKvittering';
import { OLPSoknadKvittering } from '../../../app/søknader/opplæringspenger/containers/kvittering/OLPSoknadKvittering';
import { renderWithIntl } from '../../testUtils';

const createKvittering = (begrunnelse: string): IOLPSoknadKvittering => ({
    journalposter: [],
    mottattDato: '2026-04-17T10:00:00.000Z',
    språk: 'nb',
    søker: {
        norskIdentitetsnummer: '12345678910',
    },
    søknadId: '',
    versjon: '1',
    begrunnelseForInnsending: { tekst: begrunnelse },
    ytelse: {
        type: 'OLP',
        barn: {
            norskIdentitetsnummer: '12345678910',
            fødselsdato: null,
        },
        søknadsperiode: [],
        trekkKravPerioder: [],
        opptjeningAktivitet: {},
        dataBruktTilUtledning: null,
        bosteder: {
            perioder: {},
            perioderSomSkalSlettes: {},
        },
        utenlandsopphold: {
            perioder: {},
            perioderSomSkalSlettes: {},
        },
        lovbestemtFerie: {
            perioder: {},
        },
        arbeidstid: {
            arbeidstakerList: [],
            frilanserArbeidstidInfo: null,
            selvstendigNæringsdrivendeArbeidstidInfo: null,
        },
        uttak: {
            perioder: {},
        },
        omsorg: {
            relasjonTilBarnet: null,
            beskrivelseAvOmsorgsrollen: null,
        },
        kurs: {
            kursholder: {
                navn: '',
                institusjonsidentifikator: '',
            },
            kursperioder: [],
            reise: {
                reisedager: [],
                reisedagerBeskrivelse: '',
            },
        },
    },
});

const renderKvittering = (kvittering: IOLPSoknadKvittering) => {
    const store = createStore(() => ({
        felles: { kopierJournalpostSuccess: false },
        identState: { annenSokerIdent: undefined },
    }));

    return renderWithIntl(
        <Provider store={store}>
            <OLPSoknadKvittering kvittering={kvittering} />
        </Provider>,
    );
};

describe('OLPSoknadKvittering', () => {
    it('Viser mottakelsesdato, klokkeslett og begrunnelse når begrunnelse finnes', () => {
        renderKvittering(createKvittering('Oppdatert opplysning'));

        expect(screen.queryByText('Opplysninger om søker')).not.toBeInTheDocument();
        expect(screen.queryByText('Arbeidsforhold og arbeidstid i søknadsperioden')).not.toBeInTheDocument();
        expect(screen.getByText('17.04.2026 - 12:00')).toBeInTheDocument();
        expect(screen.getByText('Begrunnelse for endring')).toBeInTheDocument();
        expect(screen.getByText('Oppdatert opplysning')).toBeInTheDocument();
    });

    it('Viser mottakelsesdato og klokkeslett uten begrunnelsesfelt når begrunnelse mangler', () => {
        renderKvittering(createKvittering(''));

        expect(screen.queryByText('Opplysninger om søker')).not.toBeInTheDocument();
        expect(screen.queryByText('Arbeidsforhold og arbeidstid i søknadsperioden')).not.toBeInTheDocument();
        expect(screen.getByText('17.04.2026 - 12:00')).toBeInTheDocument();
        expect(screen.queryByText('Begrunnelse for endring')).not.toBeInTheDocument();
    });
});
