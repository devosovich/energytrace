import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Engineer } from './engineer';
import { validateLead } from './lead';

describe('validateLead', () => {
  const lead = { name: 'Олена', phone: '+380 (67) 123-45-67', object: 'ТОВ «Холод», склад' };

  it('accepts a complete request', () => {
    expect(validateLead(lead)).toEqual({});
  });

  it('rejects empty fields', () => {
    expect(Object.keys(validateLead({ name: ' ', phone: '', object: '' }))).toEqual(['name', 'phone', 'object']);
  });

  it('rejects an incomplete or non-numeric phone', () => {
    expect(validateLead({ ...lead, phone: '+380' }).phone).toBeDefined();
    expect(validateLead({ ...lead, phone: 'abc 067 123 45 67' }).phone).toBeDefined();
  });
});

describe('Engineer form', () => {
  let fixture: ComponentFixture<Engineer>;
  let element: HTMLElement;

  const input = (id: string) => element.querySelector<HTMLInputElement>(`#lead-${id}`)!;
  const type = (id: string, value: string) => {
    input(id).value = value;
    input(id).dispatchEvent(new Event('input'));
  };
  const submit = async () => {
    element.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
  };

  beforeEach(async () => {
    fixture = TestBed.createComponent(Engineer);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('marks invalid fields only after a submit attempt', async () => {
    expect(element.querySelectorAll('.error')).toHaveLength(0);
    await submit();

    expect(element.querySelectorAll('.error')).toHaveLength(3);
    expect(input('name').getAttribute('aria-invalid')).toBe('true');
    expect(input('name').getAttribute('aria-describedby')).toBe('lead-name-error');
  });

  it('shows the success state for a valid request', async () => {
    type('name', 'Олена');
    type('phone', '+380671234567');
    type('object', 'ТОВ «Холод»');
    await submit();

    expect(element.querySelector('[role="status"]')!.textContent).toContain('Дякуємо, Олена!');
    expect(element.querySelector('input')).toBeNull();
  });
});
