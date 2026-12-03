import React from 'react';
import { Badge } from '@/components/ui/Badge';
import {
  IconDesign,
  IconAppWindow,
  IconSpeed,
  IconShield,
  IconWrenchMaintenance,
  IconHandshake,
} from '@/components/icons';

const reasons = [
  {
    roman: "I",
    icon: <IconDesign size={20} className="text-accent" />,
    title: "Built Around Your Vision",
    description: "We start with your goals and audience, so the site reflects your brand rather than a generic template."
  },
  {
    roman: "II",
    icon: <IconAppWindow size={20} className="text-accent" />,
    title: "Design With Purpose",
    description: "Layouts and visuals are chosen to guide visitors toward the actions that matter to your business."
  },
  {
    roman: "III",
    icon: <IconSpeed size={20} className="text-accent" />,
    title: "Performance & Functionality",
    description: "We build responsive, well-structured websites with attention to speed, usability, and reliability."
  },
  {
    roman: "IV",
    icon: <IconShield size={20} className="text-accent" />,
    title: "Transparent & Affordable Pricing",
    description: "Clear scope and pricing discussed before work begins, with options suited to small and growing businesses."
  },
  {
    roman: "V",
    icon: <IconWrenchMaintenance size={20} className="text-accent" />,
    title: "Support Beyond Launch",
    description: "Optional maintenance and technical assistance so your website stays current after it goes live."
  },
  {
    roman: "VI",
    icon: <IconHandshake size={20} className="text-accent" />,
    title: "A Partnership That Matters",
    description: "Open communication from first call to launch, and a team that stays available for what comes next."
  }
];

export const WhyUs: React.FC = () => {
  return (
    <section className="py-24 lg:py-32 max-w-container mx-auto px-4 sm:px-6 lg:px-8 border-b border-line">
      {/* Section Header */}
      <div className="max-w-2xl space-y-4 mb-16">
        <div className="flex items-center gap-2">
          <Badge variant="accent">02 / WHY US</Badge>
          <span className="font-mono text-[10px] tracking-mega text-muted uppercase">
            STUDIO PRINCIPLES
          </span>
        </div>
        <h2 className="font-editorial text-3xl sm:text-5xl lg:text-6xl text-text font-bold tracking-tight">
          GOOD DESIGN IS{' '}
          <span className="italic font-normal text-accent font-editorial">
            JUST THE BEGINNING.
          </span>
        </h2>
        <p className="text-base sm:text-lg text-muted font-light leading-relaxed font-body">
          We combine thoughtful visual aesthetics with functional engineering, clear communication, and dependable post-launch support.
        </p>
      </div>

      {/* 6 Editorial Principle Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border-t border-l border-line">
        {reasons.map((item) => (
          <div
            key={item.title}
            className="p-8 sm:p-10 border-b border-r border-line hover:bg-white/[0.02] transition-colors duration-300 space-y-5 group relative"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-accent/80 font-bold tracking-widest">
                PRINCIPLE // {item.roman}
              </span>
              <div className="w-8 h-8 border border-line flex items-center justify-center text-accent group-hover:border-accent transition-colors">
                {item.icon}
              </div>
            </div>

            <h3 className="font-editorial text-2xl text-text font-bold group-hover:text-accent transition-colors leading-snug">
              {item.title}
            </h3>

            <p className="text-sm text-muted font-light leading-relaxed font-body">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};
