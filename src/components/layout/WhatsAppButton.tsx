import React from 'react';
import { site } from '@/config/site';
import { IconWhatsApp } from '@/components/icons';

export const WhatsAppButton: React.FC = () => {
  if (!site.features.whatsappButton || !site.contact.whatsapp || site.contact.whatsapp.trim() === '') {
    return null;
  }

  const encodedMessage = encodeURIComponent(site.contact.whatsappMessage || 'Hello Webnexora Solution');
  const whatsappUrl = `https://wa.me/${site.contact.whatsapp.replace(/\D/g, '')}?text=${encodedMessage}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Webnexora on WhatsApp"
      className="fixed bottom-6 right-6 z-40 flex items-center justify-center w-14 h-14 rounded-full bg-[#25D366] text-white shadow-[0_8px_25px_rgba(37,211,102,0.4)] hover:shadow-[0_12px_32px_rgba(37,211,102,0.55)] hover:scale-105 active:scale-95 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
    >
      <IconWhatsApp size={30} className="text-white" />
    </a>
  );
};
