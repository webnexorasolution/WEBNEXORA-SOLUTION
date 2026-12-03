import React from 'react';
import { processSteps } from '@/content/process';
import { Badge } from '@/components/ui/Badge';

export const Process: React.FC = () => {
  return (
    <section className="py-24 lg:py-32 max-w-container mx-auto px-4 sm:px-6 lg:px-8 border-b border-line">
      {/* Section Header */}
      <div className="max-w-2xl space-y-4 mb-16">
        <div className="flex items-center gap-2">
          <Badge variant="accent">03 / PROCESS</Badge>
          <span className="font-mono text-[10px] tracking-mega text-muted uppercase">
            METHODOLOGY
          </span>
        </div>
        <h2 className="font-editorial text-3xl sm:text-5xl lg:text-6xl text-text font-bold tracking-tight">
          FROM FIRST IDEA TO{' '}
          <span className="italic font-normal text-accent font-editorial">
            FINAL LAUNCH.
          </span>
        </h2>
        <p className="text-base sm:text-lg text-muted font-light leading-relaxed font-body">
          A disciplined, step-by-step workflow designed to ensure complete transparency, predictable outcomes, and high craft at every stage.
        </p>
      </div>

      {/* Editorial Process Steps */}
      <div className="border-t border-line divide-y divide-line">
        {processSteps.map((step) => (
          <div
            key={step.number}
            className="py-10 editorial-rule group transition-all duration-300"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Step Number (Col 1-2) */}
              <div className="lg:col-span-2">
                <span className="font-editorial text-3xl sm:text-4xl text-accent/80 font-bold">
                  {step.number}
                </span>
                <span className="block text-[10px] font-mono tracking-widest uppercase text-muted pt-1">
                  STAGE {step.number}
                </span>
              </div>

              {/* Title & Summary (Col 3-7) */}
              <div className="lg:col-span-5 space-y-2">
                <h3 className="font-editorial text-2xl sm:text-3xl text-text font-bold group-hover:text-accent transition-colors">
                  {step.title}
                </h3>
                <p className="text-base text-text/90 font-light font-body leading-relaxed">
                  {step.summary}
                </p>
              </div>

              {/* Details (Col 8-12) */}
              <div className="lg:col-span-5 pl-0 lg:pl-6 border-l-0 lg:border-l border-line/40">
                <p className="text-sm text-muted font-light leading-relaxed font-body">
                  {step.details}
                </p>
                <div className="pt-3 flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-accent">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                  <span>Verified Deliverable Milestone</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
