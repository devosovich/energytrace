import { Component, inject } from '@angular/core';

import { CookieConsent } from './consent';

/** First-visit notice. Three equal buttons; it never blocks the page and does not take focus. */
@Component({
  selector: 'app-cookie-banner',
  templateUrl: './cookie-banner.html',
  styleUrl: './cookie-banner.css',
  host: { class: 'et-dark' },
})
export class CookieBanner {
  protected readonly consent = inject(CookieConsent);

  protected visible(): boolean {
    return this.consent.ready() && !this.consent.decided() && !this.consent.settingsOpen();
  }
}
