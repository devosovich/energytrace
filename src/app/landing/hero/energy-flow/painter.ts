import { Point, Route, Scene } from './geometry';
import { Flows } from './story';

const LIME = '200, 240, 60';
const SUN = '255, 176, 32';
const GRID = '76, 195, 240';
const ALERT = '255, 155, 133';
/** Node plates use the label face (Tektur 500). */
const LABEL_FONT = '500 10px Tektur, system-ui, sans-serif';
const STATE_FONT = '500 9px Tektur, system-ui, sans-serif';

const NIGHT = '#0b1e26';

type RouteName = 'solar' | 'grid' | 'storage' | 'load';

/** How many strands and light particles each bundle has, and how wide it fans out (px). */
const BUNDLES: Record<RouteName, { strands: number; spread: number; particles: number; speed: number }> = {
  solar: { strands: 9, spread: 54, particles: 46, speed: 190 },
  grid: { strands: 6, spread: 34, particles: 16, speed: 150 },
  storage: { strands: 5, spread: 26, particles: 12, speed: 90 },
  load: { strands: 9, spread: 36, particles: 40, speed: 170 },
};

interface Particle {
  readonly strand: number;
  readonly start: number;
  readonly pace: number;
  readonly tail: number;
  readonly size: number;
}

/** Small deterministic generator, so every visit (and every resize) gets the same composition. */
function seeded(seed: number): () => number {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function particlesFor(name: RouteName, share: number): Particle[] {
  const { strands, particles } = BUNDLES[name];
  const random = seeded(name.length * 7919 + name.charCodeAt(0));
  return Array.from({ length: Math.max(4, Math.round(particles * share)) }, (_, index) => ({
    strand: index % strands,
    start: random(),
    pace: 0.7 + random() * 0.6,
    tail: 26 + random() * 74,
    size: 0.9 + random() * 1.3,
  }));
}

export class FlowPainter {
  private particles!: Record<RouteName, Particle[]>;
  private scale = 1;

  constructor(
    private readonly context: CanvasRenderingContext2D,
    private scene: Scene,
  ) {
    this.setScene(scene);
  }

  setScene(scene: Scene): void {
    this.scene = scene;
    // Phones get narrower bundles and fewer particles: less room, less battery.
    this.scale = scene.stacked ? 0.55 : 1;
    this.particles = {
      solar: particlesFor('solar', this.scale),
      grid: particlesFor('grid', this.scale),
      storage: particlesFor('storage', this.scale),
      load: particlesFor('load', this.scale),
    };
  }

  /** Draws one frame. `time` is in seconds; the canvas must already be cleared. */
  paint(time: number, flows: Flows): void {
    const context = this.context;
    const gridColor = flows.outage > 0.5 ? ALERT : GRID;
    const storageLevel = Math.max(flows.charge, flows.discharge);

    context.save();
    context.lineCap = 'round';
    context.globalCompositeOperation = 'lighter';

    this.strands('solar', SUN, 0.04 + 0.08 * flows.solar);
    this.strands('grid', gridColor, flows.outage > 0.5 ? 0.1 : 0.12, flows.outage > 0.5);
    this.strands('storage', LIME, 0.07 + 0.08 * storageLevel);
    this.strands('load', LIME, 0.12);

    this.lights('solar', SUN, time, flows.solar);
    this.lights('grid', GRID, time, flows.grid);
    this.lights('storage', LIME, time, flows.charge);
    this.lights('storage', LIME, time, flows.discharge, true);
    this.lights('load', LIME, time, flows.load);

    // Where a bundle plugs into the monitor.
    this.port(this.scene.solar.at(1), SUN, flows.solar, time);
    this.port(this.scene.grid.at(1), gridColor, Math.max(flows.grid, flows.outage * 0.6), time);
    this.port(this.scene.storage.at(0), LIME, storageLevel, time);
    this.port(this.scene.load.at(0), LIME, flows.load, time);
    context.restore();

    const { labels } = this.scene;
    this.label(labels.solar, 'СЕС', SUN, 0.35 + 0.65 * flows.solar);
    this.label(labels.grid, 'МЕРЕЖА', gridColor, 1, flows.outage > 0.5 ? 'відключена' : undefined);
    this.label(labels.storage, 'УЗЕ', LIME, 1, flows.discharge > 0.5 ? 'живить' : 'заряд');
    this.label(labels.load, 'ВИРОБНИЦТВО', LIME, 1, this.scene.stacked ? undefined : 'живлення є');
  }

  /** The still fibres of a bundle. */
  private strands(name: RouteName, color: string, alpha: number, broken = false): void {
    const context = this.context;
    const route = this.scene[name];
    const { strands } = BUNDLES[name];
    context.lineWidth = 1;
    context.strokeStyle = `rgba(${color}, ${alpha})`;
    context.setLineDash(broken ? [3, 9] : []);
    for (let strand = 0; strand < strands; strand++) {
      this.trace(route, this.offset(name, strand), 0, 1, 64);
      context.stroke();
    }
    context.setLineDash([]);
  }

  /** Light particles running along the fibres, each with a tail that fades out behind it. */
  private lights(name: RouteName, color: string, time: number, level: number, backwards = false): void {
    if (level <= 0.01) return;
    const context = this.context;
    const route = this.scene[name];
    const { speed } = BUNDLES[name];
    const particles = this.particles[name];
    // A weaker flow carries fewer particles, not just dimmer ones.
    const count = Math.ceil(particles.length * level);

    for (let index = 0; index < count; index++) {
      const particle = particles[index];
      const travelled = (particle.start + (time * speed * particle.pace) / route.length) % 1;
      const direction = backwards ? -1 : 1;
      const head = backwards ? 1 - travelled : travelled;
      const tail = particle.tail / route.length;
      const offset = this.offset(name, particle.strand);
      const fade = Math.min(1, travelled * 8, (1 - travelled) * 14) * Math.min(1, level * 1.6);

      for (let piece = 0; piece < 3; piece++) {
        const from = head - direction * tail * (1 - piece / 3);
        const to = head - direction * tail * (1 - (piece + 1) / 3);
        context.strokeStyle = `rgba(${color}, ${fade * [0.1, 0.26, 0.6][piece]})`;
        context.lineWidth = particle.size * (0.6 + piece * 0.3);
        this.trace(route, offset, Math.min(from, to), Math.max(from, to), 5);
        context.stroke();
      }

      const point = route.at(head, offset);
      this.dot(point, particle.size * 4.5, `rgba(${color}, ${fade * 0.12})`);
      this.dot(point, particle.size * 1.1, `rgba(${color}, ${fade * 0.95})`);
    }
  }

  private port(point: Point, color: string, level: number, time: number): void {
    const beat = (time * 0.9) % 1;
    this.dot(point, 3.5, `rgba(${color}, ${0.25 + 0.7 * level})`);
    this.context.strokeStyle = `rgba(${color}, ${(1 - beat) * 0.5 * level})`;
    this.context.lineWidth = 1.2;
    this.context.beginPath();
    this.context.arc(point.x, point.y, 4 + beat * 14, 0, Math.PI * 2);
    this.context.stroke();
  }

  /** A node plate: the name, and optionally what it is doing right now. */
  private label(at: Point, name: string, color: string, alpha: number, state?: string): void {
    const context = this.context;
    context.save();
    context.globalAlpha = alpha;
    setSpacing(context);
    context.font = LABEL_FONT;
    const nameWidth = context.measureText(name).width;
    context.font = STATE_FONT;
    const stateWidth = state ? context.measureText(state).width : 0;
    const width = Math.max(nameWidth, stateWidth) + 24;
    const height = state ? 38 : 26;
    const x = Math.round(at.x - width / 2);
    const y = Math.round(at.y - height / 2);

    context.fillStyle = NIGHT;
    context.strokeStyle = `rgba(${color}, 0.55)`;
    context.lineWidth = 1;
    context.beginPath();
    context.roundRect(x + 0.5, y + 0.5, width, height, 8);
    context.fill();
    context.stroke();

    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = `rgb(${color})`;
    context.font = LABEL_FONT;
    context.fillText(name, x + width / 2, y + (state ? 13 : height / 2 + 1));
    if (state) {
      context.fillStyle = '#a9b8be';
      context.font = STATE_FONT;
      context.fillText(state, x + width / 2, y + 27);
    }
    context.restore();
  }

  private offset(name: RouteName, strand: number): number {
    const { strands, spread } = BUNDLES[name];
    return (strand / (strands - 1) - 0.5) * spread * this.scale;
  }

  private trace(route: Route, offset: number, from: number, to: number, steps: number): void {
    const context = this.context;
    context.beginPath();
    for (let step = 0; step <= steps; step++) {
      const point = route.at(from + ((to - from) * step) / steps, offset);
      if (step === 0) context.moveTo(point.x, point.y);
      else context.lineTo(point.x, point.y);
    }
  }

  private dot(point: Point, radius: number, color: string): void {
    this.context.fillStyle = color;
    this.context.beginPath();
    this.context.arc(point.x, point.y, radius, 0, Math.PI * 2);
    this.context.fill();
  }
}

/** Letter-spacing .02em of the label face, where the canvas supports it. */
function setSpacing(context: CanvasRenderingContext2D): void {
  if ('letterSpacing' in context) context.letterSpacing = '0.2px';
}
