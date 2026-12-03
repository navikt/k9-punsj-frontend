import { getModiaBaseUrl, getModiaUrlWithFnrCode } from 'app/utils/utils';

const settHost = (host: string) => {
    vi.stubGlobal('location', { ...window.location, host });
};

describe('getModiaBaseUrl', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it.each([
        ['localhost:8080', 'https://modiapersonoversikt.intern.dev.nav.no/'],
        ['k9-punsj-frontend.intern.dev.nav.no', 'https://modiapersonoversikt.intern.dev.nav.no/'],
        ['k9-punsj-frontend.intern.nav.no', 'https://modiapersonoversikt.intern.nav.no/'],
    ])('gir Modia-URL uten fnr for %s', (host, forventet) => {
        settHost(host);
        expect(getModiaBaseUrl()).toBe(forventet);
    });

    it('gir null for ukjent host', () => {
        settHost('example.com');
        expect(getModiaBaseUrl()).toBeNull();
    });
});

describe('getModiaUrlWithFnrCode', () => {
    it('legger koden i sokFnrCode', () => {
        expect(
            getModiaUrlWithFnrCode(
                'https://modiapersonoversikt.intern.nav.no/',
                '3f2b8c1e-7d4a-4f6b-9c2d-1a2b3c4d5e6f',
            ),
        ).toBe('https://modiapersonoversikt.intern.nav.no/?sokFnrCode=3f2b8c1e-7d4a-4f6b-9c2d-1a2b3c4d5e6f');
    });

    it('koder spesialtegn i koden', () => {
        const url = new URL(getModiaUrlWithFnrCode('https://modiapersonoversikt.intern.dev.nav.no/', 'a&b=c d'));
        expect(url.origin).toBe('https://modiapersonoversikt.intern.dev.nav.no');
        expect(url.search).toBe('?sokFnrCode=a%26b%3Dc+d');
        expect(url.searchParams.get('sokFnrCode')).toBe('a&b=c d');
    });
});
