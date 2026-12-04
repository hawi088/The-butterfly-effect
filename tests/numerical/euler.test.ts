import { describe, expect, it, vi } from 'vitest';
import { eulerIntegrator, eulerStep } from '@/numerical/Euler';
import * as StateDerivativeModule from '@/numerical/StateDerivative';
import type { PendulumConfig, PendulumState } from '@/physics';

const CONFIG: PendulumConfig = {
  m1: 1.0,
  m2: 1.0,
  L1: 1.0,
  L2: 1.0,
  g: 9.81,
};

describe('Milestones 2 & 3: Forward Euler integration', () => {
  it('reproduces exact position for constant-velocity ODE dx/dt = v', () => {
    const x0 = 2.5;
    const v = -1.75;
    const dt = 0.01;
    const steps = 100;

    let state: readonly number[] = [x0];
    let t = 0;
    for (let i = 0; i < steps; i++) {
      state = eulerIntegrator.step(state, t, dt, () => [v]);
      t += dt;
    }

    const exactX = x0 + v * (steps * dt);
    expect(state[0]).toBeCloseTo(exactX, 12);
  });

  it('matches Euler mathematical behavior for constant-acceleration ODE dv/dt = a, dx/dt = v', () => {
    const x0 = 1.0;
    const v0 = 2.0;
    const a = 3.0;
    const dt = 0.05;
    const steps = 20; // t = 1.0 s

    let state: readonly number[] = [x0, v0];
    let t = 0;
    for (let i = 0; i < steps; i++) {
      state = eulerIntegrator.step(state, t, dt, (_time, current) => {
        const v = current[1] ?? 0;
        return [v, a];
      });
      t += dt;
    }

    const totalTime = steps * dt;
    const exactV = v0 + a * totalTime;
    const exactX = x0 + v0 * totalTime + 0.5 * a * totalTime ** 2;

    // Velocity has linear derivative -> exact up to floating-point rounding.
    expect(state[1]).toBeCloseTo(exactV, 12);
    // Position lags exact solution by (a * dt * T) / 2 for Forward Euler.
    const expectedEulerLag = 0.5 * a * dt * totalTime;
    expect(exactX - (state[0] ?? 0)).toBeCloseTo(expectedEulerLag, 12);
  });

  it('updates all four pendulum state variables without mutating the original state', () => {
    const initial: PendulumState = {
      theta1: Math.PI / 6,
      theta2: -Math.PI / 4,
      omega1: 2.0,
      omega2: -1.5,
    };
    const snapshotCopy = { ...initial };
    const dt = 0.01;

    const derivativeSpy = vi.spyOn(StateDerivativeModule, 'calculateStateDerivative');
    const next = eulerStep(initial, dt, CONFIG);

    expect(derivativeSpy).toHaveBeenCalledTimes(1);
    derivativeSpy.mockRestore();

    expect(initial).toEqual(snapshotCopy);
    expect(next).not.toBe(initial);
    expect(next.theta1).toBeCloseTo(initial.theta1 + dt * initial.omega1, 12);
    expect(next.theta2).toBeCloseTo(initial.theta2 + dt * initial.omega2, 12);
    expect(next.omega1).not.toBe(initial.omega1);
    expect(next.omega2).not.toBe(initial.omega2);
  });

  it('rejects zero, negative, and non-finite timesteps', () => {
    const state: PendulumState = { theta1: 0.5, theta2: 0.5, omega1: 0, omega2: 0 };

    expect(() => eulerStep(state, 0, CONFIG)).toThrow(RangeError);
    expect(() => eulerStep(state, -0.01, CONFIG)).toThrow(RangeError);
    expect(() => eulerStep(state, Number.NaN, CONFIG)).toThrow(RangeError);
    expect(() => eulerStep(state, Number.POSITIVE_INFINITY, CONFIG)).toThrow(RangeError);
  });
});
