import { Alert } from '@navikt/ds-react';
import { FormattedMessage, useIntl } from 'react-intl';

import ErDuSikkerModal from 'app/components/ErDuSikkerModal';
import VerticalSpacer from 'app/components/VerticalSpacer';

interface Props {
    personAvviker: boolean;
    visBrevIkkeSendtInfoboks: boolean;
    onSubmit: () => void;
    onClose: () => void;
}

const meldingId = 'fordeling.inntektsmeldingUtenKrav.erDuSikkerModal.opprettOppgaveIGosys';

const GosysOppgaveBekreftelseModal = ({
    personAvviker,
    visBrevIkkeSendtInfoboks,
    onSubmit,
    onClose,
}: Props) => {
    const intl = useIntl();

    return (
        <ErDuSikkerModal
            melding={meldingId}
            modalKey="erdusikker.opprettOppgaveIGosys"
            open
            ariaLabel={intl.formatMessage({ id: meldingId })}
            submitKnappText={
                personAvviker ? 'fordeling.gosys.avvikendePerson.bekreftOgOpprett' : 'fordeling.gosys.opprettOppgave'
            }
            extraContent={
                personAvviker ? (
                    <>
                        <VerticalSpacer sixteenPx />
                        <Alert size="small" variant="warning" data-testid="gosysPersonMismatchWarning">
                            <FormattedMessage id="fordeling.gosys.avvikendePerson.info" />
                        </Alert>
                    </>
                ) : undefined
            }
            extraInfo={
                visBrevIkkeSendtInfoboks ? 'fordeling.inntektsmeldingUtenKrav.brevIkkeSendt' : undefined
            }
            onSubmit={onSubmit}
            onClose={onClose}
        />
    );
};

export default GosysOppgaveBekreftelseModal;
