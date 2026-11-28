import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Finance } from './finance';

describe('Finance', () => {
  let fixture: ComponentFixture<Finance>;
  let element: HTMLElement;

  const tabs = () => [...element.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const panel = () => element.querySelector<HTMLElement>('[role="tabpanel"]')!;
  const selected = () => tabs().map((tab) => tab.getAttribute('aria-selected'));

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(Finance);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('selects paying from savings first and shows its rows', () => {
    expect(selected()).toEqual(['false', 'false', 'true']);
    expect(tabs().map((tab) => tab.tabIndex)).toEqual([-1, -1, 0]);
    expect(panel().querySelector('h3')!.textContent).toBe('Оплата з економії');
    expect(panel().textContent).toContain('0 грн');
    expect(panel().getAttribute('aria-labelledby')).toBe(tabs()[2].id);
  });

  it('switches the panel on click', async () => {
    tabs()[0].click();
    await fixture.whenStable();

    expect(selected()).toEqual(['true', 'false', 'false']);
    expect(panel().querySelector('h3')!.textContent).toBe('Власні кошти');
    expect(panel().querySelectorAll('.row')).toHaveLength(4);
    expect(panel().textContent).toContain('100% вартості');
  });

  it('moves between tabs with the arrow, Home and End keys', async () => {
    const press = async (key: string) => {
      tabs().find((tab) => tab.tabIndex === 0)!.dispatchEvent(new KeyboardEvent('keydown', { key }));
      await fixture.whenStable();
    };

    await press('ArrowDown');
    expect(selected()).toEqual(['true', 'false', 'false']);
    await press('ArrowUp');
    expect(selected()).toEqual(['false', 'false', 'true']);
    await press('Home');
    expect(selected()).toEqual(['true', 'false', 'false']);
    await press('End');
    expect(selected()).toEqual(['false', 'false', 'true']);
  });
});
