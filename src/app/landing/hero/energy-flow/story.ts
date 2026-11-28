/**
 * The story the hero background tells, as a loop: by day the sun feeds the site and charges the
 * storage; then the grid drops out at dusk and the storage carries the production on its own.
 */
export const CYCLE_SECONDS = 20;

/** How strongly each route is flowing, from 0 (dead) to 1 (full). */
export interface Flows {
  readonly solar: number;
  readonly grid: number;
  readonly charge: number;
  readonly discharge: number;
  readonly load: number;
  /** 0 → grid is there, 1 → grid is out. */
  readonly outage: number;
}

const OUTAGE_STARTS = 11;
const OUTAGE_ENDS = 18.5;
const FADE_SECONDS = 1.2;

const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

const mix = (from: number, to: number, t: number) => from + (to - from) * t;

export function flowsAt(seconds: number): Flows {
  const t = ((seconds % CYCLE_SECONDS) + CYCLE_SECONDS) % CYCLE_SECONDS;
  const outage = smooth((t - OUTAGE_STARTS) / FADE_SECONDS) - smooth((t - OUTAGE_ENDS) / FADE_SECONDS);
  return {
    solar: mix(1, 0.12, outage),
    grid: mix(0.55, 0, outage),
    // The storage stops charging before it starts to discharge, so the two never run at once.
    charge: Math.max(0, 1 - outage * 2),
    discharge: Math.max(0, outage * 2 - 1),
    // The point of the product: production does not notice the outage.
    load: 1,
    outage,
  };
}
