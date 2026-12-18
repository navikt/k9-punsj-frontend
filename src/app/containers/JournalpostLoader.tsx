import React, { useEffect, useState } from 'react';

import { Alert, Loader } from '@navikt/ds-react';
import { FormattedMessage } from 'react-intl';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router';
import { Dispatch } from 'redux';

import OkGåTilLosModal from 'app/components/okGåTilLosModal/OkGåTilLosModal';
import { lukkDebuggJp } from 'app/utils/JournalpostLoaderUtils';
import { ConflictErrorComponent } from '../components/ConflictErrorComponent';
import { JournalpostConflictTyper } from '../models/enums/Journalpost/JournalpostConflictTyper';
import { RootStateType } from '../state/RootState';
import { lukkOppgaveResetAction } from '../state/actions';
import { getJournalpost as getJournalpostAction } from '../state/reducers/FellesReducer';

interface Props {
    renderOnLoadComplete: () => React.ReactNode;
}

const renderErrorAlert = (messageId: string, testId?: string, role?: 'alert') => (
    <div className="mt-6 mx-auto w-full max-w-3xl" data-testid={testId}>
        <Alert role={role} size="small" variant="error">
            <FormattedMessage id={messageId} />
        </Alert>
    </div>
);

const JournalpostLoader: React.FC<Props> = ({ renderOnLoadComplete }: Props) => {
    const { journalpostid } = useParams<{ journalpostid: string }>();
    const gyldigJournalpostId = journalpostid && /^[0-9]+$/.test(journalpostid) ? journalpostid : undefined;

    const dispatch = useDispatch<Dispatch<any>>();

    const getJournalpost = (id: string) => dispatch(getJournalpostAction(id));
    const lukkOppgaveReset = () => dispatch(lukkOppgaveResetAction());

    const {
        journalpost,
        isJournalpostLoading,
        journalpostNotFound,
        journalpostForbidden,
        journalpostConflict,
        journalpostConflictError,
        journalpostRequestError,
    } = useSelector((state: RootStateType) => state.felles);

    const lukkOppgaveDone = useSelector((state: RootStateType) => state.fordelingState.lukkOppgaveDone);

    const [pendinglukkDebuggJp, setPendinglukkDebuggJp] = useState(false);
    const [lukkDebuggJpStatus, setLukkDebuggJpStatus] = useState<number | undefined>(undefined);

    useEffect(() => {
        if (gyldigJournalpostId && !journalpost) {
            getJournalpost(gyldigJournalpostId);
        }
    }, [gyldigJournalpostId, journalpost]);

    const handleLukkDebugg = () => {
        if (!gyldigJournalpostId) {
            return;
        }

        setPendinglukkDebuggJp(true);
        setLukkDebuggJpStatus(undefined);
        lukkDebuggJp(gyldigJournalpostId).then((status: number) => {
            setPendinglukkDebuggJp(false);
            setLukkDebuggJpStatus(status);
        });
    };

    if (!gyldigJournalpostId) {
        return renderErrorAlert('startPage.feil.ugyldigJournalpostId', 'invalidJournalpostId', 'alert');
    }

    if (isJournalpostLoading) {
        return (
            <div className="flex justify-center mt-40">
                <Loader size="3xlarge" data-testid="spinner" />
            </div>
        );
    }

    if (journalpostNotFound) {
        return renderErrorAlert('startPage.feil.journalpost');
    }

    if (journalpostForbidden) {
        return renderErrorAlert('startPage.feil.ikketilgang');
    }

    if (lukkOppgaveDone) {
        return <OkGåTilLosModal meldingId="fordeling.lukkoppgave.utfort" onClose={() => lukkOppgaveReset()} />;
    }

    if (journalpostConflict && journalpostConflictError?.type === JournalpostConflictTyper.IKKE_STØTTET) {
        return (
            <ConflictErrorComponent
                journalpostid={gyldigJournalpostId}
                ingenJp={false}
                pendingLukkDebuggJp={pendinglukkDebuggJp}
                lukkDebuggJpStatus={lukkDebuggJpStatus}
                handleLukkDebugg={handleLukkDebugg}
            />
        );
    }

    if (journalpostConflict) {
        return renderErrorAlert('startPage.feil.internalServerError');
    }

    if (journalpostRequestError) {
        return renderErrorAlert('startPage.feil.internalServerError');
    }

    if (!journalpost) {
        return null;
    }

    if (!journalpost.dokumenter.length) {
        return renderErrorAlert('startPage.feil.ingendokumenter');
    }

    return renderOnLoadComplete();
};

export default JournalpostLoader;
