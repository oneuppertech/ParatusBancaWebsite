/**
 * Corporate details as published on www.paratusbanca.com in December 2026, except
 * the telephone number, which the company updated in January 2027.
 * The name and regulatory status were supplied by the company.
 * Leave a field empty rather than guess, and the site will omit it.
 */
export const company = {
  name: 'KFK PARATUS LTD',
  shortName: 'KFK Paratus',
  city: 'Lagos, Nigeria',
  /**
   * Regulatory status, as stated by the company. Fill in both the regulator and the licence
   * number, e.g. regulator: 'Central Bank of Nigeria', licence: '…', and the site shows them with
   * a tick, so that customers can check the claim for themselves. Without both there is no tick.
   */
  status: 'Registered and approved lender (Other Financial Institution)',
  regulator: '',
  licence: '',
  street: '14 Oremiji Street, Computer Village, Ikeja',
  phone: '+234 802 525 3877',
  phoneHref: 'tel:+2348025253877',
  /** International format, digits only. Must be a number registered on WhatsApp. */
  whatsapp: '2348025253877',
  email: 'kfk@paratusbanca.com',
  portal: 'https://partner.paratusbanca.com/login',
  /** Official profiles only, e.g. { name: 'LinkedIn', url: 'https://…' }. Hidden while empty. */
  social: [] as { name: string; url: string }[],
  statement:
    'Accessible financial solutions for individuals and businesses, from lending and credit facilities to payments and international remittance.',
};

export const policies = [
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms and Conditions', href: '/terms' },
  { label: 'AML and KYC Policy', href: '/aml-policy' },
  { label: 'Responsible Lending', href: '/responsible-lending' },
  { label: 'Complaints', href: '/complaints' },
];

export const applyLink = { label: 'Apply for a Loan', href: '/apply' };

export const whatsappHref = `https://wa.me/${company.whatsapp}?text=${encodeURIComponent('Hello KFK Paratus, I would like to ask about your services.')}`;

export const licensed = Boolean(company.regulator && company.licence);

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Leadership Team', href: '/leadership' },
  { label: 'Contact Us', href: '/contact' },
  { label: 'Press', href: '/press' },
];
