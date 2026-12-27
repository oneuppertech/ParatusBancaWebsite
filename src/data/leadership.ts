import type { ImageMetadata } from 'astro';
import kanayo from '../assets/leadership/kanayo-kemuwa.jpg';
import asana from '../assets/leadership/asana-peterson.jpg';
import favour from '../assets/leadership/favour-oluchi.jpg';
import ayo from '../assets/leadership/adesope-ayo.jpg';

/**
 * Names, positions and photographs as published on www.paratusbanca.com/about-us (December 2026).
 * Kanayo Frank Kemuwa's biography comes from that page. The others describe the role only and
 * contain no career history; ask each person to supply and approve their own details.
 */
export interface Leader {
  name: string;
  role: string;
  photo: ImageMetadata;
  summary?: string;
  bio: string[];
  /** Dedicated profile page, if there is one. */
  page?: string;
}

export const leaders: Leader[] = [
  {
    name: 'Kanayo Frank Kemuwa',
    role: 'Co-Founder and Chief RegTech Officer',
    photo: kanayo,
    page: '/founder',
    summary: 'Contributes to strategic direction, compliance, risk management and technology development.',
    bio: [
      'Kanayo Frank Kemuwa is a fintech entrepreneur and Co-Founder of Paratus, where he contributes to the company’s strategic direction, compliance, risk management and technology development.',
      'With over a decade of experience across financial services, risk, compliance and regulatory technology, Kanayo brings a strong understanding of the challenges facing individuals and businesses seeking accessible financial solutions.',
      'At Paratus, he is focused on building responsible and technology-driven financial services across lending, credit, asset finance, educational loans, exam financing and international remittance facilitation through approved and licensed partners.',
      'His vision is to help make financial services more accessible, transparent and responsive to the everyday needs of customers and businesses.',
    ],
  },
  {
    name: 'Asana Peterson',
    role: 'Managing Director',
    photo: asana,
    summary: 'Leads the management of the company and the delivery of its strategy.',
    bio: [
      'Asana Peterson is Managing Director of KFK Paratus Ltd, with overall responsibility for managing the company and putting its strategy into practice.',
      'The role spans lending, credit facilities, asset and education finance, and remittance facilitation. It also covers the company’s relationships with customers, financial institutions and strategic partners.',
      'As Managing Director, Asana works with the management team to keep growth, service quality and responsible lending in balance.',
    ],
  },
  {
    name: 'Favour Oluchi',
    role: 'Director',
    photo: favour,
    summary: 'Contributes to governance, oversight and the direction of the company.',
    bio: [
      'Favour Oluchi is a Director of KFK Paratus Ltd and takes part in setting the company’s direction and overseeing its performance.',
      'The role supports sound governance: reviewing important decisions, considering risk and helping to ensure that the company’s policies are followed in practice.',
      'Favour works with fellow directors and management to support the company’s commitment to professionalism, integrity and customer satisfaction.',
    ],
  },
  {
    name: 'Adesope Ayo',
    role: 'Chief Financial Officer',
    photo: ayo,
    summary: 'Oversees financial planning, reporting and control.',
    bio: [
      'Adesope Ayo is Chief Financial Officer of KFK Paratus Ltd, with responsibility for financial planning, reporting and control.',
      'The role covers budgeting, liquidity and the financial oversight of the company’s lending activities, and gives management the information it needs to make decisions.',
      'Adesope works with the management team to support disciplined growth and careful use of the company’s resources.',
    ],
  },
];
