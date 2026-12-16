import { PRIVACY_NOTICE_VERSION } from './legal';

export interface LeadConsent {
  privacy_notice_ack: boolean;
  marketing_opt_in: boolean;
  notice_version: string;
  at: string;
}

/** Read the FormConsent block inside `scope`. `ok` is false until the privacy notice is acknowledged. */
export function readConsent(scope: ParentNode, now = new Date()): { ok: boolean; consent: LeadConsent } {
  const ack = !!scope.querySelector<HTMLInputElement>('[data-consent-ack]')?.checked;
  const mkt = !!scope.querySelector<HTMLInputElement>('[data-consent-mkt]')?.checked;
  return {
    ok: ack,
    consent: { privacy_notice_ack: ack, marketing_opt_in: mkt, notice_version: PRIVACY_NOTICE_VERSION, at: now.toISOString() },
  };
}
