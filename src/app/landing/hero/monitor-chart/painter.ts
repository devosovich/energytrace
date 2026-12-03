import { CHART_HEIGHT, CHART_WIDTH, GRID, SOLAR, STORAGE, Series, timeAt, xOfTime } from './series';

const SUN = '255, 176, 32';
const LIME = '200, 240, 60';
const BLUE = '76, 195, 240';
const INK = '230, 236, 232';
const MUTED = '#8fa2a9';
const NIGHT = '#0b1e26';

/** The moment the card's "LIVE" badge shows. */
const NOW = xOfTime(14, 32);
/** The lines stand on this height; hover fills reach down to it. */
const BASELINE = 150;

export interface ChartFrame {
  /** Seconds since the chart appeared; drives the idle motion. */
  readonly time: number;
  /** How much of the day is drawn, 0 → 1 (the entrance animation). */
  readonly reveal: number;
  /** Strength of the hover effects, 0 → 1. */
  readonly hover: number;
  /** Position of the time cursor, in chart units. */
  readonly cursor: number;
}

/** Draws the chart into a `width` × `height` CSS pixel area, keeping the board's proportions. */
export function paintChart(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  { time, reveal, hover, cursor }: ChartFrame,
): void {
  const scale = Math.min(width / CHART_WIDTH, height / CHART_HEIGHT);
  const left = (width - CHART_WIDTH * scale) / 2;
  const top = (height - CHART_HEIGHT * scale) / 2;

  context.clearRect(0, 0, width, height);
  context.save();
  context.translate(left, top);
  context.scale(scale, scale);
  context.lineJoin = 'round';

  context.strokeStyle = `rgba(${INK}, 0.07)`;
  context.lineWidth = 1;
  for (const y of [40, 85, 130]) segment(context, 0, y, CHART_WIDTH, y);

  if (hover > 0) {
    // The part of the day the cursor has passed fills in under the lines.
    area(context, SOLAR, cursor, `rgba(${SUN}, ${0.12 * hover})`);
    area(context, STORAGE, cursor, `rgba(${LIME}, ${0.1 * hover})`);
  }

  context.save();
  context.beginPath();
  context.rect(-4, -12, CHART_WIDTH * reveal + 8, CHART_HEIGHT + 12);
  context.clip();
  curve(context, SOLAR, `rgb(${SUN})`, 3);
  curve(context, STORAGE, `rgb(${LIME})`, 3);
  context.setLineDash([5, 6]);
  // The grid's dashes drift slowly, and march once the card is hovered.
  context.lineDashOffset = -time * (3 + 9 * hover);
  curve(context, GRID, `rgb(${BLUE})`, 2);
  context.setLineDash([]);
  context.restore();

  if (hover > 0) {
    spark(context, SOLAR, time, SUN, hover);
    spark(context, STORAGE, time + 1.1, LIME, hover);
  }

  // "Now": a dot on the storage line that beats while the chart is idle.
  const now = STORAGE.yAt(NOW);
  if (now !== undefined && reveal >= NOW / CHART_WIDTH) {
    const beat = (time * 0.7) % 1;
    ring(context, NOW, now, 4 + beat * 11, `rgba(${LIME}, ${(1 - beat) * 0.6 * (1 - hover)})`);
    disc(context, NOW, now, 3.5, `rgba(${LIME}, ${1 - 0.6 * hover})`);
  }

  if (hover > 0) {
    context.globalAlpha = hover;
    context.strokeStyle = `rgba(${INK}, 0.5)`;
    context.setLineDash([3, 4]);
    segment(context, cursor, 16, cursor, BASELINE);
    context.setLineDash([]);
    for (const [series, color] of [[SOLAR, SUN], [STORAGE, LIME], [GRID, BLUE]] as const) {
      const y = series.yAt(cursor);
      if (y === undefined) continue;
      disc(context, cursor, y, 9, `rgba(${color}, 0.22)`);
      disc(context, cursor, y, 4, `rgb(${color})`);
      ring(context, cursor, y, 4, NIGHT);
    }
    context.globalAlpha = 1;
  }
  context.restore();

  // Text is drawn unscaled, so that it never gets too small to read on a phone.
  const size = Math.max(9.5, 10 * scale);
  context.font = `500 ${size}px Tektur, system-ui, sans-serif`;
  if ('letterSpacing' in context) context.letterSpacing = `${(size * 0.02).toFixed(2)}px`;
  context.textBaseline = 'alphabetic';
  context.fillStyle = MUTED;
  const axisY = top + 166 * scale;
  for (const [hours, align] of [[0, 'left'], [12, 'center'], [24, 'right']] as const) {
    context.textAlign = align;
    context.fillText(`${String(hours).padStart(2, '0')}:00`, left + xOfTime(hours) * scale, axisY);
  }

  if (hover > 0) {
    // The time under the cursor, kept inside the canvas at both ends.
    const label = timeAt(cursor);
    const chipWidth = context.measureText(label).width + 14;
    const chipHeight = size + 9;
    const x = Math.min(width - chipWidth, Math.max(0, left + cursor * scale - chipWidth / 2));
    context.globalAlpha = hover;
    context.fillStyle = `rgb(${LIME})`;
    context.beginPath();
    context.roundRect(x, 0, chipWidth, chipHeight, 6);
    context.fill();
    context.fillStyle = NIGHT;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(label, x + chipWidth / 2, chipHeight / 2 + 0.5);
    context.globalAlpha = 1;
  }
}

function trace(context: CanvasRenderingContext2D, series: Series, from = series.start, to = series.end): void {
  context.beginPath();
  context.moveTo(from, series.yAt(from)!);
  for (const point of series.points) {
    if (point.x > from && point.x < to) context.lineTo(point.x, point.y);
  }
  context.lineTo(to, series.yAt(to)!);
}

function curve(context: CanvasRenderingContext2D, series: Series, color: string, width: number): void {
  context.strokeStyle = color;
  context.lineWidth = width;
  trace(context, series);
  context.stroke();
}

function area(context: CanvasRenderingContext2D, series: Series, until: number, color: string): void {
  const to = Math.min(series.end, until);
  if (to <= series.start) return;
  trace(context, series, series.start, to);
  context.lineTo(to, BASELINE);
  context.lineTo(series.start, BASELINE);
  context.closePath();
  context.fillStyle = color;
  context.fill();
}

/** A short bright stretch running along a line, fading towards its tail. */
function spark(context: CanvasRenderingContext2D, series: Series, time: number, color: string, strength: number): void {
  const span = series.end - series.start;
  const head = series.start + ((time * 0.45) % 1.25) * span;
  context.save();
  context.lineCap = 'round';
  context.shadowColor = `rgb(${color})`;
  context.shadowBlur = 10;
  for (let piece = 0; piece < 4; piece++) {
    const from = Math.max(series.start, head - 70 + piece * 17.5);
    const to = Math.min(series.end, head - 52.5 + piece * 17.5);
    if (to <= from) continue;
    context.strokeStyle = `rgba(255, 255, 224, ${strength * (piece + 1) * 0.2})`;
    context.lineWidth = 2 + piece * 0.8;
    trace(context, series, from, to);
    context.stroke();
  }
  context.restore();
}

function segment(context: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number): void {
  context.beginPath();
  context.moveTo(x1, y1);
  context.lineTo(x2, y2);
  context.stroke();
}

function disc(context: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string): void {
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
}

function ring(context: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string): void {
  context.strokeStyle = color;
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.stroke();
}
