import type { APIRoute } from 'astro';
import nodemailer from 'nodemailer';
import { applicants, categories, loanTypes, validate, validateLoan } from '../../lib/enquiry';

export const prerender = false;

const LIMIT = 5;
const WINDOW = 15 * 60_000;
const hits = new Map<string, number[]>();

function limited(ip: string) {
  const now = Date.now();
  if (hits.size > 5000) for (const [key, times] of hits) if (now - times[times.length - 1] > WINDOW) hits.delete(key);
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= LIMIT) return true;
  hits.set(ip, [...recent, now]);
  return false;
}

const reply = (status: number, body: object) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

function enquiryMail(input: Record<string, unknown>) {
  const { errors, data } = validate(input);
  const category = categories[data.category];
  return { errors, data, mail: {
    subject: `[${category}] ${data.subject}`,
    text: `Name: ${data.name}\nEmail: ${data.email}\nTelephone: ${data.phone}\nCategory: ${category}\n\n${data.message}\n`,
  } };
}

function loanMail(input: Record<string, unknown>) {
  const { errors, data } = validateLoan(input);
  const amount = `NGN ${data.amount.toLocaleString('en-NG')}`;
  return { errors, data, mail: {
    subject: `[Loan Application] ${loanTypes[data.type]}, ${amount}`,
    text: `Name: ${data.name}\nEmail: ${data.email}\nTelephone: ${data.phone}\nLoan type: ${loanTypes[data.type]}\nApplicant: ${applicants[data.applicant]}\nAmount: ${amount}\nPeriod: ${data.months} months\nCredit bureau search: consent given on the website at ${new Date().toISOString()}\n\nPurpose:\n${data.purpose}\n`,
  } };
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply(415, { error: 'Unsupported content type.' });
  const raw = await request.text();
  if (raw.length > 30_000) return reply(413, { error: 'Your message is too long.' });
  let input: Record<string, unknown>;
  try {
    input = JSON.parse(raw);
    if (!input || typeof input !== 'object') throw new Error();
  } catch { return reply(400, { error: 'We could not read that submission.' }); }

  // Spam: a hidden field people never see, and a minimum time to complete the form.
  // Bots get an ordinary success so that they learn nothing.
  const elapsed = Number(input.elapsed);
  if (input.website || !(elapsed >= 3000)) return reply(200, { ok: true });

  const loan = input.form === 'loan';
  const { errors, data, mail } = loan ? loanMail(input) : enquiryMail(input);
  if (Object.keys(errors).length) return reply(422, { errors });

  const env = process.env;
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    console.error('Contact form: SMTP is not configured, so the enquiry was not sent.');
    return reply(503, { error: 'Online submission is not available at the moment.' });
  }
  const forwarded = env.TRUST_PROXY === 'true' ? request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() : undefined;
  if (limited(forwarded || clientAddress)) return reply(429, { error: 'You have sent several messages. Please wait 15 minutes and try again.' });

  const port = Number(env.SMTP_PORT || 465);
  try {
    await nodemailer.createTransport({
      host: env.SMTP_HOST, port, secure: port === 465, requireTLS: port !== 465 && env.SMTP_ALLOW_INSECURE !== 'true',
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS }, connectionTimeout: 10_000, socketTimeout: 15_000,
    }).sendMail({
      from: { name: 'KFK Paratus website', address: env.CONTACT_FROM || env.SMTP_USER },
      to: env.CONTACT_TO || 'kfk@paratusbanca.com',
      replyTo: { name: data.name, address: data.email },
      ...mail,
    });
  } catch (error) {
    console.error('Contact form: delivery failed.', error instanceof Error ? error.message : error);
    return reply(502, { error: 'We could not send your message.' });
  }
  return reply(200, { ok: true });
};
