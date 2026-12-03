import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import {
  IconArrowUpRight,
  IconSpeed,
  IconShield,
  IconCode,
  IconNexusMark,
} from '@/components/icons';
import { motion } from 'framer-motion';

export const Hero: React.FC = () => {
  const [activeCatalog, setActiveCatalog] = useState<'bespoke' | 'commerce' | 'systems'>('bespoke');

  return (
    <section className="relative overflow-hidden pt-10 pb-20 md:pt-16 md:pb-28 lg:pt-20 lg:pb-32 bg-editorial-grain border-b border-line">
      {/* Decorative Warm Ambient Glow */}
      <div
        className="pointer-events-none absolute top-12 left-1/3 w-[600px] h-[350px] bg-accent/5 blur-[140px] rounded-full"
        aria-hidden="true"
      />

      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left Column: High-Fashion Masthead Headline */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-7"
          >
            {/* Volume & Studio Masthead Stamp */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-[10px] tracking-mega uppercase text-accent border border-accent/30 px-3 py-1 bg-accent/5">
                VOL. 2026 // DIGITAL ATELIER
              </span>
              <span className="font-mono text-[10px] tracking-widest uppercase text-muted">
                SASARAM · BIHAR · INDIA
              </span>
            </div>

            {/* Giant Editorial Headline */}
            <h1 className="font-editorial text-4xl sm:text-6xl lg:text-7xl tracking-tight text-text leading-[1.05]">
              TURNING IDEAS INTO{' '}
              <span className="italic font-normal text-accent font-editorial block sm:inline">
                DIGITAL REALITY.
              </span>
            </h1>

            {/* Editorial Lead Copy */}
            <p className="text-base sm:text-lg text-muted max-w-xl leading-relaxed font-body font-light">
              At Webnexora Solution, we design, develop, and manage digital experiences that help businesses build a stronger online presence. From professional business websites to custom web applications, we turn your vision into practical digital solutions.
            </p>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link to="/contact">
                <Button variant="primary" size="lg">
                  LET'S WORK TOGETHER
                </Button>
              </Link>
              <Link to="/services">
                <Button variant="secondary" size="lg" className="gap-2">
                  <span>EXPLORE OUR SERVICES</span>
                  <IconArrowUpRight size={15} />
                </Button>
              </Link>
            </div>

            {/* Three Editorial Pillars */}
            <div className="pt-8 border-t border-line grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-accent">
                  <IconSpeed size={15} />
                  <span className="font-mono text-[10px] tracking-widest uppercase text-text font-bold">
                    I. Responsive Design
                  </span>
                </div>
                <p className="text-xs text-muted leading-relaxed font-light">
                  Tailored layout fluidity across devices.
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-accent">
                  <IconShield size={15} />
                  <span className="font-mono text-[10px] tracking-widest uppercase text-text font-bold">
                    II. Clear Scope
                  </span>
                </div>
                <p className="text-xs text-muted leading-relaxed font-light">
                  Direct communication without surprises.
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-accent">
                  <IconCode size={15} />
                  <span className="font-mono text-[10px] tracking-widest uppercase text-text font-bold">
                    III. Support
                  </span>
                </div>
                <p className="text-xs text-muted leading-relaxed font-light">
                  Dedicated care beyond live launch.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Architectural Monograph Gallery Frame */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 relative mt-4 lg:mt-0"
            aria-label="Editorial Monograph Frame"
          >
            <div className="editorial-frame p-6 sm:p-8 space-y-6">
              {/* Monograph Top Index */}
              <div className="flex items-center justify-between pb-4 border-b border-line text-xs font-mono">
                <div className="flex items-center gap-2 text-accent">
                  <IconNexusMark size={16} />
                  <span className="tracking-widest uppercase font-bold">CATALOG NO. 01</span>
                </div>
                <span className="text-[10px] text-muted tracking-widest uppercase">
                  ATELIER PROTOTYPE
                </span>
              </div>

              {/* Interactive Catalog Selector */}
              <div className="flex items-center justify-between border-b border-line pb-3">
                <button
                  onClick={() => setActiveCatalog('bespoke')}
                  className={`font-mono text-[11px] tracking-widest uppercase transition-colors cursor-pointer ${
                    activeCatalog === 'bespoke' ? 'text-accent font-bold underline decoration-accent decoration-2 underline-offset-8' : 'text-muted hover:text-text'
                  }`}
                >
                  I. Corporate
                </button>
                <button
                  onClick={() => setActiveCatalog('commerce')}
                  className={`font-mono text-[11px] tracking-widest uppercase transition-colors cursor-pointer ${
                    activeCatalog === 'commerce' ? 'text-accent font-bold underline decoration-accent decoration-2 underline-offset-8' : 'text-muted hover:text-text'
                  }`}
                >
                  II. E-Commerce
                </button>
                <button
                  onClick={() => setActiveCatalog('systems')}
                  className={`font-mono text-[11px] tracking-widest uppercase transition-colors cursor-pointer ${
                    activeCatalog === 'systems' ? 'text-accent font-bold underline decoration-accent decoration-2 underline-offset-8' : 'text-muted hover:text-text'
                  }`}
                >
                  III. Web App
                </button>
              </div>

              {/* Wireframe Architectural Canvas */}
              <div className="p-5 border border-line bg-[#0c0c0e]/80 space-y-4">
                {activeCatalog === 'bespoke' && (
                  <div className="space-y-3">
                    <span className="text-[10px] font-mono tracking-mega uppercase text-accent">
                      DISCIPLINE: BESPOKE WEB ARCHITECTURE
                    </span>
                    <h3 className="font-editorial text-2xl text-text font-bold">
                      Corporate Identity & Strategic Presentation
                    </h3>
                    <p className="text-xs text-muted leading-relaxed font-light font-body">
                      Architected for organizations demanding distinct brand positioning, high-speed responsiveness, and structured client inquiry pathways.
                    </p>
                    <div className="pt-2 flex items-center justify-between text-[11px] font-mono text-muted border-t border-line/60">
                      <span>Standard: Clean Semantic</span>
                      <span className="text-accent font-bold">100% Tailored</span>
                    </div>
                  </div>
                )}

                {activeCatalog === 'commerce' && (
                  <div className="space-y-3">
                    <span className="text-[10px] font-mono tracking-mega uppercase text-accent">
                      DISCIPLINE: E-COMMERCE ATELIER
                    </span>
                    <h3 className="font-editorial text-2xl text-text font-bold">
                      Boutique Storefronts & Catalog Systems
                    </h3>
                    <p className="text-xs text-muted leading-relaxed font-light font-body">
                      Engineered around product aesthetics, catalog navigation, cart drawer flows, and seamless Indian and global checkout gateways.
                    </p>
                    <div className="pt-2 flex items-center justify-between text-[11px] font-mono text-muted border-t border-line/60">
                      <span>Payments: UPI · Cards</span>
                      <span className="text-accent font-bold">Order Flow Ready</span>
                    </div>
                  </div>
                )}

                {activeCatalog === 'systems' && (
                  <div className="space-y-3">
                    <span className="text-[10px] font-mono tracking-mega uppercase text-accent">
                      DISCIPLINE: CUSTOM WEB APPLICATIONS
                    </span>
                    <h3 className="font-editorial text-2xl text-text font-bold">
                      Interactive Tools & Digital Platforms
                    </h3>
                    <p className="text-xs text-muted leading-relaxed font-light font-body">
                      Tailored web-based tools, dashboards, role management, and API integrations engineered with strict type safety and zero client leaks.
                    </p>
                    <div className="pt-2 flex items-center justify-between text-[11px] font-mono text-muted border-t border-line/60">
                      <span>Stack: React · TypeScript</span>
                      <span className="text-accent font-bold">Scalable Code</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Footnote Micro-Info */}
              <div className="flex items-center justify-between text-[10px] font-mono tracking-widest uppercase text-muted/70 pt-1">
                <span>Sasaram Atelier Spec</span>
                <span>All Inquiries Welcomed</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
