/**
 * Site-wide settings. Phone numbers, office address and messenger links are placeholders from the
 * design and must stay visible as placeholders until the real ones are known.
 */
export const SITE_CONFIG = {
  /** Public origin of the production site, used for the canonical URL, social tags and JSON-LD. */
  siteUrl: (import.meta.env.VITE_SITE_URL || 'https://energytrace.com.ua').replace(/\/$/, ''),

  contactEmail: 'sales@energytrace.com.ua',

  salesPhone: { label: '+380 [00] 000 00 00', href: 'tel:+380000000000' },
  servicePhone: { label: '+380 [00] 000 00 01', href: 'tel:+380000000001' },

  telegramUrl: 'https://t.me/',
  whatsappUrl: 'https://wa.me/',
  linkedinUrl: 'https://www.linkedin.com/',
  sisterBrandUrl: 'https://berrytrace.com/',
} as const;
