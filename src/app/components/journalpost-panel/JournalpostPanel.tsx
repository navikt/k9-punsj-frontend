import React, { useState } from 'react';

import { FormattedMessage, useIntl } from 'react-intl';
import { useSelector } from 'react-redux';
import { ExternalLinkIcon } from '@navikt/aksel-icons';
import { BodyLong, Box, Button, CopyButton, HStack, Link } from '@navikt/ds-react';

import { PunsjDialog } from 'app/components/PunsjDialog';
import { DokumenttypeForkortelse, dokumenttyperMedBehandlingsårValg, FordelingDokumenttype } from 'app/models/enums';
import { finnVisningsnavnForSakstype, getModiaPath } from 'app/utils';
import { RootStateType } from '../../state/RootState';
import intlHelper from '../../utils/intlUtils';
import LabelValue from '../skjema/LabelValue';

import './journalpostPanel.css';

interface Props {
    journalposter?: string[];
}

// Midlertidig: Modia ignorerer fnr i URL-en (navikt/modiapersonoversikt#3756) og åpner aktiv bruker fra contextholder.
const ModiaLenke = ({ modiaPath, ident }: { modiaPath: string; ident?: string }) => {
    const intl = useIntl();
    const [open, setOpen] = useState(false);

    return (
        <>
            <Link
                as="button"
                type="button"
                className="modia-lenke"
                aria-haspopup="dialog"
                onClick={() => setOpen(true)}
            >
                <FormattedMessage id="modia.lenke" />
                <ExternalLinkIcon title="Se dialog i Modia" />
            </Link>
            <PunsjDialog open={open} onOpenChange={setOpen} interactionMode="blocking" width="small">
                <PunsjDialog.Header>
                    <PunsjDialog.Title>
                        <FormattedMessage id="modia.advarsel.tittel" />
                    </PunsjDialog.Title>
                </PunsjDialog.Header>
                <PunsjDialog.Body>
                    <BodyLong spacing>
                        <FormattedMessage id="modia.advarsel.tekst" />
                    </BodyLong>
                    {ident && (
                        <CopyButton
                            copyText={ident}
                            text={intlHelper(intl, 'modia.advarsel.kopierIdent')}
                            size="small"
                        />
                    )}
                </PunsjDialog.Body>
                <PunsjDialog.Footer>
                    <Button
                        as="a"
                        size="small"
                        href={modiaPath}
                        icon={<ExternalLinkIcon aria-hidden />}
                        iconPosition="right"
                        onClick={() => setOpen(false)}
                    >
                        <FormattedMessage id="modia.advarsel.gaaTilModia" />
                    </Button>
                    <Button variant="secondary" size="small" type="button" onClick={() => setOpen(false)}>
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
    const modiaPath = getModiaPath(ident);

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

                {modiaPath && (
                    <div className="flex-auto">
                        <ModiaLenke modiaPath={modiaPath} ident={ident} />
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
