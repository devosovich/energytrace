import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { CookieConsent } from '../cookie-consent/consent';
import { SiteFooter } from './site-footer';

describe('SiteFooter', () => {
  it('links the new sections and drops the removed blocks', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(SiteFooter);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const hrefs = [...element.querySelectorAll<HTMLAnchorElement>('.links a')].map((a) => a.getAttribute('href'));

    expect(hrefs).toEqual(expect.arrayContaining(['/#service', '/#faq']));
    expect(hrefs).not.toContain('/#cases');
    for (const gone of ['об’єктів онлайн', 'Офіс', 'LinkedIn', 'Сервіс 24/7']) {
      expect(element.textContent).not.toContain(gone);
    }
  });

  it('keeps only the cookie settings button and "up" in the legal nav, and the button opens the settings', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(SiteFooter);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.textContent).not.toContain('Політика конфіденційності');
    expect(element.textContent).not.toContain('Умови використання');
    const button = element.querySelector<HTMLButtonElement>('.legal button.cookies')!;
    expect(button.textContent).toBe('Налаштування cookies');
    expect(element.querySelector('.legal .up')).not.toBeNull();

    button.click();
    expect(TestBed.inject(CookieConsent).settingsOpen()).toBe(true);
  });
});
