import { Component, DestroyRef, ElementRef, afterNextRender, inject, input, viewChild } from '@angular/core';

import { paintChart } from './painter';
import { CHART_HEIGHT, CHART_WIDTH } from './series';

const ENTRANCE_SECONDS = 1.8;
const ENTRANCE_DELAY = 0.3;
/** One pass of the time cursor across the day while nothing is pointing at the chart. */
const SWEEP_SECONDS = 4.5;
/** How fast the hover effects fade in and out, per second. */
const HOVER_SPEED = 5;

/**
 * The day chart of the monitor card, drawn on a canvas. It draws itself in once, then shows a
 * beating "now" dot. While the card is hovered a time cursor sweeps across the day; over the chart
 * itself the cursor follows the pointer (or a finger). It runs only while on screen.
 */
@Component({
  selector: 'app-monitor-chart',
  template: `<canvas #canvas></canvas>`,
  styles: `
    :host {
      position: relative;
      display: block;
      height: 190px;
    }

    /* Out of flow, so that the bitmap's own size can never stretch the host. */
    canvas {
      position: absolute;
      inset: 0;
      display: block;
      width: 100%;
      height: 100%;
      /* A sideways drag moves the cursor; the page still scrolls vertically. */
      touch-action: pan-y;
    }

    @media (max-width: 640px) {
      :host {
        height: auto;
        aspect-ratio: 460 / 170;
      }
    }
  `,
  host: {
    role: 'img',
    'aria-label': 'Графік доби: сонце, накопичувач, мережа',
  },
})
export class MonitorChart {
  /** Hovering anywhere on this element starts the hover animation. */
  readonly card = input.required<HTMLElement>();

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const stop = this.start();
      if (stop) destroyRef.onDestroy(stop);
    });
  }

  private start(): (() => void) | undefined {
    const canvas = this.canvas().nativeElement;
    if (typeof ResizeObserver === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }
    const context = canvas.getContext('2d');
    if (!context) return undefined;

    const card = this.card();
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let size = { width: 0, height: 0 };
    let visible = true;
    let frame = 0;
    let previous: number | undefined;
    let time = 0;
    let hovered = false;
    let hover = 0;
    let sweepStart = 0;
    let pointed: number | undefined;
    let cursor = 0;

    const draw = () => {
      if (!size.width) return;
      const still = reducedMotion.matches;
      const entrance = Math.min(1, Math.max(0, (time - ENTRANCE_DELAY) / ENTRANCE_SECONDS));
      paintChart(context, size.width, size.height, {
        time: still ? 0 : time,
        reveal: still ? 1 : entrance * entrance * (3 - 2 * entrance),
        hover: still ? (hovered && pointed !== undefined ? 1 : 0) : hover,
        cursor,
      });
    };

    const tick = (now: number) => {
      const delta = previous === undefined ? 0 : (now - previous) / 1000;
      previous = now;
      // Real time, so the entrance is over on schedule even when frames come slowly.
      time += delta;
      hover = Math.min(1, Math.max(0, hover + (hovered ? delta : -delta) * HOVER_SPEED));
      if (hovered) {
        cursor = pointed ?? (((time - sweepStart) / SWEEP_SECONDS) % 1) * CHART_WIDTH;
      }
      draw();
      frame = requestAnimationFrame(tick);
    };

    const refresh = () => {
      cancelAnimationFrame(frame);
      previous = undefined;
      if (reducedMotion.matches) draw();
      else if (visible) frame = requestAnimationFrame(tick);
    };

    /** The pointer's position on the time axis, or `undefined` when it is not over the chart. */
    const positionOf = (event: PointerEvent): number | undefined => {
      const rect = canvas.getBoundingClientRect();
      const inside =
        event.clientY >= rect.top && event.clientY <= rect.bottom &&
        event.clientX >= rect.left && event.clientX <= rect.right;
      if (!inside) return undefined;
      const scale = Math.min(rect.width / CHART_WIDTH, rect.height / CHART_HEIGHT);
      const x = (event.clientX - rect.left - (rect.width - CHART_WIDTH * scale) / 2) / scale;
      return Math.min(CHART_WIDTH, Math.max(0, x));
    };

    const point = (event: PointerEvent) => {
      if (!hovered) sweepStart = time;
      hovered = true;
      const next = positionOf(event);
      // Leaving the plot carries the sweep on from where the pointer left it.
      if (next === undefined && pointed !== undefined) {
        sweepStart = time - (pointed / CHART_WIDTH) * SWEEP_SECONDS;
      }
      pointed = next;
      if (next !== undefined) cursor = next;
      if (reducedMotion.matches) draw();
    };
    const leave = () => {
      hovered = false;
      pointed = undefined;
      if (reducedMotion.matches) draw();
    };

    card.addEventListener('pointerenter', point);
    card.addEventListener('pointermove', point);
    card.addEventListener('pointerdown', point);
    card.addEventListener('pointerleave', leave);
    card.addEventListener('pointercancel', leave);

    const resize = new ResizeObserver(() => {
      const { width, height } = canvas.getBoundingClientRect();
      // The card lifts on hover; only a real size change needs a new bitmap.
      const ratio = Math.min(2, devicePixelRatio || 1);
      size = { width: canvas.clientWidth || width, height: canvas.clientHeight || height };
      canvas.width = Math.round(size.width * ratio);
      canvas.height = Math.round(size.height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    });
    resize.observe(canvas);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    intersection.observe(canvas);
    reducedMotion.addEventListener('change', refresh);
    document.fonts?.ready.then(draw);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      reducedMotion.removeEventListener('change', refresh);
      card.removeEventListener('pointerenter', point);
      card.removeEventListener('pointermove', point);
      card.removeEventListener('pointerdown', point);
      card.removeEventListener('pointerleave', leave);
      card.removeEventListener('pointercancel', leave);
    };
  }
}
