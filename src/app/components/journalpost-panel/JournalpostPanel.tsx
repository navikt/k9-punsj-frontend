import React, { useEffect, useRef, useState } from 'react';

import { FormattedMessage, useIntl } from 'react-intl';
import { useSelector } from 'react-redux';
import { ExternalLinkIcon } from '@navikt/aksel-icons';
import { BodyLong, Box, Button, CopyButton, HStack, Link, Loader } from '@navikt/ds-react';

import { genererModiaFnrCode } from 'app/api/api';
import { PunsjDialog } from 'app/components/PunsjDialog';
import { DokumenttypeForkortelse, dokumenttyperMedBehandlingsårValg, FordelingDokumenttype } from 'app/models/enums';
import {
    finnVisningsnavnForSakstype,
    getEnvironmentVariable,
    getModiaBaseUrl,
    getModiaUrlWithFnrCode,
} from 'app/utils';
import { RootStateType } from '../../state/RootState';
import intlHelper from '../../utils/intlUtils';
import LabelValue from '../skjema/LabelValue';

import './journalpostPanel.css';

interface Props {
    journalposter?: string[];
}

// Vi vil ikke ha fnr i URL-en, så vi henter en kortlivet kode fra modiacontextholder og åpner Modia med ?sokFnrCode=.
// Feiler det, eller er MODIA_SOK_FNR_CODE_ENABLED av, vises en advarsel, siden lenken uten kode åpner personen som
// allerede er aktiv i Modia.
const ModiaLenke = ({ modiaBaseUrl, ident }: { modiaBaseUrl: string; ident: string }) => {
    const intl = useIntl();
    const brukModiaKode = getEnvironmentVariable('MODIA_SOK_FNR_CODE_ENABLED') === 'true';
    const [visAdvarsel, setVisAdvarsel] = useState(false);
    const [laster, setLaster] = useState(false);
    const forespørselRef = useRef<AbortController | null>(null);

    // Et svar som kommer etter at panelet er fjernet, skal ikke åpne Modia
    useEffect(() => () => forespørselRef.current?.abort(), []);

    const åpneModia = async () => {
        if (!brukModiaKode) {
            setVisAdvarsel(true);
            return;
        }
        if (forespørselRef.current) {
            return;
        }
        // Fanen må åpnes synkront i klikket, ellers blokkeres den av nettleseren
        const fane = window.open('', '_blank');
        if (!fane) {
            setVisAdvarsel(true);
            return;
        }
        fane.opener = null;
        const forespørsel = new AbortController();
        forespørselRef.current = forespørsel;
        setLaster(true);
        try {
            const fnrCode = await genererModiaFnrCode(ident, forespørsel.signal);
            if (forespørsel.signal.aborted) {
                fane.close();
            } else {
                fane.location.replace(getModiaUrlWithFnrCode(modiaBaseUrl, fnrCode));
            }
        } catch {
            fane.close();
            if (!forespørsel.signal.aborted) {
                setVisAdvarsel(true);
            }
        } finally {
            forespørselRef.current = null;
            if (!forespørsel.signal.aborted) {
                setLaster(false);
            }
        }
    };

    return (
        <>
            <Link
                as="button"
                type="button"
                className="modia-lenke"
                aria-disabled={laster || undefined}
                onClick={åpneModia}
            >
                <FormattedMessage id="modia.lenke" />
                {laster ? (
                    <Loader size="xsmall" title={intlHelper(intl, 'modia.laster')} />
                ) : (
                    <ExternalLinkIcon title="Se dialog i Modia" />
                )}
            </Link>
            <PunsjDialog open={visAdvarsel} onOpenChange={setVisAdvarsel} interactionMode="blocking" width="small">
                <PunsjDialog.Header>
                    <PunsjDialog.Title>
                        <FormattedMessage id="modia.advarsel.tittel" />
                    </PunsjDialog.Title>
                </PunsjDialog.Header>
                <PunsjDialog.Body>
                    <BodyLong spacing>
                        <FormattedMessage id="modia.advarsel.tekst" />
                    </BodyLong>
                    <CopyButton copyText={ident} text={intlHelper(intl, 'modia.advarsel.kopierIdent')} size="small" />
                </PunsjDialog.Body>
                <PunsjDialog.Footer>
                    <Button
                        as="a"
                        size="small"
                        href={modiaBaseUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        icon={<ExternalLinkIcon aria-hidden />}
                        iconPosition="right"
                        onClick={() => setVisAdvarsel(false)}
                    >
                        <FormattedMessage id="modia.advarsel.gaaTilModia" />
                    </Button>
                    <Button variant="secondary" size="small" type="button" onClick={() => setVisAdvarsel(false)}>
                        <FormattedMessage id="skjema.knapp.avbryt" />
                    </Button>
                </PunsjDialog.Footer>
            </PunsjDialog>
        </>
    );
};

export const JournalpostPanel: React.FC<Props> = ({ journalposter }: Props) => {
    const intl = useIntl();

    const journalpost = useSelector((state: RootStateType) => state.felles.journalpost);
    const fordelingState = useSelector((state: RootStateType) => state.fordelingState);
    const { søkerId, pleietrengendeId, annenPart } = useSelector((state: RootStateType) => state.identState);

    const ident = søkerId || journalpost?.norskIdent;
    const modiaBaseUrl = getModiaBaseUrl();

    const visSakstype = !!fordelingState.fagsak?.sakstype || !!journalpost?.sak?.sakstype;
    const visPleietrengendeId = pleietrengendeId || journalpost?.sak?.pleietrengendeIdent;
    const visFagsakId = fordelingState.fagsak?.fagsakId || journalpost?.sak?.fagsakId;
    const visAnnenPart = !!annenPart;
    const visBehandlingsår =
        journalpost?.sak?.behandlingsår && dokumenttyperMedBehandlingsårValg.includes(fordelingState.dokumenttype!);

    return (
        <Box padding="space-16" borderWidth="1" borderRadius="8" className="journalpostpanel">
            <div>
                <LabelValue
                    labelTextId="journalpost.id"
                    value={journalposter?.join(', ') || journalpost?.journalpostId}
                />
            </div>
            <HStack gap="space-20">
                <LabelValue
                    labelTextId="journalpost.norskIdent"
                    value={søkerId || journalpost?.norskIdent || intlHelper(intl, 'journalpost.norskIdent.ikkeOppgitt')}
                    visKopier
                />

                {ident && modiaBaseUrl && (
                    <div className="flex-auto">
                        {/* Ny instans per søker, så et ventende svar og en åpen advarsel for forrige søker forkastes */}
                        <ModiaLenke key={ident} modiaBaseUrl={modiaBaseUrl} ident={ident} />
                    </div>
                )}
            </HStack>
            {visSakstype && (
                <div>
                    <LabelValue
                        labelTextId="journalpost.sakstype"
                        value={finnVisningsnavnForSakstype(
                            fordelingState.fagsak?.sakstype || journalpost?.sak?.sakstype || '',
                        )}
                    />
                </div>
            )}
            {visPleietrengendeId && (
                <div>
                    <LabelValue
                        labelTextId={
                            fordelingState.dokumenttype === FordelingDokumenttype.PLEIEPENGER_I_LIVETS_SLUTTFASE ||
                            journalpost?.sak?.sakstype === DokumenttypeForkortelse.PPN
                                ? 'journalpost.pleietrengendeId'
                                : 'journalpost.barnetsId'
                        }
                        value={
                            pleietrengendeId ||
                            journalpost?.sak?.pleietrengendeIdent ||
                            intlHelper(intl, 'journalpost.norskIdent.ikkeOppgitt')
                        }
                    />
                </div>
            )}
            {visAnnenPart && (
                <div>
                    <LabelValue labelTextId="journalpost.annenPart" value={annenPart} />
                </div>
            )}
            {visFagsakId && (
                <div>
                    <LabelValue
                        labelTextId="journalpost.saksnummer"
                        value={
                            fordelingState.fagsak?.reservertSaksnummer || journalpost?.sak?.reservertSaksnummer
                                ? `${fordelingState.fagsak?.fagsakId || journalpost?.sak?.fagsakId} (reservert)`
                                : fordelingState.fagsak?.fagsakId || journalpost?.sak?.fagsakId
                        }
                    />
                </div>
            )}
            {visBehandlingsår && (
                <div>
                    <LabelValue labelTextId="journalpost.behandlingsÅr" value={journalpost?.sak?.behandlingsår} />
                </div>
            )}
        </Box>
    );
};
