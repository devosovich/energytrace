import { CHART_WIDTH, GRID, SOLAR, STORAGE, timeAt, xOfTime } from './series';

describe('chart series', () => {
  it('reads each line at a time of day', () => {
    expect(STORAGE.yAt(0)).toBeCloseTo(110);
    expect(STORAGE.yAt(260)).toBeCloseTo(30);
    expect(STORAGE.yAt(CHART_WIDTH)).toBeCloseTo(120);
    expect(SOLAR.yAt(200)).toBeCloseTo(44, 0);
  });

  it('has no value where a line does not exist', () => {
    expect(SOLAR.yAt(20)).toBeUndefined();
    // The grid drops out after midday.
    expect(GRID.yAt(300)).toBeUndefined();
  });

  it('runs every line left to right', () => {
    for (const series of [SOLAR, STORAGE, GRID]) {
      expect(series.points.every((point, i) => i === 0 || point.x >= series.points[i - 1].x)).toBe(true);
    }
  });

  it('translates between the time axis and the clock', () => {
    expect(timeAt(0)).toBe('00:00');
    expect(timeAt(xOfTime(14, 32))).toBe('14:32');
    expect(timeAt(CHART_WIDTH + 50)).toBe('24:00');
  });
});
