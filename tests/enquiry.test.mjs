import test from 'node:test';
import assert from 'node:assert/strict';
import { validate, validateLoan } from '../src/lib/enquiry.ts';

const good = { name: 'Ada Obi', email: 'ada@example.com', phone: '+234 800 000 0000', category: 'service', subject: 'Facility', message: 'Please tell me more.', consent: 'yes' };

test('accepts a complete enquiry', () => assert.deepEqual(validate(good).errors, {}));
test('reports every missing field', () => assert.deepEqual(Object.keys(validate({}).errors).sort(), ['category', 'consent', 'email', 'message', 'name', 'phone', 'subject']));
test('rejects malformed values', () => {
  for (const [key, value] of [['email', 'a@b'], ['email', 'a@b.com,c@d.com'], ['phone', '-------'], ['category', 'toString'], ['message', 'x'.repeat(5001)], ['subject', 'x'.repeat(151)]])
    assert.ok(validate({ ...good, [key]: value }).errors[key], `${key}: ${value.slice(0, 20)}`);
});
test('strips line breaks that could inject mail headers', () => assert.equal(validate({ ...good, subject: 'Hi\r\nBcc: x@y.com' }).data.subject, 'Hi Bcc: x@y.com'));

const loan = { name: 'Ada Obi', email: 'ada@example.com', phone: '+234 800 000 0000', type: 'digital-lending', applicant: 'individual', amount: '₦500,000', months: '6', purpose: 'School fees for the term', consent: 'yes', bureau: 'yes' };
test('accepts a complete loan application', () => { const { errors, data } = validateLoan(loan); assert.deepEqual(errors, {}); assert.equal(data.amount, 500000); });
test('requires credit bureau consent and sensible figures', () => {
  for (const [key, value] of [['bureau', ''], ['amount', '0'], ['amount', 'abc'], ['amount', ''], ['months', '1.5'], ['months', ''], ['type', 'constructor']])
    assert.ok(validateLoan({ ...loan, [key]: value }).errors[key], `${key}: ${value}`);
});
