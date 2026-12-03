export interface ServiceItem {
  slug: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  iconName: 'design' | 'building' | 'cart' | 'user' | 'app' | 'refresh' | 'wrench';
  goodFor: string[];
  whatsIncluded: string[];
  processSummary: { step: string; description: string }[];
  faqs: { question: string; answer: string }[];
  relatedServices: string[];
}

export const services: ServiceItem[] = [
  {
    slug: 'website-design-development',
    title: 'Website Design & Development',
    shortDescription: 'Modern, responsive websites tailored to your brand identity, business goals, and audience with usability, performance, and craftsmanship in mind.',
    fullDescription: 'We create modern, responsive websites tailored to your brand identity and business requirements. From clean layouts to engaging user experiences, every project is designed with usability, performance, and professionalism in mind.',
    iconName: 'design',
    goodFor: ['New Businesses', 'Local Brands', 'Growing Companies', 'Entrepreneurs'],
    whatsIncluded: [
      'Custom responsive layout design',
      'Mobile-first performance optimization',
      'Core technical SEO foundation',
      'Clean, accessible semantic HTML/CSS/JS',
      'Contact form and lead capture integration',
      'Social links and analytics setup'
    ],
    processSummary: [
      { step: '01. Discovery', description: 'Understanding your business model, aesthetic preferences, and target audience.' },
      { step: '02. Wireframing', description: 'Mapping out user flow, page layouts, and content architecture.' },
      { step: '03. Development', description: 'Translating designs into responsive, clean code.' },
      { step: '04. Launch', description: 'Domain connection, hosting configuration, and post-launch check.' }
    ],
    faqs: [
      { question: 'What is required from my side before we begin?', answer: 'We typically need your logo, branding guidelines (if any), text content, images, and an overview of what you want your website to achieve.' },
      { question: 'Will my website work properly on mobile phones and tablets?', answer: 'Yes. Every website we build is thoroughly tested and optimized across mobile, tablet, and desktop displays.' },
      { question: 'Do you provide website hosting and domain registration?', answer: 'We assist with domain setup and recommending reliable hosting services. Domain registration and third-party hosting fees are directly owned by you.' }
    ],
    relatedServices: ['business-corporate-websites', 'website-maintenance-management', 'website-redesign-optimization']
  },
  {
    slug: 'business-corporate-websites',
    title: 'Business & Corporate Websites',
    shortDescription: 'Give your business a credible online identity that showcases your services, credentials, and values while turning visitors into inquiries.',
    fullDescription: 'Give your business a professional online identity. We build websites that showcase your company, services, achievements, and contact information while making it easier for potential customers to discover and connect with you.',
    iconName: 'building',
    goodFor: ['Service Firms', 'Consultancies', 'Established Enterprises', 'Institutions'],
    whatsIncluded: [
      'Comprehensive company profile and service pages',
      'Team, leadership, and credentials presentation',
      'Direct inquiry forms and consultation scheduling links',
      'Brand-consistent styling with polished typography',
      'Fast-loading responsive architecture',
      'Verified location and contact integration'
    ],
    processSummary: [
      { step: '01. Business Architecture', description: 'Structuring services, case studies, and corporate credentials.' },
      { step: '02. Visual Design', description: 'Creating a trustworthy corporate visual language.' },
      { step: '03. Implementation', description: 'Developing the complete corporate site with clean code.' },
      { step: '04. Review & Deploy', description: 'Testing inquiries and deploying to secure hosting.' }
    ],
    faqs: [
      { question: 'Can we add new services or case studies in the future?', answer: 'Yes. The structure is built to scale cleanly so you can expand pages as your business grows.' },
      { question: 'How is corporate information kept secure?', answer: 'We follow secure development standards, implement HTTPS/SSL, and provide clean forms with anti-spam protection.' }
    ],
    relatedServices: ['website-design-development', 'website-maintenance-management']
  },
  {
    slug: 'ecommerce-websites',
    title: 'E-Commerce Websites',
    shortDescription: 'Take your products online with a structured e-commerce website designed around your catalog, customers, and checkout workflows.',
    fullDescription: 'Take your business online with an e-commerce website designed around your products and customers. Depending on project requirements, possible features include product catalogs, shopping carts, checkout experiences, payment integrations, and order management.',
    iconName: 'cart',
    goodFor: ['Retail Shops', 'Direct-to-Consumer Brands', 'Boutiques', 'Makers & Producers'],
    whatsIncluded: [
      'Structured product catalog and category filters',
      'Product detail pages with multi-image galleries',
      'Shopping cart and checkout flow interface',
      'Payment gateway integration (depending on requirements)',
      'Mobile-optimized shopping experience',
      'Order notifications and inquiry handling'
    ],
    processSummary: [
      { step: '01. Catalog Planning', description: 'Defining product attributes, categories, and payment methods.' },
      { step: '02. Storefront Design', description: 'Designing high-converting product pages and cart layouts.' },
      { step: '03. Integration & Testing', description: 'Connecting payment gateways and testing transactions.' },
      { step: '04. Store Launch', description: 'Assisting with catalog setup and live deployment.' }
    ],
    faqs: [
      { question: 'Which payment gateways can be integrated?', answer: 'Depending on project scope, we integrate popular Indian and global payment gateways such as Razorpay, Cashfree, Stripe, or standard UPI checkout methods.' },
      { question: 'Can I manage products myself after launch?', answer: 'Yes. We structure product management to be accessible or offer ongoing maintenance support if you prefer we handle updates.' }
    ],
    relatedServices: ['website-design-development', 'website-maintenance-management']
  },
  {
    slug: 'portfolio-personal-websites',
    title: 'Portfolio & Personal Websites',
    shortDescription: 'Showcase your skills, projects, achievements, and professional identity with a website built specifically around your individual craft.',
    fullDescription: 'Showcase your skills, projects, achievements, and professional identity with a website built around you. Suitable for developers, designers, freelancers, students, professionals, and creators.',
    iconName: 'user',
    goodFor: ['Freelancers', 'Designers', 'Engineers', 'Architects', 'Consultants', 'Creators'],
    whatsIncluded: [
      'Personal bio and credentials presentation',
      'Interactive project showcase with image lightbox',
      'Skills, resume, and experience timeline',
      'Social profile and professional network links',
      'Direct contact and collaboration inquiry form',
      'Fast, minimal, aesthetic presentation'
    ],
    processSummary: [
      { step: '01. Persona & Tone', description: 'Establishing your personal brand positioning and audience.' },
      { step: '02. Project Selection', description: 'Organizing your best work and narrative case studies.' },
      { step: '03. Bespoke Coding', description: 'Crafting responsive layouts with smooth micro-interactions.' },
      { step: '04. Domain Connection', description: 'Connecting your custom personal domain.' }
    ],
    faqs: [
      { question: 'Can I link to external publications, GitHub, or Behance?', answer: 'Yes. We integrate verified links to all your relevant professional profiles.' },
      { question: 'How many projects can be featured?', answer: 'We structure the gallery to showcase your top projects cleanly without cluttering the page.' }
    ],
    relatedServices: ['website-design-development', 'custom-web-applications']
  },
  {
    slug: 'custom-web-applications',
    title: 'Custom Web Applications',
    shortDescription: 'Tailored web solutions beyond static websites: interactive portals, dashboards, customer tools, and automated business workflows.',
    fullDescription: 'Have an idea that goes beyond a traditional website? We develop tailored web solutions based on your requirements, from interactive platforms and dashboards to custom business tools and web-based applications.',
    iconName: 'app',
    goodFor: ['Startups', 'Tech Ventures', 'Internal Operations', 'Custom Workflows'],
    whatsIncluded: [
      'Custom user interfaces and client-side logic',
      'Secure API integration and data processing',
      'User role management and data forms',
      'Responsive dashboard and interactive visualizations',
      'Typed code architecture with TypeScript',
      'Optimized performance and scalable structure'
    ],
    processSummary: [
      { step: '01. Functional Spec', description: 'Detailing application states, data models, and user flows.' },
      { step: '02. UI/UX Prototyping', description: 'Designing interactive components and dashboards.' },
      { step: '03. Full-Stack Build', description: 'Developing frontend and backend integrations.' },
      { step: '04. Verification & QA', description: 'Testing edge cases, input validation, and deployment.' }
    ],
    faqs: [
      { question: 'How is a web application different from a website?', answer: 'A web application contains interactive functionality, dynamic state management, user actions, data processing, and custom application workflows.' },
      { question: 'Can third-party APIs be connected?', answer: 'Yes. We connect third-party APIs, webhooks, and data services based on your specified architecture.' }
    ],
    relatedServices: ['website-design-development', 'website-maintenance-management']
  },
  {
    slug: 'website-redesign-optimization',
    title: 'Website Redesign & Optimization',
    shortDescription: 'Modernize an outdated website with improved layouts, responsive interfaces, speed optimizations, and enhanced visitor usability.',
    fullDescription: 'An outdated or difficult-to-use website can affect how people perceive your brand. We help modernize existing websites with improved layouts, responsive interfaces, better usability, and performance-focused improvements.',
    iconName: 'refresh',
    goodFor: ['Businesses with Legacy Sites', 'Slow Websites', 'Rebranding Companies', 'Mobile Issues'],
    whatsIncluded: [
      'Comprehensive audit of current site structure and pain points',
      'Modern visual refresh aligned with contemporary standards',
      'Mobile responsiveness overhaul and touch target optimization',
      'Asset and code optimization for improved load speeds',
      'Preservation of existing content and SEO ranking paths',
      'Clean navigation and call-to-action realignment'
    ],
    processSummary: [
      { step: '01. Site Audit', description: 'Evaluating existing performance, usability, and architecture.' },
      { step: '02. Modern Redesign', description: 'Crafting refreshed visuals and modern typography.' },
      { step: '03. Rebuilding', description: 'Rebuilding on modern, performant web technology.' },
      { step: '04. Transition & Launch', description: 'Ensuring clean redirect strategy and seamless cutover.' }
    ],
    faqs: [
      { question: 'Will redesigning my site cause me to lose my current content?', answer: 'No. We migrate and organize your existing text, imagery, and assets into the modernized layouts.' },
      { question: 'How do you preserve existing links and search standings?', answer: 'We map existing URL paths and set up clean redirect structures where needed.' }
    ],
    relatedServices: ['website-design-development', 'website-maintenance-management']
  },
  {
    slug: 'website-maintenance-management',
    title: 'Website Maintenance & Management',
    shortDescription: 'Keep your website updated, secure, and running smoothly after launch with regular content updates, security care, and technical support.',
    fullDescription: 'Your website deserves attention even after launch. We provide maintenance services based on your selected plan, which may include content updates, bug fixes, backups, security updates, performance checks, and technical assistance.',
    iconName: 'wrench',
    goodFor: ['Busy Business Owners', 'E-Commerce Stores', 'Corporate Sites', 'Growing Brands'],
    whatsIncluded: [
      'Routine content and text updates',
      'Software, package, and dependency maintenance',
      'Periodic backup scheduling assistance',
      'Security checks and vulnerability monitoring',
      'Performance and usability sanity tests',
      'Technical guidance and troubleshooting'
    ],
    processSummary: [
      { step: '01. Plan Selection', description: 'Choosing maintenance coverage that fits your update frequency.' },
      { step: '02. Onboarding Review', description: 'Reviewing website architecture, access, and environment.' },
      { step: '03. Ongoing Care', description: 'Handling scheduled updates and ad-hoc maintenance requests.' },
      { step: '04. Technical Assistance', description: 'Remaining available for troubleshooting and improvements.' }
    ],
    faqs: [
      { question: 'What counts as a content update vs a new feature?', answer: 'Content updates include editing existing text, replacing images, updating contact info, or posting announcements. Creating new functionality or new page sections is quoted separately as a feature addition.' },
      { question: 'Do you maintain websites that were built by another team?', answer: 'Yes, subject to an initial technical review of the codebase and hosting environment.' },
      { question: 'What are the response time expectations?', answer: 'Specific coverage, frequency, and response expectations are agreed upon and defined in your written maintenance agreement.' }
    ],
    relatedServices: ['website-design-development', 'website-redesign-optimization']
  }
];
