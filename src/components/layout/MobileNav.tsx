import React, { useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { site } from '@/config/site';
import { Button } from '@/components/ui/Button';
import { IconClose, IconNexusMark, IconArrowUpRight, IconWhatsApp } from '@/components/icons';
import { motion, AnimatePresence } from 'framer-motion';

export interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ isOpen, onClose }) => {
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', handleKeyDown);
      };
    } else {
      document.body.style.overflow = '';
    }
  }, [isOpen, onClose]);

  const navLinks = [
    { label: 'Overview', to: '/' },
    { label: 'Atelier (About)', to: '/about' },
    { label: 'Services', to: '/services' },
    { label: 'Selected Work', to: '/portfolio' },
    ...(site.features.pricingPublic ? [{ label: 'Pricing Plans', to: '/pricing' }] : []),
    { label: 'Care & Maintenance', to: '/website-maintenance' },
    ...(site.features.blog ? [{ label: 'Journal', to: '/blog' }] : []),
    { label: 'Inquire', to: '/contact' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile Navigation">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/85 backdrop-blur-md"
          />

          {/* Slide-over panel */}
          <motion.div
            ref={navRef}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 w-full max-w-sm bg-[#0c0c0e] border-l border-line p-6 flex flex-col justify-between shadow-2xl z-10"
          >
            <div>
              {/* Header */}
              <div className="flex items-center justify-between pb-6 border-b border-line">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 border border-line flex items-center justify-center text-accent">
                    <IconNexusMark size={18} />
                  </div>
                  <span className="font-editorial font-bold text-xl tracking-tight text-text">
                    Webnexora
                  </span>
                </div>
                <button
                  onClick={onClose}
                  aria-label="Close menu"
                  className="p-2 border border-line text-muted hover:text-text cursor-pointer"
                >
                  <IconClose size={20} />
                </button>
              </div>

              {/* Navigation Links */}
              <nav className="mt-8 flex flex-col space-y-1">
                {navLinks.map((item, idx) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center justify-between py-3.5 px-3 border-b border-line/40 transition-colors ${
                        isActive
                          ? 'text-accent font-bold'
                          : 'text-text/80 hover:text-accent'
                      }`
                    }
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-mono text-muted/60">0{idx + 1}</span>
                      <span className="font-editorial text-lg">{item.label}</span>
                    </div>
                    <IconArrowUpRight size={15} className="text-muted" />
                  </NavLink>
                ))}
              </nav>
            </div>

            {/* Bottom Actions */}
            <div className="pt-6 border-t border-line space-y-3">
              <NavLink to="/contact" onClick={onClose} className="block w-full">
                <Button variant="primary" size="lg" className="w-full">
                  Get a Quote
                </Button>
              </NavLink>

              {site.contact.whatsapp && site.features.whatsappButton && (
                <a
                  href={`https://wa.me/${site.contact.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                    site.contact.whatsappMessage
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 py-3 px-4 border border-line text-xs font-mono tracking-wider uppercase text-text hover:border-accent transition-colors"
                >
                  <IconWhatsApp size={16} className="text-[#25D366]" />
                  <span>Chat on WhatsApp</span>
                </a>
              )}

              <p className="text-[11px] font-mono text-center text-muted pt-2 tracking-widest uppercase">
                Sasaram · Bihar · India
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
