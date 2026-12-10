import React from 'react';

import { Alert, Checkbox } from '@navikt/ds-react';
import { FormattedMessage } from 'react-intl';

interface Props {
    bekreftet: boolean;
    setBekreftet: (bekreftet: boolean) => void;
}

const BekreftAvvikendePerson: React.FC<Props> = ({ bekreftet, setBekreftet }) => (
    <Alert size="small" variant="warning" className="mb-4" data-test-id="avvikendePersonAdvarsel">
        <FormattedMessage id="fordeling.gosys.avvikendePerson.info" />
        <Checkbox
            checked={bekreftet}
            onChange={(event) => setBekreftet(event.target.checked)}
            data-test-id="bekreftAvvikendePerson"
        >
            <FormattedMessage id="fordeling.gosys.avvikendePerson.bekreft" />
        </Checkbox>
    </Alert>
);

export default BekreftAvvikendePerson;
