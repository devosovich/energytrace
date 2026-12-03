import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Engineer } from './engineer';
import { LEADS_URL as LEADS_URL_TOKEN, formatUaPhone, validateLead } from './lead';

describe('validateLead', () => {
  const lead = { name: 'Олена', phone: '+380 (67) 123-45-67', object: 'ТОВ «Холод», склад' };

  it('accepts a complete request', () => {
    expect(validateLead(lead)).toEqual({});
  });

  it('rejects empty fields', () => {
    expect(Object.keys(validateLead({ name: ' ', phone: '', object: '' }))).toEqual(['name', 'phone', 'object']);
  });

  it('accepts a Ukrainian number written in any usual way', () => {
    for (const phone of ['0671234567', '380671234567', '+38 067 123 45 67', '+380 (67) 123-45-67']) {
      expect(validateLead({ ...lead, phone }).phone).toBeUndefined();
    }
  });

  it('rejects an incomplete or non-numeric phone', () => {
    expect(validateLead({ ...lead, phone: '+380' }).phone).toBeDefined();
    expect(validateLead({ ...lead, phone: 'abc 067 123 45 67' }).phone).toBeDefined();
  });
});

describe('formatUaPhone', () => {
  it('builds +380 (67) 123-45-67 as the digits come', () => {
    expect(formatUaPhone('')).toBe('');
    expect(formatUaPhone('3')).toBe('+3');
    expect(formatUaPhone('380')).toBe('+380');
    expect(formatUaPhone('3806')).toBe('+380 (6');
    expect(formatUaPhone('38067123')).toBe('+380 (67) 123');
    expect(formatUaPhone('380671234')).toBe('+380 (67) 123-4');
    expect(formatUaPhone('380671234567')).toBe('+380 (67) 123-45-67');
  });

  it('adds the country code to a local or partial number and stops at 12 digits', () => {
    expect(formatUaPhone('067 123 45 67')).toBe('+380 (67) 123-45-67');
    expect(formatUaPhone('80671234567')).toBe('+380 (67) 123-45-67');
    expect(formatUaPhone('67')).toBe('+380 (67');
    expect(formatUaPhone('+380 (67) 123-45-6789')).toBe('+380 (67) 123-45-67');
    expect(formatUaPhone('abc')).toBe('');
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

  const LEADS_URL = 'https://crm.test/api/v1/leads/energytrace';
  let http: HttpTestingController;

  const fillIn = () => {
    type('name', 'Олена');
    type('phone', '+380671234567');
    type('object', 'ТОВ «Холод»');
  };
  /** Submits without waiting, so the request can be answered while the form is sending. */
  const startSubmit = async () => {
    element.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await Promise.resolve();
    fixture.detectChanges();
  };
  const answer = async (body: object, init?: { status: number; statusText: string }) => {
    http.expectOne(LEADS_URL).flush(body, init);
    await settle();
  };
  /** Lets the awaited request resolve in the component, then renders. */
  const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  };

  const create = async (url = LEADS_URL) => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: LEADS_URL_TOKEN, useValue: url }],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Engineer);
    element = fixture.nativeElement;
    await fixture.whenStable();
  };

  beforeEach(async (context) => {
    if (!context.task.name.includes('no CRM endpoint')) await create();
  });

  it('offers a one-day calculation without a person card or a fallback line', () => {
    expect(element.querySelector('button[type="submit"]')!.textContent).toContain('Отримати розрахунок за 1 день');
    expect(element.textContent).not.toContain('Або напишіть');
    expect(element.querySelector('.person')).toBeNull();
  });

  it('marks invalid fields only after a submit attempt', async () => {
    expect(element.querySelectorAll('.error')).toHaveLength(0);
    await submit();

    expect(element.querySelectorAll('.error')).toHaveLength(3);
    expect(input('name').getAttribute('aria-invalid')).toBe('true');
    expect(input('name').getAttribute('aria-describedby')).toBe('lead-name-error');
  });

  afterEach(() => http.verify());

  it('masks the phone while it is typed and on backspace over a dash', async () => {
    type('phone', '0671234567');
    expect(input('phone').value).toBe('+380 (67) 123-45-67');

    // the browser removed the dash before the last pair; the digit before it goes instead
    input('phone').value = '+380 (67) 123-4567';
    input('phone').setSelectionRange(16, 16);
    input('phone').dispatchEvent(new InputEvent('input', { inputType: 'deleteContentBackward' }));
    expect(input('phone').value).toBe('+380 (67) 123-46-7');
    expect(input('phone').selectionStart).toBe(15);
  });

  it('sends nothing while a field is invalid', async () => {
    await submit();
    http.expectNone(LEADS_URL);
  });

  it('posts the three fields form-encoded to the CRM and then shows the success state', async () => {
    fillIn();
    await startSubmit();

    expect(element.querySelector('.send-status')!.textContent).toContain('Надсилаємо заявку');
    expect(element.querySelector('form')!.getAttribute('aria-busy')).toBe('true');

    const request = http.expectOne(LEADS_URL);
    expect(request.request.method).toBe('POST');
    const body = new URLSearchParams(request.request.body.toString());
    expect(body.get('name')).toBe('Олена');
    expect(body.get('phone')).toBe('+380 (67) 123-45-67');
    expect(body.get('object')).toBe('ТОВ «Холод»');
    expect(body.get('website')).toBe('');
    expect(request.request.headers.has('Content-Type')).toBe(false);
    request.flush({ status: 'Success' }, { status: 201, statusText: 'Created' });
    await settle();

    expect(element.querySelector('[role="status"]')!.textContent).toContain('Дякуємо, Олена!');
    expect(element.querySelector('[role="status"]')!.textContent).toContain('Заявку отримано');
    expect(element.querySelector('input')).toBeNull();
  });

  it('ignores a second submit while the first is on its way', async () => {
    fillIn();
    await startSubmit();
    await startSubmit();

    await answer({}, { status: 201, statusText: 'Created' });
  });

  it('keeps the fields and explains a failure so the request can be sent again', async () => {
    fillIn();
    await startSubmit();
    await answer({}, { status: 500, statusText: 'Server Error' });

    const alert = element.querySelector('[role="alert"]')!;
    expect(alert.textContent).toContain('Не вдалося надіслати заявку');
    expect(alert.textContent!.trim()).toBe('Не вдалося надіслати заявку. Перевірте з’єднання та спробуйте ще раз.');
    expect(input('name').value).toBe('Олена');
    expect(element.querySelector('.success')).toBeNull();

    await startSubmit();
    await answer({}, { status: 201, statusText: 'Created' });
    expect(element.querySelector('[role="alert"]')).toBeNull();
    expect(element.querySelector('.success')).not.toBeNull();
  });

  it('tells apart refused data and too many requests', async () => {
    fillIn();
    await startSubmit();
    await answer({ errors: { phone: ['bad'] } }, { status: 422, statusText: 'Unprocessable' });
    expect(element.querySelector('[role="alert"]')!.textContent).toContain('Сервер не прийняв дані');

    await startSubmit();
    await answer({}, { status: 429, statusText: 'Too Many Requests' });
    expect(element.querySelector('[role="alert"]')!.textContent).toContain('Забагато заявок');
  });

  it('shows a send error when no CRM endpoint is configured', async () => {
    await create('');
    fillIn();
    await submit();

    http.expectNone(() => true);
    expect(element.querySelector('[role="alert"]')!.textContent).toContain('Не вдалося надіслати заявку');
  });
});
