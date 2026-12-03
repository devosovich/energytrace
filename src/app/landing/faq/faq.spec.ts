import { TestBed } from '@angular/core/testing';

import { Faq } from './faq';

describe('Faq', () => {
  it('lists five native details, the first one open, under #faq', async () => {
    const fixture = TestBed.createComponent(Faq);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('section#faq')).not.toBeNull();
    const items = [...element.querySelectorAll('details')];
    expect(items.map((item) => item.open)).toEqual([true, false, false, false, false]);
    expect(items[0].querySelector('summary')!.textContent).toContain('Скільки триває будівництво СЕС?');
    expect(element.querySelector('.et-label')!.textContent).toBe('Питання');
  });
});
