import React from 'react';

import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import dayjs from 'dayjs';

import type { ModalContentProps } from 'app/components/calendar/TidsbrukKalender';
import TidsbrukKalenderContainer from 'app/components/calendar/TidsbrukKalenderContainer';
import { renderWithIntl } from '../../testUtils';

const TestModalContent = () => <div>Modal content</div>;
const SelectedDatesModalContent = ({ selectedDates }: ModalContentProps) => (
    <div data-testid="selected-dates">{selectedDates?.map((date) => dayjs(date).format('YYYY-MM-DD')).join(', ')}</div>
);

const clickExpansionCardByText = async (text: string) => {
    const expansionHeading = await screen.findByText(text);
    const expansionCard = expansionHeading.closest('section');
    const expansionButton = expansionCard?.querySelector('button');

    expect(expansionButton).toBeInTheDocument();

    await userEvent.click(expansionButton as HTMLButtonElement);
};

describe('TidsbrukKalenderContainer', () => {
    it('skjuler år-wrapper når det bare finnes ett år med seks eller færre måneder', () => {
        renderWithIntl(
            <TidsbrukKalenderContainer
                gyldigePerioder={[
                    { fom: '2026-01-15', tom: '2026-01-16' },
                    { fom: '2026-02-16', tom: '2026-02-17' },
                ]}
                kalenderdager={[]}
                ModalContent={<TestModalContent />}
                dateContentRenderer={() => () => null}
                slettPeriode={() => undefined}
            />,
        );

        expect(screen.queryByText('Ingen dager registrert i år')).not.toBeInTheDocument();
        expect(screen.getByText('Januar 2026')).toBeInTheDocument();
        expect(screen.getByText('Februar 2026')).toBeInTheDocument();
    });

    it('beholder år-wrapper når periodene spenner over flere år', () => {
        renderWithIntl(
            <TidsbrukKalenderContainer
                gyldigePerioder={[
                    { fom: '2025-12-15', tom: '2025-12-16' },
                    { fom: '2026-01-16', tom: '2026-01-17' },
                ]}
                kalenderdager={[]}
                ModalContent={<TestModalContent />}
                dateContentRenderer={() => () => null}
                slettPeriode={() => undefined}
            />,
        );

        expect(screen.getByText('2026')).toBeInTheDocument();
        expect(screen.getByText('2025')).toBeInTheDocument();
        expect(screen.getAllByText('Ingen dager registrert i år')).toHaveLength(2);
    });

    it('åpner år og måneder automatisk når de har registrerte dager', () => {
        renderWithIntl(
            <TidsbrukKalenderContainer
                gyldigePerioder={[
                    { fom: '2026-01-15', tom: '2026-01-16' },
                    { fom: '2026-02-16', tom: '2026-02-17' },
                ]}
                kalenderdager={[
                    {
                        date: new Date('2026-01-15T00:00:00.000Z'),
                        tid: { timer: '4', minutter: '0' },
                        tidOpprinnelig: { timer: '7', minutter: '30' },
                    },
                ]}
                ModalContent={<TestModalContent />}
                dateContentRenderer={() => () => null}
                slettPeriode={() => undefined}
            />,
        );

        expect(screen.getByText('1 dag registrert')).toBeInTheDocument();
        expect(screen.getByTestId('calendar-grid-date-2026-01-15')).toBeInTheDocument();
        expect(screen.queryByTestId('calendar-grid-date-2026-02-16')).not.toBeInTheDocument();
    });

    it('beholder markerte dager når en annen måned åpnes', async () => {
        renderWithIntl(
            <TidsbrukKalenderContainer
                gyldigePerioder={[
                    { fom: '2026-01-15', tom: '2026-01-16' },
                    { fom: '2026-02-16', tom: '2026-02-17' },
                ]}
                kalenderdager={[]}
                ModalContent={<TestModalContent />}
                dateContentRenderer={() => () => null}
                slettPeriode={() => undefined}
            />,
        );

        await clickExpansionCardByText('Januar 2026');

        fireEvent.click(screen.getByTestId('calendar-grid-date-2026-01-15'));
        expect(screen.getByTestId('calendar-grid-date-2026-01-15')).toHaveClass('calendarGrid__day--selected');
        expect(screen.getByText('Valgte dager: 1')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Registrer tid' })).toBeInTheDocument();
        expect(screen.getByText('Fortsett nederst for å registrere')).toBeInTheDocument();

        await clickExpansionCardByText('Februar 2026');

        expect(screen.getByTestId('calendar-grid-date-2026-01-15')).toHaveClass('calendarGrid__day--selected');

        fireEvent.click(screen.getByTestId('calendar-grid-date-2026-02-16'));

        expect(screen.getByTestId('calendar-grid-date-2026-01-15')).toHaveClass('calendarGrid__day--selected');
        expect(screen.getByTestId('calendar-grid-date-2026-02-16')).toHaveClass('calendarGrid__day--selected');
        expect(screen.getByText('Valgte dager: 2')).toBeInTheDocument();
    });

    it('viser hjelpetekst for sletting når utvalget inneholder en registrert dag', async () => {
        renderWithIntl(
            <TidsbrukKalenderContainer
                gyldigePerioder={[{ fom: '2026-01-15', tom: '2026-01-16' }]}
                kalenderdager={[
                    {
                        date: new Date(2026, 0, 16),
                        tid: { timer: '4', minutter: '0' },
                        tidOpprinnelig: { timer: '7', minutter: '30' },
                    },
                ]}
                ModalContent={<TestModalContent />}
                dateContentRenderer={() => () => null}
                slettPeriode={() => undefined}
            />,
        );

        await userEvent.click(screen.getByTestId('calendar-grid-date-2026-01-15'));
        expect(screen.getByText('Fortsett nederst for å registrere')).toBeInTheDocument();

        await userEvent.click(screen.getByTestId('calendar-grid-date-2026-01-16'));
        expect(screen.getByText('Fortsett nederst for å slette registrert tid')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Slett registrert tid' })).toBeInTheDocument();
        expect(screen.queryByText('Fortsett nederst for å registrere')).not.toBeInTheDocument();
    });

    it('teller hver dag bare én gang ved valg av et område med Shift', async () => {
        const user = userEvent.setup();
        renderWithIntl(
            <TidsbrukKalenderContainer
                gyldigePerioder={[{ fom: '2026-01-15', tom: '2026-01-16' }]}
                kalenderdager={[]}
                ModalContent={<SelectedDatesModalContent />}
                dateContentRenderer={() => () => null}
                slettPeriode={() => undefined}
            />,
        );

        await clickExpansionCardByText('Januar 2026');
        await user.keyboard('{Shift>}');
        await user.click(screen.getByTestId('calendar-grid-date-2026-01-15'));
        await user.click(screen.getByTestId('calendar-grid-date-2026-01-16'));
        await user.keyboard('{/Shift}');

        expect(screen.getByTestId('calendar-grid-date-2026-01-15')).toHaveClass('calendarGrid__day--selected');
        expect(screen.getByTestId('calendar-grid-date-2026-01-16')).toHaveClass('calendarGrid__day--selected');
        expect(screen.getByText('Valgte dager: 2')).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Registrer tid' }));
        expect(screen.getByTestId('selected-dates')).toHaveTextContent(/^2026-01-15, 2026-01-16$/);
    });

    it('beholder andre måneder og utelater helgedager ved valg av område med Shift', async () => {
        const user = userEvent.setup();
        renderWithIntl(
            <TidsbrukKalenderContainer
                gyldigePerioder={[
                    { fom: '2026-01-15', tom: '2026-01-19' },
                    { fom: '2026-02-16', tom: '2026-02-16' },
                ]}
                kalenderdager={[]}
                ModalContent={<SelectedDatesModalContent />}
                dateContentRenderer={() => () => null}
                slettPeriode={() => undefined}
            />,
        );

        await clickExpansionCardByText('Februar 2026');
        await user.click(screen.getByTestId('calendar-grid-date-2026-02-16'));
        await clickExpansionCardByText('Januar 2026');
        await user.keyboard('{Shift>}');
        await user.click(screen.getByTestId('calendar-grid-date-2026-01-15'));
        await user.click(screen.getByTestId('calendar-grid-date-2026-01-19'));
        await user.keyboard('{/Shift}');

        expect(screen.getByText('Valgte dager: 4')).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Registrer tid' }));
        expect(screen.getByTestId('selected-dates')).toHaveTextContent(
            /^2026-02-16, 2026-01-15, 2026-01-16, 2026-01-19$/,
        );
    });

    it('fjerner valgte dager med Escape når alle år er lukket', async () => {
        renderWithIntl(
            <TidsbrukKalenderContainer
                gyldigePerioder={[
                    { fom: '2025-12-15', tom: '2025-12-16' },
                    { fom: '2026-01-15', tom: '2026-01-16' },
                ]}
                kalenderdager={[]}
                ModalContent={<TestModalContent />}
                dateContentRenderer={() => () => null}
                slettPeriode={() => undefined}
            />,
        );

        await clickExpansionCardByText('2026');
        await clickExpansionCardByText('Januar 2026');
        fireEvent.click(screen.getByTestId('calendar-grid-date-2026-01-15'));
        expect(screen.getByText('Valgte dager: 1')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Registrer tid' })).toBeInTheDocument();

        await clickExpansionCardByText('2026');
        expect(screen.getByText('Valgte dager: 1')).toBeInTheDocument();
        await userEvent.keyboard('{Escape}');

        expect(screen.queryByText('Valgte dager: 1')).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Registrer tid' })).not.toBeInTheDocument();

        await clickExpansionCardByText('2026');
        await clickExpansionCardByText('Januar 2026');
        expect(screen.getByTestId('calendar-grid-date-2026-01-15')).not.toHaveClass('calendarGrid__day--selected');
    });

    it('fjerner valgte dager med Escape når en måned er åpen', async () => {
        renderWithIntl(
            <TidsbrukKalenderContainer
                gyldigePerioder={[{ fom: '2026-01-15', tom: '2026-01-16' }]}
                kalenderdager={[]}
                ModalContent={<TestModalContent />}
                dateContentRenderer={() => () => null}
                slettPeriode={() => undefined}
            />,
        );

        await clickExpansionCardByText('Januar 2026');
        fireEvent.click(screen.getByTestId('calendar-grid-date-2026-01-15'));
        expect(screen.getByTestId('calendar-grid-date-2026-01-15')).toHaveClass('calendarGrid__day--selected');

        await userEvent.keyboard('{Escape}');

        expect(screen.getByTestId('calendar-grid-date-2026-01-15')).not.toHaveClass('calendarGrid__day--selected');
        expect(screen.queryByText('Valgte dager: 1')).not.toBeInTheDocument();
    });

    it('lukker registreringsdialogen og fjerner valgte dager med Escape', async () => {
        renderWithIntl(
            <TidsbrukKalenderContainer
                gyldigePerioder={[{ fom: '2026-01-15', tom: '2026-01-16' }]}
                kalenderdager={[]}
                ModalContent={<TestModalContent />}
                dateContentRenderer={() => () => null}
                slettPeriode={() => undefined}
            />,
        );

        await clickExpansionCardByText('Januar 2026');
        fireEvent.click(screen.getByTestId('calendar-grid-date-2026-01-15'));
        await userEvent.click(screen.getByRole('button', { name: 'Registrer tid' }));
        expect(screen.getByRole('dialog', { name: 'Modal' })).toBeInTheDocument();

        await userEvent.keyboard('{Escape}');

        expect(screen.queryByRole('dialog', { name: 'Modal' })).not.toBeInTheDocument();
        expect(screen.queryByText('Valgte dager: 1')).not.toBeInTheDocument();
        expect(screen.getByTestId('calendar-grid-date-2026-01-15')).not.toHaveClass('calendarGrid__day--selected');
    });

    it('åpner den delte modalen fra action bar under kalenderne', async () => {
        renderWithIntl(
            <TidsbrukKalenderContainer
                gyldigePerioder={[
                    { fom: '2026-01-15', tom: '2026-01-16' },
                    { fom: '2026-02-16', tom: '2026-02-17' },
                ]}
                kalenderdager={[]}
                ModalContent={<TestModalContent />}
                dateContentRenderer={() => () => null}
                slettPeriode={() => undefined}
            />,
        );

        await clickExpansionCardByText('Januar 2026');

        fireEvent.click(screen.getByTestId('calendar-grid-date-2026-01-15'));
        await userEvent.click(screen.getByRole('button', { name: 'Registrer tid' }));

        const dialog = screen.getByRole('dialog', { name: 'Modal' });

        expect(dialog).toBeInTheDocument();
        expect(dialog).toHaveClass('journalpost-dialog-popup');
        expect(document.querySelector('.aksel-dialog__backdrop')).not.toBeInTheDocument();
    });
});
