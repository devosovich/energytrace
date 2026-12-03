import { Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { ActivatedRoute } from '@angular/router';

import { Seo, organizationJsonLd } from '../seo';
import { SiteFooter } from '../shared/site-footer/site-footer';
import { SiteHeader } from '../shared/site-header/site-header';
import { Engineer } from './engineer/engineer';
import { Faq } from './faq/faq';
import { Finance } from './finance/finance';
import { Hero } from './hero/hero';
import { Process } from './process/process';
import { Products } from './products/products';
import { Service } from './service/service';
import { Storage } from './storage/storage';

/**
 * Sections below the hero are prerendered as HTML like the rest of the page, but their code is only
 * downloaded and hydrated once they scroll into view (`hydrate on viewport`). `on immediate` covers
 * rendering without prerendered HTML to hydrate (the dev server's client navigation): without a
 * regular trigger those sections would never render.
 * `data-reveal` marks the sections that fade in on scroll (see `.et-reveal` in styles.css).
 */
@Component({
  selector: 'app-landing',
  imports: [SiteHeader, Hero, Products, Storage, Finance, Process, Service, Faq, Engineer, SiteFooter],
  template: `
    <app-site-header />
    <main>
      <app-hero />
      @defer (on immediate; hydrate on viewport) {
        <app-products data-reveal />
      }
      @defer (on immediate; hydrate on viewport) {
        <app-storage data-reveal />
      }
      @defer (on immediate; hydrate on viewport) {
        <app-finance data-reveal />
      }
      @defer (on immediate; hydrate on viewport) {
        <app-process data-reveal />
      }
      @defer (on immediate; hydrate on viewport) {
        <app-service data-reveal />
      }
      @defer (on immediate; hydrate on viewport) {
        <app-faq data-reveal />
      }
      @defer (on immediate; hydrate on viewport) {
        <app-engineer data-reveal />
      }
    </main>
    @defer (on immediate; hydrate on viewport) {
      <app-site-footer data-reveal />
    }
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      background: var(--et-paper);
    }

    main > * {
      display: block;
    }
  `,
})
export default class Landing {
  constructor() {
    inject(Seo).set({
      title: 'EnergyTrace — енергія, яку видно',
      description:
        'Сонячні електростанції та системи накопичення енергії для агро, переробки й промисловості від 100 кВт. Проєкт, фінансування, монтаж і сервіс — під ключ.',
      jsonLd: organizationJsonLd(),
    });

    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    // Browser only: the prerendered HTML always shows every section fully.
    const fragment = inject(ActivatedRoute).snapshot.fragment;
    const scroller = inject(ViewportScroller);
    afterNextRender(() => {
      const observer = revealOnScroll(host.querySelectorAll<HTMLElement>('[data-reveal]'));
      const anchorWatch = fragment ? scrollWhenRendered(host, fragment, scroller) : undefined;
      destroyRef.onDestroy(() => {
        observer?.disconnect();
        anchorWatch?.disconnect();
      });
    });
  }
}

/**
 * Arriving with an anchor in the URL, the router may scroll before the deferred sections exist.
 * Wait for the target to render, then scroll to it (up to 5 s).
 */
function scrollWhenRendered(
  host: HTMLElement,
  id: string,
  scroller: ViewportScroller,
): MutationObserver | undefined {
  if (host.ownerDocument.getElementById(id)) {
    scroller.scrollToAnchor(id);
    return undefined;
  }
  const observer = new MutationObserver(() => {
    if (host.ownerDocument.getElementById(id)) {
      observer.disconnect();
      scroller.scrollToAnchor(id);
    }
  });
  observer.observe(host, { childList: true, subtree: true });
  setTimeout(() => observer.disconnect(), 5000);
  return observer;
}

/**
 * Hides sections that start below the fold and fades them in as they scroll into view. Sections
 * already on screen are left untouched so nothing flickers after the page loads.
 */
function revealOnScroll(elements: NodeListOf<HTMLElement>): IntersectionObserver | undefined {
  if (
    typeof IntersectionObserver === 'undefined' ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return undefined;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('et-revealed');
          observer.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -12% 0px' },
  );

  for (const element of elements) {
    if (element.getBoundingClientRect().top > innerHeight) {
      element.classList.add('et-reveal');
      observer.observe(element);
    }
  }
  return observer;
}
