const mongoose = require('mongoose');
const Invoice = require('../models/Invoice.model');
const PenaltyConfig = require('../models/PenaltyConfig.model');
const User = require('../models/User.model');
const Payment = require('../models/Payment.model');
const AppError = require('../utils/errors/AppError');
const logger = require('../utils/logger');

/* Whole-rupee settlement tolerance — mirrors invoice.service.SETTLEMENT_TOLERANCE. */
const SETTLEMENT_TOLERANCE = 1;

const DEFAULT_DAILY_RATE = 100;
const DUE_DAY = 5; // due on the 5th of the month AFTER the billing month
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000; // Asia/Kolkata — no DST, fixed offset
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const toPaise = (value) => {
    const amount = Number(value);
    if (!Number.isFinite(amount) || amount <= 0) return 0;
    // Shift the decimal before rounding so values like 1.005 round to 101 paise.
    const [digits, exponent = '0'] = String(amount).split('e');
    const paise = Math.round(Number(`${digits}e${Number(exponent) + 2}`));
    return Number.isSafeInteger(paise) ? paise : 0;
};

const validDate = (value) => {
    if (value == null || (typeof value !== 'string' && !(value instanceof Date))) return null;
    const date = value instanceof Date ? value : new Date(value);
    return Number.isFinite(date.getTime()) ? date : null;
};

/**
 * Index of the IST calendar day a timestamp falls in.
 * Adding the fixed 5:30 IST offset aligns IST midnights onto exact day
 * boundaries, so month-end / leap-year arithmetic reduces to plain integer
 * day-index subtraction. IST has no DST, so the offset never shifts.
 */
const istDayIndex = (date) =>
    Math.floor((date.getTime() + IST_OFFSET_MS) / MS_PER_DAY);

/**
 * Build the due date for a billing month: 5th of the following month,
 * 23:59:59.999 IST (inclusive). Penalty starts on the 6th.
 *
 * @param {number} month — billing month, 1-indexed
 * @param {number} year  — billing year
 * @returns {Date}
 */
const getDueDate = (month, year) => {
    if (!Number.isInteger(month) || month < 1 || month > 12 ||
        !Number.isInteger(year) || year < 1000 || year > 9999) return null;
    // nextMonth=12 → (year, 12, 5) rolls to Jan 5 of year+1 via Date.UTC overflow
    const nextMonth = month; // 0-indexed month of the FOLLOWING month
    // 23:59:59.999 IST === 18:29:59.999 UTC (IST = UTC+5:30, no DST)
    return new Date(Date.UTC(year, nextMonth, DUE_DAY, 18, 29, 59, 999));
};

const invoiceDueDate = (invoice) => validDate(invoice.dueDate) ?? getDueDate(invoice.month, invoice.year);

const carriesDebt = (invoice) => toPaise(invoice.totalPayable) > 0 && invoice.isExempt !== true &&
    invoice.status !== 'refunded' && !(Number(invoice.paidAmount) < 0);

const outstandingPaise = (invoice) => invoice.status === 'paid' || !carriesDebt(invoice)
    ? 0 : Math.max(0, toPaise(invoice.totalPayable) - toPaise(invoice.paidAmount));

/**
 * ─────────────────────────────────────────────────────────────────────────
 * computePenalty — THE single pure, unit-testable penalty function.
 * ─────────────────────────────────────────────────────────────────────────
 * No DB access, no side effects, no clock reads (time is always passed in).
 *
 * Business rules encoded here:
 *  1. Penalty accrues per overdue calendar day (IST), flat:
 *        accrued = daysOverdue × dailyRate      (no compounding)
 *  2. Due date = 5th of the following month, 23:59:59 IST INCLUSIVE.
 *     Payment exactly on the 5th → 0 days. Penalty starts on the 6th.
 *  3. Accrual window ends at the EARLIEST of:
 *        `now`             — wall clock at read time
 *        `paidAt`          — bill became fully paid (stops accruing)
 *        `activeUntil`     — member went inactive mid-overdue (freeze)
 *  4. `waivedAmount` is an admin-granted waiver, never exceeding the accrued
 *     amount (clamped defensively against stale stored values).
 *  5. All money math happens on INTEGER PAISE; the rupee-Number conversion
 *     happens exactly once at the boundary (matches the existing money type).
 *
 * @param {{
 *   dueDate?: Date|null,       — stored on the invoice
 *   now?: Date,                — "current" time (defaults to new Date())
 *   rateSnapshot?: number|null — ₹/day frozen on the invoice (or override)
 *   paidAt?: Date|null         — when the bill was fully paid, if it is
 *   activeUntil?: Date|null    — deactivation instant, if the member is inactive
 *   waivedAmount?: number      — rupees already waived
 *   remainingBalance?: number  — outstanding principal in rupees
 * }} input
 * @returns {{
 *   isOverdue: boolean, daysOverdue: number, dailyRate: number,
 *   accruedAmount: number, waivedAmount: number, netPenaltyAmount: number,
 * }}
 */
function computePenalty(input) {
    const { dueDate, now, rateSnapshot, paidAt, activeUntil, waivedAmount, remainingBalance, amountOverride } = input ?? {};
    const currentTime = validDate(now ?? new Date());
    const due = validDate(dueDate);
    const paid = validDate(paidAt);

    if (!due || !currentTime || (remainingBalance !== undefined && toPaise(remainingBalance) === 0 && !paid)) {
        return { isOverdue: false, daysOverdue: 0, dailyRate: 0, accruedAmount: 0, waivedAmount: 0, netPenaltyAmount: 0 };
    }

    // Accrual end = earliest wall clock / full payment / inactivity freeze.
    let end = currentTime;
    for (const bound of [paid, validDate(activeUntil)]) {
        if (bound && bound < end) end = bound;
    }

    // Calendar-day difference in IST. The due instant is 23:59:59.999 IST on
    // the 5th, so any time on the 6th IST yields +1; on the 5th itself, 0.
    const daysOverdue = Math.max(0, istDayIndex(end) - istDayIndex(due));

    const ratePaise = toPaise(rateSnapshot);
    const accrued = daysOverdue === 0 ? 0 : (amountOverride == null ? daysOverdue * ratePaise : toPaise(amountOverride));
    const accruedPaise = Number.isSafeInteger(accrued) ? accrued : 0;

    // Waiver cannot exceed what has actually accrued (defensive clamp).
    const waivedPaise = Math.min(accruedPaise, toPaise(waivedAmount));
    const netPaise = accruedPaise - waivedPaise;

    return {
        isOverdue: accruedPaise > 0,
        daysOverdue,
        dailyRate: ratePaise / 100,
        accruedAmount: accruedPaise / 100,
        waivedAmount: waivedPaise / 100,
        netPenaltyAmount: netPaise / 100,
    };
}

/**
 * ─────────────────────────────────────────────────────────────────────────
 * Snapshot resolution — the rate a bill accrues at.
 * ─────────────────────────────────────────────────────────────────────────
 * Rule: the global rate is SNAPSHOTTED onto a bill the first time it becomes
 * overdue; later global-rate changes affect only newly overdue bills, unless
 * an admin overrides the rate on a specific bill (also stored in
 * penaltyRateSnapshot, with an audit entry).
 *
 * In a compute-on-read design (no cron mutates amounts) the snapshot is
 * written lazily and idempotently: an overdue bill without a snapshot gets
 * one via a conditional update (filter `penaltyRateSnapshot: null`), so a
 * concurrent double-snapshot is impossible — one writer wins, the other
 * matches 0 documents.
 *
 */
const getPenaltyConfig = async () => {
    let config = await PenaltyConfig.findOne().lean();
    if (!config) {
        config = await PenaltyConfig.findOneAndUpdate(
            { _id: '000000000000000000000001' },
            { $setOnInsert: { dailyRate: DEFAULT_DAILY_RATE } },
            { new: true, upsert: true }
        ).lean();
    }
    return config;
};

const getGlobalDailyRate = async () => toPaise((await getPenaltyConfig()).dailyRate) / 100;

/**
 * Lazy, idempotent snapshot write for overdue invoices that have none.
 * One bulkWrite round-trip; the `penaltyRateSnapshot: null` filter makes
 * every operation a no-op if a concurrent writer already snapshotted.
 */
const snapshotOverdueRates = async (invoices, rate, strict, session) => {
    const ops = [];
    for (const inv of invoices) {
        if (!inv.penalty?.daysOverdue) continue;
        if (inv.penaltyRateSnapshot != null) continue;
        if (!inv._id) continue;
        ops.push({
            updateOne: {
                filter: { _id: inv._id, penaltyRateSnapshot: null },
                update: {
                    $set: { penaltyRateSnapshot: rate },
                    $push: {
                        penaltyAuditLog: {
                            action: 'snapshot',
                            actor: null,
                            oldValue: null,
                            newValue: rate,
                            reason: 'Automatic snapshot when the bill first became overdue',
                            at: new Date(),
                        },
                    },
                },
            },
        });
    }
    if (ops.length === 0) return;
    try {
        await Invoice.bulkWrite(ops, { ordered: false, ...(session && { session }) });
    } catch (err) {
        if (strict) throw err;
        // Snapshotting is best-effort bookkeeping — never fail the read.
        logger.error('[Penalty] Lazy snapshot bulkWrite failed', { message: err.message });
    }
};

/**
 * Read the member's accrual-freeze instant from a (populated or fetched) user.
 * Active members accrue until "now" (null bound). Inactive members freeze at
 * their deactivation instant (deactivatedAt; updatedAt as a legacy fallback —
 * the last write to the user doc IS the deactivation write).
 */
const resolveActiveUntil = (user, now = new Date()) => {
    if (!user) return null;
    if (user.isActive !== false) return null;
    return validDate(user.deactivatedAt) ?? validDate(user.updatedAt) ?? now;
};

/**
 * When did the bill become FULLY paid? Needed so a paid bill stops accruing
 * at the right instant (rule 3). Resolved from the completed mess_bill
 * Payment records — the same ground truth calculatePaidAmount uses.
 *
 * Caller must batch these per user list (annotatePenalties does) — no N+1.
 */
const resolvePaidAtFromPayments = (paymentRows, totalPayable) => {
    const principal = toPaise(totalPayable);
    if (!principal) return null;
    const threshold = principal - toPaise(SETTLEMENT_TOLERANCE);
    const dated = paymentRows.map((p) => ({
        at: validDate(p.paymentDate) ?? validDate(p.createdAt), paise: toPaise(p.amount - (p.lateFeePortion || 0)),
    })).filter(({ at, paise }) => at && paise > 0).sort((a, b) => a.at - b.at);
    let paid = 0;
    for (const { at, paise } of dated) {
        paid += paise;
        if (paid >= threshold) return at;
    }
    return null;
};

/**
 * ─────────────────────────────────────────────────────────────────────────
 * annotatePenalties — attach `invoice.penalty` to lean invoice objects.
 * ─────────────────────────────────────────────────────────────────────────
 * Batched (no N+1): one PenaltyConfig read, one User query for any bare
 * user ids, one Payment query for any fully-paid invoices. Skips exempt and
 * negative-payable (refund) invoices — penalty only exists on real debt.
 * Also lazily snapshots the global rate onto newly-overdue bills.
 *
 * @param {Array<Object>} invoices — lean invoice objects (mutated in place)
 * @param {{ usersById?: Map<string, Object> }} opts — pre-fetched users
 *   (getAdminUnpaidInvoices already populates them — reuse, don't re-query)
 */
const annotatePenalties = async (invoices, { usersById, rate, strictSnapshot = false, now = new Date(), session } = {}) => {
    if (!Array.isArray(invoices) || invoices.length === 0) return invoices || [];

    const candidates = invoices.filter((inv) => {
        inv.lateFee = 0;
        inv.lateFeePaid = 0;
        inv.totalDue = outstandingPaise(inv) / 100;
        return inv.user && carriesDebt(inv) && invoiceDueDate(inv);
    });
    if (candidates.length === 0) return invoices;

    rate ??= candidates.some((inv) => inv.penaltyRateSnapshot == null) ? await getGlobalDailyRate() : 0;

    // ── Users (activeUntil source) — batch ──────────────────────────────
    const userIds = [...new Set(
        candidates
            .map((inv) => inv.user?._id ?? inv.user)
            .filter(Boolean)
            .map(String)
    )];
    const localUsersById = new Map();
    if (usersById) {
        for (const [k, v] of usersById) localUsersById.set(String(k), v);
    }
    const missingIds = userIds.filter((id) => !localUsersById.has(id));
    if (missingIds.length > 0) {
        const userRows = await User.find(
            { _id: { $in: missingIds } }, null, session ? { session } : undefined
        ).select('isActive deactivatedAt updatedAt').lean();
        for (const u of userRows) localUsersById.set(String(u._id), u);
    }

    // ── paidAt for fully-paid invoices — one batched query ──────────────
    const paidCandidates = candidates.filter((inv) => inv.totalDue === 0 || inv.paidAmount > 0);
    const paidAtByKey = new Map();
    const feesPaid = new Map();
    if (paidCandidates.length > 0) {
        const monthNames = [...new Set(paidCandidates.map((inv) => inv.monthName).filter(Boolean))];
        const paymentRows = await Payment.find({
            user: { $in: userIds },
            month: { $in: monthNames },
            status: 'completed',
            type: 'mess_bill',
        }, null, session ? { session } : undefined).select('user month amount lateFeePortion paymentDate createdAt').lean();

        const byKey = new Map(); // `${userId}|${monthName}` → rows
        for (const p of paymentRows) {
            const key = `${String(p.user?._id ?? p.user)}|${p.month}`;
            if (!byKey.has(key)) byKey.set(key, []);
            byKey.get(key).push(p);
        }
        for (const inv of paidCandidates) {
            const key = `${String(inv.user?._id ?? inv.user)}|${inv.monthName}`;
            const rows = byKey.get(key) || [];
            feesPaid.set(String(inv._id), rows.reduce((sum, row) => sum + toPaise(row.lateFeePortion), 0));
            const at = inv.totalDue === 0 && resolvePaidAtFromPayments(rows, inv.totalPayable);
            if (at) paidAtByKey.set(String(inv._id), at);
        }
    }

    // ── Compute + attach ────────────────────────────────────────────────
    for (const inv of candidates) {
        const user = localUsersById.get(String(inv.user?._id ?? inv.user));
        if (!user) continue;
        const paidAt = paidAtByKey.get(String(inv._id)) ?? null;
        const dueDate = invoiceDueDate(inv);

        const breakdown = computePenalty({
            dueDate,
            now,
            rateSnapshot: inv.penaltyRateSnapshot ?? rate,
            paidAt,
            activeUntil: resolveActiveUntil(user, dueDate),
            waivedAmount: inv.penaltyWaivedAmount,
            remainingBalance: inv.totalDue,
            amountOverride: inv.penaltyAmountOverride,
        });
        breakdown.dueDate = dueDate;
        inv.penalty = breakdown;
        const paidFee = feesPaid.get(String(inv._id)) || 0;
        inv.lateFeePaid = paidFee / 100;
        inv.lateFee = inv.totalDue === 0 && paidFee > 0
            ? paidFee / 100
            : Math.max(0, toPaise(breakdown.netPenaltyAmount) - paidFee) / 100;
        if (inv.totalDue > 0) inv.totalDue = (outstandingPaise(inv) + toPaise(inv.lateFee)) / 100;
    }

    // ── Lazy snapshot of the global rate onto newly-overdue bills ───────
    await snapshotOverdueRates(candidates, rate, strictSnapshot || !!session, session);

    return invoices;
};

const getCollectableLateFee = async (invoice, session) => {
    if (!invoice || !invoiceDueDate(invoice) || !outstandingPaise(invoice)) return 0;
    const quote = invoice.toObject ? invoice.toObject() : { ...invoice };
    await annotatePenalties([quote], { session });
    return quote.lateFee;
};

const annotateMemberPenalties = async (users, { month, year }) => {
    if (!users.length) return;

    const usersById = new Map(users.map((user) => [String(user._id), user]));
    const invoices = await Invoice.find({
        user: { $in: users.map((user) => user._id) },
        month,
        year,
        isExempt: { $ne: true },
        status: { $nin: ['paid', 'refunded'] },
        totalPayable: { $gt: 0 },
    }).select('user month year monthName dueDate status totalPayable paidAmount penaltyRateSnapshot penaltyAmountOverride penaltyWaivedAmount').lean();
    await annotatePenalties(invoices, { usersById });

    const invoiceByUser = new Map(invoices.map((invoice) => [String(invoice.user), invoice]));
    for (const [id, user] of usersById) {
        const invoice = invoiceByUser.get(id);
        user.lateFee = invoice?.lateFee ?? 0;
        user.totalDue = invoice?.totalDue ?? 0;
        user.principalDue = invoice ? outstandingPaise(invoice) / 100 : 0;
    }
};

/**
 * Admin: update the GLOBAL daily penalty rate (₹/day, ≥ 0).
 * Affects only NEWLY overdue bills — existing snapshots are untouched.
 */
const updateGlobalRate = async (dailyRate, adminId) => {
    if (!Number.isFinite(dailyRate) || dailyRate < 0 || dailyRate > Number.MAX_SAFE_INTEGER / 100) {
        throw new AppError('dailyRate must be a non-negative number', 400);
    }
    const value = toPaise(dailyRate) / 100;
    const current = await getPenaltyConfig();
    const previous = toPaise(current.dailyRate) / 100;

    // Freeze existing overdue bills under the outgoing rate before publishing the new rate.
    const now = new Date();
    const today = new Date(istDayIndex(now) * MS_PER_DAY);
    const latestOverdue = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - (today.getUTCDate() > DUE_DAY ? 1 : 2), 1));
    const unsnapshotted = await Invoice.find({
        penaltyRateSnapshot: null,
        totalPayable: { $gt: 0 },
        isExempt: { $ne: true },
        status: { $ne: 'refunded' },
        $or: [
            { dueDate: { $lt: new Date(today.getTime() - IST_OFFSET_MS) } },
            { dueDate: null, year: { $lt: latestOverdue.getUTCFullYear() } },
            { dueDate: null, year: latestOverdue.getUTCFullYear(), month: { $lte: latestOverdue.getUTCMonth() + 1 } },
        ],
    }).lean();
    await annotatePenalties(unsnapshotted, { rate: previous, strictSnapshot: true, now });

    const config = await PenaltyConfig.findOneAndUpdate(
        { _id: current._id, dailyRate: current.dailyRate ?? null },
        { $set: { dailyRate: value, updatedBy: adminId || null } },
        { new: true, runValidators: true }
    ).lean();
    if (!config) throw new AppError('The penalty rate changed concurrently — reload and retry', 409);
    return config;
};

const MIN_REASON_LENGTH = 5; // mirrors the exemption reason convention

const requireReason = (reason) => {
    const trimmed = typeof reason === 'string' ? reason.trim() : '';
    if (trimmed.length < MIN_REASON_LENGTH) {
        throw new AppError(`A reason of at least ${MIN_REASON_LENGTH} characters is required`, 400);
    }
    return trimmed;
};

const requireInvoice = async (invoiceId) => {
    if (!mongoose.Types.ObjectId.isValid(invoiceId)) {
        throw new AppError('Invalid invoice id', 400);
    }
    const invoice = await Invoice.findById(invoiceId).lean();
    if (!invoice) throw new AppError('Invoice not found', 404);
    return invoice;
};

const appendAudit = (invoice, entry) => {
    const log = Array.isArray(invoice.penaltyAuditLog) ? invoice.penaltyAuditLog : [];
    return { ...invoice, penaltyAuditLog: [...log, entry] };
};

/**
 * Admin: override the penalty RATE on ONE bill (any value ≥ 0).
 * Conditional update on the previous snapshot value — a version check that
 * makes two concurrent overrides serialize (the loser matches 0 docs → 409).
 */
const setPerBillRate = async (invoiceId, dailyRate, { adminId = null, reason = null, fixedAmount } = {}) => {
    const isFixed = fixedAmount !== undefined;
    const input = isFixed ? fixedAmount : dailyRate;
    if (!Number.isFinite(input) || input < 0 || input > Number.MAX_SAFE_INTEGER / 100) {
        throw new AppError('Enter a non-negative late fee or daily rate', 400);
    }
    if (isFixed) reason = requireReason(reason);
    const value = toPaise(input) / 100;
    const invoice = await requireInvoice(invoiceId);

    if (isFixed && !outstandingPaise(invoice)) {
        throw new AppError('Only invoices with outstanding principal can have their late fee edited', 409);
    }
    const oldValue = (isFixed ? invoice.penaltyAmountOverride : invoice.penaltyRateSnapshot) ?? null;
    const updated = await Invoice.findOneAndUpdate(
        { _id: invoice._id, penaltyRateSnapshot: invoice.penaltyRateSnapshot ?? null, penaltyAmountOverride: invoice.penaltyAmountOverride ?? null, ...(isFixed && { paidAmount: invoice.paidAmount, status: invoice.status }) },
        {
            $set: isFixed ? { penaltyAmountOverride: value } : { penaltyRateSnapshot: value, penaltyAmountOverride: null },
            $push: {
                penaltyAuditLog: {
                    action: isFixed ? 'amount_override' : 'rate_override',
                    actor: adminId || null,
                    oldValue,
                    newValue: value,
                    reason: typeof reason === 'string' && reason.trim() ? reason.trim() : null,
                    at: new Date(),
                },
            },
        },
        { new: true, runValidators: true }
    ).lean();

    if (!updated) {
        throw new AppError('The bill was modified concurrently — reload and retry', 409);
    }
    return updated;
};

/**
 * Admin: WAIVE part or all of a bill's accrued penalty. Reason mandatory.
 * Waiver ≤ accrued penalty is validated against the SAME pure function the
 * read path uses, then applied with a conditional update on the CURRENT
 * waived amount — so two concurrent waives can never stack past the accrued
 * penalty (the second update matches 0 docs → 409).
 */
const waivePenalty = async (invoiceId, { amount = null, reason = null, adminId = null } = {}) => {
    const trimmedReason = requireReason(reason);
    const invoice = await requireInvoice(invoiceId);

    if (!carriesDebt(invoice)) {
        throw new AppError('This bill carries no penalty — it is exempt or not a debt', 409);
    }

    await annotatePenalties([invoice]);
    const breakdown = invoice.penalty;

    if (!breakdown?.daysOverdue) {
        throw new AppError('This bill is not overdue yet — nothing to waive', 409);
    }

    const accrued = Math.max(0, toPaise(breakdown.accruedAmount) - toPaise(invoice.lateFeePaid));
    const alreadyWaived = toPaise(invoice.penaltyWaivedAmount);
    const requested = amount == null
        ? accrued - alreadyWaived // full waiver of the remaining accrual
        : toPaise(amount);
    if (requested <= 0) {
        throw new AppError('Waiver amount must be a positive number', 400);
    }
    const newTotalWaived = alreadyWaived + requested;
    if (newTotalWaived > accrued) {
        throw new AppError(
            `Waiver of ₹${requested / 100} exceeds the accrued penalty of ₹${Math.max(0, accrued - alreadyWaived) / 100}`,
            400
        );
    }

    const updated = await Invoice.findOneAndUpdate(
        {
            _id: invoice._id,
            penaltyWaivedAmount: invoice.penaltyWaivedAmount ?? null,
            status: invoice.status ?? null,
            paidAmount: invoice.paidAmount ?? null,
            ...(invoice.penaltyRateSnapshot != null && { penaltyRateSnapshot: invoice.penaltyRateSnapshot }),
        },
        {
            $set: {
                penaltyWaivedAmount: newTotalWaived / 100,
                waiverReason: trimmedReason,
                waivedBy: adminId || null,
                waivedAt: new Date(),
            },
            $push: {
                penaltyAuditLog: {
                    action: 'waive',
                    actor: adminId || null,
                    oldValue: alreadyWaived / 100,
                    newValue: newTotalWaived / 100,
                    reason: trimmedReason,
                    at: new Date(),
                },
            },
        },
        { new: true, runValidators: true }
    ).lean();

    if (!updated) {
        throw new AppError('The bill was modified concurrently — reload and retry', 409);
    }
    return updated;
};

/**
 * Admin: REVERSE a waiver (rule 6 — waiver is reversible). Reason mandatory.
 * Conditional update on `penaltyWaivedAmount > 0` — an unwaive racing a waive
 * or another unwaive can never double-apply.
 */
const unwaivePenalty = async (invoiceId, { reason = null, adminId = null } = {}) => {
    const trimmedReason = requireReason(reason);
    const invoice = await requireInvoice(invoiceId);

    const oldValue = Number(invoice.penaltyWaivedAmount) || 0;
    if (oldValue <= 0) {
        throw new AppError('No waiver is currently applied to this bill', 409);
    }

    const updated = await Invoice.findOneAndUpdate(
        { _id: invoice._id, penaltyWaivedAmount: oldValue },
        {
            $set: {
                penaltyWaivedAmount: 0,
                waiverReason: null,
                waivedBy: null,
                waivedAt: null,
            },
            $push: {
                penaltyAuditLog: {
                    action: 'unwaive',
                    actor: adminId || null,
                    oldValue,
                    newValue: 0,
                    reason: trimmedReason,
                    at: new Date(),
                },
            },
        },
        { new: true, runValidators: true }
    ).lean();

    if (!updated) {
        throw new AppError('The bill was modified concurrently — reload and retry', 409);
    }
    return updated;
};

module.exports = {
    DEFAULT_DAILY_RATE,
    SETTLEMENT_TOLERANCE,
    computePenalty,
    getDueDate,
    istDayIndex,
    getGlobalDailyRate,
    resolveActiveUntil,
    resolvePaidAtFromPayments,
    annotatePenalties,
    annotateMemberPenalties,
    getCollectableLateFee,
    updateGlobalRate,
    setPerBillRate,
    waivePenalty,
    unwaivePenalty,
    // exposed for tests / internal reuse
    __internals: { appendAudit, requireInvoice, requireReason },
};
