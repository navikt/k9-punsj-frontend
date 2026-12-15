import React, { useEffect, useMemo, useRef, useState } from 'react';

import { Alert, Button, TextField } from '@navikt/ds-react';
import { FormattedMessage, useIntl } from 'react-intl';

import VerticalSpacer from 'app/components/VerticalSpacer';
import { IFordelingState, IJournalpost } from 'app/models/types';
import { IIdentState } from 'app/models/types/IdentState';
import { IdentRules } from 'app/validation';
import {
    hentGjelderKategorierFraGosys,
    lukkJournalpostOppgave as lukkJournalpostOppgaveAction,
    setValgtGosysKategoriAction,
} from 'app/state/actions';
import { opprettGosysOppgave } from 'app/state/actions/GosysOppgaveActions';
import Fagsak from 'app/types/Fagsak';
import intlHelper from 'app/utils/intlUtils';

import { erYngreEnn18år } from 'app/utils/validationHelpers';
import { personAvvikerFraJournalpost } from '../fordelingUtils';
import GosysOppgaveBekreftelseModal from './GosysOppgaveBekreftelseModal';
import GosysGjelderKategorier from './GoSysGjelderKategorier';

interface Props {
    journalpost: IJournalpost;
    sokersIdent: string;
    identState: IIdentState;
    fordelingState: IFordelingState;
    kanJournalforingsoppgaveOpprettesiGosys: boolean;
    fagsakFrajournalpost?: Fagsak; // Trenger vi denne?

    handleSøkerIdChange: (event: any) => void;
    handleSøkerIdBlur: (event: any) => void;

    lukkJournalpostOppgave: typeof lukkJournalpostOppgaveAction;
    omfordel: typeof opprettGosysOppgave;
    hentGjelderKategorier: typeof hentGjelderKategorierFraGosys;
    setValgtGosysKategori: typeof setValgtGosysKategoriAction;
}

const InnholdForDokumenttypeAnnet: React.FC<Props> = ({
    journalpost,
    sokersIdent,
    identState,
    fordelingState,
    kanJournalforingsoppgaveOpprettesiGosys,
    fagsakFrajournalpost,

    handleSøkerIdChange,
    handleSøkerIdBlur,

    lukkJournalpostOppgave,
    omfordel,
    hentGjelderKategorier,
    setValgtGosysKategori,
}: Props) => {
    const intl = useIntl();
    const [bekreftelse, setBekreftelse] = useState<{
        søkerId: string;
        journalpostId: string;
        journalpostIdent?: string;
    }>();
    const harSendtBekreftelse = useRef(false);

    const { gosysGjelderKategorier, isAwaitingGosysGjelderResponse, gosysGjelderKategorierError, valgtGosysKategori } =
        fordelingState;

    const harKategorierBlivitHentet =
        isAwaitingGosysGjelderResponse === false &&
        !!gosysGjelderKategorier &&
        Object.keys(gosysGjelderKategorier).length > 0;

    useEffect(() => {
        if (kanJournalforingsoppgaveOpprettesiGosys && !harKategorierBlivitHentet) {
            hentGjelderKategorier();
        }
    }, [kanJournalforingsoppgaveOpprettesiGosys, harKategorierBlivitHentet, hentGjelderKategorier]);

    const identErrorMessage = useMemo(() => {
        if (identState.søkerId && IdentRules.erUgyldigIdent(identState.søkerId)) {
            return intlHelper(intl, 'ident.feil.ugyldigident');
        }

        return undefined;
    }, [identState.søkerId, intl]);

    const under18WarningMessage = useMemo(() => {
        if (identState.søkerId && erYngreEnn18år(identState.søkerId)) {
            return intlHelper(intl, 'ident.warning.søkerUnder18');
        }
        return undefined;
    }, [identState.søkerId, intl]);

    const personAvviker = personAvvikerFraJournalpost(journalpost, identState.søkerId);
    const bekreftelseGjelderNå =
        bekreftelse?.søkerId === identState.søkerId &&
        bekreftelse.journalpostId === journalpost.journalpostId &&
        bekreftelse.journalpostIdent === journalpost.norskIdent;

    useEffect(() => {
        setBekreftelse(undefined);
    }, [identState.søkerId, journalpost.journalpostId, journalpost.norskIdent]);

    const isSubmitDisabled = useMemo(
        () => IdentRules.erUgyldigIdent(identState.søkerId) || !fordelingState.valgtGosysKategori,
        [identState.søkerId, fordelingState.valgtGosysKategori],
    );

    const håndterOpprettOppgave = () => {
        if (isSubmitDisabled) {
            return;
        }

        harSendtBekreftelse.current = false;
        setBekreftelse({
            søkerId: identState.søkerId,
            journalpostId: journalpost.journalpostId,
            journalpostIdent: journalpost.norskIdent,
        });
    };

    const bekreftOpprettOppgave = () => {
        if (!bekreftelseGjelderNå || !bekreftelse || isSubmitDisabled || harSendtBekreftelse.current) {
            return;
        }

        harSendtBekreftelse.current = true;
        omfordel(journalpost.journalpostId, identState.søkerId, fordelingState.valgtGosysKategori, personAvviker);
    };

    if (!kanJournalforingsoppgaveOpprettesiGosys) {
        return (
            <div>
                <Alert size="small" variant="info" className="fordeling-page__kanIkkeOppretteJPIGosys">
                    <FormattedMessage id="fordeling.kanIkkeOppretteJPIGosys.info" />
                </Alert>
                <Button
                    variant="secondary"
                    onClick={() =>
                        lukkJournalpostOppgave(journalpost?.journalpostId, sokersIdent, fagsakFrajournalpost)
                    }
                >
                    <FormattedMessage id="fordeling.sakstype.SKAL_IKKE_PUNSJES" />
                </Button>
            </div>
        );
    }

    return (
        <div className="fordeling-page__innholdForDokumenttypeAnnet">
            <TextField
                label={intlHelper(intl, 'ident.identifikasjon.felt')}
                onChange={handleSøkerIdChange}
                onBlur={handleSøkerIdBlur}
                value={sokersIdent}
                className="bold-label ident-soker-1"
                maxLength={11}
                error={identErrorMessage}
            />
            {under18WarningMessage && (
                <Alert size="small" variant="warning" className="mt-4">
                    {under18WarningMessage}
                </Alert>
            )}

            <VerticalSpacer eightPx />

            {gosysGjelderKategorierError && (
                <Alert size="small" variant="error" className="mb-4" data-test-id="gosysGjelderKategorierError">
                    <FormattedMessage id="fordeling.kategoriGosys.hentError" />
                </Alert>
            )}

            {harKategorierBlivitHentet && (
                <GosysGjelderKategorier
                    intl={intl}
                    valgtGosysKategori={valgtGosysKategori}
                    gosysGjelderKategorier={gosysGjelderKategorier}
                    setValgtGosysKategori={setValgtGosysKategori}
                />
            )}

            <Button
                size="small"
                disabled={isSubmitDisabled}
                onClick={håndterOpprettOppgave}
                data-test-id="oppretteGosysOppgaveBtn"
            >
                <FormattedMessage id="fordeling.sakstype.ANNET" />
            </Button>

            {bekreftelseGjelderNå && (
                <GosysOppgaveBekreftelseModal
                    personAvviker={personAvviker}
                    visBrevIkkeSendtInfoboks={false}
                    onSubmit={bekreftOpprettOppgave}
                    onClose={() => setBekreftelse(undefined)}
                />
            )}
        </div>
    );
};

export default InnholdForDokumenttypeAnnet;
