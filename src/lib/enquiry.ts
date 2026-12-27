/** Shared by the contact form and the server, so both apply the same rules. */
export const categories = {
  general: 'General Enquiry',
  service: 'Service Enquiry',
  partnership: 'Business Partnership',
  support: 'Customer Support',
  press: 'Press and Media',
  other: 'Other',
} as const;

export interface Enquiry { name: string; email: string; phone: string; category: keyof typeof categories; subject: string; message: string }

const oneLine = (v: unknown, max: number) => String(v ?? '').replace(/[\r\n\t\0]+/g, ' ').trim().slice(0, max + 1);

const EMAIL = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;".]{2,}$/;

/** Name, email, telephone and consent: common to both forms. */
function person(input: Record<string, unknown>) {
  const data = { name: oneLine(input.name, 100), email: oneLine(input.email, 200), phone: oneLine(input.phone, 30) };
  const errors: Record<string, string> = {};
  if (data.name.length < 2) errors.name = 'Enter your full name.';
  else if (data.name.length > 100) errors.name = 'Shorten your name to 100 characters.';
  if (data.email.length > 200 || !EMAIL.test(data.email)) errors.email = 'Enter an email address, such as name@company.com.';
  if (!/^\+?[\d\s().-]{7,30}$/.test(data.phone) || data.phone.replace(/\D/g, '').length < 7) errors.phone = 'Enter a telephone number, with the country code if outside Nigeria.';
  if (!agreed(input.consent)) errors.consent = 'Confirm that we may use your details to reply.';
  return { data, errors };
}
const agreed = (v: unknown) => v === 'yes' || v === 'on' || v === true;

export function validate(input: Record<string, unknown>): { errors: Record<string, string>; data: Enquiry } {
  const { data: who, errors } = person(input);
  const data = {
    ...who,
    category: oneLine(input.category, 20) as Enquiry['category'],
    subject: oneLine(input.subject, 150),
    message: String(input.message ?? '').trim().slice(0, 5001),
  };
  if (!Object.hasOwn(categories, data.category)) errors.category = 'Choose an enquiry category.';
  if (data.subject.length < 3) errors.subject = 'Enter a subject.';
  else if (data.subject.length > 150) errors.subject = 'Shorten the subject to 150 characters.';
  if (data.message.length < 10) errors.message = 'Tell us a little more, in at least 10 characters.';
  else if (data.message.length > 5000) errors.message = 'Shorten your message to 5,000 characters.';
  return { errors, data };
}

/** Keys match the service ids, so each service can link to the form with its type selected. */
export const loanTypes = {
  'digital-lending': 'Personal loan',
  'business-financing': 'Business loan or credit facility',
  'asset-finance': 'Asset finance',
  'education-finance': 'Education loan',
} as const;
export const applicants = { individual: 'An individual', business: 'A business' } as const;

export interface LoanApplication { name: string; email: string; phone: string; type: keyof typeof loanTypes; applicant: keyof typeof applicants; amount: number; months: number; purpose: string }

export function validateLoan(input: Record<string, unknown>): { errors: Record<string, string>; data: LoanApplication } {
  const { data: who, errors } = person(input);
  const data = {
    ...who,
    type: oneLine(input.type, 30) as LoanApplication['type'],
    applicant: oneLine(input.applicant, 20) as LoanApplication['applicant'],
    amount: Number(oneLine(input.amount, 20).replace(/[₦,\s]/g, '') || NaN),
    months: Number(oneLine(input.months, 5) || NaN),
    purpose: String(input.purpose ?? '').trim().slice(0, 2001),
  };
  if (!Object.hasOwn(loanTypes, data.type)) errors.type = 'Choose the type of loan.';
  if (!Object.hasOwn(applicants, data.applicant)) errors.applicant = 'Choose who the loan is for.';
  if (!(data.amount >= 1 && data.amount <= 1e12)) errors.amount = 'Enter the amount in naira, such as 500,000.';
  if (!(Number.isInteger(data.months) && data.months >= 1 && data.months <= 360)) errors.months = 'Enter the number of months.';
  if (data.purpose.length < 10) errors.purpose = 'Tell us what the loan is for, in at least 10 characters.';
  else if (data.purpose.length > 2000) errors.purpose = 'Shorten this to 2,000 characters.';
  if (!agreed(input.bureau)) errors.bureau = 'We need your consent to a credit bureau search before we can consider a loan.';
  return { errors, data };
}
