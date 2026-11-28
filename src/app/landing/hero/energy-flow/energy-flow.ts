import { Component, DestroyRef, ElementRef, afterNextRender, inject, input, viewChild } from '@angular/core';

import { Box, Scene, layoutScene } from './geometry';
import { FlowPainter } from './painter';
import { flowsAt } from './story';

/** The moment shown as a still picture to visitors who ask for reduced motion: a sunny day. */
const STILL_SECONDS = 6;

/**
 * Decorative hero background: energy flowing between the sun, the grid, the storage and production,
 * with the live monitor as the hub. Drawn on a canvas in the browser only; it runs only while on
 * screen.
 */
@Component({
  selector: 'app-energy-flow',
  template: `<canvas #canvas></canvas>`,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      display: block;
      pointer-events: none;
    }

    canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
  `,
  host: { 'aria-hidden': 'true' },
})
export class EnergyFlow {
  /** The headline, the monitor card and the stats strip that the routes are laid out around. */
  readonly headline = input.required<HTMLElement>();
  readonly monitor = input.required<HTMLElement>();
  readonly floor = input.required<HTMLElement>();

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const stop = this.start(host);
      if (stop) destroyRef.onDestroy(stop);
    });
  }

  private start(host: HTMLElement): (() => void) | undefined {
    const canvas = this.canvas().nativeElement;
    if (typeof ResizeObserver === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }
    const context = canvas.getContext('2d');
    if (!context) return undefined;

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let painter: FlowPainter | undefined;
    let size = { width: 0, height: 0 };
    let visible = true;
    let frame = 0;
    let startedAt: number | undefined;

    const draw = (seconds: number) => {
      if (!painter) return;
      context.clearRect(0, 0, size.width, size.height);
      painter.paint(seconds, flowsAt(seconds));
    };

    const tick = (now: number) => {
      startedAt ??= now;
      // Start a few seconds in, so the first thing on screen is a full, sunny flow.
      draw(STILL_SECONDS - 3 + (now - startedAt) / 1000);
      frame = requestAnimationFrame(tick);
    };

    const refresh = () => {
      cancelAnimationFrame(frame);
      if (reducedMotion.matches) draw(STILL_SECONDS);
      else if (visible) frame = requestAnimationFrame(tick);
    };

    const measure = () => {
      const origin = host.getBoundingClientRect();
      if (!origin.width || !origin.height) return;
      const box = (element: HTMLElement): Box => {
        const rect = element.getBoundingClientRect();
        return {
          left: rect.left - origin.left,
          top: rect.top - origin.top,
          right: rect.right - origin.left,
          bottom: rect.bottom - origin.top,
        };
      };
      const ratio = Math.min(2, devicePixelRatio || 1);
      size = { width: origin.width, height: origin.height };
      canvas.width = Math.round(size.width * ratio);
      canvas.height = Math.round(size.height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      const scene: Scene = layoutScene(size.width, box(this.headline()), box(this.monitor()), box(this.floor()).top);
      if (painter) painter.setScene(scene);
      else painter = new FlowPainter(context, scene);
      refresh();
    };

    const resize = new ResizeObserver(measure);
    for (const element of [host, this.headline(), this.monitor(), this.floor()]) resize.observe(element);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    intersection.observe(host);
    reducedMotion.addEventListener('change', refresh);
    // The labels are drawn with a web font; repaint once it has arrived.
    document.fonts?.ready.then(measure);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      reducedMotion.removeEventListener('change', refresh);
    };
  }
}
