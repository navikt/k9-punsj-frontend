import React from 'react';

import { fireEvent, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { applyMiddleware, legacy_createStore as createStore } from 'redux';
import { Link, MemoryRouter, Route, Routes } from 'react-router';
import { vi } from 'vitest';

import { ApiPath } from 'app/apiConfig';
import JournalpostLoader from 'app/containers/JournalpostLoader';
import { JournalpostConflictTyper } from 'app/models/enums/Journalpost/JournalpostConflictTyper';
import { thunk } from 'app/state/middleware';
import { renderWithIntl } from '../testUtils';

const { mockedGet } = vi.hoisted(() => ({ mockedGet: vi.fn() }));

vi.mock('app/utils', async (importOriginal) => ({
    ...(await importOriginal<typeof import('app/utils')>()),
    get: mockedGet,
}));

const createTestStore = (journalpost?: object, journalpostConflict = false) => {
    const initialState = {
        felles: {
            journalpost,
            journalpostConflict,
            journalpostConflictError: { type: JournalpostConflictTyper.IKKE_STØTTET },
        },
        fordelingState: { lukkOppgaveDone: false },
    };
    const reducer = (
        state = initialState,
        action: { type: string; journalpost?: object },
    ) => {
        if (action.type === 'FELLES/PUNCH_JOURNALPOST_LOAD') {
            return { ...state, felles: { ...state.felles, isJournalpostLoading: true } };
        }
        if (action.type === 'FELLES/PUNCH_JOURNALPOST_SET') {
            return {
                ...state,
                felles: { ...state.felles, isJournalpostLoading: false, journalpost: action.journalpost },
            };
        }
        return state;
    };
    return createStore(reducer, initialState, applyMiddleware(thunk));
};

const renderLoader = (path: string, journalpost?: object, journalpostConflict = false) => {
    const store = createTestStore(journalpost, journalpostConflict);
    return renderWithIntl(
        <Provider store={store}>
            <MemoryRouter initialEntries={[path]}>
                <Link to="/12345abc">Gå til ugyldig journalpost</Link>
                <Routes>
                    <Route
                        path="/:journalpostid"
                        element={
                            <JournalpostLoader
                                renderOnLoadComplete={() => <div data-testid="loaded-content">Journalpost innhold</div>}
                            />
                        }
                    />
                </Routes>
            </MemoryRouter>
        </Provider>,
    );
};

describe('JournalpostLoader', () => {
    beforeEach(() => mockedGet.mockReset());

    it.each(['12345abc', '12345%0A'])('viser feil uten å sende forespørsel for ugyldig rute-ID %s', async (id) => {
        renderLoader(`/${id}`);

        expect(await screen.findByRole('alert')).toHaveTextContent('Journalpost-ID-en er ugyldig.');
        expect(mockedGet).not.toHaveBeenCalled();
    });

    it('viser feil og skjuler gammel journalpost etter navigering til ugyldig ID uten forespørsler eller handlinger', async () => {
        renderLoader('/00012', { journalpostId: '00012', dokumenter: [{ dokumentId: 'synthetic-document' }] });

        expect(screen.getByTestId('loaded-content')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('link', { name: 'Gå til ugyldig journalpost' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Journalpost-ID-en er ugyldig.');
        expect(screen.queryByTestId('loaded-content')).not.toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
        expect(mockedGet).not.toHaveBeenCalled();
    });

    it('skjuler handlingen for en foreldet konflikt når ruten blir ugyldig', async () => {
        renderLoader(
            '/00012',
            { journalpostId: '00012', dokumenter: [{ dokumentId: 'synthetic-document' }] },
            true,
        );

        expect(screen.getByRole('button', { name: 'Lukk oppgaven i punsj' })).toBeInTheDocument();

        fireEvent.click(screen.getByRole('link', { name: 'Gå til ugyldig journalpost' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Journalpost-ID-en er ugyldig.');
        expect(screen.queryByRole('button', { name: 'Lukk oppgaven i punsj' })).not.toBeInTheDocument();
        expect(mockedGet).not.toHaveBeenCalled();
    });

    it.each(['200', '00012'])('sender gyldig ID %s uendret i forespørselen', async (id) => {
        mockedGet.mockImplementation(async (...args) => {
            const response = { ok: true, status: 200 };
            const callback = args.find((argument) => typeof argument === 'function');
            if (typeof callback === 'function') {
                await callback(response, {
                    journalpostId: id,
                    dokumenter: [{ dokumentId: 'synthetic-document' }],
                });
            }
            return response;
        });

        renderLoader(`/${id}`);

        expect(await screen.findByTestId('loaded-content')).toBeInTheDocument();
        await waitFor(() => {
            expect(mockedGet).toHaveBeenCalledWith(
                ApiPath.JOURNALPOST_GET,
                { journalpostId: id },
                undefined,
                expect.any(Function),
            );
        });
    });
});
