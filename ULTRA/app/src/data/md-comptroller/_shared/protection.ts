/**
 * Comptroller of Maryland — v3 Act 3: Stella's taxpayer protection package.
 *
 * Fraud Detection and BI shares a season summary (aggregate only, no case
 * details); Stella turns it into a scam-awareness package before the next
 * filing season. Every figure comes from `SHARED_SUMMARY` in ./warehouse,
 * which is the agency's own public May 2026 figure, so the story matches what
 * the office has already said.
 *
 * Two checks run on every piece: taxpayer-first, and no detection methods.
 * The one flag is a bulletin sentence that described how fraud is found; the
 * rewrite tells preparers what to do without telling fraudsters what the
 * office looks for. Only `PROTECTION_FLAG.before` may describe a method — it
 * is shown struck through, as what the check caught — and the protection test
 * greps every other string here for method detail.
 *
 * Illustrative: drafts, reviewers and routing are invented for the prototype;
 * nothing is sent, posted or approved in any real system.
 */

import { SHARED_SUMMARY } from './warehouse';

export type ProtectionPieceId = 'article' | 'social' | 'email' | 'bulletin';
export type ProtectionReviewerId = 'marcus' | 'lucia' | 'fdbi' | 'stella';

export interface ProtectionDraft {
  headline: string;
  body: string[];
  cta: string;
}

export interface ProtectionPiece {
  id: ProtectionPieceId;
  num: number;
  title: string;
  audience: string;
  channel: string;
  /** English and Spanish drafts, each a short preview. */
  en: ProtectionDraft;
  es: ProtectionDraft;
}

/** The four checks every piece runs (spec §10 S2). */
export const PROTECTION_CHECKS = ['Sourced', 'Taxpayer-first', 'No detection methods', 'Accessible'] as const;

const FIGURE = SHARED_SUMMARY.fraudStopped;
const SITE = 'MarylandComptroller.gov';

export const PROTECTION_PIECES: ProtectionPiece[] = [
  {
    id: 'article',
    num: 1,
    title: 'Web article',
    audience: 'Individual filers',
    channel: 'Website newsroom',
    en: {
      headline: 'Protect your refund: how to spot a tax scam before next filing season',
      body: [
        `This tax season, the Comptroller's Office stopped ${FIGURE} in fraudulent refund attempts.`,
        'Most scams start with a message that sounds official. The office will never ask for a password, a gift card, or a payment by text or social media.',
        'If your refund is held for review, that is a routine protection step. Answer any letter from the office promptly, and your refund moves again.',
      ],
      cta: `Check a letter or report a suspected scam at ${SITE}.`,
    },
    es: {
      headline: 'Proteja su reembolso: cómo detectar una estafa fiscal antes de la próxima temporada de impuestos',
      body: [
        `Esta temporada, la Oficina del Contralor detuvo ${FIGURE.replace('million', 'millones')} en intentos de reembolsos fraudulentos.`,
        'La oficina nunca le pedirá una contraseña, una tarjeta de regalo ni un pago por mensaje de texto o redes sociales.',
        'Si su reembolso está en revisión, es un paso de protección de rutina. Responda pronto a cualquier carta de la oficina.',
      ],
      cta: `Verifique una carta o reporte una posible estafa en ${SITE}.`,
    },
  },
  {
    id: 'social',
    num: 2,
    title: 'Social set',
    audience: 'Individual filers and families',
    channel: 'Facebook, Instagram, X, and LinkedIn',
    en: {
      headline: '4 posts: one tip each',
      body: [
        'We will never ask for your password or a gift card. Hang up, delete, and report it.',
        'A letter about your refund? Check it is real before you reply.',
        'Helping a parent file? Set up their account together, and keep the login private.',
        `${FIGURE} in fraudulent refund attempts stopped this season. Your refund is worth protecting.`,
      ],
      cta: `Tips and reporting at ${SITE}.`,
    },
    es: {
      headline: '4 publicaciones: un consejo cada una',
      body: [
        'Nunca le pediremos su contraseña ni una tarjeta de regalo. Cuelgue, borre y repórtelo.',
        '¿Una carta sobre su reembolso? Verifique que sea real antes de responder.',
        '¿Ayuda a un familiar a declarar? Creen la cuenta juntos y mantengan el acceso privado.',
        `${FIGURE.replace('million', 'millones')} en intentos de reembolsos fraudulentos detenidos esta temporada.`,
      ],
      cta: `Consejos y reportes en ${SITE}.`,
    },
  },
  {
    id: 'email',
    num: 3,
    title: 'Citizen email',
    audience: 'Tax Connect account holders who opted in',
    channel: 'Email list, individual filers',
    en: {
      headline: 'Three steps to protect your refund this season',
      body: [
        `The Comptroller's Office stopped ${FIGURE} in fraudulent refund attempts this tax season. Three steps keep yours safe:`,
        '1. Keep your Tax Connect login private. 2. Check any letter about your refund before you reply. 3. Report a message that asks for a password, a gift card, or a payment.',
      ],
      cta: `Review your account at ${SITE}.`,
    },
    es: {
      headline: 'Tres pasos para proteger su reembolso esta temporada',
      body: [
        `La Oficina del Contralor detuvo ${FIGURE.replace('million', 'millones')} en intentos de reembolsos fraudulentos esta temporada.`,
        '1. Mantenga privado su acceso a Tax Connect. 2. Verifique cualquier carta sobre su reembolso. 3. Reporte cualquier mensaje que pida una contraseña, una tarjeta de regalo o un pago.',
      ],
      cta: `Revise su cuenta en ${SITE}.`,
    },
  },
  {
    id: 'bulletin',
    num: 4,
    title: 'Tax preparer bulletin',
    audience: 'Tax preparers',
    channel: 'Preparer email list',
    en: {
      headline: 'Protecting your clients’ refunds next season',
      body: [
        `This tax season, the Comptroller's Office stopped ${FIGURE} in fraudulent refund attempts.`,
        // The rewritten sentence (see PROTECTION_FLAG.after) sits here.
        '__FLAGGED__',
        'Remind clients that the office never asks for a password, a gift card, or a payment by text.',
      ],
      cta: `Preparer guidance and reporting at ${SITE}.`,
    },
    es: {
      headline: 'Cómo proteger los reembolsos de sus clientes la próxima temporada',
      body: [
        `Esta temporada, la Oficina del Contralor detuvo ${FIGURE.replace('million', 'millones')} en intentos de reembolsos fraudulentos.`,
        'Si el reembolso de un cliente está en revisión, es un paso de protección de rutina: confirme la identidad del cliente, responda pronto a cualquier carta de la oficina y nunca cambie los datos de depósito directo a pedido de otra persona.',
        'Recuerde a sus clientes que la oficina nunca pide contraseñas, tarjetas de regalo ni pagos por mensaje de texto.',
      ],
      cta: `Guía para preparadores y reportes en ${SITE}.`,
    },
  },
];

/**
 * The one flag (spec §10 S2): a bulletin sentence that described how fraud is
 * found. Already rewritten when the package lands; the card shows both.
 */
export const PROTECTION_FLAG = {
  piece: 'bulletin' as ProtectionPieceId,
  rule: 'No detection methods',
  why: "Don't disclose detection methods. Telling readers how returns are connected tells fraudsters what to avoid; the rewrite keeps the protection and the action.",
  before:
    'This season the office connected returns that shared bank accounts, devices, and a preparer ID across both filing channels, which is how the largest rings were found.',
  after:
    "If a client's refund is held for review, it is a routine protection step: confirm your client's identity, answer any letter from the office promptly, and never change direct deposit details at someone else's request.",
};

/** A piece's English body with the flagged slot filled by the rewrite. */
export function draftBody(piece: ProtectionPiece, lang: 'en' | 'es'): string[] {
  return piece[lang].body.map((p) => (p === '__FLAGGED__' ? PROTECTION_FLAG.after : p));
}

/** Who reviews which piece, and why (illustrative). Stella signs off last. */
export const PROTECTION_REVIEWERS: { id: ProtectionReviewerId; name: string; role: string }[] = [
  { id: 'lucia', name: 'Lucía Reyes', role: 'Spanish language' },
  { id: 'marcus', name: 'Marcus Bell', role: 'Policy and Legal' },
  { id: 'fdbi', name: 'Fraud Detection and BI', role: 'Method check, aggregate figures only' },
  { id: 'stella', name: 'Stella R.', role: 'Final sign-off' },
];

export const PROTECTION_ROUTING: Record<ProtectionPieceId, Partial<Record<ProtectionReviewerId, string>>> = {
  article: { lucia: 'Spanish version present', fdbi: 'States the season figure', stella: 'Final sign-off: every piece' },
  social: { lucia: 'Spanish posts present', stella: 'Final sign-off: every piece' },
  email: { lucia: 'Spanish version present', stella: 'Final sign-off: every piece' },
  bulletin: { marcus: 'Gives guidance to preparers', lucia: 'Spanish version present', fdbi: 'Was flagged for method detail', stella: 'Final sign-off: every piece' },
};

/** The routed receipt's headline counts. */
export const PROTECTION_ROUTED = {
  pieces: PROTECTION_PIECES.length,
  versions: PROTECTION_PIECES.length * 2,
  reviewers: PROTECTION_REVIEWERS.length,
  projected: 'Tomorrow by noon',
} as const;

/** Who needs to hear it (the side question). */
export const PROTECTION_AUDIENCES = [
  { id: 'filers', label: 'Individual filers', why: 'They file on Tax Connect and receive the refunds scammers target.' },
  { id: 'older', label: 'Older Marylanders and the people who help them', why: 'Impostor calls and texts reach them first.' },
  { id: 'preparers', label: 'Tax preparers', why: 'They see a held refund before the client does, and can explain it.' },
  { id: 'new', label: 'New Tax Connect account holders', why: 'A first login is when a fake message is easiest to believe.' },
] as const;
