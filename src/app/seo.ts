import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

import { SITE_CONFIG } from './site-config';

/** schema.org description of the company and the site. */
export function organizationJsonLd(): object {
  const { siteUrl, contactEmail } = SITE_CONFIG;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${siteUrl}/#organization`,
        name: 'EnergyTrace',
        url: `${siteUrl}/`,
        logo: `${siteUrl}/favicon.svg`,
        email: contactEmail,
        description: 'Сонячні електростанції та системи накопичення енергії для виробництв в Україні.',
        areaServed: { '@type': 'Country', name: 'Україна' },
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: `${siteUrl}/`,
        name: 'EnergyTrace',
        inLanguage: 'uk',
        publisher: { '@id': `${siteUrl}/#organization` },
      },
    ],
  };
}

export interface PageSeo {
  readonly title: string;
  readonly description: string;
  readonly jsonLd?: object;
}

/**
 * Everything search engines and link previews read from the page: title, description, canonical URL,
 * Open Graph and Twitter tags, optional JSON-LD. It writes through `DOCUMENT`, so the tags are part
 * of the prerendered HTML, and marks them `data-seo` so a second call replaces them.
 */
@Injectable({ providedIn: 'root' })
export class Seo {
  private readonly document = inject(DOCUMENT);
  private readonly titleService = inject(Title);
  private readonly meta = inject(Meta);

  set({ title, description, jsonLd }: PageSeo): void {
    const url = `${SITE_CONFIG.siteUrl}/`;

    this.titleService.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });

    this.replaceInHead('link', [{ rel: 'canonical', href: url }]);
    this.replaceInHead('meta', [
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'EnergyTrace' },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: url },
      { property: 'og:locale', content: 'uk_UA' },
      { name: 'twitter:card', content: 'summary' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
    ]);
    this.replaceInHead(
      'script',
      jsonLd ? [{ type: 'application/ld+json', text: JSON.stringify(jsonLd) }] : [],
    );
  }

  /** Replaces all `data-seo` elements of one tag with new ones; `text` becomes the element's content. */
  private replaceInHead(tag: 'link' | 'meta' | 'script', items: Record<string, string>[]): void {
    const head = this.document.head;
    head.querySelectorAll(`${tag}[data-seo]`).forEach((el) => el.remove());
    for (const { text, ...attributes } of items) {
      const el = this.document.createElement(tag);
      el.setAttribute('data-seo', '');
      for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
      if (text !== undefined) el.textContent = text;
      head.appendChild(el);
    }
  }
}
