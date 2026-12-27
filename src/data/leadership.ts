import type { ImageMetadata } from 'astro';
import kanayo from '../assets/leadership/kanayo-kemuwa.jpg';
import asana from '../assets/leadership/asana-peterson.jpg';
import favour from '../assets/leadership/favour-oluchi.jpg';
import ayo from '../assets/leadership/adesope-ayo.jpg';

/**
 * Names, positions and photographs as published on www.paratusbanca.com/about-us (December 2026).
 * Only one biography was published. Leave `bio` empty until the person has approved theirs.
 */
export interface Leader {
  name: string;
  role: string;
  photo: ImageMetadata;
  summary?: string;
  bio: string[];
}

export const leaders: Leader[] = [
  {
    name: 'Kanayo Frank Kemuwa',
    role: 'Co-Founder and Chief RegTech Officer',
    photo: kanayo,
    summary: 'Contributes to strategic direction, compliance, risk management and technology development.',
    bio: [
      'Kanayo Frank Kemuwa is a fintech entrepreneur and Co-Founder of Paratus, where he contributes to the company’s strategic direction, compliance, risk management and technology development.',
      'With over a decade of experience across financial services, risk, compliance and regulatory technology, Kanayo brings a strong understanding of the challenges facing individuals and businesses seeking accessible financial solutions.',
      'At Paratus, he is focused on building responsible and technology-driven financial services across lending, credit, asset finance, educational loans, exam financing and international remittance facilitation through approved and licensed partners.',
      'His vision is to help make financial services more accessible, transparent and responsive to the everyday needs of customers and businesses.',
    ],
  },
  { name: 'Asana Peterson', role: 'Managing Director', photo: asana, bio: [] },
  { name: 'Favour Oluchi', role: 'Director', photo: favour, bio: [] },
  { name: 'Adesope Ayo', role: 'Chief Financial Officer', photo: ayo, bio: [] },
];
