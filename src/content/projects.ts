export type ProjectCategory = "business" | "ecommerce" | "portfolio" | "webapp" | "redesign";

export interface Project {
  slug: string;
  name: string;
  category: ProjectCategory;
  summary: string;
  description?: string;
  technologies: string[];
  thumbnail?: string;
  gallery?: string[];
  liveUrl?: string;
  caseStudy?: {
    challenge: string;
    approach: string;
    outcome?: string;
  };
  isSample?: boolean;
}

export const projects: Project[] = [
  {
    slug: "aurora-corporate-portal",
    name: "Apex Engineering Services",
    category: "business",
    summary: "A clean, modern corporate presentation website engineered for service clarity, high-speed responsiveness, and direct client consultation inquiries.",
    description: "Architected for a technical consultancy firm seeking to clearly showcase industrial capabilities, project credentials, and structured service offerings.",
    technologies: ["React", "TypeScript", "Tailwind CSS", "Modern Web Architecture"],
    isSample: true,
    caseStudy: {
      challenge: "Presenting multi-disciplinary engineering capabilities clearly across both mobile devices and desktop workstations without confusing visitors.",
      approach: "Developed a structured information hierarchy with dedicated service breakdowns, clear typography, and an approachable inquiry flow.",
      outcome: "A streamlined corporate presence providing easy access to capability statements and direct contact channels."
    }
  },
  {
    slug: "solis-artisan-crafts",
    name: "Solis Artisan Collective",
    category: "ecommerce",
    summary: "An intuitive boutique e-commerce concept featuring curated product catalogs, responsive grid layouts, and seamless checkout flow readiness.",
    description: "Designed to provide handcraft artisans with an uncluttered, brand-first shopping experience highlighting craftsmanship and material details.",
    technologies: ["React", "E-Commerce Architecture", "Responsive Grid", "Zod"],
    isSample: true,
    caseStudy: {
      challenge: "Balancing visual product storytelling with fast catalog loading times on varied mobile network conditions.",
      approach: "Constructed lightweight, optimized image presentation templates and focused customer interaction pathways.",
      outcome: "A clean digital storefront design ready for inventory integration and secure payment gateways."
    }
  },
  {
    slug: "kavita-sharma-architecture",
    name: "Studio K. Architecture",
    category: "portfolio",
    summary: "A minimalist design showcase tailored for architectural photographers and designers, featuring high-contrast layout and project galleries.",
    description: "Created to emphasize spatial design, photography, and conceptual drawings through disciplined editorial layouts.",
    technologies: ["React", "CSS Grid", "Custom Lightbox", "Framer Motion"],
    isSample: true,
    caseStudy: {
      challenge: "Displaying architectural photography without distracting UI chrome or clunky modal popups.",
      approach: "Engineered a custom keyboard-accessible lightbox gallery with fluid image scaling and minimal captions.",
      outcome: "An elegant, distraction-free architectural portfolio centered purely around the craft of the work."
    }
  }
];
