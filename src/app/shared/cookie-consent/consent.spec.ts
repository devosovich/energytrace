import { TestBed } from '@angular/core/testing';

import { CONSENT_KEY, CONSENT_VERSION, CookieConsent } from './consent';

describe('CookieConsent', () => {
  const service = () => TestBed.inject(CookieConsent);

  beforeEach(() => localStorage.removeItem(CONSENT_KEY));

  it('starts undecided with analytics off', () => {
    const consent = service();
    consent.load();
    expect(consent.ready()).toBe(true);
    expect(consent.decided()).toBe(false);
    expect(consent.analytics()).toBe(false);
  });

  it('stores the choice with its version and restores it', () => {
    service().acceptAll();
    expect(JSON.parse(localStorage.getItem(CONSENT_KEY)!)).toMatchObject({ version: CONSENT_VERSION, analytics: true });

    TestBed.resetTestingModule();
    const again = service();
    again.load();
    expect(again.decided()).toBe(true);
    expect(again.analytics()).toBe(true);
  });

  it('asks again when the stored version is old or the value is broken', () => {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({ version: CONSENT_VERSION - 1, analytics: true }));
    const old = service();
    old.load();
    expect(old.decided()).toBe(false);
    expect(old.analytics()).toBe(false);

    TestBed.resetTestingModule();
    localStorage.setItem(CONSENT_KEY, '{not json');
    const broken = service();
    broken.load();
    expect(broken.decided()).toBe(false);
  });

  it('"only necessary" keeps analytics off and closes the settings', () => {
    const consent = service();
    consent.openSettings();
    consent.essentialOnly();
    expect(consent.decided()).toBe(true);
    expect(consent.analytics()).toBe(false);
    expect(consent.settingsOpen()).toBe(false);
  });

  it('runs analytics loaders only after consent and stops them after revocation', () => {
    const consent = service();
    const start = vi.fn();
    const stop = vi.fn();
    consent.onAnalytics(start, stop);
    consent.load();
    expect(start).not.toHaveBeenCalled();

    consent.save(true);
    expect(start).toHaveBeenCalledTimes(1);
    consent.save(true);
    expect(start).toHaveBeenCalledTimes(1);

    consent.save(false);
    expect(stop).toHaveBeenCalledTimes(1);
  });

  it('starts a loader on a later visit once the stored choice is read', () => {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({ version: CONSENT_VERSION, analytics: true }));
    const consent = service();
    const start = vi.fn();
    consent.onAnalytics(start, vi.fn());
    expect(start).not.toHaveBeenCalled();
    consent.load();
    expect(start).toHaveBeenCalledTimes(1);
  });

  it('does not throw when storage is blocked', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(() => service().acceptAll()).not.toThrow();
    expect(service().analytics()).toBe(true);
    spy.mockRestore();
  });
});
