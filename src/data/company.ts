/**
 * Corporate details as published on www.paratusbanca.com in December 2026.
 * That site trades as "K.F.K Paratus Ltd"; the name below follows the redesign brief.
 * Leave a field empty rather than guess, and the site will omit it.
 */
export const company = {
  name: 'PARATUS BANCA LTD',
  shortName: 'Paratus Banca',
  city: 'Lagos, Nigeria',
  street: '14 Oremiji Street, Computer Village, Ikeja',
  phone: '+234 802 525 3804',
  phoneHref: 'tel:+2348025253804',
  email: 'kfk@paratusbanca.com',
  portal: 'https://partner.paratusbanca.com/login',
  /** Official profiles only, e.g. { name: 'LinkedIn', url: 'https://…' }. Hidden while empty. */
  social: [] as { name: string; url: string }[],
  statement:
    'Accessible financial solutions for individuals and businesses, from lending and credit facilities to payments and international remittance.',
};

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Leadership Team', href: '/leadership' },
  { label: 'Contact Us', href: '/contact' },
  { label: 'Press', href: '/press' },
];
