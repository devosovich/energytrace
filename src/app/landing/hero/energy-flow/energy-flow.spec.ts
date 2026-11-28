import { Route, layoutScene } from './geometry';
import { CYCLE_SECONDS, flowsAt } from './story';

describe('flowsAt', () => {
  const moments = Array.from({ length: CYCLE_SECONDS * 10 }, (_, i) => i / 10);

  it('never lets production lose power', () => {
    expect(moments.every((t) => flowsAt(t).load === 1)).toBe(true);
  });

  it('charges the storage by day and discharges it while the grid is out', () => {
    expect(flowsAt(5)).toMatchObject({ grid: 0.55, charge: 1, discharge: 0, outage: 0 });
    expect(flowsAt(15)).toMatchObject({ grid: 0, charge: 0, discharge: 1, outage: 1 });
  });

  it('never charges and discharges at once', () => {
    expect(moments.every((t) => flowsAt(t).charge === 0 || flowsAt(t).discharge === 0)).toBe(true);
  });

  it('loops', () => {
    expect(flowsAt(5 + CYCLE_SECONDS)).toEqual(flowsAt(5));
  });
});

describe('layoutScene', () => {
  const intro = { left: 80, top: 96, right: 612, bottom: 760 };
  const monitor = { left: 668, top: 188, right: 1200, bottom: 668 };

  it('plugs every route into the monitor', () => {
    const scene = layoutScene(1280, intro, monitor, 816);

    expect(scene.stacked).toBe(false);
    expect(scene.solar.at(1).y).toBeCloseTo(monitor.top);
    expect(scene.grid.at(1).x).toBeCloseTo(monitor.right);
    expect(scene.storage.at(0).x).toBeCloseTo(monitor.right);
    expect(scene.load.at(0).y).toBeCloseTo(monitor.bottom);
  });

  it('puts the grid label on the grid bundle, clear of the monitor and the screen edge', () => {
    for (const width of [1348, 1425, 1990]) {
      const scene = layoutScene(width, intro, monitor, 816);
      const { x, y } = scene.labels.grid;
      const onRoute = scene.grid.at(0.5);

      expect([x, y]).toEqual([onRoute.x, onRoute.y]);
      expect(x - 38).toBeGreaterThan(monitor.right);
      expect(x + 38).toBeLessThan(width);
    }
  });

  it('switches to the stacked layout when the monitor sits under the text', () => {
    const below = { left: 20, top: 816, right: 355, bottom: 1300 };

    expect(layoutScene(375, { ...intro, left: 20, right: 355 }, below, 1356).stacked).toBe(true);
  });
});

describe('Route', () => {
  const straight = new Route([[{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 200, y: 0 }, { x: 300, y: 0 }]]);

  it('is addressed by the fraction of its length', () => {
    expect(straight.length).toBeCloseTo(300);
    expect(straight.at(0.5).x).toBeCloseTo(150);
  });

  it('fans strands out in the middle and gathers them at the ends', () => {
    expect(straight.at(0.5, 20).y).toBeCloseTo(20);
    expect(Math.abs(straight.at(0, 20).y)).toBeLessThan(3);
  });
});
