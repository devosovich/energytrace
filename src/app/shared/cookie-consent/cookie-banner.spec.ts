import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CookieBanner } from './cookie-banner';
import { CONSENT_KEY, CookieConsent } from './consent';

describe('CookieBanner', () => {
  let fixture: ComponentFixture<CookieBanner>;
  let consent: CookieConsent;
  const element = () => fixture.nativeElement as HTMLElement;
  const buttons = () => [...element().querySelectorAll<HTMLButtonElement>('button')];

  beforeEach(async () => {
    localStorage.removeItem(CONSENT_KEY);
    fixture = TestBed.createComponent(CookieBanner);
    consent = TestBed.inject(CookieConsent);
    await fixture.whenStable();
  });

  const show = async () => {
    consent.load();
    await fixture.whenStable();
  };

  it('shows three buttons of the same kind on the first visit', async () => {
    await show();
    expect(buttons().map((b) => b.textContent)).toEqual(['Прийняти всі', 'Лише необхідні', 'Налаштувати']);
    expect(new Set(buttons().map((b) => b.className)).size).toBe(1);
  });

  it('accepting hides it and enables analytics', async () => {
    await show();
    buttons()[0].click();
    await fixture.whenStable();
    expect(element().querySelector('.banner')).toBeNull();
    expect(consent.analytics()).toBe(true);
  });

  it('"only necessary" hides it with analytics off', async () => {
    await show();
    buttons()[1].click();
    await fixture.whenStable();
    expect(element().querySelector('.banner')).toBeNull();
    expect(consent.analytics()).toBe(false);
    expect(consent.decided()).toBe(true);
  });

  it('"Налаштувати" opens the settings and gets out of the way', async () => {
    await show();
    buttons()[2].click();
    await fixture.whenStable();
    expect(consent.settingsOpen()).toBe(true);
    expect(element().querySelector('.banner')).toBeNull();
  });

  it('is not shown to someone who already chose', async () => {
    consent.save(false);
    await show();
    expect(element().querySelector('.banner')).toBeNull();
  });
});
