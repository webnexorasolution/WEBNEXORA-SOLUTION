function getStudioMeta() {
  const metaEnv = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};
  const procEnv = typeof process !== 'undefined' && process.env ? process.env : {};
  const read = (k, fallback) => metaEnv[k] || procEnv[k] || fallback;
  return {
    name: read('VITE_SITE_NAME', 'Webnexora Solution'),
    tagline: read('VITE_SITE_TAGLINE', 'Precision Engineering · Clean UX · Measurable Growth'),
    email: read('VITE_CONTACT_EMAIL', 'hello@webnexora.com'),
    phone: read('VITE_CONTACT_PHONE', '+91 98765 43210'),
    officeHours: read('VITE_OFFICE_HOURS', '9:00 AM – 9:00 PM IST (Mon - Sat)'),
    location: read('VITE_OFFICE_LOCATION', 'Mumbai, Maharashtra, India'),
  };
}

const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'has', 'have',
  'how', 'i', 'in', 'is', 'it', 'its', 'me', 'my', 'of', 'on', 'or', 'our', 'that',
  'the', 'their', 'this', 'to', 'us', 'we', 'what', 'when', 'where', 'which', 'who',
  'why', 'will', 'with', 'you', 'your', 'can', 'do', 'does', 'if', 'into', 'more',
  'about', 'tell', 'please', 'could', 'would', 'should', 'any', 'all', 'also',
]);

const SYNONYMS = {
  price: ['pricing', 'cost', 'quote', 'budget', 'proposal', 'timeline'],
  pricing: ['price', 'cost', 'quote', 'budget', 'proposal'],
  cost: ['pricing', 'price', 'quote', 'budget', 'roi'],
  quote: ['pricing', 'proposal', 'consultation', 'contact'],
  ecommerce: ['store', 'storefront', 'shop', 'catalog', 'checkout', 'payment', 'stripe', 'razorpay'],
  store: ['ecommerce', 'storefront', 'shop', 'catalog', 'checkout'],
  mobile: ['app', 'ios', 'android', 'capacitor', 'native'],
  app: ['mobile', 'ios', 'android', 'capacitor', 'webapp'],
  seo: ['search', 'google', 'ranking', 'schema', 'lighthouse', 'vitals'],
  marketing: ['growth', 'ads', 'ppc', 'analytics', 'ga4', 'funnel', 'roi'],
  uiux: ['ui', 'ux', 'design', 'figma', 'prototype', 'wireframe'],
  design: ['ui', 'ux', 'figma', 'prototype', 'layout'],
  timeline: ['time', 'long', 'weeks', 'delivery', 'process'],
  location: ['address', 'mumbai', 'india', 'office', 'hours', 'where'],
  where: ['location', 'address', 'mumbai', 'office'],
  process: ['steps', 'workflow', 'discovery', 'launch', 'sprint'],
  contact: ['hire', 'reach', 'inquiry', 'email', 'phone', 'whatsapp', 'consultation'],
  portfolio: ['work', 'projects', 'case', 'studies', 'clients'],
};

export function normalizeToken(raw) {
  let token = String(raw || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!token) return '';
  if (token.length > 4) {
    if (token.endsWith('ies')) token = token.slice(0, -3) + 'y';
    else if (token.endsWith('ing')) token = token.slice(0, -3);
    else if (token.endsWith('ers')) token = token.slice(0, -3);
    else if (token.endsWith('es') && !token.endsWith('ses')) token = token.slice(0, -2);
    else if (token.endsWith('s') && !token.endsWith('ss')) token = token.slice(0, -1);
  }
  return token;
}

export function tokenize(text, expandSynonyms = false) {
  const rawWords = String(text || '')
    .toLowerCase()
    .replace(/[-_/]/g, ' ')
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

  const tokens = [];
  for (const word of rawWords) {
    if (STOPWORDS.has(word) || word.length < 2) continue;
    const norm = normalizeToken(word);
    if (!norm || STOPWORDS.has(norm)) continue;
    tokens.push(norm);

    if (expandSynonyms) {
      const extra = SYNONYMS[word] || SYNONYMS[norm];
      if (extra) {
        for (const syn of extra) {
          const synNorm = normalizeToken(syn);
          if (synNorm) tokens.push(synNorm);
        }
      }
    }
  }
  return tokens;
}

export function buildKnowledgeDocuments() {
  const studio = getStudioMeta();
  return [
    {
      id: 'wn-studio-overview',
      title: 'About Webnexora Solution',
      category: 'studio',
      url: '/about',
      sectionLabel: 'STUDIO IDENTITY',
      keywords: ['webnexora', 'agency', 'about', 'location', 'mumbai', 'hours', 'contact'],
      content: `${studio.name} — "${studio.tagline}". We engineer high-converting websites, e-commerce storefronts, cross-platform Capacitor mobile apps, UI/UX design systems, and technical SEO platforms. Office location: ${studio.location}. Office hours: ${studio.officeHours}. Email: ${studio.email}. Phone: ${studio.phone}.`,
    },
    {
      id: 'wn-why-us',
      title: 'Why Choose Webnexora (Engineering & Conversion)',
      category: 'studio',
      url: '/about',
      sectionLabel: 'WEBNEXORA ADVANTAGE',
      keywords: ['why', 'speed', 'responsive', 'conversion', 'transparent', 'sprints', 'warranty'],
      content:
        'Webnexora Solution delivers: 1. Responsive & Adaptive layouts across all screen sizes. 2. Sub-Second Speeds with Core Web Vitals optimization (95+ scores). 3. Conversion-First UX designed to capture high-intent leads. 4. Transparent Sprints with 2–4 week agile delivery, weekly staging previews, and zero hidden fees. 5. Included 30-Day Free Post-Launch Warranty for bug fixes and support.',
    },
    {
      id: 'wn-svc-web-dev',
      title: 'Custom Website Development',
      category: 'service',
      url: '/services',
      sectionLabel: 'CORE SERVICE',
      serviceSlug: 'web-dev',
      keywords: ['website', 'development', 'react', 'nextjs', 'vite', 'custom', 'responsive', 'code'],
      content:
        'Custom Website Development: We build tailored websites from the ground up without template bloat, using React, Next.js, Vite, modern CSS, and REST APIs. Deliverables include custom frontend architecture, fluid responsiveness across 20+ screen resolutions, sub-second Google Core Web Vitals load speeds, and clean semantic HTML5 for SEO.',
    },
    {
      id: 'wn-svc-ecommerce',
      title: 'E-Commerce Storefronts',
      category: 'service',
      url: '/services',
      sectionLabel: 'E-COMMERCE',
      serviceSlug: 'ecommerce',
      keywords: ['ecommerce', 'storefront', 'shopify', 'woocommerce', 'stripe', 'razorpay', 'payment', 'checkout'],
      content:
        'E-Commerce Storefronts: Frictionless online shopping experiences designed to maximize conversion. Deliverables include high-converting product catalogs and smart filtering, multi-currency payment gateway integrations (Stripe, Razorpay, etc.), optimized one-page checkout flows, and automated order confirmation & inventory sync.',
    },
    {
      id: 'wn-svc-mobile-apps',
      title: 'Mobile App Development (iOS, Android & Capacitor)',
      category: 'service',
      url: '/services',
      sectionLabel: 'MOBILE APPS',
      serviceSlug: 'mobile-apps',
      keywords: ['mobile', 'app', 'ios', 'android', 'capacitor', 'swift', 'kotlin', 'app store', 'play store'],
      content:
        'Mobile App Development & Capacitor: We build high-performance cross-platform mobile apps for iOS and Android from a unified codebase using the Capacitor framework. Deliverables include native iOS (Swift/Xcode) & Android (Kotlin/Gradle) packages, Capacitor native plugins (Camera, Push Notifications, Biometrics, Storage), offline support, and App Store & Play Store submission guidance.',
    },
    {
      id: 'wn-svc-uiux',
      title: 'UI/UX Design & Prototyping',
      category: 'service',
      url: '/services',
      sectionLabel: 'DESIGN SYSTEM',
      serviceSlug: 'ui-ux',
      keywords: ['ui', 'ux', 'design', 'figma', 'prototype', 'wireframe', 'system'],
      content:
        'UI/UX Design & Prototyping: Interactive Figma prototypes with click-through flows, comprehensive design systems (typography, spacing, micro-interactions), buyer journey wireframes, and high-resolution asset exports ready for frontend engineering.',
    },
    {
      id: 'wn-svc-seo',
      title: 'SEO & Performance Optimization',
      category: 'service',
      url: '/services',
      sectionLabel: 'TECHNICAL SEO',
      serviceSlug: 'seo',
      keywords: ['seo', 'search', 'google', 'schema', 'vitals', 'lighthouse', 'sitemap'],
      content:
        'SEO & Performance Optimization: Technical SEO baked in from day one, including Schema.org markup (LocalBusiness, Organization, FAQ), Google Core Web Vitals tuning for 90+ scores, keyword mapping, meta & OpenGraph tags, XML sitemaps, robots.txt, and Google Search Console setup.',
    },
    {
      id: 'wn-svc-growth',
      title: 'Digital Marketing & Growth',
      category: 'service',
      url: '/services',
      sectionLabel: 'GROWTH & ROI',
      serviceSlug: 'growth',
      keywords: ['marketing', 'growth', 'ads', 'ppc', 'ga4', 'analytics', 'meta pixel', 'cro'],
      content:
        'Digital Marketing & Growth: Standalone conversion landing pages for paid traffic, full tracking with Google Tag Manager, GA4, and Meta Pixel, targeted PPC/ad messaging strategies, and continuous A/B testing and CRO reviews.',
    },
    {
      id: 'wn-process-steps',
      title: '6-Step Working Process',
      category: 'process',
      url: '/process',
      sectionLabel: 'OUR PROCESS',
      keywords: ['process', 'steps', 'discovery', 'design', 'engineering', 'qa', 'launch', 'support'],
      content:
        'Webnexora follows a 6-step engineering process: 01. Strategic Discovery (goals, audience, technical blueprint); 02. UI/UX Design Architecture (wireframes, prototypes, design system); 03. Full-Stack Engineering & Review (React, responsive across 20+ screen sizes, staging previews); 04. Core Web Vitals & Launch QA (speed, SEO schema, cross-browser QA, security); 05. Deployment & Edge Launch (global CDN, SSL, DNS); 06. Post-Launch Support & Growth (monitoring, analytics, CRO).',
    },
    {
      id: 'wn-faq-timeline',
      title: 'FAQ — How Long Does a Website Take?',
      category: 'faq',
      url: '/services',
      sectionLabel: 'FAQ',
      keywords: ['timeline', 'long', 'weeks', 'duration', 'complete', 'time'],
      content:
        'Question: How long does a typical website take to complete? Answer: Most standard business websites are planned, developed, and deployed within 2 to 3 weeks. E-commerce platforms and larger bespoke systems typically take 3 to 5 weeks depending on custom feature requirements.',
    },
    {
      id: 'wn-faq-cms',
      title: 'FAQ — Can I Edit Text and Images Myself?',
      category: 'faq',
      url: '/services',
      sectionLabel: 'FAQ',
      keywords: ['edit', 'cms', 'update', 'text', 'images', 'manage'],
      content:
        'Question: Will I be able to edit and update text or images myself? Answer: Yes! We configure your website or CMS with clean, easy-to-use editing fields so anyone on your team can update copy, add blog posts, or change images without touching code.',
    },
    {
      id: 'wn-faq-hosting',
      title: 'FAQ — Hosting, Domain & Email Setup',
      category: 'faq',
      url: '/services',
      sectionLabel: 'FAQ',
      keywords: ['hosting', 'domain', 'email', 'cloudflare', 'vercel', 'dns', 'cdn'],
      content:
        'Question: Do you provide hosting, domain, and email setup? Answer: Yes, we handle complete deployment on high-speed global CDNs (Cloudflare / Vercel) and assist with setting up professional business email addresses and domain DNS records.',
    },
    {
      id: 'wn-faq-start',
      title: 'FAQ — How to Get Started & Free Proposal',
      category: 'faq',
      url: '/contact',
      sectionLabel: 'FAQ',
      keywords: ['start', 'proposal', 'consultation', 'call', 'whatsapp', 'quote', 'contact'],
      content:
        'Question: What is required to get started? Answer: We begin with a free 20-minute consultation call or WhatsApp chat to discuss your goals, content requirements, and design preferences. From there, we send a clear proposal and timeline. Visit /contact to share your project scope.',
    },
    {
      id: 'wn-portfolio-highlights',
      title: 'Featured Case Studies & Portfolio',
      category: 'project',
      url: '/portfolio',
      sectionLabel: 'PORTFOLIO',
      keywords: ['portfolio', 'case studies', 'omniretail', 'apex', 'aura', 'novapay', 'verdant', 'zenith'],
      content:
        'Featured Webnexora Portfolio projects include: OmniRetail Luxury Storefront (+214% checkout conversion, Stripe payments), Apex Global Consulting Platform (+180% inbound lead growth, Next.js), Aura Architectural Studio (0.6s mobile load time), NovaPay Financial Analytics (99/100 Core Web Vitals, developer docs), Verdant Organic Botanical Goods (3.4x repeat customer orders), and Zenith Legal & Advisory Group (#1 Google rank on 18 keywords).',
    },
  ];
}

function splitIntoChunks(text, maxChars = 1100) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return [clean];

  const sentences = clean.match(/[^.!?]+[.!?]+(\s|$)/g) || [clean];
  const chunks = [];
  let current = '';

  for (const sentence of sentences) {
    if ((current + sentence).trim().length > maxChars && current.trim().length > 0) {
      chunks.push(current.trim());
      current = sentence;
    } else {
      current += sentence;
    }
  }
  if (current.trim().length > 0) {
    chunks.push(current.trim());
  }
  return chunks;
}

export function buildKnowledgeChunks(docs) {
  const chunks = [];

  for (const doc of docs) {
    const parts = splitIntoChunks(doc.content);
    const titleTokens = tokenize(`${doc.title} ${doc.keywords.join(' ')} ${doc.sectionLabel}`, false);

    parts.forEach((part, index) => {
      const tokens = tokenize(`${doc.title} ${doc.keywords.join(' ')} ${part}`, false);
      const termFreq = {};
      for (const t of tokens) {
        termFreq[t] = (termFreq[t] || 0) + 1;
      }

      chunks.push({
        id: parts.length > 1 ? `${doc.id}#${index + 1}` : doc.id,
        docId: doc.id,
        title: doc.title,
        category: doc.category,
        url: doc.url,
        sectionLabel: doc.sectionLabel,
        content: part,
        keywords: doc.keywords,
        serviceSlug: doc.serviceSlug,
        tokens,
        titleTokens,
        termFreq,
      });
    });
  }

  return chunks;
}

let cachedChunks = null;

export function getKnowledgeChunks() {
  if (!cachedChunks) {
    cachedChunks = buildKnowledgeChunks(buildKnowledgeDocuments());
  }
  return cachedChunks;
}
