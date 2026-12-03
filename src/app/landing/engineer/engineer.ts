import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { LEADS_URL, SEND_ERRORS, caretAfterDigits, formatUaPhone, sendErrorFor, uaPhoneDigits } from './lead';
import { Component, ElementRef, computed, inject, signal } from '@angular/core';

import { LeadErrors, LeadField, validateLead } from './lead';

/** "An engineer instead of a calculator": a three-field callback request. */
@Component({
  selector: 'app-engineer',
  templateUrl: './engineer.html',
  styleUrl: './engineer.css',
})
export class Engineer {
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
  /** The request is on its way to the CRM; a second submit meanwhile is ignored. */
  protected readonly sending = signal(false);
  /** Why the last attempt did not reach the CRM; the fields stay filled in so it can be sent again. */
  protected readonly sendError = signal<string | null>(null);
  /** Honeypot: hidden from people, so only a bot fills it in. */
  protected readonly website = signal('');

  private readonly http = inject(HttpClient);
  private readonly leadsUrl = inject(LEADS_URL);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected value(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  /** Keeps the phone as +380 (67) 123-45-67 while it is typed, pasted or edited in the middle. */
  protected phoneInput(event: Event): void {
    const field = event.target as HTMLInputElement;
    let raw = field.value;
    let caret = field.selectionStart ?? raw.length;
    // Backspace over a bracket, space or dash would be undone by the formatting: remove the digit before it instead.
    if ((event as InputEvent).inputType === 'deleteContentBackward' && uaPhoneDigits(raw) === uaPhoneDigits(this.phone())) {
      const before = raw.slice(0, caret).replace(/\d(?=\D*$)/, '');
      raw = before + raw.slice(caret);
      caret = before.length;
    }
    const digitsBefore = uaPhoneDigits(raw.slice(0, caret)).length;
    const formatted = formatUaPhone(raw);
    field.value = formatted;
    this.phone.set(formatted);
    const at = caret >= raw.length ? formatted.length : caretAfterDigits(formatted, digitsBefore);
    field.setSelectionRange(at, at);
  }

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    if (this.sending()) return;
    this.submitted.set(true);

    const invalid = (['name', 'phone', 'object'] as LeadField[]).find((field) => this.validation()[field]);
    if (invalid) {
      this.host.nativeElement.querySelector<HTMLInputElement>(`#lead-${invalid}`)?.focus();
      return;
    }

    this.sending.set(true);
    this.sendError.set(null);
    try {
      await this.send();
      this.done.set(true);
      // The button that had focus is gone; move focus to the confirmation so it is read out.
      setTimeout(() => this.host.nativeElement.querySelector<HTMLElement>('.success')?.focus());
    } catch (error) {
      this.sendError.set(error instanceof HttpErrorResponse ? sendErrorFor(error.status) : SEND_ERRORS.failed);
    } finally {
      this.sending.set(false);
    }
  }

  /** Form-encoded with no custom headers, so the cross-origin POST needs no CORS preflight. */
  private send(): Promise<unknown> {
    const url = this.leadsUrl;
    if (!url) {
      return Promise.reject(new Error('VITE_LEADS_URL is not set: the request has nowhere to go.'));
    }
    const body = new HttpParams({
      fromObject: {
        name: this.name().trim(),
        phone: this.phone().trim(),
        object: this.object().trim(),
        page: location.href,
        website: this.website(),
      },
    });
    return firstValueFrom(this.http.post(url, body, { headers: { Accept: 'application/json' } }));
  }
}
