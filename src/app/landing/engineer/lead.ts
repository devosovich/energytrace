import { InjectionToken } from '@angular/core';

export interface Lead {
  readonly name: string;
  readonly phone: string;
  readonly object: string;
}

export type LeadField = keyof Lead;

export type LeadErrors = Partial<Record<LeadField, string>>;

export function validateLead({ name, phone, object }: Lead): LeadErrors {
  const errors: LeadErrors = {};
  if (name.trim().length < 2) {
    errors.name = 'Вкажіть, як до вас звертатися';
  }
  if (!/^\+?[\d\s()-]+$/.test(phone.trim()) || uaPhoneDigits(phone).length !== 12) {
    errors.phone = 'Вкажіть номер повністю: +380 і ще 9 цифр';
  }
  if (object.trim().length < 2) {
    errors.object = 'Вкажіть компанію та тип об’єкта';
  }
  return errors;
}

/**
 * BerryTrace CRM endpoint that files the request in its EnergyTrace list. The site is static, so the
 * browser posts there itself; the CRM accepts only this site's origin and needs no secret.
 */
export const LEADS_URL = new InjectionToken<string>('LEADS_URL', {
  factory: () => import.meta.env.VITE_LEADS_URL ?? '',
});

/** Why a request did not reach the CRM, in words for the visitor. */
export const SEND_ERRORS = {
  invalid: 'Сервер не прийняв дані. Перевірте ім’я, телефон і компанію та надішліть ще раз.',
  tooMany: 'Забагато заявок поспіль. Спробуйте за кілька хвилин.',
  failed: 'Не вдалося надіслати заявку. Перевірте з’єднання та спробуйте ще раз.',
} as const;

export function sendErrorFor(status: number): string {
  if (status === 422) return SEND_ERRORS.invalid;
  if (status === 429) return SEND_ERRORS.tooMany;
  return SEND_ERRORS.failed;
}

/**
 * Digits of a Ukrainian number with the country code: 067…, 80…, 380… and +38 0… all become 380…
 * While the code itself is being typed (3, 38) it is left as is. At most 12 digits.
 */
export function uaPhoneDigits(value: string): string {
  let digits = value.replace(/\D/g, '');
  if (digits === '' || '380'.startsWith(digits) || digits.startsWith('380')) {
    // already the country code, or the start of it
  } else if (digits.startsWith('80')) {
    digits = '3' + digits;
  } else if (digits.startsWith('0')) {
    digits = '38' + digits;
  } else {
    digits = '380' + digits;
  }
  return digits.slice(0, 12);
}

/** +380 (67) 123-45-67, built up as far as the digits go. */
export function formatUaPhone(value: string): string {
  const d = uaPhoneDigits(value);
  if (d === '') return '';
  let out = '+' + d.slice(0, 3);
  if (d.length > 3) out += ' (' + d.slice(3, 5);
  if (d.length > 5) out += ') ' + d.slice(5, 8);
  if (d.length > 8) out += '-' + d.slice(8, 10);
  if (d.length > 10) out += '-' + d.slice(10, 12);
  return out;
}

/** Where the caret goes in the formatted number: right after the same count of digits as before it. */
export function caretAfterDigits(formatted: string, digitsBefore: number): number {
  if (digitsBefore <= 0) return formatted.startsWith('+') ? 1 : 0;
  let seen = 0;
  for (let i = 0; i < formatted.length; i++) {
    if (/\d/.test(formatted[i]) && ++seen === digitsBefore) return i + 1;
  }
  return formatted.length;
}
