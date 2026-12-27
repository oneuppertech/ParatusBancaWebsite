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

export function validate(input: Record<string, unknown>): { errors: Record<string, string>; data: Enquiry } {
  const data = {
    name: oneLine(input.name, 100),
    email: oneLine(input.email, 200),
    phone: oneLine(input.phone, 30),
    category: oneLine(input.category, 20) as Enquiry['category'],
    subject: oneLine(input.subject, 150),
    message: String(input.message ?? '').trim().slice(0, 5001),
  };
  const errors: Record<string, string> = {};
  if (data.name.length < 2) errors.name = 'Enter your full name.';
  else if (data.name.length > 100) errors.name = 'Shorten your name to 100 characters.';
  if (data.email.length > 200 || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;".]{2,}$/.test(data.email)) errors.email = 'Enter an email address, such as name@company.com.';
  if (!/^\+?[\d\s().-]{7,30}$/.test(data.phone) || data.phone.replace(/\D/g, '').length < 7) errors.phone = 'Enter a telephone number, with the country code if outside Nigeria.';
  if (!Object.hasOwn(categories, data.category)) errors.category = 'Choose an enquiry category.';
  if (data.subject.length < 3) errors.subject = 'Enter a subject.';
  else if (data.subject.length > 150) errors.subject = 'Shorten the subject to 150 characters.';
  if (data.message.length < 10) errors.message = 'Tell us a little more, in at least 10 characters.';
  else if (data.message.length > 5000) errors.message = 'Shorten your message to 5,000 characters.';
  if (!['yes', 'on', true].includes(input.consent as string)) errors.consent = 'Confirm that we may use your details to reply.';
  return { errors, data };
}
