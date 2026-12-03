import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { SiteHeader } from './site-header';

describe('SiteHeader', () => {
  it('has no cases link and a "Отримати розрахунок" button', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(SiteHeader);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    expect([...element.querySelectorAll('.nav a')].map((a) => a.textContent)).toEqual([
      'СЕС і УЗЕ',
      'Фінансування',
      'Як працюємо',
    ]);
    expect(element.querySelector('.cta')!.textContent).toBe('Отримати розрахунок');
  });
});
