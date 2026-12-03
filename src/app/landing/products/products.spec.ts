import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Products } from './products';

describe('Products', () => {
  it('has three cards with the main product badge on УЗЕ, and two capacity tiers', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Products);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    const cards = [...element.querySelectorAll('.card')];
    expect(cards.map((card) => card.querySelector('h3')!.textContent)).toEqual(['СЕС', 'УЗЕ', 'СЕС + УЗЕ']);
    expect(element.querySelectorAll('.flag')).toHaveLength(1);
    expect(cards[1].classList).toContain('card--lead');
    expect(cards[1].querySelector('.flag')!.textContent).toBe('Головний продукт');
    expect(element.querySelectorAll('.card svg.art')).toHaveLength(3);
    expect(element.querySelectorAll('.tier')).toHaveLength(2);
  });
});
