import React, { useEffect, useMemo, useState } from 'react';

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
import BekreftAvvikendePerson from './BekreftAvvikendePerson';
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
    const [bekreftetAvvikendeIdent, setBekreftetAvvikendeIdent] = useState<string | undefined>();
    if (bekreftetAvvikendeIdent !== undefined && bekreftetAvvikendeIdent !== identState.søkerId) {
        setBekreftetAvvikendeIdent(undefined);
    }

    const avvikendePersonBekreftet = personAvviker && bekreftetAvvikendeIdent === identState.søkerId;

    const isSubmitDisabled = useMemo(
        () =>
            IdentRules.erUgyldigIdent(identState.søkerId) ||
            !fordelingState.valgtGosysKategori ||
            (personAvviker && !avvikendePersonBekreftet),
        [identState.søkerId, fordelingState.valgtGosysKategori, personAvviker, avvikendePersonBekreftet],
    );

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

            {personAvviker && (
                <BekreftAvvikendePerson
                    bekreftet={avvikendePersonBekreftet}
                    setBekreftet={(bekreftet) => setBekreftetAvvikendeIdent(bekreftet ? identState.søkerId : undefined)}
                />
            )}

            <Button
                size="small"
                disabled={isSubmitDisabled}
                onClick={() =>
                    omfordel(
                        journalpost?.journalpostId,
                        identState.søkerId,
                        fordelingState.valgtGosysKategori,
                        avvikendePersonBekreftet,
                    )
                }
                data-test-id="oppretteGosysOppgaveBtn"
            >
                <FormattedMessage id="fordeling.sakstype.ANNET" />
            </Button>
        </div>
    );
};

export default InnholdForDokumenttypeAnnet;
