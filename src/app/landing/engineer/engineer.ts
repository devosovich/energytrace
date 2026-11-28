import { Component, ElementRef, computed, inject, signal } from '@angular/core';

import { SITE_CONFIG } from '../../site-config';
import { LeadErrors, LeadField, validateLead } from './lead';

/** "An engineer instead of a calculator": a three-field callback request. */
@Component({
  selector: 'app-engineer',
  templateUrl: './engineer.html',
  styleUrl: './engineer.css',
})
export class Engineer {
  protected readonly config = SITE_CONFIG;
  protected readonly emailLink = `mailto:${SITE_CONFIG.contactEmail}`;

  protected readonly name = signal('');
  protected readonly phone = signal('');
  protected readonly object = signal('');

  /** Errors appear after the first submit attempt and then follow the input as it is fixed. */
  private readonly submitted = signal(false);
  private readonly validation = computed(() =>
    validateLead({ name: this.name(), phone: this.phone(), object: this.object() }),
  );
  protected readonly errors = computed<LeadErrors>(() => (this.submitted() ? this.validation() : {}));
  protected readonly done = signal(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected value(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  protected submit(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);

    const invalid = (['name', 'phone', 'object'] as LeadField[]).find((field) => this.validation()[field]);
    if (invalid) {
      this.host.nativeElement.querySelector<HTMLInputElement>(`#lead-${invalid}`)?.focus();
      return;
    }

    // TODO(endpoint): there is no backend yet, so NOTHING IS SENT. Post the three values to the
    // lead endpoint here, and only set `done` after it accepts them (add pending and error states).
    this.done.set(true);
    // The button that had focus is gone; move focus to the confirmation so it is read out.
    setTimeout(() => this.host.nativeElement.querySelector<HTMLElement>('.success')?.focus());
  }
}
