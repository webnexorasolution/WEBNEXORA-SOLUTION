import React from 'react';
import { Link } from 'react-router-dom';
import { services } from '@/content/services';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  IconArrowUpRight,
  IconCheck,
} from '@/components/icons';

export const ServicesPreview: React.FC = () => {
  return (
    <section className="py-24 lg:py-32 max-w-container mx-auto px-4 sm:px-6 lg:px-8 border-b border-line">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
        <div className="space-y-4 max-w-2xl">
          <div className="flex items-center gap-2">
            <Badge variant="accent">01 / SERVICES</Badge>
            <span className="font-mono text-[10px] tracking-mega text-muted uppercase">
              INDEX OF DISCIPLINES
            </span>
          </div>
          <h2 className="font-editorial text-3xl sm:text-5xl lg:text-6xl text-text font-bold tracking-tight">
            DIGITAL SOLUTIONS,{' '}
            <span className="italic font-normal text-accent font-editorial">
              BUILT AROUND YOU.
            </span>
          </h2>
          <p className="text-base sm:text-lg text-muted font-light leading-relaxed font-body">
            Every business has different goals. We provide web solutions tailored to your requirements, audience, and ambitions.
          </p>
        </div>
        <div>
          <Link to="/services">
            <Button variant="secondary" className="gap-2">
              <span>VIEW ALL SERVICES</span>
              <IconArrowUpRight size={15} />
            </Button>
          </Link>
        </div>
      </div>

      {/* Asymmetric Magazine-Style Ruled Editorial List */}
      <div className="border-t border-line divide-y divide-line">
        {services.map((service, index) => {
          const romanIndex = ['01', '02', '03', '04', '05', '06', '07'][index];

          return (
            <div
              key={service.slug}
              className="py-8 sm:py-10 editorial-rule group transition-all duration-300"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Index & Title (Col 1-6) */}
                <div className="lg:col-span-6 space-y-2">
                  <div className="flex items-baseline gap-4 sm:gap-6">
                    <span className="font-mono text-xs sm:text-sm text-accent/80 font-bold">
                      {romanIndex}
                    </span>
                    <Link to={`/services/${service.slug}`} className="group-hover:text-accent transition-colors">
                      <h3 className="font-editorial text-2xl sm:text-3xl text-text font-bold tracking-tight">
                        {service.title}
                      </h3>
                    </Link>
                  </div>

                  {/* Good For Tags */}
                  <div className="pl-8 sm:pl-10 flex flex-wrap gap-2 pt-2">
                    {service.goodFor.map((item) => (
                      <span
                        key={item}
                        className="text-[10px] font-mono tracking-wider uppercase text-muted/80 px-2 py-0.5 border border-line"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Description & Deliverables (Col 7-10) */}
                <div className="lg:col-span-4 space-y-3 pl-8 lg:pl-0">
                  <p className="text-sm text-muted font-light leading-relaxed font-body">
                    {service.shortDescription}
                  </p>
                  <div className="space-y-1 text-xs text-text/70 pt-1">
                    {service.whatsIncluded.slice(0, 2).map((item) => (
                      <div key={item} className="flex items-center gap-2">
                        <IconCheck size={13} className="text-accent shrink-0" />
                        <span className="truncate">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* CTA Action (Col 11-12) */}
                <div className="lg:col-span-2 flex lg:justify-end pl-8 lg:pl-0 pt-2 lg:pt-0">
                  <Link
                    to={`/services/${service.slug}`}
                    className="inline-flex items-center gap-2 text-xs font-mono tracking-widest uppercase text-muted group-hover:text-accent transition-colors"
                  >
                    <span>Explore Scope</span>
                    <IconArrowUpRight size={14} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
