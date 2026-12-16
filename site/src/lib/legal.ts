import type { Locale } from './i18n';
import { altUrl } from './i18n';

/**
 * The legal entity behind Firefly Energy. Verbatim from the CRM agreement's Instalador block
 * (FireflyCRM-Fable src/server/services/commit/installer.ts, from the Constancia de Situación Fiscal).
 * The registered razón social is Nordic ELEVATORS; "Nordic Electric" is only the name in daily use.
 */
export const LEGAL = {
  legalName: 'Nordic Elevators, S.A.S. de C.V.',
  tradeName: 'Firefly Energy',
  rfc: 'NEL2407033Y5',
  address: 'Carretera a La Cieneguita Km 3, La Cieneguita, C.P. 37896, San Miguel de Allende, Guanajuato, México',
} as const;

/** Bumped whenever the privacy notice text changes; stored with each lead's consent. */
export const PRIVACY_NOTICE_VERSION = '2026-12-15-draft';

export type LegalDoc = 'privacy' | 'terms' | 'warranty' | 'deposits';
export const LEGAL_DOCS: LegalDoc[] = ['privacy', 'terms', 'warranty', 'deposits'];

export const legalCopy = {
  es: {
    draft: 'Borrador: pendiente de revisión por abogado / Draft for review by a Mexican lawyer',
    titles: { privacy: 'Aviso de privacidad', terms: 'Términos y condiciones', warranty: 'Garantía', deposits: 'Anticipos, cancelaciones y reembolsos' },
    cookies: 'Preferencias de cookies',
    legalTitle: 'Legal',
    rfc: 'RFC',
    // Short notice ("aviso simplificado") shown beside every form.
    short: 'Nordic Elevators, S.A.S. de C.V. (Firefly Energy) usará tus datos para preparar tu propuesta y contactarte sobre ella. Puedes ejercer tus derechos ARCO y conocer el aviso completo en',
    shortLink: 'nuestro Aviso de privacidad',
    ack: 'He leído y acepto el Aviso de privacidad.',
    ackRequired: 'Marca la casilla del Aviso de privacidad para enviar.',
    marketing: 'Quiero recibir novedades y promociones de Firefly por WhatsApp o correo (opcional, puedes darte de baja cuando quieras).',
    upload: 'Tu recibo de CFE incluye tu nombre, domicilio y número de servicio. Lo usamos solo para dimensionar tu sistema; consulta',
  },
  en: {
    draft: 'Borrador: pendiente de revisión por abogado / Draft for review by a Mexican lawyer',
    titles: { privacy: 'Privacy notice', terms: 'Terms of service', warranty: 'Warranty', deposits: 'Deposits, cancellations and refunds' },
    cookies: 'Cookie preferences',
    legalTitle: 'Legal',
    rfc: 'RFC (tax ID)',
    short: 'Nordic Elevators, S.A.S. de C.V. (Firefly Energy) will use your details to prepare your proposal and contact you about it. You can exercise your ARCO rights and read the full notice in',
    shortLink: 'our Privacy notice',
    ack: 'I have read and accept the Privacy notice.',
    ackRequired: 'Tick the Privacy notice box to send.',
    marketing: 'Send me Firefly news and offers by WhatsApp or email (optional; unsubscribe any time).',
    upload: 'Your CFE bill shows your name, address and service number. We use it only to size your system; see',
  },
} satisfies Record<Locale, unknown>;

export const legalHref = (locale: Locale, doc: LegalDoc) => altUrl(locale, `legal/${doc}`);
