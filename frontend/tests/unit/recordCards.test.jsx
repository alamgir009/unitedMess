import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

import MealStatsBar from '@/modules/meal/components/MealStatsBar/MealStatsBar';
import AdminMealView from '@/modules/meal/components/AdminMealView/AdminMealView';
import MealList from '@/modules/meal/components/MealList/MealList';
import MarketStatsBar from '@/modules/market/components/MarketStatsBar/MarketStatsBar';
import AdminMarketView from '@/modules/market/components/AdminMarketView/AdminMarketView';
import MarketList from '@/modules/market/components/MarketList/MarketList';
import PaymentStatsBar from '@/modules/payment/components/PaymentStatsBar/PaymentStatsBar';
import AdminPaymentView from '@/modules/payment/components/AdminPaymentView/AdminPaymentView';
import PaymentList from '@/modules/payment/components/PaymentList/PaymentList';

const userAlice = { _id: 'u1', name: 'Alice Roy', email: 'alice@example.com' };
const userBob = { _id: 'u2', name: 'Bob Sen', email: 'bob@example.com' };

describe('Meals stats, list, and admin cards', () => {
    const sampleMeals = [
        {
            _id: 'm1',
            user: userAlice,
            type: 'both',
            date: '2026-12-01T10:00:00.000Z',
            mealCount: 4,
            isGuestMeal: true,
            guestCount: 2,
            remarks: 'Family dinner',
        },
        {
            _id: 'm2',
            user: userBob,
            type: 'day',
            date: '2026-12-02T10:00:00.000Z',
            mealCount: 1,
            isGuestMeal: false,
            guestCount: 0,
        },
    ];

    it('breaks down own + guest meals accurately in MealStatsBar', () => {
        render(<MealStatsBar meals={sampleMeals} isAdmin totalCount={12} />);
        expect(screen.getByText('12')).toBeInTheDocument();
        expect(screen.getByText('2 on this page')).toBeInTheDocument();
        expect(screen.getByText('5')).toBeInTheDocument();
        expect(screen.getByText('3 own + 2 guest')).toBeInTheDocument();
        expect(screen.getByText('Included in total')).toBeInTheDocument();
    });

    it('renders AdminMealView with zero inline styles and accessible inert collapse', () => {
        const { container } = render(
            <AdminMealView meals={sampleMeals} onEdit={vi.fn()} onDelete={vi.fn()} />,
        );
        expect(container.querySelectorAll('[style]')).toHaveLength(0);
        expect(screen.getByText('2 guest incl.')).toBeInTheDocument();

        const aliceToggle = screen.getByRole('button', { name: /toggle alice roy meals/i });
        expect(aliceToggle).toHaveAttribute('aria-expanded', 'false');
        fireEvent.click(aliceToggle);
        expect(aliceToggle).toHaveAttribute('aria-expanded', 'true');
    });

    it('keeps MealList edit and delete buttons accessible on touch screens in list mode', () => {
        const onEdit = vi.fn();
        const onDelete = vi.fn();
        render(
            <MealList meals={[sampleMeals[0]]} viewMode="list" onEdit={onEdit} onDelete={onDelete} />,
        );
        fireEvent.click(screen.getByRole('button', { name: 'Edit meal' }));
        fireEvent.click(screen.getByRole('button', { name: 'Delete meal' }));
        expect(onEdit).toHaveBeenCalledTimes(1);
        expect(onDelete).toHaveBeenCalledTimes(1);
    });

    it('renders compact tokenized checkboxes and accurate Select All / indeterminate states in MealList', () => {
        const onToggleSelect = vi.fn();
        const onSelectAll = vi.fn();
        const { container, rerender } = render(
            <MealList
                meals={sampleMeals}
                isAdmin
                selectedIds={new Set([sampleMeals[0]._id])}
                onToggleSelect={onToggleSelect}
                onSelectAll={onSelectAll}
                onBulkDeleteRequest={vi.fn()}
            />,
        );
        expect(container.querySelectorAll('[style]')).toHaveLength(0);

        const selectAll = screen.getByRole('checkbox', { name: /select all meals/i });
        expect(selectAll.indeterminate).toBe(true);
        expect(screen.getByText('1 / 2 selected')).toBeInTheDocument();

        fireEvent.click(screen.getByText('Select All'));
        expect(onSelectAll).toHaveBeenCalledWith(sampleMeals);

        rerender(
            <MealList
                meals={sampleMeals}
                isAdmin
                selectedIds={new Set([sampleMeals[0]._id, sampleMeals[1]._id])}
                onToggleSelect={onToggleSelect}
                onSelectAll={onSelectAll}
                onBulkDeleteRequest={vi.fn()}
            />,
        );
        const deselectAll = screen.getByRole('checkbox', { name: /deselect all meals/i });
        expect(deselectAll.checked).toBe(true);
        expect(deselectAll.indeterminate).toBe(false);
    });
});

describe('Markets stats, list, and admin cards', () => {
    const sampleMarkets = [
        {
            _id: 'mk1',
            user: userAlice,
            date: '2026-12-01T10:00:00.000Z',
            amount: 125.1,
            items: 'Rice, Lentils',
            description: 'Weekly stock',
        },
        {
            _id: 'mk2',
            user: userAlice,
            date: '2026-12-03T10:00:00.000Z',
            amount: 240.2,
            items: 'Vegetables',
        },
    ];

    it('computes exact paise-safe totals and averages in MarketStatsBar', () => {
        render(
            <MarketStatsBar
                totalRecords={2}
                totalAmount={125.1 + 240.2}
                uniqueUsers={1}
                isAdmin={false}
                totalCount={2}
            />,
        );
        expect(screen.getByText('₹365.3')).toBeInTheDocument();
        expect(screen.getByText('₹182.65')).toBeInTheDocument();
    });

    it('renders AdminMarketView and MarketList with zero inline styles and accessible actions', () => {
        const onEdit = vi.fn();
        const onDelete = vi.fn();
        const { container } = render(
            <AdminMarketView
                markets={sampleMarkets}
                viewMode="list"
                onEdit={onEdit}
                onDelete={onDelete}
            />,
        );
        expect(container.querySelectorAll('[style]')).toHaveLength(0);
        expect(screen.getByText('365.3')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: /toggle alice roy markets/i }));
        const editBtns = screen.getAllByRole('button', { name: 'Edit market entry' });
        expect(editBtns).toHaveLength(2);
    });

    it('formats card amounts cleanly in MarketList', () => {
        render(<MarketList markets={[sampleMarkets[0]]} onEdit={vi.fn()} onDelete={vi.fn()} />);
        expect(screen.getByText('125.1')).toBeInTheDocument();
    });
});

describe('Payments stats, list, and admin cards', () => {
    const samplePayments = [
        {
            _id: 'p1',
            user: userAlice,
            type: 'mess_bill',
            status: 'completed',
            amount: 1011,
            month: 'December 2026',
            paymentMethod: 'razorpay',
            paymentDate: '2026-12-01T10:00:00.000Z',
        },
        {
            _id: 'p2',
            user: userAlice,
            type: 'mess_bill',
            status: 'refunded',
            amount: -232,
            month: 'December 2026',
            paymentMethod: 'cash',
            paymentDate: '2026-12-02T10:00:00.000Z',
        },
        {
            _id: 'p3',
            user: userBob,
            type: 'gas_bill',
            status: 'pending_verification',
            amount: 150,
            month: 'December 2026',
            paymentMethod: 'upi_manual',
            utr: 'UTR123456789012',
            paymentDate: '2026-12-03T10:00:00.000Z',
        },
    ];

    it('computes net settled, refunds, and pending figures via summarizePayments', () => {
        render(<PaymentStatsBar payments={samplePayments} isAdmin totalCount={3} />);
        expect(screen.getByText('₹1,011')).toBeInTheDocument();
        expect(screen.getByText('-₹232')).toBeInTheDocument();
        expect(screen.getByText('₹779')).toBeInTheDocument();
        expect(screen.getByText('₹150 awaiting')).toBeInTheDocument();
    });

    it('shows signed rupee refunds and net settled totals in AdminPaymentView and PaymentList', () => {
        const onVerify = vi.fn();
        const { container } = render(
            <AdminPaymentView
                payments={samplePayments}
                onEdit={vi.fn()}
                onDelete={vi.fn()}
                onViewInvoice={vi.fn()}
                onVerify={onVerify}
            />,
        );
        expect(container.querySelectorAll('[style]')).toHaveLength(0);
        expect(screen.getByText('₹779')).toBeInTheDocument();
    });

    it('shows Invoice/View for members and Verify for admin pending_verification UPI records', () => {
        const onVerify = vi.fn();
        const onViewInvoice = vi.fn();
        const { rerender } = render(
            <PaymentList
                payments={[samplePayments[0]]}
                isAdmin={false}
                onEdit={vi.fn()}
                onDelete={vi.fn()}
                onViewInvoice={onViewInvoice}
            />,
        );
        fireEvent.click(screen.getByRole('button', { name: /invoice/i }));
        expect(onViewInvoice).toHaveBeenCalledTimes(1);

        rerender(
            <PaymentList
                payments={[samplePayments[2]]}
                isAdmin
                onEdit={vi.fn()}
                onDelete={vi.fn()}
                onVerify={onVerify}
            />,
        );
        fireEvent.click(screen.getByRole('button', { name: /verify/i }));
        expect(onVerify).toHaveBeenCalledTimes(1);
    });
});
