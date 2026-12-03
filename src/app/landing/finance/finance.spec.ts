import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Finance } from './finance';

describe('Finance', () => {
  let element: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Finance);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('asks about working capital and links the consultation button to the lead form', () => {
    expect(element.querySelector('h2')!.textContent).toBe('Не хочете заморожувати обіговий капітал?');
    const cta = element.querySelector<HTMLAnchorElement>('a.cta')!;
    expect(cta.textContent).toContain('Консультація з фінансування');
    expect(cta.getAttribute('href')).toBe('/#engineer');
  });

  it('shows three numbered steps with the first highlighted', () => {
    const steps = [...element.querySelectorAll('.how li')];
    expect(steps.map((li) => li.querySelector('strong')!.textContent)).toEqual([
      'Консультація',
      'Підбір рішення',
      'Реалізація',
    ]);
    expect(steps.map((li) => li.querySelector('.n')!.textContent)).toEqual(['1', '2', '3']);
    expect(steps[0].classList).toContain('first');
  });

  it('shows three benefit cards and no model switcher', () => {
    expect([...element.querySelectorAll('.benefits h3')].map((h) => h.textContent)).toEqual([
      'Фінансування під проєкт',
      'Повний супровід',
      'Один підрядник',
    ]);
    expect(element.querySelector('[role="tab"], [role="tablist"]')).toBeNull();
  });
});
