import { Point, Route } from '../energy-flow/geometry';

/** The chart is designed on a 460 × 170 board: x is the time of day, y grows downwards. */
export const CHART_WIDTH = 460;
export const CHART_HEIGHT = 170;
/** Where the time axis ends: x = 0 is 00:00, x = CHART_WIDTH is 24:00. */
const MINUTES_PER_DAY = 24 * 60;

type Cubic = ConstructorParameters<typeof Route>[0][number];

const p = (x: number, y: number): Point => ({ x, y });
const line = (a: Point, b: Point): Cubic => [a, a, b, b];

const SAMPLES = 220;

/** One line of the chart, which can be asked for its height at a time of day. */
export class Series {
  readonly points: readonly Point[];

  constructor(segments: readonly Cubic[]) {
    const route = new Route(segments);
    this.points = Array.from({ length: SAMPLES + 1 }, (_, i) => route.at(i / SAMPLES));
  }

  get start(): number {
    return this.points[0].x;
  }

  get end(): number {
    return this.points[this.points.length - 1].x;
  }

  /** Height at `x`, or `undefined` where the line does not exist. Every line runs left to right. */
  yAt(x: number): number | undefined {
    if (x < this.start || x > this.end) return undefined;
    const index = this.points.findIndex((point) => point.x >= x);
    const to = this.points[index];
    const from = this.points[index - 1] ?? to;
    const t = to.x === from.x ? 0 : (x - from.x) / (to.x - from.x);
    return from.y + (to.y - from.y) * t;
  }
}

export const SOLAR = new Series([
  [p(70, 148), p(120, 146), p(150, 90), p(200, 44)],
  [p(200, 44), p(250, -2), p(280, 26), p(320, 92)],
  [p(320, 92), p(360, 158), p(370, 146), p(400, 148)],
]);

const storageCorners = [
  p(0, 110), p(70, 110), p(110, 110), p(150, 60), p(240, 30),
  p(280, 30), p(330, 60), p(400, 100), p(460, 120),
];
export const STORAGE = new Series(storageCorners.slice(1).map((to, i) => line(storageCorners[i], to)));

export const GRID = new Series([
  [p(0, 70), p(40, 72), p(60, 90), p(90, 115)],
  [p(90, 115), p(120, 140), p(200, 140), p(250, 140)],
]);

export function xOfTime(hours: number, minutes = 0): number {
  return ((hours * 60 + minutes) / MINUTES_PER_DAY) * CHART_WIDTH;
}

/** `14:32` for the matching position on the time axis. */
export function timeAt(x: number): string {
  const minutes = Math.round((Math.min(CHART_WIDTH, Math.max(0, x)) / CHART_WIDTH) * MINUTES_PER_DAY);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}
