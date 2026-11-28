import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SITE_CONFIG } from '../../site-config';
import { Logo } from '../logo/logo';

@Component({
  selector: 'app-site-footer',
  imports: [Logo, RouterLink],
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.css',
})
export class SiteFooter {
  protected readonly config = SITE_CONFIG;
  protected readonly emailLink = `mailto:${SITE_CONFIG.contactEmail}`;
}
