// Gesture physics after Apple's "Designing Fluid Interfaces" (WWDC 2018):
// momentum projection, rubber-banding, and a 1D spring described by damping
// ratio and response instead of mass/stiffness/damping. The spring always
// starts from its current value and keeps its velocity when retargeted, so
// any motion can be grabbed or redirected mid-flight.

/**
 * Where a flick at `velocity` (px/s) comes to rest, using UIScrollView's
 * exponential deceleration. 0.998 feels like a normal scroll; 0.99 is snappier.
 */
export const project = (velocity: number, decelerationRate = 0.998) =>
  ((velocity / 1000) * decelerationRate) / (1 - decelerationRate);

/**
 * Progressive resistance past a boundary: the further past the edge, the less
 * the content follows. `dimension` is the size of the viewport on that axis.
 */
export const rubberband = (overshoot: number, dimension: number, constant = 0.55) =>
  (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));

export type SpringOptions = {
  /** 1 is critically damped (no overshoot). Use ~0.8 only after a flick. */
  damping?: number;
  /** Seconds to (roughly) reach the target. Not a duration. */
  response?: number;
  /** Initial velocity in units per second. Omit to keep the current velocity. */
  velocity?: number;
};

/** Convert damping ratio + response into stiffness and damping coefficients (unit mass). */
export function springCoefficients(damping = 1, response = 0.4) {
  const stiffness = ((2 * Math.PI) / response) ** 2;
  const friction = (4 * Math.PI * damping) / response;
  return { stiffness, friction };
}

export type SpringState = { value: number; velocity: number };

/**
 * Advance a spring by `dt` seconds with semi-implicit Euler substeps.
 * Mutates and returns `state`.
 */
export function stepSpring(
  state: SpringState,
  target: number,
  coefficients: { stiffness: number; friction: number },
  dt: number,
  substeps = 4,
): SpringState {
  const h = dt / substeps;
  for (let i = 0; i < substeps; i++) {
    const force = -coefficients.stiffness * (state.value - target) - coefficients.friction * state.velocity;
    state.velocity += force * h;
    state.value += state.velocity * h;
  }
  return state;
}

/** At rest when both speed and distance fall under a pixel-ish threshold. */
export const isSettled = (state: SpringState, target: number, restSpeed = 2, restDelta = 0.25) =>
  Math.abs(state.velocity) < restSpeed && Math.abs(state.value - target) < restDelta;

export type FrameScheduler = {
  request: (cb: (now: number) => void) => number;
  cancel: (id: number) => void;
  now: () => number;
};

const browserScheduler: FrameScheduler = {
  request: (cb) => requestAnimationFrame(cb),
  cancel: (id) => cancelAnimationFrame(id),
  now: () => performance.now(),
};

const mediaReducedMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export type Spring = {
  readonly value: number;
  readonly velocity: number;
  readonly target: number;
  readonly animating: boolean;
  /** Track a value directly (a finger), cancelling any motion. */
  set(value: number): void;
  /** Animate toward `target` from wherever the spring is now. */
  to(target: number, options?: SpringOptions): void;
  stop(): void;
};

/**
 * A 1D spring driven by animation frames. `onUpdate` runs every frame with the
 * presentation value; write it straight to `style.transform`.
 */
export function createSpring(
  onUpdate: (value: number) => void,
  {
    scheduler = browserScheduler,
    reducedMotion = mediaReducedMotion,
    maxFrame = 1 / 30,
  }: {
    scheduler?: FrameScheduler;
    /** When true, `to()` jumps straight to the target. */
    reducedMotion?: () => boolean;
    /** Clamp long frames (tab switches) so the spring never explodes. */
    maxFrame?: number;
  } = {},
): Spring {
  const state: SpringState = { value: 0, velocity: 0 };
  let target = 0;
  let coefficients = springCoefficients();
  let frame = 0;
  let last = 0;

  const stop = () => {
    if (frame) scheduler.cancel(frame);
    frame = 0;
  };

  const step = (now: number) => {
    const dt = Math.min(Math.max(now - last, 0) / 1000, maxFrame);
    last = now;
    stepSpring(state, target, coefficients, dt);
    if (isSettled(state, target)) {
      state.value = target;
      state.velocity = 0;
      frame = 0;
      onUpdate(state.value);
      return;
    }
    onUpdate(state.value);
    frame = scheduler.request(step);
  };

  const set = (value: number) => {
    stop();
    state.value = value;
    state.velocity = 0;
    target = value;
    onUpdate(value);
  };

  return {
    get value() {
      return state.value;
    },
    get velocity() {
      return state.velocity;
    },
    get target() {
      return target;
    },
    get animating() {
      return frame !== 0;
    },
    set,
    to(next, { damping = 1, response = 0.4, velocity }: SpringOptions = {}) {
      if (reducedMotion()) return set(next);
      target = next;
      if (velocity !== undefined) state.velocity = velocity;
      coefficients = springCoefficients(damping, response);
      if (!frame) {
        last = scheduler.now();
        frame = scheduler.request(step);
      }
    },
    stop,
  };
}
