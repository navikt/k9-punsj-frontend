import { expect, test, type Page, type Request, type Response } from '@playwright/test';

import { ApiPath } from '../../src/app/apiConfig';

const JOURNALPOST_ID = '200';
const APPLICATION_ID = '9356c863-ab88-41eb-89ec-3ca8cd555537';
const APPLICANT_ID = '17420373147';
const CHILD_ID = '24420167209';
const TIDLIGERE_JOURNALPOST_ID = '930398';
const APPLICATION_PATH = ApiPath.OMP_AO_SOKNAD_GET.replace('{id}', APPLICATION_ID);
const APPLICATION_ROUTE = `/journalpost/${JOURNALPOST_ID}/omsorgspenger-alene-om-omsorgen/skjema/${APPLICATION_ID}/`;

type OMPAOFormDto = {
    soeknadId: string;
    soekerId: string;
    mottattDato: string;
    klokkeslett: string;
    journalposter: string[];
    barn: { norskIdent: string; foedselsdato: string | null };
    periode: { fom: string };
    metadata: { signatur: string };
    harInfoSomIkkeKanPunsjes: boolean;
    harMedisinskeOpplysninger: boolean;
};

type SaveGate = {
    holdNextUpdate: boolean;
    updateStarted: boolean;
    releaseUpdate?: () => void;
    failDate?: string;
};

type OmpaoTestWindow = Window & {
    __ompaoSaveGate?: SaveGate;
    __ompaoDraftVedInnsending?: OMPAOFormDto;
    __ompaoSavedDraft?: () => OMPAOFormDto;
};

const INITIAL_APPLICATION: OMPAOFormDto = {
    soeknadId: APPLICATION_ID,
    soekerId: APPLICANT_ID,
    mottattDato: '2020-10-12',
    klokkeslett: '12:53',
    journalposter: [JOURNALPOST_ID],
    barn: { norskIdent: CHILD_ID, foedselsdato: null },
    periode: { fom: '' },
    metadata: { signatur: '' },
    harInfoSomIkkeKanPunsjes: false,
    harMedisinskeOpplysninger: false,
};

const isResponse = (response: Response, method: string, path: string) =>
    response.request().method() === method && new URL(response.url()).pathname === path;

const isRequest = (request: Request, method: string, path: string) =>
    request.method() === method && new URL(request.url()).pathname === path;

const expectApplicantIdHeader = async (request: Request) => {
    const headers = await request.allHeaders();
    expect(headers['x-nav-norskident']).toBe(APPLICANT_ID);
    expect(headers['x-nav-norskident']).not.toBe(APPLICATION_ID);
};

const expectFormPayload = (
    payload: unknown,
    editedDate: string,
    journalposter = [JOURNALPOST_ID],
    harMedisinskeOpplysninger = false,
) => {
    expect(payload).toMatchObject({
        soeknadId: APPLICATION_ID,
        soekerId: APPLICANT_ID,
        mottattDato: '2020-10-12',
        klokkeslett: '12:53',
        journalposter,
        barn: { norskIdent: CHILD_ID },
        periode: { fom: editedDate },
        metadata: { signatur: 'ikkeRelevant' },
        harInfoSomIkkeKanPunsjes: false,
        harMedisinskeOpplysninger,
    });
    expect(payload).not.toHaveProperty('norskIdent');
};

const expectReceipt = (receipt: unknown, editedDate: string, journalposter = [JOURNALPOST_ID]) => {
    expect(receipt).toMatchObject({
        søknadId: APPLICATION_ID,
        mottattDato: '2020-10-12T10:53:00.000Z',
        søker: { norskIdentitetsnummer: APPLICANT_ID },
        ytelse: {
            type: 'OMP_UTV_AO',
            barn: { norskIdentitetsnummer: CHILD_ID },
            periode: `${editedDate}/..`,
        },
        journalposter: journalposter.map((journalpostId) => ({
            journalpostId,
            inneholderInformasjonSomIkkeKanPunsjes: false,
            inneholderMedisinskeOpplysninger: false,
        })),
    });
    expect((receipt as { journalposter: unknown[] }).journalposter).toHaveLength(journalposter.length);
};

const validDate = () => {
    const year = new Date().getFullYear() - 1;
    return {
        input: `01.10.${year}`,
        iso: `${year}-10-01`,
    };
};

async function openApplication(page: Page, application: OMPAOFormDto = INITIAL_APPLICATION) {
    const responsePromise = page.waitForResponse((response) =>
        isResponse(response, 'GET', APPLICATION_PATH),
    );
    await page.goto(APPLICATION_ROUTE);
    const response = await responsePromise;

    expect(response.status()).toBe(200);
    expect(response.fromServiceWorker()).toBe(true);
    expect(await response.json()).toMatchObject({
        soeknadId: APPLICATION_ID,
        soekerId: APPLICANT_ID,
        mottattDato: '2020-10-12',
        klokkeslett: '12:53',
        journalposter: application.journalposter,
        barn: { norskIdent: CHILD_ID },
        periode: { fom: null },
        metadata: { signatur: '' },
        harInfoSomIkkeKanPunsjes: false,
        harMedisinskeOpplysninger: false,
    });
}

// Installeres før navigasjon slik at den første GET-en returnerer en søknad som bare har en tidligere journalpost.
async function installResumedGetHandler(page: Page, application: OMPAOFormDto) {
    await page.addInitScript(
        ({ applicationPath, resumedApplication }) => {
            Object.defineProperty(window, 'msw', {
                configurable: true,
                set(msw: NonNullable<Window['msw']>) {
                    Object.defineProperty(window, 'msw', { configurable: true, value: msw, writable: true });
                    msw.worker.use(msw.http.get(applicationPath, () => msw.HttpResponse.json(resumedApplication)));
                },
            });
        },
        { applicationPath: APPLICATION_PATH, resumedApplication: application },
    );
}

test('går tilbake til start når OMPAO-søknaden ikke finnes', async ({ page }) => {
    const mutations: Request[] = [];
    page.on('request', (request) => {
        if (
            isRequest(request, 'POST', ApiPath.OMP_AO_SOKNAD_CREATE) ||
            isRequest(request, 'PUT', ApiPath.OMP_AO_SOKNAD_UPDATE) ||
            isRequest(request, 'POST', ApiPath.OMP_AO_SOKNAD_VALIDER) ||
            isRequest(request, 'POST', ApiPath.OMP_AO_SOKNAD_SUBMIT)
        ) {
            mutations.push(request);
        }
    });

    await page.addInitScript((applicationPath) => {
        Object.defineProperty(window, 'msw', {
            configurable: true,
            set(msw: NonNullable<Window['msw']>) {
                Object.defineProperty(window, 'msw', { configurable: true, value: msw, writable: true });
                msw.worker.use(msw.http.get(applicationPath, () => new msw.HttpResponse(null, { status: 404 })));
            },
        });
    }, APPLICATION_PATH);

    const applicationResponsePromise = page.waitForResponse((response) =>
        isResponse(response, 'GET', APPLICATION_PATH),
    );
    await page.goto(APPLICATION_ROUTE);
    const applicationResponse = await applicationResponsePromise;
    expect(applicationResponse.status()).toBe(404);
    expect(applicationResponse.fromServiceWorker()).toBe(true);

    await expect(page.getByText(`Kunne ikke finne mappe med id ${APPLICATION_ID}.`, { exact: true })).toBeVisible({
        timeout: 15_000,
    });
    const returnButton = page.getByRole('button', { name: 'Tilbake til start' });
    await expect(returnButton).toBeVisible();
    await expect(page.getByLabel('Søker er alene om omsorgen fra og med')).toHaveCount(0);
    expect(mutations).toHaveLength(0);

    await returnButton.click();
    await expect(page).toHaveURL((url) => url.pathname === '/');
    await expect(page.getByRole('textbox', { name: 'Journalpost-ID' })).toBeVisible();
    expect(mutations).toHaveLength(0);
});

async function installMutationHandlers(
    page: Page,
    validationError = false,
    startingApplication: OMPAOFormDto = INITIAL_APPLICATION,
    failFirstSubmit = false,
) {
    await page.evaluate(
        ({
            updatePath,
            validationPath,
            submitPath,
            applicationId,
            initialApplication,
            shouldReturnValidationError,
            shouldFailFirstSubmit,
        }) => {
            const msw = window.msw;
            if (!msw) throw new Error('MSW-testarbeideren er ikke tilgjengelig.');

            let savedApplication = initialApplication;
            let submitAttempts = 0;
            const gate: SaveGate = { holdNextUpdate: false, updateStarted: false };
            (window as OmpaoTestWindow).__ompaoSaveGate = gate;
            (window as OmpaoTestWindow).__ompaoSavedDraft = () => savedApplication;

            const receiptFor = (application: OMPAOFormDto) => ({
                søknadId: application.soeknadId,
                versjon: '1.0.0',
                mottattDato: `${application.mottattDato}T10:53:00.000Z`,
                søker: { norskIdentitetsnummer: application.soekerId },
                ytelse: {
                    type: 'OMP_UTV_AO',
                    barn: {
                        norskIdentitetsnummer: application.barn.norskIdent,
                        foedselsdato: application.barn.foedselsdato ?? '',
                    },
                    periode: `${application.periode.fom}/..`,
                },
                språk: 'nb',
                journalposter: application.journalposter.map((journalpostId) => ({
                    journalpostId,
                    inneholderInformasjonSomIkkeKanPunsjes: application.harInfoSomIkkeKanPunsjes,
                    inneholderMedisinskeOpplysninger: application.harMedisinskeOpplysninger,
                })),
                begrunnelseForInnsending: { tekst: null },
            });

            msw.worker.use(
                msw.http.put(updatePath, async ({ request }) => {
                    const application = (await request.json()) as OMPAOFormDto;
                    if (gate.holdNextUpdate) {
                        gate.holdNextUpdate = false;
                        gate.updateStarted = true;
                        await new Promise<void>((resolve) => {
                            gate.releaseUpdate = resolve;
                        });
                    }
                    if (
                        gate.failDate &&
                        application.soeknadId === applicationId &&
                        application.periode.fom === gate.failDate
                    ) {
                        gate.failDate = undefined;
                        return msw.HttpResponse.json({ feil: 'Syntetisk lagringsfeil' }, { status: 500 });
                    }
                    savedApplication = application;
                    return msw.HttpResponse.json(savedApplication, { status: 200 });
                }),
                msw.http.post(validationPath, async ({ request }) => {
                    const application = (await request.json()) as OMPAOFormDto;
                    if (shouldReturnValidationError) {
                        return msw.HttpResponse.json(
                            {
                                feil: [
                                    {
                                        felt: 'feil',
                                        feilkode: 'generiskFeil',
                                        feilmelding:
                                            'Hei, det har oppstått en helt generisk feil. Med vennlig hilsen backend',
                                    },
                                ],
                                søknadIdDto: applicationId,
                            },
                            { status: 400 },
                        );
                    }
                    return msw.HttpResponse.json(receiptFor(application), { status: 202 });
                }),
                msw.http.post(submitPath, () => {
                    (window as OmpaoTestWindow).__ompaoDraftVedInnsending = savedApplication;
                    submitAttempts += 1;
                    if (shouldFailFirstSubmit && submitAttempts === 1) {
                        return msw.HttpResponse.text('Syntetisk feil ved innsending', { status: 500 });
                    }
                    return msw.HttpResponse.json(receiptFor(savedApplication), { status: 202 });
                }),
            );
        },
        {
            updatePath: ApiPath.OMP_AO_SOKNAD_UPDATE,
            validationPath: ApiPath.OMP_AO_SOKNAD_VALIDER,
            submitPath: ApiPath.OMP_AO_SOKNAD_SUBMIT,
            applicationId: APPLICATION_ID,
            initialApplication: startingApplication,
            shouldReturnValidationError: validationError,
            shouldFailFirstSubmit: failFirstSubmit,
        },
    );
}

test('beholder OMPAO-endringen ved lagringsfeil og lagrer begge endringene ved neste endring', async ({ page }) => {
    const date = validDate();
    const postRequests: Request[] = [];
    page.on('request', (request) => {
        if (
            isRequest(request, 'POST', ApiPath.OMP_AO_SOKNAD_VALIDER) ||
            isRequest(request, 'POST', ApiPath.OMP_AO_SOKNAD_SUBMIT)
        ) {
            postRequests.push(request);
        }
    });

    await openApplication(page);
    await installMutationHandlers(page);

    const signature = page.getByRole('radio', { name: 'Ikke relevant' });
    const dateInput = page.getByLabel('Søker er alene om omsorgen fra og med');
    const medicalInformation = page.getByRole('checkbox', { name: 'Dokumentet inneholder medisinske opplysninger' });
    const error = page.getByText('Det oppsto en feil under lagring av endringer.', { exact: true });
    const readSavedDraft = () =>
        page.evaluate(() => {
            const read = (window as OmpaoTestWindow).__ompaoSavedDraft;
            if (!read) throw new Error('Lagret utkast er ikke tilgjengelig.');
            return read();
        });

    const baselineSavePromise = page.waitForResponse(
        (response) =>
            isResponse(response, 'PUT', ApiPath.OMP_AO_SOKNAD_UPDATE) &&
            response.request().postDataJSON().metadata?.signatur === 'ikkeRelevant',
    );
    await signature.check();
    const baselineSave = await baselineSavePromise;
    expect(baselineSave.status()).toBe(200);
    expect(baselineSave.fromServiceWorker()).toBe(true);
    const baselinePayload = baselineSave.request().postDataJSON();
    expectFormPayload(baselinePayload, '');
    const baselineDraft = await baselineSave.json();
    expect(baselineDraft).toEqual(baselinePayload);
    expect(await readSavedDraft()).toEqual(baselineDraft);

    const failedSavePromise = page.waitForResponse(
        (response) =>
            isResponse(response, 'PUT', ApiPath.OMP_AO_SOKNAD_UPDATE) &&
            response.request().postDataJSON().soeknadId === APPLICATION_ID &&
            response.request().postDataJSON().periode?.fom === date.iso,
    );
    await page.evaluate((failedDate) => {
        const gate = (window as OmpaoTestWindow).__ompaoSaveGate;
        if (!gate) throw new Error('Lagringsporten er ikke tilgjengelig.');
        gate.failDate = failedDate;
    }, date.iso);
    await dateInput.fill(date.input);
    await dateInput.press('Tab');

    const failedSave = await failedSavePromise;
    expect(failedSave.status()).toBe(500);
    expect(failedSave.fromServiceWorker()).toBe(true);
    expect(failedSave.request().method()).toBe('PUT');
    expect(new URL(failedSave.url()).pathname).toBe(ApiPath.OMP_AO_SOKNAD_UPDATE);
    expectFormPayload(failedSave.request().postDataJSON(), date.iso);
    await expect(error).toBeVisible();
    await expect(dateInput).toHaveValue(date.input);
    await expect(signature).toBeChecked();
    await expect(page.getByText(APPLICANT_ID, { exact: true })).toBeVisible();
    await expect(page.getByText(CHILD_ID, { exact: true })).toBeVisible();
    expect(await readSavedDraft()).toEqual(baselineDraft);

    const recoveredSavePromise = page.waitForResponse(
        (response) =>
            isResponse(response, 'PUT', ApiPath.OMP_AO_SOKNAD_UPDATE) &&
            response.request().postDataJSON().soeknadId === APPLICATION_ID &&
            response.request().postDataJSON().harMedisinskeOpplysninger === true,
    );
    await medicalInformation.check();
    const recoveredSave = await recoveredSavePromise;
    expect(recoveredSave.status()).toBe(200);
    expect(recoveredSave.fromServiceWorker()).toBe(true);
    expect(recoveredSave.request().method()).toBe('PUT');
    expect(new URL(recoveredSave.url()).pathname).toBe(ApiPath.OMP_AO_SOKNAD_UPDATE);
    const recoveredPayload = recoveredSave.request().postDataJSON();
    expectFormPayload(recoveredPayload, date.iso, [JOURNALPOST_ID], true);
    expect(await recoveredSave.json()).toEqual(recoveredPayload);
    expect(await readSavedDraft()).toEqual(recoveredPayload);
    await expect(dateInput).toHaveValue(date.input);
    await expect(medicalInformation).toBeChecked();
    await expect(error).toHaveCount(0);
    expect(postRequests).toEqual([]);
});

test('sender inn OMPAO-søknaden og viser kvitteringen', async ({ page }) => {
    const date = validDate();
    // Samme startpunkt som standard-GET (periode.fom er null), men med bare den tidligere journalposten.
    const resumedApplication = {
        ...INITIAL_APPLICATION,
        journalposter: [TIDLIGERE_JOURNALPOST_ID],
        periode: { fom: null },
    } as unknown as OMPAOFormDto;
    const journalposter = [TIDLIGERE_JOURNALPOST_ID, JOURNALPOST_ID];
    const submitBodies: Record<string, unknown>[] = [];
    let confirming = false;
    let eventOrder = 0;
    let finalSaveResponseOrder = 0;
    let submitRequestOrder = 0;

    page.on('request', (request) => {
        if (isRequest(request, 'POST', ApiPath.OMP_AO_SOKNAD_SUBMIT)) {
            submitBodies.push(request.postDataJSON());
            submitRequestOrder = ++eventOrder;
        }
    });
    page.on('response', (response) => {
        if (
            confirming &&
            isResponse(response, 'PUT', ApiPath.OMP_AO_SOKNAD_UPDATE) &&
            response.request().postDataJSON().periode?.fom === date.iso
        ) {
            finalSaveResponseOrder = ++eventOrder;
            confirming = false;
        }
    });

    await installResumedGetHandler(page, resumedApplication);
    await openApplication(page, resumedApplication);
    await installMutationHandlers(page, false, resumedApplication);

    const dateInput = page.getByLabel('Søker er alene om omsorgen fra og med');
    const editedSavePromise = page.waitForResponse(
        (response) =>
            isResponse(response, 'PUT', ApiPath.OMP_AO_SOKNAD_UPDATE) &&
            response.request().postDataJSON().periode?.fom === date.iso,
    );
    await page.getByRole('radio', { name: 'Ikke relevant' }).check();
    await dateInput.fill(date.input);
    await dateInput.press('Tab');

    const editedSave = await editedSavePromise;
    expect(editedSave.status()).toBe(200);
    expect(editedSave.fromServiceWorker()).toBe(true);
    expectFormPayload(editedSave.request().postDataJSON(), date.iso, journalposter);
    expect(await editedSave.json()).toMatchObject({ periode: { fom: date.iso } });

    const previewValidationPromise = page.waitForResponse((response) =>
        isResponse(response, 'POST', ApiPath.OMP_AO_SOKNAD_VALIDER),
    );
    await page.getByRole('button', { name: 'Send inn', exact: true }).click();
    const previewValidation = await previewValidationPromise;
    expect(previewValidation.status()).toBe(202);
    expect(previewValidation.fromServiceWorker()).toBe(true);
    expectFormPayload(previewValidation.request().postDataJSON(), date.iso, journalposter);
    await expectApplicantIdHeader(previewValidation.request());
    expectReceipt(await previewValidation.json(), date.iso, journalposter);

    const preview = page.getByTestId('validertOMPAOSoknadModal');
    await expect(preview).toBeVisible();
    await expect(preview).toContainText(CHILD_ID);
    await expect(preview).toContainText(date.input);
    expect(submitBodies).toHaveLength(0);
    await page.getByRole('button', { name: 'Videre', exact: true }).click();

    const confirmation = page.getByTestId('erdusikkermodal');
    await expect(confirmation).toBeVisible();
    expect(submitBodies).toHaveLength(0);
    const finalValidationPromise = page.waitForResponse((response) =>
        isResponse(response, 'POST', ApiPath.OMP_AO_SOKNAD_VALIDER),
    );
    const finalSaveRequestPromise = page.waitForRequest(
        (request) =>
            isRequest(request, 'PUT', ApiPath.OMP_AO_SOKNAD_UPDATE) &&
            request.postDataJSON().periode?.fom === date.iso,
    );
    const finalSaveResponsePromise = page.waitForResponse(
        (response) =>
            isResponse(response, 'PUT', ApiPath.OMP_AO_SOKNAD_UPDATE) &&
            response.request().postDataJSON().periode?.fom === date.iso,
    );
    const submitResponsePromise = page.waitForResponse((response) =>
        isResponse(response, 'POST', ApiPath.OMP_AO_SOKNAD_SUBMIT),
    );

    await page.evaluate(() => {
        const gate = (window as OmpaoTestWindow).__ompaoSaveGate;
        if (!gate) throw new Error('Lagringsporten er ikke tilgjengelig.');
        gate.holdNextUpdate = true;
    });
    confirming = true;
    await confirmation.getByRole('button', { name: 'Send inn', exact: true }).click();

    const finalValidation = await finalValidationPromise;
    expect(finalValidation.status()).toBe(202);
    expectFormPayload(finalValidation.request().postDataJSON(), date.iso, journalposter);
    await expectApplicantIdHeader(finalValidation.request());
    await expect(page.getByTestId('validertOMPAOSoknadModal')).toHaveCount(0);
    const finalSaveRequest = await finalSaveRequestPromise;
    expectFormPayload(finalSaveRequest.postDataJSON(), date.iso, journalposter);

    await page.waitForFunction(() => (window as OmpaoTestWindow).__ompaoSaveGate?.updateStarted);
    expect(submitBodies).toHaveLength(0);

    await page.evaluate(() => {
        const gate = (window as OmpaoTestWindow).__ompaoSaveGate;
        if (!gate?.releaseUpdate) throw new Error('Den pågående lagringen kan ikke frigis.');
        gate.releaseUpdate();
    });

    const finalSave = await finalSaveResponsePromise;
    expect(finalSave.status()).toBe(200);
    expect(finalSave.fromServiceWorker()).toBe(true);
    expectFormPayload(finalSave.request().postDataJSON(), date.iso, journalposter);
    const submission = await submitResponsePromise;
    expect(submission.status()).toBe(202);
    expect(submission.fromServiceWorker()).toBe(true);
    expect(submission.request().postDataJSON()).toEqual({
        norskIdent: APPLICANT_ID,
        soeknadId: APPLICATION_ID,
    });
    expect(await submission.request().allHeaders()).toMatchObject({
        'x-nav-norskident': APPLICANT_ID,
    });
    expectReceipt(await submission.json(), date.iso, journalposter);
    expect(
        await page.evaluate(() => (window as OmpaoTestWindow).__ompaoDraftVedInnsending?.journalposter),
    ).toEqual(journalposter);
    expect(submitBodies).toEqual([{ norskIdent: APPLICANT_ID, soeknadId: APPLICATION_ID }]);
    expect(finalSaveResponseOrder).toBeGreaterThan(0);
    expect(submitRequestOrder).toBeGreaterThan(finalSaveResponseOrder);

    await expect(
        page.getByText(
            'Opplysningene er sendt til behandling. Vær oppmerksom på at det kan ta litt tid før opplysningene er synlige på behandlingen i K9-sak.',
        ),
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Tilbake til LOS' })).toBeVisible();
    await expect(page.getByText(`Alene om omsorgen fra og med: ${date.input}`)).toBeVisible();
    await expect(page.getByText(`Barnets identitetsnummer: ${CHILD_ID}`)).toBeVisible();
});

test('sender inn OMPAO-søknaden på nytt etter midlertidig sendefeil', async ({ page }) => {
    const date = validDate();
    const submitRequests: Request[] = [];
    const submitRequestOrders: number[] = [];
    const finalSaveResponseOrders: number[] = [];
    const finalSaveRequests = new Set<Request>();
    let eventOrder = 0;
    let confirming = false;

    page.on('request', (request) => {
        if (
            confirming &&
            isRequest(request, 'PUT', ApiPath.OMP_AO_SOKNAD_UPDATE) &&
            request.postDataJSON().periode?.fom === date.iso
        ) {
            finalSaveRequests.add(request);
        }
        if (isRequest(request, 'POST', ApiPath.OMP_AO_SOKNAD_SUBMIT)) {
            submitRequests.push(request);
            submitRequestOrders.push(++eventOrder);
        }
    });
    page.on('response', (response) => {
        if (confirming && finalSaveRequests.has(response.request())) {
            finalSaveResponseOrders.push(++eventOrder);
            confirming = false;
        }
    });

    await openApplication(page);
    await installMutationHandlers(page, false, INITIAL_APPLICATION, true);

    const dateInput = page.getByLabel('Søker er alene om omsorgen fra og med');
    const editedSavePromise = page.waitForResponse(
        (response) =>
            isResponse(response, 'PUT', ApiPath.OMP_AO_SOKNAD_UPDATE) &&
            response.request().postDataJSON().periode?.fom === date.iso,
    );
    await page.getByRole('radio', { name: 'Ikke relevant' }).check();
    await dateInput.fill(date.input);
    await dateInput.press('Tab');
    const editedSave = await editedSavePromise;
    expect(editedSave.status()).toBe(200);
    expect(editedSave.fromServiceWorker()).toBe(true);
    expectFormPayload(editedSave.request().postDataJSON(), date.iso);

    const previewValidationPromise = page.waitForResponse((response) =>
        isResponse(response, 'POST', ApiPath.OMP_AO_SOKNAD_VALIDER),
    );
    await page.getByRole('button', { name: 'Send inn', exact: true }).click();
    const previewValidation = await previewValidationPromise;
    expect(previewValidation.status()).toBe(202);
    expect(previewValidation.fromServiceWorker()).toBe(true);
    expectFormPayload(previewValidation.request().postDataJSON(), date.iso);
    await expectApplicantIdHeader(previewValidation.request());
    expectReceipt(await previewValidation.json(), date.iso);
    const preview = page.getByTestId('validertOMPAOSoknadModal');
    await expect(preview).toBeVisible();
    await expect(preview).toContainText(CHILD_ID);
    await expect(preview).toContainText(date.input);
    await page.getByRole('button', { name: 'Videre', exact: true }).click();

    const confirmation = page.getByTestId('erdusikkermodal');
    await expect(confirmation).toBeVisible();
    expect(submitRequests).toHaveLength(0);
    const firstSavePromise = page.waitForResponse(
        (response) =>
            isResponse(response, 'PUT', ApiPath.OMP_AO_SOKNAD_UPDATE) &&
            finalSaveRequests.has(response.request()),
    );
    const failedSubmitPromise = page.waitForResponse((response) =>
        isResponse(response, 'POST', ApiPath.OMP_AO_SOKNAD_SUBMIT),
    );
    await page.evaluate(() => {
        const gate = (window as OmpaoTestWindow).__ompaoSaveGate;
        if (!gate) throw new Error('Lagringsporten er ikke tilgjengelig.');
        gate.holdNextUpdate = true;
    });
    confirming = true;
    await confirmation.getByRole('button', { name: 'Send inn', exact: true }).click();
    await page.waitForFunction(() => (window as OmpaoTestWindow).__ompaoSaveGate?.updateStarted);
    expect(submitRequests).toHaveLength(0);
    await page.evaluate(() => {
        const gate = (window as OmpaoTestWindow).__ompaoSaveGate;
        if (!gate?.releaseUpdate) throw new Error('Den pågående lagringen kan ikke frigis.');
        gate.releaseUpdate();
    });
    const [firstSave, failedSubmit] = await Promise.all([firstSavePromise, failedSubmitPromise]);
    expect(firstSave.status()).toBe(200);
    expect(firstSave.fromServiceWorker()).toBe(true);
    expectFormPayload(firstSave.request().postDataJSON(), date.iso);
    expect(failedSubmit.status()).toBe(500);
    expect(failedSubmit.fromServiceWorker()).toBe(true);
    expect(await failedSubmit.text()).toBe('Syntetisk feil ved innsending');
    expect(failedSubmit.request().method()).toBe('POST');
    expect(new URL(failedSubmit.url()).pathname).toBe(ApiPath.OMP_AO_SOKNAD_SUBMIT);
    expect(failedSubmit.request().postDataJSON()).toEqual({ norskIdent: APPLICANT_ID, soeknadId: APPLICATION_ID });
    expect(await failedSubmit.request().allHeaders()).toMatchObject({ 'x-nav-norskident': APPLICANT_ID });

    await expect(
        page.getByText('Det oppsto en feil under innsending av søknad. Prøv igjen senere.', { exact: true }),
    ).toBeVisible();
    await expect(confirmation).toHaveCount(0);
    await expect(preview).toHaveCount(0);
    await expect(dateInput).toHaveValue(date.input);
    await expect(page.getByRole('radio', { name: 'Ikke relevant' })).toBeChecked();
    await expect(page.getByText(APPLICANT_ID, { exact: true })).toBeVisible();
    await expect(page.getByText(CHILD_ID, { exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Oppsummering' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Tilbake til LOS' })).toHaveCount(0);
    await expect(page.getByText('Opplysningene er sendt til behandling.', { exact: false })).toHaveCount(0);
    expect(submitRequests).toHaveLength(1);

    const retryPreviewPromise = page.waitForResponse((response) =>
        isResponse(response, 'POST', ApiPath.OMP_AO_SOKNAD_VALIDER),
    );
    await page.getByRole('button', { name: 'Send inn', exact: true }).click();
    const retryPreview = await retryPreviewPromise;
    expect(retryPreview.status()).toBe(202);
    expect(retryPreview.fromServiceWorker()).toBe(true);
    expectFormPayload(retryPreview.request().postDataJSON(), date.iso);
    await expectApplicantIdHeader(retryPreview.request());
    await expect(preview).toBeVisible();
    await expect(preview).toContainText(date.input);
    await page.getByRole('button', { name: 'Videre', exact: true }).click();
    await expect(confirmation).toBeVisible();
    expect(submitRequests).toHaveLength(1);

    const retrySavePromise = page.waitForResponse(
        (response) =>
            isResponse(response, 'PUT', ApiPath.OMP_AO_SOKNAD_UPDATE) &&
            finalSaveRequests.has(response.request()),
    );
    const recoveredSubmitPromise = page.waitForResponse((response) =>
        isResponse(response, 'POST', ApiPath.OMP_AO_SOKNAD_SUBMIT),
    );
    await page.evaluate(() => {
        const gate = (window as OmpaoTestWindow).__ompaoSaveGate;
        if (!gate) throw new Error('Lagringsporten er ikke tilgjengelig.');
        gate.updateStarted = false;
        gate.holdNextUpdate = true;
    });
    confirming = true;
    await confirmation.getByRole('button', { name: 'Send inn', exact: true }).click();
    await page.waitForFunction(() => (window as OmpaoTestWindow).__ompaoSaveGate?.updateStarted);
    expect(submitRequests).toHaveLength(1);
    await page.evaluate(() => {
        const gate = (window as OmpaoTestWindow).__ompaoSaveGate;
        if (!gate?.releaseUpdate) throw new Error('Den pågående lagringen kan ikke frigis.');
        gate.releaseUpdate();
    });
    const [retrySave, recoveredSubmit] = await Promise.all([retrySavePromise, recoveredSubmitPromise]);
    expect(retrySave.status()).toBe(200);
    expect(retrySave.fromServiceWorker()).toBe(true);
    expectFormPayload(retrySave.request().postDataJSON(), date.iso);
    expect(recoveredSubmit.status()).toBe(202);
    expect(recoveredSubmit.fromServiceWorker()).toBe(true);
    expect(recoveredSubmit.request().method()).toBe('POST');
    expect(new URL(recoveredSubmit.url()).pathname).toBe(ApiPath.OMP_AO_SOKNAD_SUBMIT);
    expect(recoveredSubmit.request().postDataJSON()).toEqual(failedSubmit.request().postDataJSON());
    expect(await recoveredSubmit.request().allHeaders()).toMatchObject({ 'x-nav-norskident': APPLICANT_ID });
    expectReceipt(await recoveredSubmit.json(), date.iso);
    expectFormPayload(await page.evaluate(() => (window as OmpaoTestWindow).__ompaoDraftVedInnsending), date.iso);
    expect(submitRequests).toHaveLength(2);
    expect(finalSaveResponseOrders).toHaveLength(2);
    expect(submitRequestOrders).toHaveLength(2);
    expect(submitRequestOrders[0]).toBeGreaterThan(finalSaveResponseOrders[0]);
    expect(submitRequestOrders[1]).toBeGreaterThan(finalSaveResponseOrders[1]);

    await expect(
        page.getByText(
            'Opplysningene er sendt til behandling. Vær oppmerksom på at det kan ta litt tid før opplysningene er synlige på behandlingen i K9-sak.',
        ),
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Tilbake til LOS' })).toBeVisible();
    await expect(page.getByText(`Alene om omsorgen fra og med: ${date.input}`)).toBeVisible();
    await expect(page.getByText(`Barnets identitetsnummer: ${CHILD_ID}`)).toBeVisible();
    expect(submitRequests).toHaveLength(2);
});

test('viser klientfeil når signatur og startdato mangler', async ({ page }) => {
    const submitRequests: Request[] = [];
    page.on('request', (request) => {
        if (isRequest(request, 'POST', ApiPath.OMP_AO_SOKNAD_SUBMIT)) submitRequests.push(request);
    });

    await openApplication(page);
    await installMutationHandlers(page);

    const validationResponsePromise = page.waitForResponse((response) =>
        isResponse(response, 'POST', ApiPath.OMP_AO_SOKNAD_VALIDER),
    );
    await page.getByRole('button', { name: 'Send inn', exact: true }).click();
    const validationResponse = await validationResponsePromise;
    expect(validationResponse.status()).toBe(202);
    await expectApplicantIdHeader(validationResponse.request());

    await expect(
        page.getByText('Du må fikse disse feilene før du kan sende inn punsjemeldingen.'),
    ).toBeVisible();
    const errorSummary = page.getByRole('list');
    await expect(errorSummary.getByText('Signatur er et påkrevd felt.')).toBeVisible();
    await expect(errorSummary.getByText(/Søker er alene om omsorgen fra og med/)).toBeVisible();
    await expect(page.getByTestId('validertOMPAOSoknadModal')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Videre', exact: true })).toHaveCount(0);
    await expect(page.getByTestId('erdusikkermodal')).toHaveCount(0);
    expect(submitRequests).toHaveLength(0);
});

test('viser backendfeil uten å åpne preview eller sende inn', async ({ page }) => {
    const date = validDate();
    const submitRequests: Request[] = [];
    page.on('request', (request) => {
        if (isRequest(request, 'POST', ApiPath.OMP_AO_SOKNAD_SUBMIT)) submitRequests.push(request);
    });

    await openApplication(page);
    await installMutationHandlers(page, true);

    await page.getByRole('radio', { name: 'Ikke relevant' }).check();
    const dateInput = page.getByLabel('Søker er alene om omsorgen fra og med');
    await dateInput.fill(date.input);
    await dateInput.press('Tab');

    const validationResponsePromise = page.waitForResponse((response) =>
        isResponse(response, 'POST', ApiPath.OMP_AO_SOKNAD_VALIDER),
    );
    await page.getByRole('button', { name: 'Send inn', exact: true }).click();
    const validationResponse = await validationResponsePromise;
    expect(validationResponse.status()).toBe(400);
    expect(validationResponse.fromServiceWorker()).toBe(true);
    expectFormPayload(validationResponse.request().postDataJSON(), date.iso);
    await expectApplicantIdHeader(validationResponse.request());
    expect(await validationResponse.json()).toMatchObject({
        feil: [
            {
                felt: 'feil',
                feilkode: 'generiskFeil',
                feilmelding: 'Hei, det har oppstått en helt generisk feil. Med vennlig hilsen backend',
            },
        ],
    });

    await expect(
        page.getByText('feil: Hei, det har oppstått en helt generisk feil. Med vennlig hilsen backend'),
    ).toBeVisible();
    await expect(page.getByTestId('validertOMPAOSoknadModal')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Videre', exact: true })).toHaveCount(0);
    await expect(page.getByTestId('erdusikkermodal')).toHaveCount(0);
    expect(submitRequests).toHaveLength(0);
});
