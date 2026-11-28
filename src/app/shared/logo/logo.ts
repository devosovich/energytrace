import { Component, computed, input } from '@angular/core';

/** The pulse line that cuts through the sun. */
const PULSE = 'M8 66 H38 L48 28 L62 98 L74 46 L82 66 H100';

/**
 * The Pulse mark (a circle for the sun, a pulse line through it, a lime dot for the traced
 * kilowatt) with the lowercase "energytrace" wordmark. Drawn for dark backgrounds.
 */
@Component({
  selector: 'app-logo',
  template: `
    <svg viewBox="0 0 120 120" [attr.width]="size()" [attr.height]="size()" aria-hidden="true">
      <circle cx="60" cy="60" r="42" fill="none" stroke="#F4F6F2" stroke-width="10"></circle>
      <path [attr.d]="pulse" fill="none" [style.stroke]="knockout()" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"></path>
      <path [attr.d]="pulse" fill="none" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" style="stroke: var(--et-impulse)"></path>
      <circle cx="108" cy="66" r="10" style="fill: var(--et-impulse)"></circle>
    </svg>
    @if (wordmark()) {
      <span class="wordmark" [style.font-size.px]="wordmarkSize()">energy<strong>trace</strong></span>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 12px;
    }

    .wordmark {
      color: var(--et-paper);
      font-family: var(--et-font-label);
      font-weight: 500;
      letter-spacing: -0.01em;
    }

    strong {
      font-weight: 700;
    }
  `,
})
export class Logo {
  /** Gap drawn around the pulse line; must match the background the logo sits on. */
  readonly knockout = input('var(--et-night)');
  /** Show the "energytrace" name next to the mark. */
  readonly wordmark = input(true);
  /** Width and height of the mark in px. */
  readonly size = input(34);
  protected readonly wordmarkSize = computed(() => Math.round((this.size() * 20) / 34));
  protected readonly pulse = PULSE;
}
