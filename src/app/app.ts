import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { CookieBanner } from './shared/cookie-consent/cookie-banner';
import { CookieSettings } from './shared/cookie-consent/cookie-settings';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CookieBanner, CookieSettings],
  template: `
    <router-outlet />
    <app-cookie-banner />
    <app-cookie-settings />
  `,
})
export class App {}
