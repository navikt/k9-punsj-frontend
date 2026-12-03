import React from 'react';

import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { legacy_createStore as createStore } from 'redux';

import { ApiPath } from 'app/apiConfig';
import { JournalpostPanel } from 'app/components/journalpost-panel/JournalpostPanel';
import { renderWithIntl } from '../testUtils';

const fnr = '12345678910';
const fnrCode = '3f2b8c1e-7d4a-4f6b-9c2d-1a2b3c4d5e6f';
const modiaBaseUrl = 'https://modiapersonoversikt.intern.dev.nav.no/';

const nySøker = '10987654321';

const lagState = (søkerId: string) => ({
    felles: { journalpost: { journalpostId: '123', norskIdent: fnr } },
    fordelingState: {},
    identState: { søkerId },
});

const byttSøker = (søkerId: string) => ({ type: 'BYTT_SØKER', søkerId });

const lagFane = () => ({ opener: {} as unknown, location: { replace: vi.fn() }, close: vi.fn() });

const renderPanel = () => {
    const store = createStore((state = lagState(fnr), action: { type: string; søkerId?: string }) =>
        action.type === 'BYTT_SØKER' && action.søkerId ? lagState(action.søkerId) : state,
    );

    const resultat = renderWithIntl(
        <Provider store={store}>
            <JournalpostPanel />
        </Provider>,
    );
    return { ...resultat, store };
};

const ventendeSvar = () => {
    let svar: () => void = () => {};
    const promise = new Promise((resolve) => {
        svar = () => resolve({ ok: true, status: 200, json: async () => ({ fnr, code: fnrCode }) });
    });
    return { promise, svar };
};

// Lar fetch, response.json() og resten av åpneModia kjøre ferdig
const svarOgVent = async (svar: () => void) => {
    await act(async () => {
        svar();
        await new Promise((resolve) => setTimeout(resolve, 0));
    });
};

describe('JournalpostPanel', () => {
    const fetchMock = vi.fn();
    let fane: ReturnType<typeof lagFane>;

    const opprinneligeAppSettings = window.appSettings;

    beforeEach(() => {
        vi.stubGlobal('fetch', fetchMock);
        fane = lagFane();
        vi.spyOn(window, 'open').mockReturnValue(fane as unknown as Window);
        window.appSettings = { ...opprinneligeAppSettings, MODIA_SOK_FNR_CODE_ENABLED: 'true' };
    });

    afterEach(() => {
        fetchMock.mockReset();
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
        window.appSettings = opprinneligeAppSettings;
    });

    it.each([['false'], [undefined]])(
        'viser advarselen uten å hente kode når MODIA_SOK_FNR_CODE_ENABLED er %s',
        async (verdi) => {
            window.appSettings = { ...opprinneligeAppSettings, MODIA_SOK_FNR_CODE_ENABLED: verdi };
            const user = userEvent.setup();
            renderPanel();

            await user.click(screen.getByRole('button', { name: /Se dialog i Modia/ }));

            const dialog = await screen.findByRole('dialog', { name: 'Modia kan vise feil person' });
            const gåTilModia = within(dialog).getByRole('button', { name: 'Gå til Modia' });
            expect(gåTilModia).toHaveAttribute('href', modiaBaseUrl);
            expect(gåTilModia).toHaveAttribute('target', '_blank');
            expect(fetchMock).not.toHaveBeenCalled();
            expect(window.open).not.toHaveBeenCalled();
        },
    );

    it('åpner Modia i ny fane med engangskode uten fnr i URL-en', async () => {
        fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => ({ fnr, code: fnrCode }) });
        const user = userEvent.setup();
        renderPanel();

        await user.click(screen.getByRole('button', { name: /Se dialog i Modia/ }));

        expect(window.open).toHaveBeenCalledWith('', '_blank');
        expect(fane.opener).toBeNull();
        await waitFor(() => expect(fane.location.replace).toHaveBeenCalledTimes(1));
        expect(fetchMock).toHaveBeenCalledTimes(1);
        const [url, init] = fetchMock.mock.calls[0];
        expect(url).toBe(ApiPath.MODIA_FNR_CODE_GENERATE);
        expect(url).toBe('/api/modiacontextholder/fnr-code/generate');
        expect(init).toMatchObject({ method: 'post', credentials: 'include' });
        expect(JSON.parse(init.body)).toEqual({ fnr });

        const modiaUrl = fane.location.replace.mock.calls[0][0];
        expect(modiaUrl).toBe(`${modiaBaseUrl}?sokFnrCode=${fnrCode}`);
        expect(modiaUrl).not.toContain(fnr);
        expect(fane.close).not.toHaveBeenCalled();
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('viser advarselen uten å hente kode når nettleseren blokkerer ny fane', async () => {
        vi.mocked(window.open).mockReturnValue(null);
        const user = userEvent.setup();
        renderPanel();

        await user.click(screen.getByRole('button', { name: /Se dialog i Modia/ }));

        expect(await screen.findByRole('dialog', { name: 'Modia kan vise feil person' })).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('henter bare én kode ved dobbeltklikk mens kallet pågår', async () => {
        let svar: (value: unknown) => void = () => {};
        fetchMock.mockReturnValue(
            new Promise((resolve) => {
                svar = resolve;
            }),
        );
        const user = userEvent.setup();
        renderPanel();

        const lenke = screen.getByRole('button', { name: /Se dialog i Modia/ });
        await user.dblClick(lenke);

        expect(lenke).toHaveAttribute('aria-disabled', 'true');
        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(window.open).toHaveBeenCalledTimes(1);

        svar({ ok: true, status: 200, json: async () => ({ fnr, code: fnrCode }) });
        await waitFor(() => expect(fane.location.replace).toHaveBeenCalledTimes(1));
        await waitFor(() => expect(lenke).not.toHaveAttribute('aria-disabled'));
    });

    it('åpner ikke Modia for forrige søker hvis søker byttes mens kallet pågår', async () => {
        const { promise, svar } = ventendeSvar();
        fetchMock.mockReturnValueOnce(promise);
        const user = userEvent.setup();
        const { store } = renderPanel();

        await user.click(screen.getByRole('button', { name: /Se dialog i Modia/ }));
        expect(fetchMock).toHaveBeenCalledTimes(1);

        act(() => {
            store.dispatch(byttSøker(nySøker));
        });
        expect(fetchMock.mock.calls[0][1].signal.aborted).toBe(true);
        await svarOgVent(svar);

        expect(fane.location.replace).not.toHaveBeenCalled();
        expect(fane.close).toHaveBeenCalledTimes(1);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        const lenke = screen.getByRole('button', { name: /Se dialog i Modia/ });
        expect(lenke).not.toHaveAttribute('aria-disabled');

        const nyFane = lagFane();
        vi.mocked(window.open).mockReturnValueOnce(nyFane as unknown as Window);
        fetchMock.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ fnr: nySøker, code: fnrCode }) });
        await user.click(lenke);
        await waitFor(() => expect(nyFane.location.replace).toHaveBeenCalledTimes(1));
        expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({ fnr: nySøker });
    });

    it('åpner ikke Modia hvis panelet fjernes mens kallet pågår', async () => {
        const { promise, svar } = ventendeSvar();
        fetchMock.mockReturnValueOnce(promise);
        const user = userEvent.setup();
        const { unmount } = renderPanel();

        await user.click(screen.getByRole('button', { name: /Se dialog i Modia/ }));
        expect(fetchMock).toHaveBeenCalledTimes(1);

        unmount();
        expect(fetchMock.mock.calls[0][1].signal.aborted).toBe(true);
        await svarOgVent(svar);

        expect(fane.location.replace).not.toHaveBeenCalled();
        expect(fane.close).toHaveBeenCalledTimes(1);
    });

    it.each([
        ['feilstatus', () => fetchMock.mockResolvedValue({ ok: false, status: 500, json: async () => ({}) })],
        ['nettverksfeil', () => fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))],
        ['manglende kode', () => fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => ({ fnr }) })],
    ])('viser advarsel med lenke til Modia uten fnr ved %s', async (_beskrivelse, settOppFeil) => {
        settOppFeil();
        const user = userEvent.setup();
        renderPanel();

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: /Se dialog i Modia/ }));

        const dialog = await screen.findByRole('dialog', { name: 'Modia kan vise feil person' });
        const gåTilModia = within(dialog).getByRole('button', { name: 'Gå til Modia' });
        expect(gåTilModia).toHaveAttribute('href', modiaBaseUrl);
        expect(gåTilModia).toHaveAttribute('target', '_blank');
        expect(gåTilModia.getAttribute('href')).not.toContain(fnr);
        expect(within(dialog).getByRole('button', { name: 'Kopier søkers ID' })).toBeInTheDocument();
        expect(fane.location.replace).not.toHaveBeenCalled();
        expect(fane.close).toHaveBeenCalledTimes(1);

        await user.click(within(dialog).getByRole('button', { name: 'Avbryt' }));
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });
});
