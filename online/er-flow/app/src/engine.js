// Emergency department as an event simulation. Times are in minutes.
// The study (Node) and the live demo (browser) both run this file.

export const DAY = 1440;
export const BEDS_PER_NURSE = 4;

/** Small seeded random generator (mulberry32), so every run can be repeated. */
export function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(shares, u) {
  let i = 0;
  while (i < shares.length - 1 && u >= shares[i]) u -= shares[i++];
  return i;
}

/** Treatment time from evenly spaced quantiles, with straight lines between them. */
export function fromQuantiles(q, u) {
  const x = Math.min(Math.max(u * q.length - 0.5, 0), q.length - 1);
  const i = Math.min(Math.floor(x), q.length - 2);
  return q[i] + (x - i) * (q[i + 1] - q[i]);
}

/**
 * Patients are drawn before any schedule is applied, so competing schedules
 * face exactly the same people at the same times.
 */
export function drawPatients({ perDay, days, hourShare, levelShare, care }, seed) {
  const rng = random(seed);
  const peak = Math.max(...hourShare);
  const patients = [];
  let t = 0;
  for (;;) {
    t -= Math.log(1 - rng()) / (perDay * peak / 60); // thinning of a constant-rate stream
    if (t >= days * DAY) return patients;
    if (rng() * peak >= hourShare[Math.floor((t % DAY) / 60)]) continue;
    const level = pick(levelShare, rng());
    patients.push({ arrive: t, level, care: care(level, rng()) });
  }
}

/** Nurses on duty in each hour, from how many shifts start at each hour. */
export function onDuty(starts, length = 8) {
  const nurses = new Array(24).fill(0);
  starts.forEach((n, h) => { for (let k = 0; k < length; k++) nurses[(h + k) % 24] += n; });
  return nurses;
}

class Heap {
  items = [];
  get size() { return this.items.length; }
  push(p) {
    const a = this.items;
    let i = a.push(p) - 1;
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (a[up].leave <= p.leave) break;
      a[i] = a[up]; i = up;
    }
    a[i] = p;
  }
  pop() {
    const a = this.items, top = a[0], last = a.pop();
    if (a.length) {
      let i = 0;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= a.length) break;
        if (c + 1 < a.length && a[c + 1].leave < a[c].leave) c++;
        if (a[c].leave >= last.leave) break;
        a[i] = a[c]; i = c;
      }
      a[i] = last;
    }
    return top;
  }
}

/**
 * One department, advanced step by step. The sickest waiting patient goes first;
 * equal urgency is served in order of arrival. When fewer nurses are on duty,
 * patients already in a bed stay and a nurse works overtime.
 */
export class Department {
  constructor(patients, beds, { levels = 5, bedsPerNurse = BEDS_PER_NURSE } = {}) {
    this.patients = patients;
    this.beds = beds; // 24 numbers, one per hour of the day
    this.bedsPerNurse = bedsPerNurse;
    this.queues = Array.from({ length: levels }, () => []);
    this.heads = new Array(levels).fill(0);
    this.busy = new Heap();
    this.now = 0;
    this.next = 0;
    this.overtime = 0; // nurse-minutes
    this.waitingTime = 0; // integral of queue length, for Little's law
  }

  get capacity() { return this.beds[Math.floor((this.now % DAY) / 60 + 1e-9) % 24]; }
  get waiting() { return this.queues.reduce((s, q, i) => s + q.length - this.heads[i], 0); }

  #advance(t) {
    const extra = Math.ceil(this.busy.size / this.bedsPerNurse) - Math.ceil(this.capacity / this.bedsPerNurse);
    if (extra > 0) this.overtime += extra * (t - this.now);
    this.waitingTime += this.waiting * (t - this.now);
    this.now = t;
  }

  #admit() {
    for (let level = 0; level < this.queues.length; level++) {
      const queue = this.queues[level];
      while (this.heads[level] < queue.length && this.busy.size < this.capacity) {
        const p = queue[this.heads[level]++];
        p.start = this.now;
        p.leave = this.now + p.care;
        this.busy.push(p);
      }
      if (this.heads[level] > 1000) { queue.splice(0, this.heads[level]); this.heads[level] = 0; }
    }
  }

  /** Process everything up to and including time `end`. */
  run(end) {
    for (;;) {
      const arrival = this.next < this.patients.length ? this.patients[this.next].arrive : Infinity;
      const leaving = this.busy.size ? this.busy.items[0].leave : Infinity;
      const hour = (Math.floor(this.now / 60 + 1e-9) + 1) * 60;
      const t = Math.min(arrival, leaving, hour);
      if (t > end) { this.#advance(end); return this; }
      this.#advance(t);
      if (t === leaving) this.busy.pop();
      else if (t === arrival) {
        const p = this.patients[this.next++];
        this.queues[p.level].push(p);
      }
      this.#admit();
    }
  }
}

/** Run one schedule on one set of patients and summarise everyone after the warm-up. */
export function simulate(patients, beds, { days, warmup = 7, levels = 5, bedsPerNurse = BEDS_PER_NURSE }) {
  const people = patients.map((p) => ({ ...p }));
  const dept = new Department(people, beds, { levels, bedsPerNurse });
  dept.run(warmup * DAY);
  const before = dept.overtime;
  dept.run(days * DAY);
  const overtimeHoursPerDay = (dept.overtime - before) / 60 / (days - warmup);
  const waits = [], byLevel = Array.from({ length: levels }, () => []), byHour = Array.from({ length: 24 }, () => []);
  let horizon = days;
  // keep going until everyone who arrived in time has been seen
  while (dept.waiting && horizon < days + 60) dept.run(++horizon * DAY);
  for (const p of people) {
    if (p.arrive < warmup * DAY) continue;
    const wait = (p.start ?? horizon * DAY) - p.arrive;
    waits.push(wait);
    byLevel[p.level].push(wait);
    byHour[Math.floor((p.arrive % DAY) / 60)].push(wait);
  }
  return { waits, byLevel, byHour, overtimeHoursPerDay };
}

export const mean = (x) => x.reduce((s, v) => s + v, 0) / x.length;

/** Expected beds in use at each hour if nobody ever had to wait (an M(t)/G/infinity queue). */
export function workload({ perDay, hourShare, levelShare, care }, step = 5) {
  const load = new Array(24).fill(0);
  const tails = levelShare.map((share, level) => {
    const draws = Array.from({ length: 400 }, (_, i) => care(level, (i + 0.5) / 400));
    return { share, draws };
  });
  for (let age = step / 2; age < 3 * DAY; age += step) {
    const still = tails.reduce((s, { share, draws }) =>
      s + share * draws.filter((d) => d > age).length / draws.length, 0);
    if (!still) break;
    for (let h = 0; h < 24; h++) {
      const then = (((h + 0.5) * 60 - age) % DAY + 3 * DAY) % DAY;
      load[h] += (perDay * hourShare[Math.floor(then / 60)] / 60) * still * step;
    }
  }
  return load;
}
