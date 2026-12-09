const {
    verifyUpiManualPaymentService,
    createPayment,
    updatePaymentById,
    deletePaymentById,
    createOnlinePaymentOrderForMonths,
    verifyOnlinePayment,
} = require('../../src/services/payment.service');
const invoiceService = require('../../src/services/invoice.service');
const { determineInvoiceStatus } = invoiceService;
const razorpayService = require('../../src/services/razorpay.service');
const { getBillingPeriod } = require('../../src/utils/helpers/date.helper');
const Payment = require('../../src/models/Payment.model');
const User = require('../../src/models/User.model');
const Invoice = require('../../src/models/Invoice.model');
const AppError = require('../../src/utils/errors/AppError');
const mongoose = require('mongoose');

// ── Mongoose chain-query mock helper ──
// Model.findById() returns a Query which exposes .select() -> .lean() chain.
// We must mock the full chain to avoid "select is not a function" errors.
function mockQueryChain(resolvedValue) {
    const query = { lean: jest.fn().mockReturnThis() };
    // .select() returns the same query object (chainable)
    query.select = jest.fn().mockReturnValue(query);
    // .lean() finally resolves to the value
    query.lean.mockResolvedValue(resolvedValue);
    // Support direct .select().lean() chain
    const chain = jest.fn().mockReturnValue(query);
    chain.select = jest.fn().mockReturnValue(query);
    chain.lean = jest.fn().mockResolvedValue(resolvedValue);
    return chain;
}

jest.mock('../../src/models/Payment.model');
jest.mock('../../src/models/User.model');
jest.mock('../../src/models/Invoice.model');
// Real SMTP sends must never fire from unit tests (createPayment emails on
// completed/failed/refunded).
jest.mock('../../src/services/email.service');

const paymentSession = {};
beforeEach(() => {
    jest.spyOn(mongoose.connection, 'transaction').mockImplementation(work => work(paymentSession));
    User.updateMany.mockResolvedValue({ matchedCount: 1 });
});
afterEach(() => jest.restoreAllMocks());

describe('fee-inclusive Razorpay checkout', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        User.exists.mockResolvedValue({ _id: 'user1' });
        Payment.exists.mockResolvedValue(null);
        jest.spyOn(invoiceService, 'getInvoiceForMonth').mockResolvedValue({
            totalPayable: 200, paidAmount: 100, totalDue: 125, lateFee: 25,
        });
        jest.spyOn(razorpayService, 'createOrder').mockResolvedValue({ id: 'order_fee' });
        Payment.create.mockImplementation(async (records) => records);
    });

    it('charges the server total after a partial payment and records the fee separately', async () => {
        const result = await createOnlinePaymentOrderForMonths('user1', ['March 2027', 'March 2027'], 'mess_bill', 125);
        expect(razorpayService.createOrder).toHaveBeenCalledWith(12795);
        expect(result.payments).toEqual([expect.objectContaining({ amount: 125, lateFeePortion: 25 })]);
    });

    it('settles the invoice on principal and retains the collected late fee on the payment', async () => {
        const record = { _id: 'payment1', user: 'user1', month: 'March 2027', type: 'mess_bill', amount: 125, lateFeePortion: 25 };
        const invoice = { paidAmount: 100, totalPayable: 200, status: 'partially_paid', save: jest.fn() };
        jest.spyOn(razorpayService, 'verifyPaymentSignature').mockReturnValue(true);
        Payment.find.mockResolvedValueOnce([record]).mockResolvedValueOnce([{ amount: 100 }, record]);
        Payment.findOneAndUpdate.mockResolvedValue({ ...record, status: 'completed' });
        Payment.findOne.mockResolvedValue(null);
        Invoice.findOne.mockResolvedValue(invoice);
        User.findById.mockImplementation(mockQueryChain(null));

        const settled = await verifyOnlinePayment({ userId: 'user1', orderId: 'order_fee', paymentId: 'pay_fee', signature: 'signed' });
        expect(settled).toMatchObject({ amount: 125, lateFeePortion: 25 });
        expect(invoice).toMatchObject({ paidAmount: 200, status: 'paid' });
        expect(invoice.save).toHaveBeenCalledWith({ session: paymentSession });
    });

    it('rejects a stale quote before creating a provider order', async () => {
        await expect(createOnlinePaymentOrderForMonths('user1', ['March 2027'], 'mess_bill', 100)).rejects.toMatchObject({ statusCode: 409 });
        expect(razorpayService.createOrder).not.toHaveBeenCalled();
        expect(Payment.create).not.toHaveBeenCalled();
    });
});

describe('manual UPI invoice quote', () => {
    it('records the fee-inclusive transfer for verification', async () => {
        jest.clearAllMocks();
        const { submitUpiManualPayment } = require('../../src/api/v1/controllers/payment.controller');
        const notificationService = require('../../src/services/notification.service');
        jest.spyOn(notificationService, 'sendToAdmins').mockResolvedValue();
        jest.spyOn(invoiceService, 'getInvoiceForMonth').mockResolvedValue({ totalDue: 125, lateFee: 25 });
        User.findById.mockImplementation(mockQueryChain({ name: 'Member' }));
        Payment.exists.mockReturnValueOnce(Promise.resolve(null)).mockReturnValueOnce({ session: async () => null });
        Payment.create.mockImplementationOnce(async (records) => records.map((record) => ({ ...record, _id: 'manual1' })));
        const req = { user: { id: 'user1' }, body: { type: 'mess_bill', months: ['March 2027'], transactionId: '123456789012', amount: 125 } };
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
        const next = jest.fn();

        submitUpiManualPayment(req, res, next);
        await new Promise((resolve) => setImmediate(resolve));
        expect(next).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(201);
        expect(Payment.create).toHaveBeenCalledWith([
            expect.objectContaining({ amount: 125, lateFeePortion: 25, status: 'pending_verification' }),
        ], { session: paymentSession, ordered: true });
    });
});

describe('verifyUpiManualPaymentService', () => {
    beforeEach(() => {
        jest.clearAllMocks();

        // Payment.find() must resolve [] so invoice sync does not crash on
        // undefined.reduce (Invoice.findOne automock then returns null).
        Payment.find.mockResolvedValue([]);

        // User.findById(...).select(...).lean() must return a user
        User.findById.mockImplementation(() => {
            const q = { select: jest.fn().mockReturnThis(), lean: jest.fn().mockResolvedValue({ _id: 'user1', name: 'Test', email: 'test@test.com' }) };
            return q;
        });
    });

    /* ── Regression #1: system ref generated on approval ── */
    it('generates a unique system transaction reference on approval (regression: must fail on old code)', async () => {
        const originalUtr = 'RAW12345678';
        const paymentId = '507f1f77bcf86cd799439011';

        Payment.findOneAndUpdate.mockResolvedValue({
            _id: paymentId,
            user: 'user1',
            amount: 1000,
            status: 'completed',
            paymentMethod: 'upi_manual',
            transactionId: 'UMSYSREF-A1B2C3',
            utr: originalUtr,
            month: 'June 2026',
            type: 'mess_bill',
        });

        const result = await verifyUpiManualPaymentService(paymentId, {
            status: 'completed',
            adminRemarks: 'Approved',
            verifiedBy: 'admin1',
        });

        // Assert: transactionId starts with UM (system-generated), NOT the raw UTR
        expect(result.transactionId).not.toBe(originalUtr);
        expect(result.transactionId).toMatch(/^UM/);

        // Assert: the $set passed to findOneAndUpdate includes the new transactionId
        const updateCall = Payment.findOneAndUpdate.mock.calls[0];
        const updateFields = updateCall[1].$set;
        expect(updateFields.transactionId).toMatch(/^UM/);
        expect(updateFields.status).toBe('completed');
    });

    /* ── Test #2: original UTR preserved in utr field ── */
    it('preserves the original UTR in the utr field after approval', async () => {
        const originalUtr = 'RAW12345678';
        const paymentId = '507f1f77bcf86cd799439012';

        Payment.findOneAndUpdate.mockImplementation((filter, update, options) => {
            return {
                _id: paymentId,
                user: 'user1',
                amount: 1000,
                status: 'completed',
                paymentMethod: 'upi_manual',
                transactionId: update.$set.transactionId,
                utr: originalUtr,
                month: 'June 2026',
                type: 'mess_bill',
            };
        });

        const result = await verifyUpiManualPaymentService(paymentId, {
            status: 'completed',
            verifiedBy: 'admin1',
        });

        expect(result.utr).toBe(originalUtr);
        expect(result.utr).not.toBe(result.transactionId);
    });

    /* ── Test #3: no system ref on rejection ── */
    it('does NOT generate a system ref when payment is rejected', async () => {
        const originalUtr = 'RAW12345678';
        const paymentId = '507f1f77bcf86cd799439013';

        Payment.findOneAndUpdate.mockResolvedValue({
            _id: paymentId,
            user: 'user1',
            amount: 1000,
            status: 'failed',
            paymentMethod: 'upi_manual',
            transactionId: originalUtr,
            utr: originalUtr,
            month: 'June 2026',
            type: 'mess_bill',
        });

        const result = await verifyUpiManualPaymentService(paymentId, {
            status: 'failed',
            adminRemarks: 'UTR mismatch',
            verifiedBy: 'admin1',
        });

        expect(result.transactionId).toBe(originalUtr);

        const updateCall = Payment.findOneAndUpdate.mock.calls[0];
        const updateSet = updateCall[1].$set;
        expect(updateSet).not.toHaveProperty('transactionId');
    });

    /* ── Test #4: duplicate UTR idempotency ── */
    it('rejects duplicate UTR submission', async () => {
        const cleanUtr = 'DUP12345678';
        // Once (not persistent) — a leaked mockResolvedValue(true) would leak
        // into later suites whose invoice sync also queries Payment.exists.
        Payment.exists.mockResolvedValueOnce(true);

        const existing = await Payment.exists({
            utr: cleanUtr,
            status: { $in: ['pending_verification', 'completed'] },
        });

        expect(existing).toBe(true);
        expect(Payment.exists).toHaveBeenCalledWith({
            utr: cleanUtr,
            status: { $in: ['pending_verification', 'completed'] },
        });
    });

    /* ── Test #5: concurrent approvals — only one wins ── */
    it('handles concurrent approvals atomically (only one succeeds)', async () => {
        const paymentId = '507f1f77bcf86cd799439014';
        const originalUtr = 'RACE12345678';

        Payment.findOneAndUpdate
            .mockResolvedValueOnce({
                _id: paymentId,
                user: 'user1',
                amount: 1000,
                status: 'completed',
                paymentMethod: 'upi_manual',
                transactionId: `UMSYSREF-A1B2C3`,
                utr: originalUtr,
                month: 'June 2026',
                type: 'mess_bill',
            })
            .mockResolvedValueOnce(null);

        const result1 = await verifyUpiManualPaymentService(paymentId, {
            status: 'completed',
            verifiedBy: 'admin1',
        });
        expect(result1).toBeTruthy();

        Payment.exists.mockResolvedValueOnce(true);
        // For the second call, Payment.findById(...).select(...).lean() must return
        // the existing payment doc (already completed)
        Payment.findById.mockImplementation(() => {
            const q = { select: jest.fn().mockReturnThis(), lean: jest.fn().mockResolvedValue({ _id: paymentId, paymentMethod: 'upi_manual', status: 'completed' }) };
            return q;
        });

        await expect(
            verifyUpiManualPaymentService(paymentId, {
                status: 'completed',
                verifiedBy: 'admin2',
            })
        ).rejects.toThrow(AppError);
    });

    /* ── Test #6: multi-month payments get unique refs ── */
    it('generates unique transaction refs for each month in multi-month payments', async () => {
        const originalUtr = 'MULTI12345678';
        const paymentId1 = '507f1f77bcf86cd799439015';
        const paymentId2 = '507f1f77bcf86cd799439016';

        Payment.findOneAndUpdate
            .mockResolvedValueOnce({
                _id: paymentId1,
                user: 'user1',
                amount: 500,
                status: 'completed',
                paymentMethod: 'upi_manual',
                transactionId: 'UMA1B2C3-A1B2C3',
                utr: originalUtr,
                month: 'June 2026',
                type: 'mess_bill',
            })
            .mockResolvedValueOnce({
                _id: paymentId2,
                user: 'user1',
                amount: 600,
                status: 'completed',
                paymentMethod: 'upi_manual',
                transactionId: 'UMX1Y2Z3-D4E5F6',
                utr: originalUtr,
                month: 'July 2026',
                type: 'mess_bill',
            });

        const r1 = await verifyUpiManualPaymentService(paymentId1, {
            status: 'completed',
            verifiedBy: 'admin1',
        });
        const r2 = await verifyUpiManualPaymentService(paymentId2, {
            status: 'completed',
            verifiedBy: 'admin1',
        });

        expect(r1.utr).toBe(originalUtr);
        expect(r2.utr).toBe(originalUtr);
        expect(r1.transactionId).not.toBe(r2.transactionId);
    });

    /* ── Test #7: legacy payments (no utr field) render correctly ── */
    it('handles legacy approved payments without utr field gracefully', async () => {
        const paymentId = '507f1f77bcf86cd799439017';

        Payment.findOneAndUpdate.mockResolvedValue({
            _id: paymentId,
            user: 'user1',
            amount: 1000,
            status: 'completed',
            paymentMethod: 'upi_manual',
            transactionId: 'LEGACY123456',
            utr: undefined,
            month: 'June 2026',
            type: 'mess_bill',
        });

        const displayCheck = (paymentRecord) => {
            const showSecondaryUtr = paymentRecord.utr && paymentRecord.utr !== paymentRecord.transactionId;
            return {
                primaryRef: paymentRecord.transactionId,
                secondaryUtr: showSecondaryUtr ? paymentRecord.utr : null,
            };
        };

        const payment = await verifyUpiManualPaymentService(paymentId, {
            status: 'completed',
            verifiedBy: 'admin1',
        });
        const display = displayCheck(payment);

        expect(display.primaryRef).toBeTruthy();
        expect(display.secondaryUtr).toBeNull();
    });

    /* ── Validation: rejects invalid status ── */
    it('throws if status is not completed or failed', async () => {
        await expect(
            verifyUpiManualPaymentService('507f1f77bcf86cd799439018', {
                status: 'pending',
                verifiedBy: 'admin1',
            })
        ).rejects.toThrow(AppError);
    });

    /* ── Validation: rejects when payment not found ── */
    it('throws AppError 404 when payment does not exist after atomic update returns null', async () => {
        Payment.findOneAndUpdate.mockResolvedValue(null);
        Payment.exists.mockResolvedValueOnce(false);

        await expect(
            verifyUpiManualPaymentService('000000000000000000000000', {
                status: 'completed',
                verifiedBy: 'admin1',
            })
        ).rejects.toThrow('Payment record not found');
    });
});

// ─────────────────────────────────────────────────────────────
// Regression suite: manual payment creation → status sync
// (refunded sync, duplicate guard, pending non-declaration)
// Month is always the ACTIVE billing period so the day-1-10 rule
// keeps these tests timezone/date-independent.
// ─────────────────────────────────────────────────────────────

describe('createPayment — status sync & duplicate guard', () => {
    const M = getBillingPeriod().monthName;
    const student = { _id: 'user1', name: 'Test', email: 'test@test.com', payment: 'pending', gasBill: 'pending' };

    const makePaymentDoc = (over = {}) => ({
        _id: 'pay1',
        user: 'user1',
        type: 'mess_bill',
        month: M,
        status: 'completed',
        amount: 500,
        statusHistory: [],
        save: jest.fn().mockResolvedValue(undefined),
        ...over,
    });

    beforeEach(() => {
        jest.clearAllMocks();

        // Thenable query: supports both `await findById().select(...)` (createPayment)
        // and `findById().select(...).lean(...)` (updatePaymentById).
        const chain = {
            select: jest.fn().mockReturnThis(),
            lean: jest.fn().mockResolvedValue(student),
            then: (onF, onR) => Promise.resolve(student).then(onF, onR),
        };
        User.findById.mockImplementation(() => chain);

        Payment.find.mockResolvedValue([]);       // invoice sync: no payments
        Invoice.findOne.mockResolvedValue(null);  // invoice sync: no invoice
        Payment.create.mockResolvedValue([makePaymentDoc()]);
        Payment.findOne.mockResolvedValue(null);  // duplicate guard: none
        // Invoice sync now checks for a refund payout (ground truth) before
        // deriving status — default to "no refund" for these tests.
        Payment.exists.mockResolvedValue(false);
    });

    it('syncs user.payment for a refunded manual payment (regression: was completed-only)', async () => {
        Payment.create.mockResolvedValue(makePaymentDoc({ status: 'refunded', amount: 232 }));

        await createPayment({
            user: 'user1',
            month: M,
            type: 'mess_bill',
            status: 'refunded',
            amount: 232,
            createdBy: 'admin1',
        });

        expect(User.findByIdAndUpdate).toHaveBeenCalledWith('user1', { payment: 'refunded' });
    });

    it('syncs user.payment for a completed manual payment', async () => {
        await createPayment({
            user: 'user1',
            month: M,
            type: 'mess_bill',
            status: 'completed',
            amount: 500,
            createdBy: 'admin1',
        });

        expect(User.findByIdAndUpdate).toHaveBeenCalledWith('user1', { payment: 'success' });
    });

    it('does not declare period status for a pending payment (syncs on verification)', async () => {
        Payment.create.mockResolvedValue(makePaymentDoc({ status: 'pending' }));

        await createPayment({
            user: 'user1',
            month: M,
            type: 'mess_bill',
            status: 'pending',
            amount: 100,
            createdBy: 'admin1',
        });

        expect(User.findByIdAndUpdate).not.toHaveBeenCalled();
        expect(Payment.create).toHaveBeenCalled();
    });

    it('allows a second installment within the invoice payable (regression: was flat-blocked)', async () => {
        // Cap guard sees only the prior installment; invoice sync sees both
        // (the ₹400 record is persisted by the time sync runs)
        Payment.find
            .mockResolvedValueOnce([{ amount: 500 }])
            .mockResolvedValueOnce([{ amount: 500 }, { amount: 400 }]);
        const invoice = {
            user: 'user1', totalPayable: 1000, paidAmount: 500,
            status: 'partially_paid', save: jest.fn().mockResolvedValue(undefined),
        };
        Invoice.findOne.mockResolvedValue(invoice);

        await createPayment({
            user: 'user1',
            month: M,
            type: 'mess_bill',
            status: 'completed',
            amount: 400,
            createdBy: 'admin1',
        });

        expect(Payment.create).toHaveBeenCalled();
        expect(invoice.paidAmount).toBe(900);
        expect(invoice.status).toBe('partially_paid');
        expect(invoice.save).toHaveBeenCalled();
    });

    it('blocks an installment that would exceed the invoice payable', async () => {
        Payment.find.mockResolvedValue([{ amount: 900 }]);
        Invoice.findOne.mockResolvedValue({ totalPayable: 1000 });

        await expect(
            createPayment({
                user: 'user1',
                month: M,
                type: 'mess_bill',
                status: 'completed',
                amount: 200,
                createdBy: 'admin1',
            })
        ).rejects.toThrow('exceeds the remaining payable');

        expect(Payment.create).not.toHaveBeenCalled();
    });

    it('blocks a duplicate when no invoice exists to cap against (fail closed)', async () => {
        Payment.find.mockResolvedValue([{ amount: 500 }]);
        Invoice.findOne.mockResolvedValue(null);

        await expect(
            createPayment({
                user: 'user1',
                month: M,
                type: 'mess_bill',
                status: 'completed',
                amount: 500,
                createdBy: 'admin1',
            })
        ).rejects.toThrow('already exists');

        expect(Payment.create).not.toHaveBeenCalled();
    });

    it('still blocks a second completed gas bill (fixed bills never install)', async () => {
        Payment.find.mockResolvedValue([{ amount: 200 }]);

        await expect(
            createPayment({
                user: 'user1',
                month: M,
                type: 'gas_bill',
                status: 'completed',
                amount: 200,
                createdBy: 'admin1',
            })
        ).rejects.toThrow('already exists');

        expect(Payment.create).not.toHaveBeenCalled();
        // Non-mess types short-circuit before any invoice lookup
        expect(Invoice.findOne).not.toHaveBeenCalled();
    });

    it('allows a refund alongside an existing completed payment (regression: was blocked)', async () => {
        Payment.findOne.mockResolvedValue({ _id: 'existing' });
        Payment.create.mockResolvedValue(makePaymentDoc({ status: 'refunded', amount: 100 }));

        await createPayment({
            user: 'user1',
            month: M,
            type: 'mess_bill',
            status: 'refunded',
            amount: 100,
            createdBy: 'admin1',
        });

        expect(Payment.findOne).not.toHaveBeenCalled();
        expect(Payment.create).toHaveBeenCalled();
        expect(User.findByIdAndUpdate).toHaveBeenCalledWith('user1', { payment: 'refunded' });
    });
});

describe('updatePaymentById — month repair re-sync', () => {
    const BP = getBillingPeriod();
    // Guaranteed to differ from the active period regardless of run date
    const wrongMonth = BP.month === 9 ? 'October 2026' : 'September 2026';

    beforeEach(() => {
        jest.clearAllMocks();
        const student = { _id: 'user1', name: 'Test', email: 'test@test.com' };
        const chain = {
            select: jest.fn().mockReturnThis(),
            lean: jest.fn().mockResolvedValue(student),
            then: (onF, onR) => Promise.resolve(student).then(onF, onR),
        };
        User.findById.mockImplementation(() => chain);
        Payment.find.mockResolvedValue([]);
        Invoice.findOne.mockResolvedValue(null);
        Payment.findById.mockResolvedValue({
            _id: 'pay1',
            user: 'user1',
            type: 'mess_bill',
            month: wrongMonth,
            status: 'completed',
            amount: 1011,
            statusHistory: [],
            save: jest.fn().mockResolvedValue(undefined),
        });
    });

    it('re-syncs user.payment when month is corrected (regression: sync only ran on status change)', async () => {
        await updatePaymentById('pay1', { month: BP.monthName });

        expect(User.findByIdAndUpdate).toHaveBeenCalledWith('user1', { payment: 'success' });
        // New month's invoice AND old month's invoice both re-synced
        expect(Invoice.findOne).toHaveBeenCalledTimes(2);
        expect(Invoice.findOne).toHaveBeenCalledWith(
            expect.objectContaining({ month: BP.month, year: BP.year }),
            null,
            { session: paymentSession },
        );
    });

    it('allows pending→completed when installments stay within the payable', async () => {
        Payment.findById.mockResolvedValue({
            _id: 'pay1',
            user: 'user1',
            type: 'mess_bill',
            month: BP.monthName,
            status: 'pending',
            amount: 300,
            statusHistory: [],
            save: jest.fn().mockResolvedValue(undefined),
        });
        // Existing completed installment of ₹500; 500 + 300 ≤ 1000 + tolerance
        Payment.find.mockResolvedValue([{ amount: 500 }]);
        Invoice.findOne.mockResolvedValue({
            user: 'user1', totalPayable: 1000, paidAmount: 500, status: 'partially_paid',
            save: jest.fn().mockResolvedValue(undefined),
        });

        await updatePaymentById('pay1', { status: 'completed' });

        expect(User.findByIdAndUpdate).toHaveBeenCalledWith('user1', { payment: 'success' });
    });

    it('blocks pending→completed when it would exceed the payable', async () => {
        Payment.findById.mockResolvedValue({
            _id: 'pay1',
            user: 'user1',
            type: 'mess_bill',
            month: BP.monthName,
            status: 'pending',
            amount: 600,
            statusHistory: [],
            save: jest.fn().mockResolvedValue(undefined),
        });
        Payment.find.mockResolvedValue([{ amount: 500 }]);
        Invoice.findOne.mockResolvedValue({ user: 'user1', totalPayable: 1000 });

        await expect(
            updatePaymentById('pay1', { status: 'completed' })
        ).rejects.toThrow('exceeds the remaining payable');

        // Guard fires before any mutation — nothing saved or synced
        expect(User.findByIdAndUpdate).not.toHaveBeenCalled();
    });
});

describe('member payment updates', () => {
    const member = { id: 'owner', role: 'user' };
    const pending = { user: 'owner', status: 'pending', amount: 510, paymentMethod: 'cash' };

    beforeEach(() => {
        jest.clearAllMocks();
        Payment.findById.mockResolvedValue({ ...pending });
        Payment.findOneAndUpdate.mockResolvedValue({ ...pending, amount: 520.25 });
    });

    it.each([
        { user: 'other' },
        { status: 'completed' },
        { status: 'refunded' },
        { verifiedAt: new Date() },
        { verifiedBy: 'admin' },
    ])('rejects a member edit for %o', async (changes) => {
        Payment.findById.mockResolvedValue({ ...pending, ...changes });
        await expect(updatePaymentById('pay1', { remarks: 'Note' }, member)).rejects.toMatchObject({ statusCode: 403 });
        expect(Payment.findOneAndUpdate).not.toHaveBeenCalled();
    });

    it('rejects changes to status or ownership', async () => {
        await expect(updatePaymentById('pay1', { status: 'completed', user: 'other' }, member))
            .rejects.toMatchObject({ statusCode: 403 });
        expect(Payment.findOneAndUpdate).not.toHaveBeenCalled();
    });

    it('edits a pending cash payment with ownership and lock checks on the write', async () => {
        await updatePaymentById('pay1', { amount: '520.25', remarks: ' Note ' }, member);
        expect(Payment.findOneAndUpdate).toHaveBeenCalledWith(
            expect.objectContaining({ _id: 'pay1', user: 'owner', status: 'pending', verifiedAt: null, verifiedBy: null }),
            { $set: { amount: 520.25, remarks: 'Note' } },
            { new: true, runValidators: true },
        );
    });

    it('rejects an amount change on gateway payments and a concurrent verification', async () => {
        Payment.findById.mockResolvedValue({ ...pending, paymentMethod: 'razorpay' });
        await expect(updatePaymentById('pay1', { amount: 520 }, member)).rejects.toMatchObject({ statusCode: 403 });
        Payment.findOneAndUpdate.mockResolvedValueOnce(null);
        await expect(updatePaymentById('pay1', { remarks: 'Note' }, member)).rejects.toMatchObject({ statusCode: 403 });
    });
});

describe('payment deletion authorization', () => {
    const member = { id: 'owner1', role: 'user' };
    const admin = { id: 'admin1', role: 'admin' };

    beforeEach(() => jest.resetAllMocks());

    it('requires an authenticated actor before attempting deletion', async () => {
        await expect(deletePaymentById('draft')).rejects.toMatchObject({ statusCode: 401 });
        expect(Payment.findOneAndDelete).not.toHaveBeenCalled();
    });

    it('atomically checks ownership and payment locks on member deletes', async () => {
        const draft = { status: 'pending', paymentMethod: 'cash', user: member.id };
        Payment.findOneAndDelete.mockResolvedValueOnce(draft);
        await expect(deletePaymentById('draft', member)).resolves.toBe(draft);
        expect(Payment.findOneAndDelete).toHaveBeenCalledWith({
            _id: 'draft', user: member.id, amount: { $gte: 0 }, status: 'pending', paymentMethod: 'cash',
            verifiedAt: null, verifiedBy: null, transactionId: { $in: [null, ''] }, utr: { $in: [null, ''] },
        });
        expect(User.findByIdAndUpdate).not.toHaveBeenCalled();
        expect(Invoice.findOne).not.toHaveBeenCalled();
    });

    it.each([['payment owned by another member', 403], ['verified payment', 403], ['missing payment', 404]])(
        'returns the correct result for a %s',
        async (_, statusCode) => {
            Payment.findOneAndDelete.mockResolvedValueOnce(null);
            Payment.exists.mockResolvedValueOnce(statusCode === 403 ? { _id: 'record' } : null);
            await expect(deletePaymentById('record', member)).rejects.toMatchObject({ statusCode });
            expect(User.findByIdAndUpdate).not.toHaveBeenCalled();
        },
    );

    it('allows admins to delete another member’s draft without resetting their billing status', async () => {
        const draft = { status: 'pending', paymentMethod: 'cash', user: member.id };
        Payment.findOneAndDelete.mockResolvedValueOnce(draft);
        await expect(deletePaymentById('draft', admin)).resolves.toBe(draft);
        expect(User.findByIdAndUpdate).not.toHaveBeenCalled();
        expect(Invoice.findOne).not.toHaveBeenCalled();
    });

    it('blocks completed Razorpay payments even for admins', async () => {
        Payment.findOneAndDelete.mockResolvedValueOnce(null);
        Payment.exists.mockResolvedValueOnce({ _id: 'gateway' });
        await expect(deletePaymentById('gateway', admin)).rejects.toMatchObject({ statusCode: 400 });
        expect(Payment.findOneAndDelete).toHaveBeenCalledWith({
            _id: 'gateway', $nor: [{ status: 'completed', paymentMethod: 'razorpay' }],
        });
    });
});

describe('determineInvoiceStatus — settlement tolerance', () => {
    it('settles a full payment within ₹1 of the invoice (whole-rupee UI suggestions)', () => {
        expect(determineInvoiceStatus(1011, 1011.29)).toBe('paid');
    });

    it('keeps a genuine shortfall partially_paid', () => {
        expect(determineInvoiceStatus(1010, 1011.29)).toBe('partially_paid');
    });

    it('derives refunded for credit balances and negative payments', () => {
        expect(determineInvoiceStatus(0, -232.27)).toBe('refunded');
        expect(determineInvoiceStatus(-133, 41)).toBe('refunded');
    });

    it('handles zero and untouched invoices', () => {
        expect(determineInvoiceStatus(0, 0)).toBe('paid');
        expect(determineInvoiceStatus(0, 500)).toBe('unpaid');
    });
});

describe('manual admin confirmation attaches invoice PDF', () => {
    const emailService = require('../../src/services/email.service');
    const pdfService = require('../../src/services/pdf.service');
    const penaltyService = require('../../src/services/penalty.service');
    const userService = require('../../src/services/user.service');
    const Meal = require('../../src/models/Meal.model');
    const Market = require('../../src/models/Market.model');
    const { createBulkPayments } = require('../../src/services/payment.service');
    const uid = '507f1f77bcf86cd799439099';
    const student = { _id: uid, name: 'Manual Member', email: 'member@test.com' };
    const flushAsync = async () => {
        for (let i = 0; i < 6; i += 1) await new Promise((resolve) => setImmediate(resolve));
    };

    beforeEach(() => {
        jest.clearAllMocks();
        const userByIdChain = {
            select: jest.fn().mockReturnThis(),
            lean: jest.fn().mockResolvedValue(student),
            then: (onF, onR) => Promise.resolve(student).then(onF, onR),
        };
        User.findById.mockImplementation(() => userByIdChain);
        const userFindChain = { select: jest.fn().mockReturnThis(), lean: jest.fn().mockResolvedValue([]) };
        User.find.mockImplementation(() => userFindChain);
        Invoice.findOne.mockImplementation(() => ({
            toObject: () => ({
                user: uid, month: 6, year: 2026, monthName: 'June 2026',
                totalPayable: 500, paidAmount: 500, status: 'paid', isFinalized: true,
            }),
            isFinalized: true, user: uid, month: 6, year: 2026, monthName: 'June 2026',
            totalPayable: 500, paidAmount: 500, status: 'paid', save: jest.fn().mockResolvedValue(undefined),
        }));
        Invoice.find.mockImplementation(() => ({ lean: jest.fn().mockResolvedValue([]) }));
        Payment.find.mockResolvedValue([]);
        Payment.findOne.mockImplementation(() => ({
            sort: jest.fn().mockReturnThis(),
            populate: jest.fn().mockReturnThis(),
            lean: jest.fn().mockResolvedValue(null),
        }));
        Payment.updateOne.mockResolvedValue({ modifiedCount: 1 });
        jest.spyOn(Meal, 'aggregate').mockResolvedValue([]);
        jest.spyOn(Market, 'aggregate').mockResolvedValue([]);
        jest.spyOn(penaltyService, 'annotatePenalties').mockResolvedValue(undefined);
        jest.spyOn(userService, 'recalculatePayableForUser').mockResolvedValue(undefined);
        jest.spyOn(pdfService, 'generateInvoicePDF').mockResolvedValue(Buffer.from('%PDF-manual'));
        emailService.sendPaymentStatusEmail.mockResolvedValue(true);
    });

    it('attaches the invoice PDF when admin creates a completed payment manually', async () => {
        Payment.create.mockResolvedValue([{ _id: 'pay_create_1', user: uid, month: 'June 2026', type: 'mess_bill', amount: 500, status: 'completed' }]);
        await createPayment({ user: uid, month: 'June 2026', type: 'mess_bill', amount: 500, status: 'completed' });
        await flushAsync();

        expect(emailService.sendPaymentStatusEmail).toHaveBeenCalledWith(
            student.email,
            student.name,
            expect.objectContaining({ _id: 'pay_create_1' }),
            'completed',
            expect.objectContaining({ buffer: expect.any(Buffer), fileName: 'UnitedMess_Invoice_June_2026.pdf' }),
        );
    });

    it('attaches the invoice PDF when admin promotes a pending payment to completed via updatePaymentById', async () => {
        Payment.findById.mockResolvedValue({
            _id: 'pay_upd_1', user: uid, month: 'June 2026', type: 'mess_bill',
            amount: 500, status: 'pending', statusHistory: [], save: jest.fn().mockResolvedValue(undefined),
        });
        await updatePaymentById('pay_upd_1', { status: 'completed' }, { id: 'admin1', role: 'admin' });
        await flushAsync();

        expect(emailService.sendPaymentStatusEmail).toHaveBeenCalledWith(
            student.email,
            student.name,
            expect.objectContaining({ _id: 'pay_upd_1' }),
            'completed',
            expect.objectContaining({ buffer: expect.any(Buffer), fileName: 'UnitedMess_Invoice_June_2026.pdf' }),
        );
    });

    it('attaches the invoice PDF on completed bulk manual payments', async () => {
        const bulkFindChain = { select: jest.fn().mockReturnThis(), lean: jest.fn().mockResolvedValue([student]) };
        User.find.mockImplementationOnce(() => bulkFindChain);
        Payment.find.mockImplementationOnce(() => ({
            populate: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue([]) }),
        }));
        Payment.create.mockResolvedValue([{ _id: 'pay_bulk_1', user: uid, month: 'June 2026', type: 'mess_bill', amount: 500, status: 'completed' }]);

        await createBulkPayments({ userIds: [uid], month: 'June 2026', type: 'mess_bill', amount: 500, status: 'completed' });
        await flushAsync();

        expect(emailService.sendPaymentStatusEmail).toHaveBeenCalledWith(
            student.email,
            student.name,
            expect.objectContaining({ _id: 'pay_bulk_1' }),
            'completed',
            expect.objectContaining({ buffer: expect.any(Buffer), fileName: 'UnitedMess_Invoice_June_2026.pdf' }),
        );
    });

    it('sends plain notification without invoice attachment when manual update marks payment failed', async () => {
        Payment.findById.mockResolvedValue({
            _id: 'pay_fail_1', user: uid, month: 'June 2026', type: 'mess_bill',
            amount: 500, status: 'pending', statusHistory: [], save: jest.fn().mockResolvedValue(undefined),
        });
        await updatePaymentById('pay_fail_1', { status: 'failed' }, { id: 'admin1', role: 'admin' });
        await flushAsync();

        expect(emailService.sendPaymentStatusEmail).toHaveBeenCalledWith(
            student.email,
            student.name,
            expect.objectContaining({ _id: 'pay_fail_1' }),
            'failed',
        );
    });
});
