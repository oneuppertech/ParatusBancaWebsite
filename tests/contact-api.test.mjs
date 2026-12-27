// Runs the built server (npm run build first) against a minimal local SMTP server.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import { spawn } from 'node:child_process';

const mail = [];
const smtp = net.createServer((socket) => {
  let data = null;
  let buffer = '';
  socket.write('220 test\r\n');
  socket.on('data', (chunk) => {
    buffer += chunk;
    for (let i; (i = buffer.indexOf('\r\n')) >= 0;) {
      const line = buffer.slice(0, i);
      buffer = buffer.slice(i + 2);
      if (data) {
        if (line === '.') { mail.push(data.join('\n')); data = null; socket.write('250 ok\r\n'); } else data.push(line);
      } else if (/^EHLO/i.test(line)) socket.write('250-test\r\n250 AUTH PLAIN\r\n');
      else if (/^AUTH/i.test(line)) socket.write('235 ok\r\n');
      else if (/^DATA/i.test(line)) { data = []; socket.write('354 go\r\n'); }
      else if (/^QUIT/i.test(line)) { socket.end('221 bye\r\n'); }
      else socket.write('250 ok\r\n');
    }
  });
  socket.on('error', () => {});
});
const servers = [];
async function start(port, env) {
  servers.push(spawn(process.execPath, ['dist/server/entry.mjs'], { env: { ...process.env, HOST: '127.0.0.1', PORT: String(port), ...env }, stdio: 'ignore' }));
  for (let i = 0; i < 60; i++) {
    try { await fetch(`http://127.0.0.1:${port}/`); return; } catch { await new Promise((r) => setTimeout(r, 100)); }
  }
  throw new Error('server did not start');
}
before(async () => {
  await new Promise((r) => smtp.listen(0, '127.0.0.1', r));
  await Promise.all([
    start(4411, { SMTP_HOST: '127.0.0.1', SMTP_PORT: String(smtp.address().port), SMTP_USER: 'site@example.com', SMTP_PASS: 'x', SMTP_ALLOW_INSECURE: 'true' }),
    start(4412, { SMTP_HOST: '' }),
  ]);
});
after(() => { servers.forEach((s) => s.kill()); smtp.close(); });

const good = { name: 'Ada Obi', email: 'ada@example.com', phone: '+2348000000000', category: 'service', subject: 'Facility', message: 'Please tell me more.', consent: 'yes', elapsed: 9000 };
const post = (body, port = 4411) => fetch(`http://127.0.0.1:${port}/api/contact`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

test('invalid enquiries return field errors', async () => {
  const r = await post({ ...good, email: 'nope' });
  assert.equal(r.status, 422);
  assert.ok((await r.json()).errors.email);
});
test('spam is dropped silently', async () => {
  assert.equal((await post({ ...good, website: 'x' })).status, 200);
  assert.equal((await post({ ...good, elapsed: 200 })).status, 200);
  assert.equal(mail.length, 0);
});
test('unconfigured mail is reported, never faked as success', async () => assert.equal((await post(good, 4412)).status, 503));
test('loan applications need bureau consent, then arrive with it recorded', async () => {
  const loan = { ...good, form: 'loan', type: 'asset-finance', applicant: 'business', amount: '2,500,000', months: '12', purpose: 'Delivery van for the shop' };
  const refused = await post(loan);
  assert.equal(refused.status, 422);
  assert.ok((await refused.json()).errors.bureau);
  assert.equal((await post({ ...loan, bureau: 'yes' })).status, 200);
  assert.match(mail[0], /Subject: \[Loan Application\] Asset finance, NGN 2,500,000/);
  assert.match(mail[0], /consent given/);
  mail.length = 0;
});
test('delivers, then limits repeat senders', async () => {
  for (let i = 0; i < 4; i++) assert.equal((await post(good)).status, 200);
  assert.equal(mail.length, 4);
  assert.match(mail[0], /Subject: \[Service Enquiry\] Facility/);
  assert.match(mail[0], /Reply-To: Ada Obi <ada@example.com>/);
  assert.equal((await post(good)).status, 429);
});
