import { TestBed } from '@angular/core/testing';

import { Process } from './process';

describe('Process', () => {
  it('has six numbered steps and nothing else', async () => {
    const fixture = TestBed.createComponent(Process);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    const steps = [...element.querySelectorAll('ol li')];
    expect(steps.map((step) => step.querySelector('.num')!.textContent)).toEqual(['01', '02', '03', '04', '05', '06']);
    expect(steps.map((step) => step.querySelector('strong')!.textContent)).toEqual([
      'Аналіз',
      'Проєкт',
      'Фінансування',
      'Постачання',
      'Монтаж',
      'Запуск',
    ]);
    expect(element.querySelector('h2')!.textContent).toBe('Шість кроків. Один підрядник.');
    expect(element.querySelector('.first')).toBe(steps[0]);
    expect(element.querySelector('.after, svg, a')).toBeNull();
  });
});
