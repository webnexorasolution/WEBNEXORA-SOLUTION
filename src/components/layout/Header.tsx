import React, { useState, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { site } from '@/config/site';
import { Button } from '@/components/ui/Button';
import { MobileNav } from './MobileNav';
import {
  IconNexusMark,
  IconChevronDown,
  IconMenu,
  IconWhatsApp,
  IconArrowUpRight,
} from '@/components/icons';

const servicesList = [
  { slug: 'website-design-development', label: 'Website Design & Development' },
  { slug: 'business-corporate-websites', label: 'Business & Corporate Websites' },
  { slug: 'ecommerce-websites', label: 'E-Commerce Websites' },
  { slug: 'portfolio-personal-websites', label: 'Portfolio & Personal Websites' },
  { slug: 'custom-web-applications', label: 'Custom Web Applications' },
  { slug: 'website-redesign-optimization', label: 'Website Redesign & Optimization' },
  { slug: 'website-maintenance-management', label: 'Website Maintenance & Management' },
];

export const Header: React.FC = () => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${
          isScrolled
            ? 'bg-[#0c0c0e]/95 backdrop-blur-md py-4 border-b border-line shadow-2xl'
            : 'bg-transparent py-6 border-b border-line/60'
        }`}
      >
        <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Editorial Logo Masthead */}
          <Link
            to="/"
            className="flex items-center gap-3.5 group focus-visible:outline-accent"
          >
            <div className="w-9 h-9 border border-line flex items-center justify-center text-accent group-hover:border-accent transition-colors duration-300">
              <IconNexusMark size={20} />
            </div>
            <div className="flex flex-col">
              <span className="font-editorial text-2xl tracking-tight text-text font-bold leading-none group-hover:text-accent transition-colors">
                Webnexora
              </span>
              <span className="text-[9px] uppercase font-mono tracking-mega text-muted pt-1">
                Studio · Sasaram
              </span>
            </div>
          </Link>

          {/* Desktop Nav: Editorial Ruled Links */}
          <nav className="hidden lg:flex items-center space-x-7" aria-label="Main Navigation">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `text-xs font-mono tracking-widest uppercase transition-colors link-editorial ${
                  isActive ? 'text-accent font-bold' : 'text-muted hover:text-text'
                }`
              }
            >
              Overview
            </NavLink>

            <NavLink
              to="/about"
              className={({ isActive }) =>
                `text-xs font-mono tracking-widest uppercase transition-colors link-editorial ${
                  isActive ? 'text-accent font-bold' : 'text-muted hover:text-text'
                }`
              }
            >
              Atelier
            </NavLink>

            {/* Services Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setServicesOpen(true)}
              onMouseLeave={() => setServicesOpen(false)}
            >
              <button
                type="button"
                onClick={() => setServicesOpen(!servicesOpen)}
                aria-expanded={servicesOpen}
                className="flex items-center gap-1.5 text-xs font-mono tracking-widest uppercase text-muted hover:text-text transition-colors cursor-pointer py-1"
              >
                <span>Services</span>
                <IconChevronDown
                  size={12}
                  className={`transition-transform duration-200 ${servicesOpen ? 'rotate-180 text-accent' : ''}`}
                />
              </button>

              {servicesOpen && (
                <div className="absolute top-full left-0 w-84 pt-4 z-50">
                  <div className="bg-[#141418] border border-line p-5 shadow-2xl backdrop-blur-2xl space-y-2">
                    <div className="pb-3 border-b border-line flex items-center justify-between text-[10px] font-mono tracking-widest text-muted uppercase">
                      <span>Index of Disciplines</span>
                      <Link
                        to="/services"
                        onClick={() => setServicesOpen(false)}
                        className="text-accent hover:underline flex items-center gap-0.5"
                      >
                        All <IconArrowUpRight size={11} />
                      </Link>
                    </div>
                    {servicesList.map((item, idx) => (
                      <Link
                        key={item.slug}
                        to={`/services/${item.slug}`}
                        onClick={() => setServicesOpen(false)}
                        className="flex items-center justify-between py-2 text-xs text-text/80 hover:text-accent border-b border-line/40 transition-colors group"
                      >
                        <span className="font-editorial text-sm group-hover:translate-x-1 transition-transform">
                          {item.label}
                        </span>
                        <span className="text-[10px] font-mono text-muted/60">0{idx + 1}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <NavLink
              to="/portfolio"
              className={({ isActive }) =>
                `text-xs font-mono tracking-widest uppercase transition-colors link-editorial ${
                  isActive ? 'text-accent font-bold' : 'text-muted hover:text-text'
                }`
              }
            >
              Selected Work
            </NavLink>

            {site.features.pricingPublic && (
              <NavLink
                to="/pricing"
                className={({ isActive }) =>
                  `text-xs font-mono tracking-widest uppercase transition-colors link-editorial ${
                    isActive ? 'text-accent font-bold' : 'text-muted hover:text-text'
                  }`
                }
              >
                Pricing
              </NavLink>
            )}

            <NavLink
              to="/website-maintenance"
              className={({ isActive }) =>
                `text-xs font-mono tracking-widest uppercase transition-colors link-editorial ${
                  isActive ? 'text-accent font-bold' : 'text-muted hover:text-text'
                }`
              }
            >
              Care & Management
            </NavLink>

            {site.features.blog && (
              <NavLink
                to="/blog"
                className={({ isActive }) =>
                  `text-xs font-mono tracking-widest uppercase transition-colors link-editorial ${
                    isActive ? 'text-accent font-bold' : 'text-muted hover:text-text'
                  }`
                }
              >
                Journal
              </NavLink>
            )}

            <NavLink
              to="/contact"
              className={({ isActive }) =>
                `text-xs font-mono tracking-widest uppercase transition-colors link-editorial ${
                  isActive ? 'text-accent font-bold' : 'text-muted hover:text-text'
                }`
              }
            >
              Inquire
            </NavLink>
          </nav>

          {/* Right Action CTA */}
          <div className="flex items-center gap-4">
            {site.contact.whatsapp && site.features.whatsappButton && (
              <a
                href={`https://wa.me/${site.contact.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                  site.contact.whatsappMessage
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Direct WhatsApp Enquiry"
                className="hidden sm:flex items-center justify-center w-10 h-10 border border-line text-muted hover:text-accent hover:border-accent transition-colors"
              >
                <IconWhatsApp size={17} />
              </a>
            )}

            <Link to="/contact" className="hidden sm:inline-block">
              <Button variant="primary" size="sm">
                Get a Quote
              </Button>
            </Link>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open mobile navigation"
              className="lg:hidden p-2 text-muted hover:text-text border border-line focus-visible:outline-accent cursor-pointer"
            >
              <IconMenu size={22} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Navigation */}
      <MobileNav isOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />
    </>
  );
};
