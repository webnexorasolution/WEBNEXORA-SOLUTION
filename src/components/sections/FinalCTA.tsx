import React from 'react';
import { Link } from 'react-router-dom';
import { site } from '@/config/site';
import { Button } from '@/components/ui/Button';
import { IconArrowUpRight, IconWhatsApp, IconNexusMark } from '@/components/icons';

export const FinalCTA: React.FC = () => {
  return (
    <section className="py-24 lg:py-32 bg-editorial-grain relative">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="editorial-frame p-10 sm:p-16 lg:p-20 text-center space-y-8 relative overflow-hidden">
          {/* Subtle Ambient Radial Highlight */}
          <div
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-accent/5 blur-[120px] rounded-full"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-2xl mx-auto space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 border border-accent/40 bg-accent/5 text-[10px] font-mono tracking-mega text-accent uppercase">
              <IconNexusMark size={14} />
              <span>START A CONVERSATION</span>
            </div>

            <h2 className="font-editorial text-3xl sm:text-5xl lg:text-6xl text-text font-bold tracking-tight leading-tight">
              HAVE AN IDEA?{' '}
              <span className="italic font-normal text-accent font-editorial block sm:inline">
                LET'S BUILD IT.
              </span>
            </h2>

            <p className="text-base sm:text-lg text-muted font-light leading-relaxed max-w-xl mx-auto font-body">
              Whether you're launching a business, building your personal brand, or improving an existing website, let's discuss a digital solution that fits your goals.
            </p>

            <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
              <Link to="/contact">
                <Button variant="primary" size="lg" className="px-8">
                  START A PROJECT
                </Button>
              </Link>

              {site.contact.whatsapp && site.features.whatsappButton ? (
                <a
                  href={`https://wa.me/${site.contact.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                    site.contact.whatsappMessage
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" size="lg" className="gap-2 px-6">
                    <IconWhatsApp size={16} className="text-[#25D366]" />
                    <span>CHAT ON WHATSAPP</span>
                  </Button>
                </a>
              ) : (
                <Link to="/contact">
                  <Button variant="outline" size="lg" className="gap-2 px-6">
                    <span>CONTACT US</span>
                    <IconArrowUpRight size={15} />
                  </Button>
                </Link>
              )}
            </div>

            <div className="pt-8 flex flex-wrap items-center justify-center gap-6 text-[11px] font-mono tracking-widest text-muted uppercase border-t border-line/60 max-w-md mx-auto">
              <span>Sasaram, Bihar</span>
              <span>/</span>
              <span>No Obligation Proposal</span>
              <span>/</span>
              <span>Direct Studio Line</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
