// Única fuente de verdad para marca, contacto, dirección y enlaces.
// Los componentes NO deben escribir teléfono, WhatsApp, correo ni dirección a mano.
// Los valores que empiezan con "TODO_CONFIRMAR" se ocultan automáticamente en la UI.

export interface SiteConfig {
  brand: string;
  doctor: string;
  role: string;
  city: string;
  facebookUrl: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  phoneDisplay: string;
  phoneHref: string;
  email: string;
  address: string;
  mapsUrl: string;
  mapEmbedUrl: string;
  latitude: number;
  longitude: number;
  hours: string;
  professionalLicense: string;
  canonicalUrl: string;
  /**
   * El dominio properimplan.com estaba caído al momento de construir la landing.
   * Mientras sea false no se emite <link rel="canonical"> ni og:url.
   * Cambiar a true solo cuando el cliente confirme que ahí se publicará.
   */
  domainConfirmed: boolean;
}

export const SITE_CONFIG = {
  brand: 'ProperImplan Dental',
  doctor: 'Dr. Humberto Jesús Ballado Nava',
  role: 'Dentista — Odontólogo',
  city: 'La Paz, Baja California Sur',
  facebookUrl: 'https://www.facebook.com/properimplan/',
  whatsappNumber: '526122293799',
  whatsappDisplay: '+52 612 229 3799',
  phoneDisplay: '55 3420 1026',
  phoneHref: 'tel:+525534201026',
  email: 'properimplan@yahoo.com.mx',
  address: 'Villas del Encanto 234, La Paz, B.C.S., México, C.P. 23085',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=24.10049872839492,-110.33060648807609',
  mapEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1688.514687637504!2d-110.33060648807609!3d24.10049872839492!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x86afd2cc989c96b7%3A0x8a1c9c1dd8b16210!2sProperimpian%20Dental!5e0!3m2!1ses!2smx!4v1798557267142!5m2!1ses!2smx',
  latitude: 24.10049872839492,
  longitude: -110.33060648807609,
  hours: 'TODO_CONFIRMAR_HORARIO',
  professionalLicense: 'TODO_CONFIRMAR_CEDULA',
  canonicalUrl: 'https://properimplan.com/',
  domainConfirmed: false,
} satisfies SiteConfig;

/** Devuelve true cuando el dato ya fue validado por el cliente (no es un TODO). */
export function isConfirmed(value: string): boolean {
  return value.trim().length > 0 && !value.startsWith('TODO_CONFIRMAR');
}

/** Construye un enlace wa.me con el mensaje prellenado y codificado en URL. */
export function whatsappLink(message: string): string {
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/** Mensaje base de la conversión principal. */
export const DEFAULT_WHATSAPP_MESSAGE =
  'Hola, quiero agendar una valoración en ProperImplan Dental.';

export const PRIMARY_CTA_HREF = whatsappLink(DEFAULT_WHATSAPP_MESSAGE);
