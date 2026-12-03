import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CONSENT_KEY, CookieConsent } from './consent';
import { CookieSettings } from './cookie-settings';

describe('CookieSettings', () => {
  let fixture: ComponentFixture<CookieSettings>;
  let consent: CookieConsent;
  const root = () => fixture.nativeElement as HTMLElement;
  const dialog = () => root().querySelector('dialog')!;
  const analytics = () => root().querySelector<HTMLInputElement>('#cookie-analytics')!;

  beforeEach(async () => {
    localStorage.removeItem(CONSENT_KEY);
    fixture = TestBed.createComponent(CookieSettings);
    consent = TestBed.inject(CookieConsent);
    await fixture.whenStable();
  });

  const open = async () => {
    consent.openSettings();
    await fixture.whenStable();
  };

  it('is a labelled dialog with an always-on necessary switch and analytics off', () => {
    expect(dialog().getAttribute('aria-labelledby')).toBe('cookie-title');
    expect(root().querySelector('#cookie-title')!.textContent).toBe('Налаштування cookies');
    const necessary = root().querySelector<HTMLInputElement>('#cookie-necessary')!;
    expect(necessary.checked).toBe(true);
    expect(necessary.disabled).toBe(true);
    expect(root().querySelector('label[for="cookie-necessary"]')!.textContent).toBe('Необхідні');
    expect(root().querySelector('label[for="cookie-analytics"]')!.textContent).toBe('Аналітика');
    expect(analytics().checked).toBe(false);
  });

  it('opens with the stored choice and saves the toggle', async () => {
    consent.save(true);
    await open();
    expect(dialog().hasAttribute('open')).toBe(true);
    expect(analytics().checked).toBe(true);

    analytics().checked = false;
    analytics().dispatchEvent(new Event('change'));
    root().querySelector<HTMLButtonElement>('.buttons button')!.click();
    await fixture.whenStable();
    expect(consent.analytics()).toBe(false);
    expect(consent.settingsOpen()).toBe(false);
    expect(dialog().hasAttribute('open')).toBe(false);
  });

  it('"Прийняти всі" and "Лише необхідні" set both choices', async () => {
    await open();
    const [, all, essential] = [...root().querySelectorAll<HTMLButtonElement>('.buttons button')];
    all.click();
    expect(consent.analytics()).toBe(true);
    await open();
    essential.click();
    expect(consent.analytics()).toBe(false);
  });

  it('closes on the close button and when the dialog fires close (Esc)', async () => {
    await open();
    root().querySelector<HTMLButtonElement>('.close')!.click();
    expect(consent.settingsOpen()).toBe(false);

    await open();
    dialog().dispatchEvent(new Event('close'));
    expect(consent.settingsOpen()).toBe(false);
  });
});
