import React from 'react';

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  className?: string;
}

export const IconBase: React.FC<IconProps & { children: React.ReactNode }> = ({
  size = 24,
  className = '',
  children,
  ...props
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    {children}
  </svg>
);

// 1. Design / Palette Icon
export const IconDesign: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d="M12 21a9 9 0 1 0-9-9c0 1.48.36 2.88 1 4.11l-.8 3.09 3.09-.8A8.93 8.93 0 0 0 12 21z" />
    <path d="M16.5 7.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z" />
    <path d="M8.5 9.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z" />
    <path d="M7.5 15.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z" />
  </IconBase>
);

// 2. Code / Development Icon
export const IconCode: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <polyline points="16 18 22 12 16 6" />
    <polyline points="8 6 2 12 8 18" />
    <line x1="14" y1="4" x2="10" y2="20" />
  </IconBase>
);

// 3. Building / Corporate Icon
export const IconBuilding: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <rect x="4" y="2" width="16" height="20" rx="2" />
    <path d="M9 22v-4h6v4" />
    <path d="M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01" />
  </IconBase>
);

// 4. Cart / E-Commerce Icon
export const IconCart: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <circle cx="9" cy="20" r="1.5" />
    <circle cx="18" cy="20" r="1.5" />
    <path d="M3 4h2l2.68 12.39a2 2 0 0 0 2 1.61h8.72a2 2 0 0 0 2-1.61L22 7H6" />
  </IconBase>
);

// 5. User / Portfolio Icon
export const IconUserPortfolio: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </IconBase>
);

// 6. App Window / Custom Web Apps Icon
export const IconAppWindow: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="M2 9h20" />
    <circle cx="6" cy="6.5" r=".75" fill="currentColor" />
    <circle cx="9" cy="6.5" r=".75" fill="currentColor" />
    <circle cx="12" cy="6.5" r=".75" fill="currentColor" />
  </IconBase>
);

// 7. Refresh / Optimize / Redesign Icon
export const IconRefreshOptimize: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d="M21.5 2v6h-6" />
    <path d="M21.34 15.57a9 9 0 1 1-.57-8.38l.67-.69" />
    <polyline points="13 11 16 8 13 5" />
  </IconBase>
);

// 8. Wrench / Maintenance Icon
export const IconWrenchMaintenance: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
  </IconBase>
);

// 9. Shield / Security Icon
export const IconShield: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </IconBase>
);

// 10. Speed / Performance Icon
export const IconSpeed: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d="M12 14v-4" />
    <path d="M3.34 19a10 10 0 1 1 17.32 0" />
    <path d="m14 12 3-3" />
  </IconBase>
);

// 11. Handshake / Partnership Icon
export const IconHandshake: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d="m11 17 2 2a1 1 0 0 0 1.4 0l6.6-6.6a2 2 0 0 0 0-2.8l-2.6-2.6a2 2 0 0 0-2.8 0L12 10.6" />
    <path d="m3 14 3 3a2 2 0 0 0 2.8 0L14 11.8" />
    <path d="m14 8 2.5-2.5a2 2 0 0 1 2.8 0l1.7 1.7" />
    <path d="M6.5 10.5 4 8a2 2 0 0 1 0-2.8l1.7-1.7a2 2 0 0 1 2.8 0L11 6" />
  </IconBase>
);

// 12. Layers Icon
export const IconLayers: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <polygon points="12 2 2 7 12 12 22 7 12 2" />
    <polyline points="2 17 12 22 22 17" />
    <polyline points="2 12 12 17 22 12" />
  </IconBase>
);

// 13. Arrow Up Right Icon
export const IconArrowUpRight: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <line x1="7" y1="17" x2="17" y2="7" />
    <polyline points="7 7 17 7 17 17" />
  </IconBase>
);

// 14. Check Icon
export const IconCheck: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <polyline points="20 6 9 17 4 12" />
  </IconBase>
);

// 15. WhatsApp Icon
export const IconWhatsApp: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    <path d="M9 10a1.5 1.5 0 0 0 3 0 1.5 1.5 0 0 0-3 0zm4 3.5a3.5 3.5 0 0 1-3.5-3.5" />
  </IconBase>
);

// 16. Mail Icon
export const IconMail: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <polyline points="3 7 12 13 21 7" />
  </IconBase>
);

// 17. Phone Icon
export const IconPhone: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </IconBase>
);

// 18. Pin / Location Icon
export const IconPin: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </IconBase>
);

// 19. Chevron Down
export const IconChevronDown: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <polyline points="6 9 12 15 18 9" />
  </IconBase>
);

// 20. Menu / Hamburger
export const IconMenu: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </IconBase>
);

// 21. Close / X
export const IconClose: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </IconBase>
);

// 22. Nexus Node Motif Icon (Signature mark)
export const IconNexusMark: React.FC<IconProps> = (props) => (
  <IconBase viewBox="0 0 24 24" {...props}>
    <circle cx="5" cy="12" r="2.5" fill="#4F6BFF" />
    <circle cx="19" cy="6" r="2.5" fill="#6A82FF" />
    <circle cx="19" cy="18" r="2.5" fill="#4F6BFF" />
    <path d="M5 12L19 6M5 12L19 18M19 6V18" stroke="#4F6BFF" strokeWidth="1.5" />
  </IconBase>
);

// 23. Chat Assistant Icon
export const IconChatAssistant: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d="M21 12a8.5 8.5 0 0 1-8.5 8.5c-1.54 0-2.99-.41-4.24-1.12L3 21l1.62-5.26A8.5 8.5 0 1 1 21 12z" />
    <path d="M9 12h.01M12 12h.01M15 12h.01" />
  </IconBase>
);

// 24. Send Message Icon
export const IconSend: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </IconBase>
);

// 25. Sparkles / AI Icon
export const IconSparkles: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
    <path d="M5 3v3M3.5 4.5h3M19 17v3M17.5 18.5h3" />
  </IconBase>
);

// 26. Reset / Clear Conversation Icon
export const IconRotateCcw: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <polyline points="1 4 1 10 7 10" />
    <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
  </IconBase>
);

// 27. Book / Knowledge Source Icon
export const IconBookOpen: React.FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
  </IconBase>
);
