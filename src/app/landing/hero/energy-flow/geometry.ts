export interface Point {
  readonly x: number;
  readonly y: number;
}

/** A box in the coordinate space of the canvas. */
export interface Box {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

/** Cubic Bézier segment: start, two control points, end. */
type Cubic = readonly [Point, Point, Point, Point];

const STEPS_PER_SEGMENT = 48;

/** A route flattened to a polyline, addressable by the fraction of its length. */
export class Route {
  private readonly points: Point[] = [];
  private readonly lengths: number[] = [];
  readonly length: number;

  constructor(segments: readonly Cubic[]) {
    let total = 0;
    segments.forEach(([a, b, c, d], segment) => {
      for (let step = segment === 0 ? 0 : 1; step <= STEPS_PER_SEGMENT; step++) {
        const t = step / STEPS_PER_SEGMENT;
        const u = 1 - t;
        const point = {
          x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
          y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y,
        };
        const previous = this.points[this.points.length - 1];
        if (previous) total += Math.hypot(point.x - previous.x, point.y - previous.y);
        this.points.push(point);
        this.lengths.push(total);
      }
    });
    this.length = total;
  }

  /**
   * Point at fraction `s` of the route, shifted sideways by `offset` px. The shift follows a bell
   * along the route, so the strands of a bundle fan out in the middle and meet again at the ends.
   */
  at(s: number, offset = 0): Point {
    const target = Math.min(1, Math.max(0, s)) * this.length;
    let low = 0;
    let high = this.lengths.length - 1;
    while (high - low > 1) {
      const middle = (low + high) >> 1;
      if (this.lengths[middle] <= target) low = middle;
      else high = middle;
    }
    const from = this.points[low];
    const to = this.points[high];
    const span = this.lengths[high] - this.lengths[low] || 1;
    const t = (target - this.lengths[low]) / span;
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const norm = Math.hypot(dx, dy) || 1;
    const shift = offset * (0.12 + 0.88 * Math.sin(Math.PI * Math.min(1, Math.max(0, s))));
    return {
      x: from.x + dx * t - (dy / norm) * shift,
      y: from.y + dy * t + (dx / norm) * shift,
    };
  }
}

export interface Scene {
  readonly solar: Route;
  readonly grid: Route;
  /** From the monitor to the storage; discharging runs it backwards. */
  readonly storage: Route;
  readonly load: Route;
  readonly labels: {
    readonly solar: Point;
    readonly grid: Point;
    readonly storage: Point;
    readonly load: Point;
  };
  /** True when the monitor sits below the text (tablet and phone). */
  readonly stacked: boolean;
}

const p = (x: number, y: number): Point => ({ x, y });

/**
 * Lays the routes out around the real page elements: the live monitor is the hub that every route
 * plugs into, and the routes run through the free space around the text and above the stats strip.
 */
export function layoutScene(width: number, headline: Box, monitor: Box, floor: number): Scene {
  // Side by side, the monitor starts to the right of the text; stacked, it spans the same column.
  const stacked = monitor.left < headline.right;
  const w = monitor.right - monitor.left;
  const h = monitor.bottom - monitor.top;
  const across = (fraction: number) => monitor.left + w * fraction;
  const down = (fraction: number) => monitor.top + h * fraction;

  if (stacked) {
    // Stacked, the lower routes run just under the monitor: on a phone text follows it there.
    const lane = monitor.bottom + 56;
    const port = across(0.28);
    const gridPort = across(0.74);
    const storageX = across(0.82);
    const solar = new Route([[p(-40, monitor.top - 48), p(width * 0.1, monitor.top - 8), p(port, monitor.top - 46), p(port, monitor.top)]]);
    const grid = new Route([[p(width + 40, monitor.top - 48), p(width * 0.9, monitor.top - 8), p(gridPort, monitor.top - 46), p(gridPort, monitor.top)]]);
    const storage = new Route([[p(across(0.64), monitor.bottom), p(across(0.64), lane), p(across(0.7), lane), p(storageX, lane)]]);
    const load = new Route([[p(port, monitor.bottom), p(port, lane + 8), p(width * 0.14, lane), p(-40, lane)]]);
    return {
      solar,
      grid,
      storage,
      load,
      stacked,
      labels: {
        solar: p(port - 40, monitor.top - 24),
        grid: p(gridPort + 4, monitor.top - 24),
        storage: p(storageX, lane),
        load: p(Math.max(66, port - 70), lane),
      },
    };
  }

  const floorY = floor - 38;
  const band = headline.top;
  const solarPort = across(0.3);
  const solar = new Route([
    [p(-40, band * 0.62), p(width * 0.16, band * 0.02), p(width * 0.34, band * 0.86), p(width * 0.48, band * 0.52)],
    [p(width * 0.48, band * 0.52), p(width * 0.55, band * 0.36), p(solarPort, band * 0.3), p(solarPort, monitor.top)],
  ]);
  const grid = new Route([
    [p(width + 40, monitor.top - 90), p(monitor.right + 20, monitor.top - 90), p(monitor.right + 110, down(0.3)), p(monitor.right, down(0.3))],
  ]);
  const storageX = Math.min(width - 46, monitor.right + 78);
  const storageY = Math.min(monitor.bottom + 34, floorY);
  const storage = new Route([
    [p(monitor.right, down(0.68)), p(monitor.right + 96, down(0.68)), p(storageX, down(0.78)), p(storageX, storageY)],
  ]);
  const loadPort = across(0.22);
  const corner = monitor.left - 130;
  const load = new Route([
    [p(loadPort, monitor.bottom), p(loadPort, floorY), p(monitor.left, floorY), p(corner, floorY)],
    [p(corner, floorY), p(corner * 0.66, floorY), p(corner * 0.36, floorY - 30), p(-40, floorY - 8)],
  ]);
  return {
    solar,
    grid,
    storage,
    load,
    stacked,
    labels: {
      solar: solar.at(0.46),
      // On its bundle, like the other nodes. A margin too narrow for that puts it above the monitor.
      grid: width - monitor.right >= 120 ? grid.at(0.5) : p(width - 44, monitor.top - 44),
      storage: p(storageX, storageY),
      load: load.at(0.46),
    },
  };
}
