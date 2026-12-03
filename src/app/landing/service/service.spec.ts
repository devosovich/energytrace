import { TestBed } from '@angular/core/testing';

import { Service } from './service';

describe('Service', () => {
  it('shows the documents and the six after-launch services under #service', async () => {
    const fixture = TestBed.createComponent(Service);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('section#service')).not.toBeNull();
    expect(element.querySelectorAll('.docs li')).toHaveLength(8);
    expect(element.querySelectorAll('.care li')).toHaveLength(6);
    expect(element.querySelector('.et-label')!.textContent).toBe('Документи і сервіс');
  });
});
