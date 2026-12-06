jest.mock('nodemailer', () => ({ createTransport: jest.fn(() => mockTransport) }));
jest.mock('../../src/config', () => ({
    app: { env: 'test' },
    email: { from: 'sender@example.com', smtp: { host: 'smtp.example.com', port: '465' } },
}));
jest.mock('../../src/utils/logger', () => ({ info: jest.fn(), warn: jest.fn(), error: jest.fn() }));

const mockTransport = { sendMail: jest.fn(), close: jest.fn() };
const nodemailer = require('nodemailer');
const logger = require('../../src/utils/logger');
const { sendEmail, sendNewUserAlertToAdmin, sendInvoiceEmail } = require('../../src/services/email.service');

const mail = { to: 'member@example.com', subject: 'Account update', text: 'Private content' };
const smtpError = (responseCode) => Object.assign(new Error('private relay response'), {
    code: 'EENVELOPE', responseCode,
});

beforeEach(() => {
    jest.useFakeTimers();
    mockTransport.sendMail.mockReset();
    mockTransport.close.mockClear();
    logger.warn.mockClear();
    logger.error.mockClear();
});

afterEach(() => jest.useRealTimers());

it('retries explicit 452 responses twice with exponential backoff and a stable Message-ID', async () => {
    mockTransport.sendMail.mockRejectedValueOnce(smtpError(452)).mockRejectedValueOnce(smtpError(452)).mockResolvedValueOnce({});
    const result = sendEmail(mail);

    await jest.advanceTimersByTimeAsync(999);
    expect(mockTransport.sendMail).toHaveBeenCalledTimes(1);
    await jest.advanceTimersByTimeAsync(1);
    expect(mockTransport.sendMail).toHaveBeenCalledTimes(2);
    await jest.advanceTimersByTimeAsync(1999);
    expect(mockTransport.sendMail).toHaveBeenCalledTimes(2);
    await jest.advanceTimersByTimeAsync(1);
    await expect(result).resolves.toBe(true);

    expect(mockTransport.sendMail).toHaveBeenCalledTimes(3);
    expect(new Set(mockTransport.sendMail.mock.calls.map(([message]) => message.messageId)).size).toBe(1);
    expect(nodemailer.createTransport).toHaveBeenCalledWith(expect.objectContaining({ pool: true, maxRequeues: 0, secure: true }));
    expect(mockTransport.close).not.toHaveBeenCalled();
});

it('ends persistent 4xx failures at three attempts', async () => {
    mockTransport.sendMail.mockRejectedValue(smtpError(450));
    const result = expect(sendEmail(mail)).rejects.toMatchObject({ smtpCode: 450, attempts: 3, deliveryUncertain: false });
    await jest.advanceTimersByTimeAsync(3000);
    await result;
    expect(mockTransport.sendMail).toHaveBeenCalledTimes(3);
});

it('rejects a 5xx immediately and keeps SMTP text and message content out of logs', async () => {
    mockTransport.sendMail.mockRejectedValue(smtpError(550));
    await expect(sendEmail(mail)).rejects.toMatchObject({ message: 'Email send failed (550)', smtpCode: 550, attempts: 1 });
    expect(mockTransport.sendMail).toHaveBeenCalledTimes(1);
    expect(logger.error).toHaveBeenCalledWith('[Email] Send failed', expect.objectContaining({ status: 'failed', smtpCode: 550, attempts: 1 }));
    expect(JSON.stringify(logger.error.mock.calls)).not.toMatch(/private relay response|Private content|member@example/);
});

it('does not resubmit when SMTP acceptance is uncertain', async () => {
    mockTransport.sendMail.mockRejectedValue(Object.assign(new Error('reply lost'), { code: 'ECONNRESET' }));
    await expect(sendEmail(mail)).rejects.toMatchObject({ deliveryUncertain: true, attempts: 1 });
    expect(mockTransport.sendMail).toHaveBeenCalledTimes(1);
});

it('isolates failures in the administrator alert batch', async () => {
    mockTransport.sendMail.mockRejectedValueOnce(smtpError(550)).mockResolvedValueOnce({});
    const result = await sendNewUserAlertToAdmin(['admin1@example.com', 'admin2@example.com'], { name: 'Member', email: mail.to });
    expect(result.map(({ status }) => status)).toEqual(['rejected', 'fulfilled']);
    expect(mockTransport.sendMail).toHaveBeenCalledTimes(2);
});

it('includes the invoice fee and balance in the email and preserves its PDF attachment', async () => {
    const pdf = Buffer.from('invoice');
    await sendInvoiceEmail(mail.to, 'Member', 'March 2027', pdf, 'invoice.pdf', { lateFee: 10.1, totalDue: 90.11 });
    expect(mockTransport.sendMail).toHaveBeenCalledWith(expect.objectContaining({
        text: expect.stringContaining('Late fee ₹10.10. Balance due ₹90.11.'),
        attachments: [{ filename: 'invoice.pdf', content: pdf, contentType: 'application/pdf' }],
    }));
});
