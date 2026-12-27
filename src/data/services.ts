export interface Service {
  id: string;
  title: string;
  icon: string;
  short: string;
  overview: string[];
  features: string[];
  benefits: string[];
  requirements: string[];
  /** Limits and third-party dependencies, always shown beside the service. */
  note: string;
  faqs: { q: string; a: string }[];
}

/** Applies to every service that involves a loan. */
const bureauCheck = {
  q: 'Will you check my credit history?',
  a: 'Yes. With your consent, we carry out a credit bureau search before any loan is disbursed. The result is one part of our assessment, alongside your income, commitments and the purpose of the loan.',
};
const bureauConsent = 'Consent to a credit bureau search before disbursement';

export const services: Service[] = [
  {
    id: 'digital-lending',
    title: 'Digital Lending',
    icon: 'lending',
    short: 'Flexible personal loans for expenses, planned purchases and short-term needs.',
    overview: [
      'Our personal loans help you manage everyday expenses, planned purchases and short-term financial needs. You begin by completing your Know Your Customer (KYC) details, and our team reviews the request with you from there.',
      'Every application is assessed on its own merits. We explain the terms, the cost and the repayment schedule before you commit to anything.',
    ],
    features: ['Finance for personal expenses and planned purchases', 'Repayment terms discussed around your circumstances', 'Direct contact with our team while your request is reviewed'],
    benefits: ['Structured around your needs', 'Understand the full cost before you accept', 'Speak to a person when you need to'],
    requirements: ['Completed KYC details and valid identification', 'Information that supports your ability to repay', 'Any further documents requested during review', bureauConsent],
    note: 'All lending is subject to KYC verification, a credit bureau search, assessment and agreed terms. Submitting an application does not guarantee approval.',
    faqs: [
      { q: 'How do I apply?', a: 'Start by completing your KYC details. If you would like to talk it through first, send us an enquiry and we will explain what is needed.' },
      { q: 'How is my application assessed?', a: 'We review the information you provide, verify your identity and consider whether the facility is affordable and appropriate for you.' },
      { q: 'What will it cost?', a: 'The rate and any charges depend on the facility. They are set out in your offer, so you can review them before accepting.' },
      bureauCheck,
    ],
  },
  {
    id: 'business-financing',
    title: 'Business Financing',
    icon: 'business',
    short: 'Business loans and credit facilities for operations, working capital and expansion.',
    overview: [
      'Businesses rarely need capital on a convenient schedule. Our business loans and credit facilities are designed to support operations, working capital, expansion and other business needs.',
      'Partners with active facilities can follow them through the Paratus Partner Portal.',
    ],
    features: ['Business loans for operations and expansion', 'Credit facilities for ongoing requirements', 'Spot loans for specific, short-term needs', 'Facility tracking in the Partner Portal for eligible partners'],
    benefits: ['Funding structured around a defined business purpose', 'Clear sight of active facilities', 'Direct access to the team managing your request'],
    requirements: ['Company registration documents', 'KYC details for directors and signatories', 'Information on the purpose of funds and source of repayment', bureauConsent],
    note: 'Facilities are subject to a credit bureau search, credit assessment, documentation and agreed terms. Availability, amount and tenor are not guaranteed.',
    faqs: [
      { q: 'What is the difference between a credit facility and a spot loan?', a: 'A credit facility is an arrangement you can use within agreed limits. A spot loan is a single advance for a specific, usually short-term, purpose.' },
      { q: 'Can new businesses apply?', a: 'You are welcome to enquire. What we can offer depends on the information available for assessment.' },
      bureauCheck,
    ],
  },
  {
    id: 'financial-support-evidence',
    title: 'Financial Support Evidence',
    icon: 'proof',
    short: 'Help in arranging documentation of available funds for legitimate, verifiable purposes.',
    overview: [
      'Financial support evidence shows that a stated sum is available for a particular purpose, such as a transaction, a tender or an application. We help eligible customers through the process of arranging it.',
      'The service depends on participating banks. The bank, not KFK Paratus, controls the account, its own compliance checks and any document it issues.',
    ],
    features: ['A guided KYC and application process', 'Requests and expiry dates visible to partners in the Partner Portal', 'Coordination with the participating bank'],
    benefits: ['One team guiding you through each step', 'Clear documentation requirements from the start', 'Early notice of anything that may affect your timeline'],
    requirements: ['Completed KYC details and valid identification', 'A lawful, clearly stated purpose', 'Consent to a credit bureau search where the service involves a loan', 'Supporting documents requested by us or the bank'],
    note: 'Banks apply their own checks and may decline, delay or withdraw a request. The institution receiving the evidence decides whether to accept it. We cannot guarantee either outcome.',
    faqs: [
      { q: 'How does the process work?', a: 'You complete KYC and tell us the purpose. We review the request, agree the terms with you and submit what is required to the participating bank. The bank then completes its own checks.' },
      { q: 'Who issues the document?', a: 'Any bank document is issued by the bank that holds the account, under its own rules. KFK Paratus does not issue bank documents.' },
      { q: 'Does it guarantee that my application will succeed?', a: 'No. Embassies, counterparties and other recipients make their own decisions. You must be truthful with them about the source and nature of the funds, including whether they are borrowed.' },
      { q: 'How long does the evidence remain valid?', a: 'It is limited to the period agreed for your request. Confirm the period your recipient needs before you apply.' },
    ],
  },
  {
    id: 'remittance-payments',
    title: 'International Remittance and Payments',
    icon: 'currency',
    short: 'Send and receive money across borders through established, licensed partners.',
    overview: [
      'Our remittance service helps customers send and receive funds internationally. Transfers are carried out by approved and licensed financial partners.',
      'We also provide access to convenient payment services, supported by the institutions we work with.',
    ],
    features: ['International transfers, sent and received', 'Everyday payment and transfer services', 'Execution through approved and licensed partners'],
    benefits: ['Help from our team before and during a transfer', 'Clear guidance on the details each payment requires', 'Charges confirmed before you proceed'],
    requirements: ['Completed KYC details and valid identification', 'The purpose of the payment, with evidence where required', 'Verified beneficiary details'],
    note: 'Paratus facilitates remittances and does not complete them itself. Rates, timing and completion depend on the partner institution and applicable foreign exchange rules.',
    faqs: [
      { q: 'Who carries out the transfer?', a: 'An approved and licensed financial partner. We help you prepare the request and keep you informed.' },
      { q: 'How long will a transfer take?', a: 'It depends on the currency, the destination and checks by the institutions involved. We will give you an estimate once we have the details.' },
    ],
  },
  {
    id: 'asset-finance',
    title: 'Asset Finance',
    icon: 'asset',
    short: 'Finance for eligible assets, structured to support acquisition and growth.',
    overview: [
      'Acquire the assets you need without paying the full cost at once. We finance eligible assets for individuals and businesses, with repayments agreed in advance.',
    ],
    features: ['Finance for eligible assets', 'An agreed repayment schedule', 'Options for individuals and businesses'],
    benefits: ['Keep cash available for other priorities', 'Plan around predictable payments', 'Put the asset to work sooner'],
    requirements: ['Completed KYC details and valid identification', 'Details or a quotation for the asset', 'Evidence of your ability to meet the repayments', bureauConsent],
    note: 'Financing is subject to eligibility, assessment and agreed terms. The total cost of financing may exceed the cash price.',
    faqs: [
      { q: 'Which assets are eligible?', a: 'Eligibility is considered case by case. Send us the details and we will confirm whether we can help.' },
      { q: 'What happens if I miss a repayment?', a: 'Contact us as early as possible. The consequences of late payment are set out in your agreement.' },
      bureauCheck,
    ],
  },
  {
    id: 'education-finance',
    title: 'Education Finance',
    icon: 'education',
    short: 'Support for tuition, school fees, examinations and related education costs.',
    overview: [
      'Education costs often fall due all at once. Our educational loans help students and families manage tuition, school fees, examination fees and other education-related expenses.',
    ],
    features: ['Finance for tuition and school fees', 'Examination financing', 'Repayments agreed with the student or sponsor'],
    benefits: ['Meet payment deadlines', 'Spread the cost over an agreed period', 'Keep attention on learning'],
    requirements: ['Completed KYC details for the applicant or sponsor', 'An admission letter, invoice or fee schedule', 'Evidence of the source of repayment', bureauConsent],
    note: 'Education loans are subject to eligibility, assessment and agreed terms. They do not affect admission decisions, which rest with the institution.',
    faqs: [
      { q: 'Who can apply?', a: 'Students, parents and sponsors may enquire. We assess the person who will be responsible for repayment.' },
      { q: 'What expenses can be covered?', a: 'Tuition, school fees, examination fees and other eligible education costs.' },
      bureauCheck,
    ],
  },
  {
    id: 'corporate-solutions',
    title: 'Corporate Financial Solutions',
    icon: 'advisory',
    short: 'Financial advice for companies planning their next stage of growth.',
    overview: [
      'Growing a company sometimes calls for an exceptional plan. We help owners and management teams think through their funding needs and prepare for expansion.',
      'We begin with the decision in front of you, then agree a scope of work that addresses it.',
    ],
    features: ['Advice on funding needs and options', 'Preparation for a credit application', 'Planning for growth and expansion'],
    benefits: ['An outside view on important decisions', 'Better preparation for lenders and partners', 'A practical plan your team can carry out'],
    requirements: ['An initial conversation about your objectives', 'Relevant company and financial information', 'An agreed scope and fee'],
    note: 'Our advice does not replace independent legal, tax, investment or audit advice, and it does not guarantee funding.',
    faqs: [
      { q: 'Who is this for?', a: 'Businesses preparing to raise funds, expand or put their finances on a firmer footing.' },
      { q: 'How are engagements priced?', a: 'By scope. We agree the work, the timeline and the fee with you before starting.' },
    ],
  },
  {
    id: 'financial-technology',
    title: 'Financial Technology Solutions',
    icon: 'technology',
    short: 'The Paratus Partner Portal gives partners sight of their facilities, requests and reports.',
    overview: [
      'The Paratus Partner Portal is an online workspace for approved partners. It brings together spot loans, credit facilities and Financial Support Evidence requests, so that partners need not chase updates by phone or email.',
    ],
    features: ['Spot loans, credit facilities and support evidence in one place', 'Downloadable reports', 'Direct messages to the Paratus team'],
    benefits: ['See where a request stands', 'Keep records ready for reconciliation', 'Resolve questions in one thread'],
    requirements: ['An approved partner relationship with Paratus', 'Login credentials issued to your organisation'],
    note: 'Portal access is limited to approved partners. The information shown supports, and does not replace, the terms of your agreements.',
    faqs: [
      { q: 'How do I get access?', a: 'Send us a partnership enquiry. Credentials are issued once the relationship has been approved.' },
      { q: 'I am already a partner. Where do I sign in?', a: 'Use the Partner Portal link in the footer of this website.' },
    ],
  },
];
