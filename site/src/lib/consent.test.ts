// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { readConsent } from './consent';

const form = (ack: boolean, mkt: boolean) => {
  const f = document.createElement('form');
  f.innerHTML = `<input type="checkbox" data-consent-ack ${ack ? 'checked' : ''}><input type="checkbox" data-consent-mkt ${mkt ? 'checked' : ''}>`;
  return f;
};

describe('readConsent', () => {
  it('blocks submission until the privacy notice is acknowledged', () => {
    expect(readConsent(form(false, true)).ok).toBe(false);
    expect(readConsent(form(true, false)).ok).toBe(true);
  });
  it('keeps marketing opt-in separate from the acknowledgment', () => {
    expect(readConsent(form(true, false)).consent.marketing_opt_in).toBe(false);
    expect(readConsent(form(true, true)).consent.marketing_opt_in).toBe(true);
  });
  it('treats a form without the block as not acknowledged', () => {
    expect(readConsent(document.createElement('form')).ok).toBe(false);
  });
});
