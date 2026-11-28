import { describe, expect, it } from "vitest";
import {
  createSpring,
  isSettled,
  project,
  rubberband,
  springCoefficients,
  stepSpring,
  type FrameScheduler,
} from "@/registry/dxbh-ui/lib/spring";

/** A manual frame clock: each `tick()` runs one 60fps frame. */
function fakeScheduler() {
  let now = 0;
  let next: ((t: number) => void) | null = null;
  let id = 0;
  const scheduler: FrameScheduler = {
    request: (cb) => {
      next = cb;
      return ++id;
    },
    cancel: () => {
      next = null;
    },
    now: () => now,
  };
  return {
    scheduler,
    get pending() {
      return next !== null;
    },
    tick(frames = 1, frameMs = 1000 / 60) {
      for (let i = 0; i < frames && next; i++) {
        now += frameMs;
        const cb = next;
        next = null;
        cb(now);
      }
    },
  };
}

const noReduce = () => false;

describe("project()", () => {
  it("is zero with no velocity", () => {
    expect(project(0)).toBe(0);
  });
  it("matches UIScrollView's deceleration at 0.998", () => {
    // (1000/1000) * 0.998 / 0.002 = 499
    expect(project(1000)).toBeCloseTo(499, 6);
  });
  it("is symmetric and linear in velocity", () => {
    expect(project(-1000)).toBeCloseTo(-499, 6);
    expect(project(2000)).toBeCloseTo(2 * project(1000), 6);
  });
  it("travels less with a snappier rate", () => {
    expect(Math.abs(project(1000, 0.99))).toBeLessThan(Math.abs(project(1000)));
  });
});

describe("rubberband()", () => {
  it("is zero at the boundary", () => {
    expect(rubberband(0, 400)).toBe(0);
  });
  it("resists: always moves less than the overshoot", () => {
    for (const overshoot of [10, 100, 400, 2000]) {
      expect(rubberband(overshoot, 400)).toBeLessThan(overshoot);
    }
  });
  it("approaches but never exceeds the dimension", () => {
    expect(rubberband(1e9, 400)).toBeLessThan(400);
    expect(rubberband(1e9, 400)).toBeGreaterThan(399);
  });
  it("matches Apple's formula for a known value", () => {
    // (100 * 400 * 0.55) / (400 + 0.55 * 100) = 22000 / 455
    expect(rubberband(100, 400)).toBeCloseTo(22000 / 455, 6);
  });
  it("keeps the sign of the overshoot", () => {
    expect(rubberband(-100, 400)).toBeCloseTo(-rubberband(100, 400), 6);
  });
});

describe("stepSpring()", () => {
  it("critically damped never overshoots", () => {
    const k = springCoefficients(1, 0.4);
    const s = { value: 0, velocity: 0 };
    let max = 0;
    for (let i = 0; i < 600; i++) {
      stepSpring(s, 100, k, 1 / 60);
      max = Math.max(max, s.value);
    }
    expect(max).toBeLessThanOrEqual(100 + 1e-6);
    expect(s.value).toBeCloseTo(100, 3);
  });
  it("under-damped overshoots", () => {
    const k = springCoefficients(0.5, 0.4);
    const s = { value: 0, velocity: 0 };
    let max = 0;
    for (let i = 0; i < 120; i++) {
      stepSpring(s, 100, k, 1 / 60);
      max = Math.max(max, s.value);
    }
    expect(max).toBeGreaterThan(100);
  });
  it("lower response settles sooner", () => {
    const framesToSettle = (response: number) => {
      const k = springCoefficients(1, response);
      const s = { value: 0, velocity: 0 };
      let frames = 0;
      while (!isSettled(s, 100) && frames < 10_000) {
        stepSpring(s, 100, k, 1 / 60);
        frames++;
      }
      return frames;
    };
    expect(framesToSettle(0.3)).toBeLessThan(framesToSettle(0.5));
  });
});

describe("createSpring()", () => {
  it("settles exactly on the target and stops requesting frames", () => {
    const clock = fakeScheduler();
    const values: number[] = [];
    const spring = createSpring((v) => values.push(v), { scheduler: clock.scheduler, reducedMotion: noReduce });
    spring.to(200);
    clock.tick(600);
    expect(clock.pending).toBe(false);
    expect(spring.animating).toBe(false);
    expect(spring.value).toBe(200);
    expect(spring.velocity).toBe(0);
    expect(values.at(-1)).toBe(200);
  });

  it("critically damped (default) has no overshoot", () => {
    const clock = fakeScheduler();
    const values: number[] = [];
    const spring = createSpring((v) => values.push(v), { scheduler: clock.scheduler, reducedMotion: noReduce });
    spring.to(100);
    clock.tick(600);
    expect(Math.max(...values)).toBeLessThanOrEqual(100);
  });

  it("keeps its velocity when retargeted mid-flight", () => {
    const clock = fakeScheduler();
    const spring = createSpring(() => {}, { scheduler: clock.scheduler, reducedMotion: noReduce });
    spring.to(100);
    clock.tick(6);
    const before = { value: spring.value, velocity: spring.velocity };
    expect(before.velocity).toBeGreaterThan(0);

    spring.to(0); // reverse without passing a velocity
    expect(spring.velocity).toBe(before.velocity);
    expect(spring.value).toBe(before.value);

    // Momentum carries it further along before it turns around: no brick wall.
    clock.tick(1);
    expect(spring.value).toBeGreaterThan(before.value);
    clock.tick(600);
    expect(spring.value).toBe(0);
  });

  it("uses an explicit release velocity (gesture handoff)", () => {
    const clock = fakeScheduler();
    const spring = createSpring(() => {}, { scheduler: clock.scheduler, reducedMotion: noReduce });
    spring.set(0);
    spring.to(0, { velocity: 2000 });
    clock.tick(1);
    expect(spring.value).toBeGreaterThan(0);
  });

  it("set() tracks a finger and cancels motion", () => {
    const clock = fakeScheduler();
    const spring = createSpring(() => {}, { scheduler: clock.scheduler, reducedMotion: noReduce });
    spring.to(100);
    clock.tick(3);
    spring.set(42);
    expect(clock.pending).toBe(false);
    expect(spring.value).toBe(42);
    expect(spring.velocity).toBe(0);
  });

  it("jumps straight to the target under reduced motion", () => {
    const clock = fakeScheduler();
    const spring = createSpring(() => {}, { scheduler: clock.scheduler, reducedMotion: () => true });
    spring.to(300, { velocity: 5000 });
    expect(clock.pending).toBe(false);
    expect(spring.value).toBe(300);
  });

  it("survives a long frame without exploding", () => {
    const clock = fakeScheduler();
    const spring = createSpring(() => {}, { scheduler: clock.scheduler, reducedMotion: noReduce });
    spring.to(100, { response: 0.05 });
    // A 5s frame (a backgrounded tab) is clamped to 1/30s.
    clock.tick(1, 5000);
    expect(Number.isFinite(spring.value)).toBe(true);
    expect(Math.abs(spring.value)).toBeLessThan(1000);
  });
});
