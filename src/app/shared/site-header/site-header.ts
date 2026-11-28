import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SITE_CONFIG } from '../../site-config';
import { Logo } from '../logo/logo';

@Component({
  selector: 'app-site-header',
  imports: [Logo, RouterLink],
  templateUrl: './site-header.html',
  styleUrl: './site-header.css',
  host: { class: 'et-dark et-blueprint' },
})
export class SiteHeader {
  protected readonly phone = SITE_CONFIG.salesPhone;
}
