import React, { useEffect } from 'react';

import { Alert, Box, Button, Heading, Loader } from '@navikt/ds-react';
import { Formik } from 'formik';
import { FormattedMessage } from 'react-intl';
import { useDispatch, useSelector } from 'react-redux';

import { ROUTES } from 'app/constants/routes';
import { Personvalg } from 'app/models/types/Personvalg';
import { RootStateType } from 'app/state/RootState';
import { resetAllStateAction } from 'app/state/actions/GlobalActions';
import { hentBarn } from 'app/state/reducers/HentBarn';
import { redirectToLos } from 'app/utils';
import { trackOmpmaStartedFromJournalpost, trackOmpmaSubmitFromJournalpost } from 'app/utils/apmEvents';
import { useNavigate, useParams } from 'react-router';
import { Dispatch } from 'redux';
import OMPMASoknadKvittering from '../components/OMPMASoknadKvittering';
import schema from '../schema';
import { getOMPMASoknad, validerOMPMASoknad } from '../state/actions/OMPMAPunchFormActions';
import { IOMPMASoknad } from '../types/OMPMASoknad';
import { IOMPMASoknadUt } from '../types/OMPMASoknadUt';
import { OMPMAPunchForm } from './OMPMAPunchForm';

const initialValues = (soknad: Partial<IOMPMASoknad> | undefined, barn: Personvalg[] | undefined): IOMPMASoknad => ({
    soeknadId: soknad?.soeknadId || '',
    soekerId: soknad?.soekerId || '',
    mottattDato: soknad?.mottattDato || '',
    journalposter: soknad?.journalposter || new Set<string>(),
    klokkeslett: soknad?.klokkeslett || '',
    barn: soknad?.barn?.length ? soknad.barn : barn || [],
    annenForelder: {
        norskIdent: soknad?.annenForelder?.norskIdent || '',
        situasjonBeskrivelse: soknad?.annenForelder?.situasjonBeskrivelse || '',
        situasjonType: soknad?.annenForelder?.situasjonType || '',
        periode: {
            fom: soknad?.annenForelder?.periode?.fom || '',
            tom: soknad?.annenForelder?.periode?.tom || '',
            tilOgMedErIkkeOppgitt: false,
        },
    },
    harInfoSomIkkeKanPunsjes: soknad?.harInfoSomIkkeKanPunsjes || false,
    harMedisinskeOpplysninger: soknad?.harMedisinskeOpplysninger || false,
});

interface Props {
    journalpostid: string;
}

const OMPMAPunchFormContainer = (props: Props) => {
    const { id } = useParams();

    const navigate = useNavigate();
    const dispatch = useDispatch<Dispatch<any>>();

    const identState = useSelector((state: RootStateType) => state.identState);
    const punchFormState = useSelector((state: RootStateType) => state.OMSORGSPENGER_MIDLERTIDIG_ALENE.punchFormState);
    const barn = useSelector((state: RootStateType) => state.felles.barn);
    const journalpost = useSelector((state: RootStateType) => state.felles.journalpost);

    const { soknad } = punchFormState;

    useEffect(() => {
        if (!id) {
            dispatch(resetAllStateAction());
            navigate(ROUTES.HOME);
        }
    }, [id]);

    // for å fjerne warning om manglende id
    if (!id) {
        throw Error('Mangler id');
    }

    useEffect(() => {
        dispatch(getOMPMASoknad(id));
    }, [id]);

    useEffect(() => {
        trackOmpmaStartedFromJournalpost(props.journalpostid);
    }, [props.journalpostid]);

    useEffect(() => {
        if (punchFormState.isComplete && punchFormState.innsentSoknad) {
            trackOmpmaSubmitFromJournalpost(props.journalpostid, punchFormState.innsentSoknad);
        }
    }, [props.journalpostid, punchFormState.isComplete, punchFormState.innsentSoknad]);

    useEffect(() => {
        if (soknad?.soekerId || identState.søkerId || journalpost?.norskIdent) {
            dispatch(hentBarn(soknad?.soekerId || identState.søkerId));
        }
    }, [soknad?.soekerId]);

    const handleSubmit = async (soknadFormik: IOMPMASoknad) => {
        const journalposter = Array.from(soknadFormik.journalposter);
        if (!journalposter.includes(props.journalpostid)) {
            journalposter.push(props.journalpostid);
        }
        const soknadUt: IOMPMASoknadUt = {
            ...soknadFormik,
            journalposter,
        };
        dispatch(validerOMPMASoknad(soknadUt, false));
    };

    const handleStartButtonClick = () => {
        dispatch(resetAllStateAction());
        navigate(ROUTES.HOME);
    };

    if (punchFormState.isComplete && punchFormState.innsentSoknad) {
        return (
            <>
                <Alert size="small" variant="info" className="fullfortmelding">
                    <FormattedMessage id="skjema.sentInn" />
                </Alert>
                <div className="my-8">
                    <Button
                        onClick={() => {
                            redirectToLos();
                        }}
                    >
                        <FormattedMessage id="tilbaketilLOS" />
                    </Button>
                </div>
                <Box padding="space-24" borderWidth="1" borderRadius="8" borderColor="info">
                    <div className="mb-6">
                        <Heading size="medium" level="2">
                            <FormattedMessage id="skjema.kvittering.oppsummering" />
                        </Heading>
                    </div>

                    <OMPMASoknadKvittering response={punchFormState.innsentSoknad} />
                </Box>
            </>
        );
    }

    if (punchFormState.isSoknadLoading) {
        return <Loader size="large" />;
    }

    if (punchFormState.error) {
        return (
            <>
                <Alert size="small" variant="error">
                    <FormattedMessage id="skjema.feil.ikke_funnet" values={{ id: id }} />
                </Alert>

                <p>
                    <Button variant="secondary" onClick={handleStartButtonClick}>
                        <FormattedMessage id="skjema.knapp.tilstart" />
                    </Button>
                </p>
            </>
        );
    }

    return (
        <Formik<IOMPMASoknad>
            initialValues={initialValues(
                punchFormState.soknad,
                barn?.map((barnet) => ({
                    norskIdent: barnet.identitetsnummer,
                    navn: `${barnet.fornavn} ${barnet.etternavn}`,
                    låsIdentitetsnummer: true,
                })),
            )}
            validationSchema={schema}
            onSubmit={(values) => handleSubmit(values)}
        >
            {(formik) => <OMPMAPunchForm formik={formik} schema={schema} id={id} {...props} />}
        </Formik>
    );
};

export default OMPMAPunchFormContainer;
