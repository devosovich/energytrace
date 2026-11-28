import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Seo, organizationJsonLd } from './seo';
import { SITE_CONFIG } from './site-config';

describe('Seo', () => {
  let head: HTMLHeadElement;

  beforeEach(() => {
    head = TestBed.inject(DOCUMENT).head;
    head.querySelectorAll('[data-seo]').forEach((el) => el.remove());
  });

  const meta = (attr: string, value: string) =>
    head.querySelector(`meta[${attr}="${value}"]`)?.getAttribute('content');

  it('writes title, description, canonical URL and social tags', () => {
    TestBed.inject(Seo).set({ title: 'Назва', description: 'Опис' });

    expect(TestBed.inject(DOCUMENT).title).toBe('Назва');
    expect(meta('name', 'description')).toBe('Опис');
    expect(head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(`${SITE_CONFIG.siteUrl}/`);
    expect(meta('property', 'og:title')).toBe('Назва');
    expect(meta('property', 'og:locale')).toBe('uk_UA');
    expect(meta('name', 'twitter:card')).toBe('summary');
  });

  it('replaces its previous tags instead of adding to them', () => {
    const seo = TestBed.inject(Seo);
    seo.set({ title: 'A', description: 'a', jsonLd: { a: 1 } });
    seo.set({ title: 'B', description: 'b' });

    expect(head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
    expect(head.querySelectorAll('meta[property="og:title"]')).toHaveLength(1);
    expect(meta('property', 'og:title')).toBe('B');
    expect(head.querySelector('script[type="application/ld+json"]')).toBeNull();
  });

  it('adds the organization JSON-LD when given', () => {
    TestBed.inject(Seo).set({ title: 'T', description: 'd', jsonLd: organizationJsonLd() });

    const json = JSON.parse(head.querySelector('script[type="application/ld+json"]')!.textContent!);
    expect(json['@graph'].map((node: { '@type': string }) => node['@type'])).toEqual(['Organization', 'WebSite']);
  });
});
