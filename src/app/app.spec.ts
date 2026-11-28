import { TestBed } from '@angular/core/testing';

import HomePage from './pages/index.page';

describe('HomePage', () => {
  it('renders the heading', () => {
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('EnergyTrace');
  });
});
