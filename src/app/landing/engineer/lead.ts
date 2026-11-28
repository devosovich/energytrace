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
  const digits = phone.replace(/\D/g, '');
  if (!/^\+?[\d\s()-]+$/.test(phone.trim()) || digits.length < 10 || digits.length > 15) {
    errors.phone = 'Вкажіть номер повністю, наприклад +380 і ще 9 цифр';
  }
  if (object.trim().length < 2) {
    errors.object = 'Вкажіть компанію та тип об’єкта';
  }
  return errors;
}
