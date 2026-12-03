import { site } from '../config/site';
import type { KnowledgeDocument } from '../lib/rag/types';

/**
 * Curated studio knowledge documents for Webnexora Solution's RAG index.
 * Add new entries here to expand what the studio chatbot knows without touching retrieval code.
 */
export const customKnowledgeDocs: KnowledgeDocument[] = [
  {
    id: 'studio-overview',
    title: 'About Webnexora Solution',
    category: 'studio',
    url: '/about',
    sectionLabel: 'STUDIO IDENTITY',
    keywords: [
      'webnexora',
      'agency',
      'studio',
      'sasaram',
      'bihar',
      'india',
      'location',
      'address',
      'about',
      'tagline',
      'mission',
    ],
    content: `${site.name} (${site.shortName}) is a web design, web development, and website management studio based in ${site.address}. Tagline: "${site.tagline}" Slogan: "${site.slogan}" Brand message: "${site.message}" We design, develop, and manage digital experiences for small and local businesses, startups, entrepreneurs, creators, educational institutions, and growing companies.`,
  },
  {
    id: 'studio-why-us',
    title: 'Why Choose Webnexora Solution',
    category: 'studio',
    url: '/',
    sectionLabel: '02 / WHY US',
    keywords: [
      'why',
      'choose',
      'principles',
      'benefits',
      'quality',
      'responsive',
      'speed',
      'support',
      'partnership',
    ],
    content: [
      'Webnexora Solution combines visual craftsmanship with functional engineering across six core principles:',
      '1. Built Around Your Vision: Websites are tailored to your goals and audience rather than a generic template.',
      '2. Design With Purpose: Layouts and visuals guide visitors toward meaningful business actions.',
      '3. Performance & Functionality: Responsive, well-structured websites focused on speed, usability, and reliability.',
      '4. Transparent & Affordable Pricing: Clear scope and pricing are discussed before work begins.',
      '5. Support Beyond Launch: Optional maintenance and technical assistance keep your website current after launch.',
      '6. A Partnership That Matters: Open communication from initial discovery to launch and ongoing growth.',
    ].join(' '),
  },
  {
    id: 'pricing-approach',
    title: 'Pricing & Custom Project Proposals',
    category: 'pricing',
    url: '/pricing',
    sectionLabel: 'PRICING & SCOPE',
    keywords: [
      'pricing',
      'cost',
      'price',
      'budget',
      'quote',
      'proposal',
      'estimate',
      'affordable',
      'packages',
      'fees',
    ],
    content: site.features.pricingPublic
      ? 'Webnexora Solution offers structured pricing tiers alongside custom proposals. Visit the Pricing page or Contact page to discuss exact deliverables and timelines.'
      : 'Webnexora Solution uses custom, scope-based quotes rather than rigid one-size-fits-all price tags. Every project proposal clearly outlines deliverables, features, timeline, and transparent pricing before development begins, with options suited for small businesses, startups, and growing brands. You can request a no-obligation proposal on the Contact page.',
  },
  {
    id: 'maintenance-overview',
    title: 'Website Maintenance & Post-Launch Care',
    category: 'maintenance',
    url: '/website-maintenance',
    sectionLabel: 'WEBSITE MAINTENANCE',
    keywords: [
      'maintenance',
      'support',
      'updates',
      'backups',
      'security',
      'monitoring',
      'bugs',
      'care',
      'after launch',
    ],
    content:
      'Webnexora Solution provides ongoing Website Maintenance & Management beyond launch. Depending on your agreed plan, coverage includes routine content and text updates, software and dependency updates, periodic backup scheduling assistance, security checks, performance sanity tests, and technical troubleshooting. Existing websites built by another team can also be maintained after an initial technical review.',
  },
  {
    id: 'contact-consultation',
    title: 'How to Start a Project or Contact Webnexora',
    category: 'contact',
    url: '/contact',
    sectionLabel: '05 / CONTACT',
    keywords: [
      'contact',
      'hire',
      'start',
      'project',
      'consultation',
      'inquiry',
      'enquiry',
      'email',
      'phone',
      'whatsapp',
      'reach',
    ],
    content: `You can start a project or request a proposal with Webnexora Solution through the Contact page (/contact), where you can share your project idea, requirements, and target goals. Studio location: ${site.address}.${
      site.contact.email ? ` Email: ${site.contact.email}.` : ''
    }${site.contact.phone ? ` Phone: ${site.contact.phone}.` : ''}${
      site.contact.whatsapp && site.features.whatsappButton
        ? ' Direct WhatsApp chat is also available on the site.'
        : ''
    }`,
  },
  {
    id: 'tech-stack-standards',
    title: 'Technology Stack & Engineering Standards',
    category: 'studio',
    url: '/services',
    sectionLabel: 'ENGINEERING STANDARDS',
    keywords: [
      'tech',
      'stack',
      'react',
      'typescript',
      'tailwind',
      'seo',
      'mobile',
      'responsive',
      'accessibility',
      'ssl',
      'https',
    ],
    content:
      'Webnexora Solution builds modern web solutions using clean, accessible semantic HTML/CSS/JS, React, TypeScript, and Tailwind CSS. Every build emphasizes mobile-first responsiveness across phones, tablets, and desktops, core technical SEO foundations, HTTPS/SSL security practices, and anti-spam form protection.',
  },
];
