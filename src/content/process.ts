export interface ProcessStep {
  number: string;
  title: string;
  summary: string;
  details: string;
}

export const processSteps: ProcessStep[] = [
  {
    number: "01",
    title: "DISCOVER",
    summary: "Understand the client's business, goals, audience, and requirements.",
    details: "We start by listening to your objectives, understanding your market context, analyzing competitor benchmarks, and establishing clear technical requirements."
  },
  {
    number: "02",
    title: "PLAN",
    summary: "Define the website structure, features, design direction, and project scope.",
    details: "We outline the information architecture, wireframes, key interactive workflows, content readiness, and mutual deliverables before writing code."
  },
  {
    number: "03",
    title: "DESIGN & DEVELOP",
    summary: "Build the website according to the agreed requirements.",
    details: "Using modern design tokens, accessible components, and clean code standards, we construct your website with strict attention to performance and craft."
  },
  {
    number: "04",
    title: "REVIEW & REFINE",
    summary: "Review functionality, test the website, and make agreed improvements.",
    details: "We test responsiveness across screen sizes, check forms and links, verify contrast standards, and refine details based on your structured feedback."
  },
  {
    number: "05",
    title: "LAUNCH & SUPPORT",
    summary: "Assist with deployment and provide agreed maintenance or technical support.",
    details: "We guide domain mapping, launch onto secure hosting, ensure robots and sitemaps are verified, and remain available for ongoing management."
  }
];
