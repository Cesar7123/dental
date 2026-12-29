// Copy editable de la landing. Todo el texto visible que cambia con frecuencia vive aquí.
// Los datos de contacto salen de SITE_CONFIG (src/data/site.ts), nunca se escriben a mano.
//
// PENDIENTE DE VALIDAR POR EL CLIENTE antes de publicar (ver README):
// - Servicios y áreas (enfoque público: implantología, prótesis, rehabilitación; también
//   endodoncia, periodoncia y muelas del juicio).
// - Respuestas de la FAQ: redactadas con criterio prudente, revisar con el doctor.
// - Credenciales del doctor: NO se publican hasta confirmarse (ver Doctor.astro).

import { SITE_CONFIG, whatsappLink } from './site';

export interface Service {
  id: string;
  title: string;
  points: string[];
  /** Texto del mensaje prellenado de WhatsApp para este tratamiento. */
  interest: string;
}

export const SERVICES: Service[] = [
  {
    id: 'implantes',
    title: 'Implantes dentales',
    points: [
      'Valoración y plan de rehabilitación.',
      'Opciones para reemplazar una o varias piezas.',
      'Tiempos y cuidados explicados por etapas.',
      'Cotización después del diagnóstico.',
    ],
    interest: 'implantes dentales',
  },
  {
    id: 'rehabilitacion',
    title: 'Rehabilitación y prótesis',
    points: [
      'Coronas, puentes y prótesis según el caso.',
      'Función y estética pensadas en conjunto.',
      'Revisión de mordida y piezas de apoyo.',
      'Plan por fases cuando conviene.',
    ],
    interest: 'rehabilitación y prótesis',
  },
  {
    id: 'endodoncia',
    title: 'Endodoncia',
    points: [
      'Valoración de dolor e infección.',
      'Tratamiento de conductos cuando está indicado.',
      'Protección posterior de la pieza según diagnóstico.',
      'Indicaciones claras de seguimiento.',
    ],
    interest: 'endodoncia (tratamiento de conductos)',
  },
  {
    id: 'periodoncia',
    title: 'Periodoncia',
    points: [
      'Revisión de encías y soporte dental.',
      'Limpieza y control de placa y sarro según el caso.',
      'Plan de mantenimiento.',
      'Señales de alerta explicadas sin alarmar.',
    ],
    interest: 'periodoncia (encías)',
  },
  {
    id: 'cirugia',
    title: 'Cirugía y muelas del juicio',
    points: [
      'Valoración previa y estudios si se requieren.',
      'Extracciones indicadas con plan de cuidados.',
      'Indicaciones postoperatorias por escrito.',
      'Seguimiento según evolución.',
    ],
    interest: 'cirugía y extracción de muelas del juicio',
  },
  {
    id: 'integral',
    title: 'Odontología integral',
    points: [
      'Revisión general y limpieza.',
      'Resinas y restauraciones.',
      'Prevención y mantenimiento.',
      'Derivación o plan por etapas si el caso lo requiere.',
    ],
    interest: 'odontología integral',
  },
];

export function serviceLink(service: Service): string {
  return whatsappLink(
    `Hola, quiero agendar una valoración en ProperImplan Dental. Me interesa información sobre ${service.interest}.`,
  );
}

export const PROCESS_STEPS = [
  {
    title: 'Mensaje',
    text: `Escríbenos por WhatsApp al ${SITE_CONFIG.whatsappDisplay} o por Facebook y cuéntanos qué te preocupa.`,
  },
  {
    title: 'Valoración',
    text: 'Revisión clínica y estudios solo si el caso los requiere.',
  },
  {
    title: 'Plan',
    text: 'Opciones, orden de tratamiento, tiempos y costos explicados.',
  },
  {
    title: 'Tratamiento y seguimiento',
    text: 'Avance por etapas y cuidados en casa.',
  },
] as const;

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ: FaqItem[] = [
  {
    question: '¿La primera visita incluye diagnóstico y cotización?',
    answer:
      'La primera visita es la valoración: revisamos tu caso y te explicamos lo que encontramos. Si hacen falta estudios, te lo indicamos antes de pedirlos. La cotización se entrega después del diagnóstico, con opciones, tiempos y costos explicados antes de empezar.',
  },
  {
    question: '¿Un implante siempre es la mejor opción si perdí una pieza?',
    answer:
      'No necesariamente. Según tu caso pueden existir distintas formas de reemplazar una o varias piezas, como prótesis o puentes. Lo que conviene se decide en la valoración, con tu diagnóstico y tus objetivos.',
  },
  {
    question: '¿Cuánto dura un tratamiento con implantes?',
    answer:
      'Depende del diagnóstico, de si se necesitan procedimientos previos y de cómo evolucione tu caso. Durante la valoración te explicamos las etapas y los tiempos estimados. No prometemos una duración fija.',
  },
  {
    question: '¿Duele? ¿Qué cuidados necesito después?',
    answer:
      'Las molestias dependen del procedimiento y de cada persona. Antes y después del tratamiento te explicamos los cuidados y el seguimiento que corresponden a tu caso. Si tienes dolor, inflamación o una pieza fracturada, menciónalo en tu mensaje.',
  },
  {
    question: '¿Puedo pedir una segunda opinión con mi plan?',
    answer:
      'Sí. Si ya tienes un diagnóstico o un plan de otro dentista, puedes llevarlo a la valoración para revisarlo contigo y explicarte qué opción conviene más a tu caso.',
  },
  {
    question: '¿Dónde están y cómo agendo?',
    answer: `Estamos en ${SITE_CONFIG.address}. Puedes agendar por WhatsApp al ${SITE_CONFIG.whatsappDisplay}, llamar al ${SITE_CONFIG.phoneDisplay} o escribir a ${SITE_CONFIG.email}.`,
  },
];

export const FAQ_CLOSING = 'Cada caso es distinto; la valoración define el plan.';

export const CONFIDENCE_CARDS = [
  {
    title: 'Diagnóstico primero',
    text: 'Revisión y plan por etapas según tu caso.',
  },
  {
    title: 'Un solo doctor',
    text: `Te atiende el ${SITE_CONFIG.doctor}.`,
  },
  {
    title: 'Plan claro',
    text: 'Opciones, tiempos y costos se explican antes de empezar.',
  },
] as const;

export const DECLARATION_LINES = [
  'Sales de la primera visita con un plan:',
  'lo urgente, lo que puede esperar',
  'y lo que no hace falta tocar.',
] as const;

export const HERO = {
  eyebrow: 'Implantes y rehabilitación bucal en La Paz',
  titleLeft: 'Recupera tu sonrisa',
  titleRight: 'con un plan claro',
  lead: `Valoración, diagnóstico y plan de tratamiento, explicados paso a paso por el ${SITE_CONFIG.doctor}. Sin prisas ni sorpresas: primero entendemos tu caso.`,
  micro: `Villas del Encanto, La Paz · Atención con cita · WhatsApp ${SITE_CONFIG.whatsappDisplay}`,
} as const;

export const CONFIDENCE = {
  eyebrow: 'Odontología integral',
  statement:
    'Antes de tratar, diagnosticamos. Antes de cotizar, explicamos. La idea es que sepas qué necesitas, qué puede esperar y qué conviene dejar en paz.',
} as const;

export const DECISION = {
  eyebrow: 'Cómo decidimos',
} as const;

export const SERVICES_HEADER = {
  eyebrow: 'Servicios',
  title: 'Tratamientos para volver a morder, hablar y sonreír con confianza',
  lead: 'Cada caso se valora de forma individual. El tratamiento indicado depende del diagnóstico, tu salud bucal y tus objetivos.',
  cta: 'Preguntar por este tratamiento',
} as const;

export const DOCTOR = {
  eyebrow: 'Quién te atiende',
  name: SITE_CONFIG.doctor,
  role: SITE_CONFIG.role,
  text: 'En ProperImplan Dental la valoración y el plan se explican de forma directa, para que puedas decidir con información clara. El objetivo no es venderte el tratamiento más grande, sino encontrar el adecuado para tu caso.',
  cta: 'Agendar con el doctor',
  ctaMessage: `Hola, quiero agendar una valoración con el ${SITE_CONFIG.doctor} en ProperImplan Dental.`,
} as const;

export const PROCESS = {
  eyebrow: 'Proceso y preguntas',
  title: 'Del primer mensaje al plan de tratamiento',
  faqTitle: 'Preguntas frecuentes',
} as const;

export const FINAL_CTA = {
  eyebrow: 'Agenda tu valoración',
  title: 'Da el primer paso para recuperar tu sonrisa.',
  lead: 'Mándanos un mensaje y te orientamos sobre el siguiente paso. Si tienes dolor, inflamación o una pieza fracturada, menciónalo en tu mensaje.',
  contactLabel: 'Contáctanos:',
  whatsappLabel: 'Escribir por WhatsApp',
  facebookLabel: 'Ir a nuestra página de Facebook',
  directionsLabel: 'Cómo llegar:',
  directions: 'Abrir Google Maps',
  mapTitle: 'Mapa de ubicación de ProperImplan Dental en Villas del Encanto 234, La Paz, B.C.S.',
  newTabHint: '(se abre en otra pestaña)',
} as const;

export const FOOTER = {
  description:
    'Implantología, prótesis y rehabilitación bucal en La Paz, B.C.S. Valoración y plan explicado paso a paso.',
  disclaimer:
    'La información de esta página es orientativa y no sustituye una valoración odontológica.',
  privacyLabel: 'Aviso de privacidad',
  privacyHref: '#aviso-de-privacidad',
} as const;

export const SEO = {
  title: 'ProperImplan Dental | Implantes y rehabilitación bucal en La Paz, B.C.S.',
  description:
    'Valoración dental en La Paz, B.C.S. Implantes, prótesis y rehabilitación bucal con diagnóstico y plan explicados paso a paso por el Dr. Humberto Jesús Ballado Nava.',
  schemaDescription:
    'Consultorio dental en La Paz, B.C.S. Implantes, prótesis y rehabilitación bucal con valoración y plan de tratamiento explicado paso a paso.',
} as const;

export const PRIMARY_NAV = [
  { label: 'Servicios', href: '#servicios' },
  { label: 'Doctor', href: '#doctor' },
  { label: 'Proceso', href: '#proceso' },
  { label: 'Preguntas', href: '#preguntas' },
  { label: 'Contacto', href: '#contacto' },
] as const;
