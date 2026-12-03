import { Component, ElementRef, effect, inject, signal, untracked, viewChild } from '@angular/core';

import { CookieConsent } from './consent';

/** Settings dialog on a native <dialog>: focus is trapped, Esc closes, focus returns to the opener. */
@Component({
  selector: 'app-cookie-settings',
  templateUrl: './cookie-settings.html',
  styleUrl: './cookie-settings.css',
})
export class CookieSettings {
  protected readonly consent = inject(CookieConsent);
  protected readonly analytics = signal(false);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    effect(() => {
      const open = this.consent.settingsOpen();
      const dialog = this.dialog().nativeElement;
      untracked(() => {
        if (open && !dialog.open) {
          this.analytics.set(this.consent.analytics());
          if (typeof dialog.showModal === 'function') dialog.showModal();
          else dialog.setAttribute('open', '');
        } else if (!open && dialog.open) {
          if (typeof dialog.close === 'function') dialog.close();
          else dialog.removeAttribute('open');
        }
      });
    });
  }

  /** Esc and `dialog.close()` both end here. */
  protected onClose(): void {
    this.consent.closeSettings();
  }

  /** A click on the backdrop lands on the dialog element itself. */
  protected onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.consent.closeSettings();
  }

  protected toggleAnalytics(event: Event): void {
    this.analytics.set((event.target as HTMLInputElement).checked);
  }
}
