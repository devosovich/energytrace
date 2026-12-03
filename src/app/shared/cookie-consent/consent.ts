import { Injectable, afterNextRender, signal } from '@angular/core';

/** Bump to ask everybody again (for example after a new category appears). */
export const CONSENT_VERSION = 1;
export const CONSENT_KEY = 'et-cookie-consent';

interface StoredConsent {
  readonly version: number;
  readonly analytics: boolean;
  readonly savedAt: string;
}

/**
 * The visitor's cookie choice, kept in localStorage.
 *
 * What the site stores or loads today: nothing beyond this choice. There are no cookies, no
 * analytics and no third-party scripts, and the lead form only posts to its own endpoint.
 * "Необхідні" therefore needs no switch in code; "Аналітика" is the hook for later:
 *
 *   consent.onAnalytics(() => loadTracker(), () => removeTracker());
 *
 * `start` runs once the visitor has allowed analytics (also on a later visit, after load) and
 * `stop` runs when they revoke it. Nothing non-essential may load before that.
 *
 * Server-safe: storage is read only in the browser, after the first render, so the prerendered
 * HTML and the hydrated page agree (no banner in either until `ready`).
 */
@Injectable({ providedIn: 'root' })
export class CookieConsent {
  /** True once the stored choice has been read (browser only). */
  readonly ready = signal(false);
  /** True when the visitor has made a choice for the current version. */
  readonly decided = signal(false);
  readonly analytics = signal(false);
  readonly settingsOpen = signal(false);

  private readonly listeners: { start: () => void; stop: () => void }[] = [];

  constructor() {
    afterNextRender(() => this.load());
  }

  /** Reads the stored choice. Safe to call more than once. */
  load(): void {
    if (this.ready()) return;
    const stored = read();
    if (stored && stored.version === CONSENT_VERSION) {
      this.analytics.set(stored.analytics);
      this.decided.set(true);
    }
    this.ready.set(true);
    if (this.analytics()) this.listeners.forEach((l) => l.start());
  }

  acceptAll(): void {
    this.save(true);
  }

  essentialOnly(): void {
    this.save(false);
  }

  save(analytics: boolean): void {
    const was = this.analytics();
    this.analytics.set(analytics);
    this.decided.set(true);
    this.ready.set(true);
    write({ version: CONSENT_VERSION, analytics, savedAt: new Date().toISOString() });
    this.settingsOpen.set(false);
    if (analytics && !was) this.listeners.forEach((l) => l.start());
    if (!analytics && was) this.listeners.forEach((l) => l.stop());
  }

  openSettings(): void {
    this.settingsOpen.set(true);
  }

  closeSettings(): void {
    this.settingsOpen.set(false);
  }

  /** Registers the loader of an analytics script. Returns a function that unregisters it. */
  onAnalytics(start: () => void, stop: () => void): () => void {
    const listener = { start, stop };
    this.listeners.push(listener);
    if (this.ready() && this.analytics()) start();
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index >= 0) this.listeners.splice(index, 1);
    };
  }
}

function read(): StoredConsent | null {
  try {
    const raw = globalThis.localStorage?.getItem(CONSENT_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<StoredConsent>;
    return typeof value.version === 'number' && typeof value.analytics === 'boolean'
      ? (value as StoredConsent)
      : null;
  } catch {
    return null;
  }
}

function write(value: StoredConsent): void {
  try {
    globalThis.localStorage?.setItem(CONSENT_KEY, JSON.stringify(value));
  } catch {
    // Storage is blocked (private mode, quota): the choice then lasts until the page is closed.
  }
}
