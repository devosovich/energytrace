import { ViewportScroller } from '@angular/common';
import { Component, ElementRef, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SITE_CONFIG } from '../../site-config';
import { Logo } from '../logo/logo';

@Component({
  selector: 'app-site-header',
  imports: [Logo, RouterLink],
  templateUrl: './site-header.html',
  styleUrl: './site-header.css',
  host: { class: 'et-dark' },
})
export class SiteHeader {
  protected readonly phone = SITE_CONFIG.salesPhone;

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    // The header is sticky, so stop anchor jumps (#finance, #process, …) just below it.
    inject(ViewportScroller).setOffset(() => [0, host.offsetHeight]);
  }
}
