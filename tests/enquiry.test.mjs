import test from 'node:test';
import assert from 'node:assert/strict';
import { validate } from '../src/lib/enquiry.ts';

const good = { name: 'Ada Obi', email: 'ada@example.com', phone: '+234 800 000 0000', category: 'service', subject: 'Facility', message: 'Please tell me more.', consent: 'yes' };

test('accepts a complete enquiry', () => assert.deepEqual(validate(good).errors, {}));
test('reports every missing field', () => assert.deepEqual(Object.keys(validate({}).errors).sort(), ['category', 'consent', 'email', 'message', 'name', 'phone', 'subject']));
test('rejects malformed values', () => {
  for (const [key, value] of [['email', 'a@b'], ['email', 'a@b.com,c@d.com'], ['phone', '-------'], ['category', 'toString'], ['message', 'x'.repeat(5001)], ['subject', 'x'.repeat(151)]])
    assert.ok(validate({ ...good, [key]: value }).errors[key], `${key}: ${value.slice(0, 20)}`);
});
test('strips line breaks that could inject mail headers', () => assert.equal(validate({ ...good, subject: 'Hi\r\nBcc: x@y.com' }).data.subject, 'Hi Bcc: x@y.com'));
