// Connects the CDC curves to the engine, and builds staff schedules.
import { BEDS_PER_NURSE, fromQuantiles, mean, onDuty, simulate, workload } from './engine.js';

export function department(curves, perDay) {
  return {
    perDay,
    hourShare: curves.arrival_share_by_hour,
    levelShare: curves.level_share,
    care: (level, u) => fromQuantiles(curves.care_minutes_quantiles[level], u),
  };
}

export const shifts = (pairs) => {
  const starts = new Array(24).fill(0);
  for (const [hour, nurses] of pairs) starts[hour] += nurses;
  return starts;
};

export const bedsFor = (starts) => onDuty(starts).map((n) => n * BEDS_PER_NURSE);

/** Improve a schedule by moving one shift at a time, until no move helps. */
export function improve(starts, hours, score) {
  let best = [...starts], bestScore = score(best);
  for (let moved = true; moved;) {
    moved = false;
    for (const from of hours) for (const to of hours) {
      if (from === to || !best[from]) continue;
      const next = [...best]; next[from]--; next[to]++;
      const s = score(next);
      if (s < bestScore - 1e-9) { best = next; bestScore = s; moved = true; }
    }
  }
  return best;
}

/** Place shifts so nurses on duty follow the shape of a 24-hour curve. */
export function follow(curve, start) {
  const total = start.reduce((a, b) => a + b, 0) * 8, sum = curve.reduce((a, b) => a + b, 0);
  const target = curve.map((v) => (v / sum) * total);
  const hours = [...Array(24).keys()];
  return improve(start, hours, (s) => onDuty(s).reduce((e, n, h) => e + (n - target[h]) ** 2, 0));
}

/** Mean wait over several patient sets, with paid hours above the budget heavily penalised. */
export function meanWait(starts, samples, options, spareHours = Infinity) {
  const runs = samples.map((p) => simulate(p, bedsFor(starts), options));
  const over = mean(runs.map((r) => r.overtimeHoursPerDay)) - spareHours;
  return mean(runs.map((r) => mean(r.waits))) + (over > 0 ? 1000 * over : 0);
}

export { workload };
