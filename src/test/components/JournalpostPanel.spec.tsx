import React from 'react';

import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { legacy_createStore as createStore } from 'redux';

import { JournalpostPanel } from 'app/components/journalpost-panel/JournalpostPanel';
import { renderWithIntl } from '../testUtils';

const renderPanel = () => {
    const store = createStore(() => ({
        felles: { journalpost: { journalpostId: '123', norskIdent: '12345678910' } },
        fordelingState: {},
        identState: { søkerId: '12345678910' },
    }));

    renderWithIntl(
        <Provider store={store}>
            <JournalpostPanel />
        </Provider>,
    );
};

describe('JournalpostPanel', () => {
    it('viser advarsel om Modia før saksbehandler går videre', async () => {
        const user = userEvent.setup();
        renderPanel();

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: /Se dialog i Modia/ }));

        const dialog = await screen.findByRole('dialog', { name: 'Modia kan vise feil person' });
        expect(within(dialog).getByRole('button', { name: 'Gå til Modia' })).toHaveAttribute(
            'href',
            expect.stringContaining('modiapersonoversikt'),
        );

        await user.click(within(dialog).getByRole('button', { name: 'Avbryt' }));
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });
});
