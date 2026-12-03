import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { site } from '@/config/site';
import { Button } from '@/components/ui/Button';
import {
  IconNexusMark,
  IconPin,
  IconMail,
  IconPhone,
  IconWhatsApp,
  IconChevronDown,
} from '@/components/icons';

const servicesLinks = [
  { slug: 'website-design-development', label: 'Website Design & Development' },
  { slug: 'business-corporate-websites', label: 'Business & Corporate Websites' },
  { slug: 'ecommerce-websites', label: 'E-Commerce Websites' },
  { slug: 'portfolio-personal-websites', label: 'Portfolio & Personal Websites' },
  { slug: 'custom-web-applications', label: 'Custom Web Applications' },
  { slug: 'website-redesign-optimization', label: 'Website Redesign & Optimization' },
  { slug: 'website-maintenance-management', label: 'Website Maintenance & Management' },
];

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const [localTime, setLocalTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      };
      setLocalTime(new Intl.DateTimeFormat('en-IN', options).format(now));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeSocials = Object.entries(site.social).filter(
    ([, url]) => Boolean(url && url.trim() !== '')
  );

  return (
    <footer className="relative bg-[#09090b] text-text pt-0 pb-16 mt-28 border-t border-line overflow-hidden" aria-label="Footer">
      {/* Top Editorial Marquee Strip */}
      <div className="border-b border-line bg-[#0c0c0e] py-3.5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-container mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono">
          <div className="flex items-center gap-3 text-muted">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <span className="text-text font-bold uppercase tracking-widest">
              ATELIER SASARAM:
            </span>
            <span>{localTime ? `${localTime} IST` : 'IST (UTC+5:30)'}</span>
            <span className="text-line">/</span>
            <span className="text-accent font-medium">Bespoke Web Engineering</span>
          </div>

          <div className="flex items-center gap-6 text-[11px] font-mono tracking-widest uppercase text-muted">
            <span>VOL. 2026 EDITION</span>
            <span className="text-line">/</span>
            <span>SASARAM · BIHAR · INDIA</span>
          </div>
        </div>
      </div>

      {/* Main Editorial Grid */}
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 pt-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8 pb-16 border-b border-line">
          {/* Brand Col (1-5) */}
          <div className="lg:col-span-5 space-y-6">
            <Link to="/" className="inline-flex items-center gap-3.5 group">
              <div className="w-10 h-10 border border-accent flex items-center justify-center text-accent">
                <IconNexusMark size={22} />
              </div>
              <div className="flex flex-col">
                <span className="font-editorial text-3xl font-bold tracking-tight text-text leading-none">
                  Webnexora
                </span>
                <span className="text-[10px] uppercase font-mono tracking-mega text-accent font-semibold pt-1">
                  Solution · Studio
                </span>
              </div>
            </Link>

            <p className="font-editorial italic text-xl text-muted/90 max-w-md leading-relaxed">
              "{site.tagline}"
            </p>

            <p className="text-sm text-muted max-w-md leading-relaxed font-body">
              A bespoke digital design and web engineering studio based in Sasaram, Bihar. Dedicated to purposeful craft, robust functionality, and enduring client partnerships.
            </p>

            {/* Slogan & Verification Stamp */}
            <div className="p-4 border border-line bg-white/[0.02] space-y-2 max-w-md">
              <div className="flex items-start gap-2.5 text-xs text-text/90">
                <IconPin size={16} className="text-accent shrink-0 mt-0.5" />
                <span className="leading-relaxed font-mono">{site.address}</span>
              </div>
              <p className="text-[10px] font-mono uppercase tracking-widest text-muted pl-6">
                Direct client consultations across India
              </p>
            </div>
          </div>

          {/* Index of Pages (Col 6-7) */}
          <div className="lg:col-span-2 space-y-5">
            <p className="font-mono text-xs tracking-widest text-accent uppercase font-bold border-b border-line pb-2">
              Directory
            </p>
            <ul className="space-y-3 text-xs font-mono tracking-widest uppercase">
              <li>
                <Link to="/" className="text-muted hover:text-text transition-colors link-editorial">
                  Overview
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-muted hover:text-text transition-colors link-editorial">
                  Atelier
                </Link>
              </li>
              <li>
                <Link to="/services" className="text-muted hover:text-text transition-colors link-editorial">
                  Disciplines
                </Link>
              </li>
              <li>
                <Link to="/portfolio" className="text-muted hover:text-text transition-colors link-editorial">
                  Selected Work
                </Link>
              </li>
              {site.features.pricingPublic && (
                <li>
                  <Link to="/pricing" className="text-muted hover:text-text transition-colors link-editorial">
                    Pricing
                  </Link>
                </li>
              )}
              <li>
                <Link to="/website-maintenance" className="text-muted hover:text-text transition-colors link-editorial">
                  Care
                </Link>
              </li>
              {site.features.blog && (
                <li>
                  <Link to="/blog" className="text-muted hover:text-text transition-colors link-editorial">
                    Journal
                  </Link>
                </li>
              )}
              <li>
                <Link to="/contact" className="text-muted hover:text-text transition-colors link-editorial">
                  Inquire
                </Link>
              </li>
            </ul>
          </div>

          {/* Digital Disciplines (Col 8-10) */}
          <div className="lg:col-span-3 space-y-5">
            <p className="font-mono text-xs tracking-widest text-accent uppercase font-bold border-b border-line pb-2">
              Disciplines
            </p>
            <ul className="space-y-2.5">
              {servicesLinks.map((s, idx) => (
                <li key={s.slug}>
                  <Link
                    to={`/services/${s.slug}`}
                    className="text-xs text-muted hover:text-accent transition-colors flex items-center justify-between group py-1 border-b border-line/30"
                  >
                    <span className="font-editorial text-sm group-hover:translate-x-1 transition-transform">
                      {s.label}
                    </span>
                    <span className="text-[10px] font-mono text-muted/50">0{idx + 1}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Inquiries & Salon (Col 11-12) */}
          <div className="lg:col-span-2 space-y-5">
            <p className="font-mono text-xs tracking-widest text-accent uppercase font-bold border-b border-line pb-2">
              Inquiries
            </p>

            <div className="p-4 border border-line bg-white/[0.02] space-y-3">
              <p className="text-xs text-muted leading-relaxed font-body">
                Discuss your next project or digital evolution.
              </p>
              <Link to="/contact" className="block">
                <Button variant="primary" size="sm" className="w-full text-[10px]">
                  Request a Quote
                </Button>
              </Link>
            </div>

            {/* Direct Connect */}
            <div className="space-y-2 pt-1">
              {site.contact.whatsapp && site.features.whatsappButton && (
                <a
                  href={`https://wa.me/${site.contact.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                    site.contact.whatsappMessage
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 p-2.5 border border-[#25D366]/30 bg-[#25D366]/5 text-xs text-[#25D366] hover:bg-[#25D366]/10 transition-colors"
                >
                  <IconWhatsApp size={16} />
                  <span className="font-mono text-[11px] uppercase tracking-wider">WhatsApp</span>
                </a>
              )}

              {site.contact.email && (
                <a
                  href={`mailto:${site.contact.email}`}
                  className="flex items-center gap-2 p-2.5 border border-line text-xs text-muted hover:text-text hover:border-accent transition-colors"
                >
                  <IconMail size={14} className="text-accent shrink-0" />
                  <span className="truncate font-mono text-[11px]">{site.contact.email}</span>
                </a>
              )}

              {site.contact.phone && (
                <a
                  href={`tel:${site.contact.phone}`}
                  className="flex items-center gap-2 p-2.5 border border-line text-xs text-muted hover:text-text hover:border-accent transition-colors"
                >
                  <IconPhone size={14} className="text-accent shrink-0" />
                  <span className="font-mono text-[11px]">{site.contact.phone}</span>
                </a>
              )}
            </div>

            {/* Socials */}
            {activeSocials.length > 0 && (
              <div className="pt-2">
                <p className="text-[10px] font-mono uppercase tracking-widest text-muted mb-2">
                  Follow
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeSocials.map(([platform, url]) => (
                    <a
                      key={platform}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="capitalize text-xs font-mono text-muted hover:text-accent transition-colors px-2 py-1 border border-line"
                    >
                      {platform}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono text-muted">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
            <p>© {currentYear} Webnexora Solution. All rights reserved.</p>
            <span className="hidden sm:inline text-line">/</span>
            <span>Crafted in Sasaram, Bihar</span>
          </div>

          <div className="flex items-center gap-6">
            <Link to="/privacy-policy" className="hover:text-text transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms-and-conditions" className="hover:text-text transition-colors">
              Terms & Conditions
            </Link>
            <Link to="/contact" className="hover:text-text transition-colors">
              Inquire
            </Link>

            <button
              onClick={scrollToTop}
              className="px-3 py-1.5 border border-line text-muted hover:text-accent hover:border-accent transition-colors ml-2 flex items-center gap-1.5 cursor-pointer"
              aria-label="Back to top"
            >
              <span className="text-[10px] tracking-widest uppercase">Top</span>
              <IconChevronDown size={13} className="rotate-180" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
