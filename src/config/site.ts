export interface SiteConfig {
  name: string;
  shortName: string;
  tagline: string;
  slogan: string;
  message: string;
  url: string;
  address: string;
  contact: {
    email: string;
    phone: string;
    whatsapp: string; // digits with country code, e.g. 91XXXXXXXXXX
    whatsappMessage: string;
    mapEmbedUrl: string; // only add a verified embed URL
  };
  social: {
    facebook: string;
    instagram: string;
    linkedin: string;
    youtube: string;
    github: string;
    x: string;
  };
  features: {
    pricingPublic: boolean;
    blog: boolean;
    whatsappButton: boolean;
    chatbot: boolean;
  };
}

export const site: SiteConfig = {
  name: "Webnexora Solution",
  shortName: "Webnexora",
  tagline: "Turning Ideas Into Digital Reality.",
  slogan: "Design. Develop. Manage. Grow.",
  message: "Your Vision. Our Expertise. A Better Digital Future.",
  url: typeof window !== 'undefined' ? window.location.origin : "http://localhost:3000",
  address: "Aara Gumti, Gauraxni, Sasaram, Bihar, India",
  // Leave empty until real values are supplied. UI must hide empty items.
  contact: {
    email: "",
    phone: "",
    whatsapp: "", // digits with country code, e.g. 91XXXXXXXXXX
    whatsappMessage: "Hello Webnexora, I would like to discuss a website project.",
    mapEmbedUrl: "", // only add a verified embed URL
  },
  social: {
    facebook: "",
    instagram: "",
    linkedin: "",
    youtube: "",
    github: "",
    x: "",
  },
  features: {
    pricingPublic: false,
    blog: true,
    whatsappButton: true,
    chatbot: true,
  },
};
