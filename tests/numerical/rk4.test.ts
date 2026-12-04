import { describe, expect, it, vi } from 'vitest';
import { eulerIntegrator } from '@/numerical/Euler';
import { rk4Integrator, rk4Step } from '@/numerical/RK4';
import * as StateDerivativeModule from '@/numerical/StateDerivative';
import { addScaledState } from '@/numerical/StateOperations';
import type { PendulumConfig, PendulumState, StateDerivative } from '@/physics';

const CONFIG: PendulumConfig = {
  m1: 1.0,
  m2: 1.0,
  L1: 1.0,
  L2: 1.0,
  g: 9.81,
};

describe('Milestones 4 & 5: RK4 integration', () => {
  it('constructs scaled intermediate states without mutating input state', () => {
    const state: PendulumState = { theta1: 1.0, theta2: -0.5, omega1: 0.4, omega2: 0.8 };
    const deriv: StateDerivative = { dTheta1: 0.4, dTheta2: 0.8, dOmega1: -2.0, dOmega2: 3.0 };

    const scaled = addScaledState(state, deriv, 0.5);

    expect(state).toEqual({ theta1: 1.0, theta2: -0.5, omega1: 0.4, omega2: 0.8 });
    expect(scaled.theta1).toBeCloseTo(1.2, 14);
    expect(scaled.theta2).toBeCloseTo(-0.1, 14);
    expect(scaled.omega1).toBeCloseTo(-0.6, 14);
    expect(scaled.omega2).toBeCloseTo(2.3, 14);
  });

  it('evaluates all four RK4 stages at the expected intermediate points and weights', () => {
    const y0 = 1.0;
    const dt = 0.5;
    const sampledPoints: Array<{ time: number; y: number }> = [];

    const next = rk4Integrator.step([y0], 0, dt, (time, state) => {
      const y = state[0] ?? 0;
      sampledPoints.push({ time, y });
      return [time + y];
    });

    // For dy/dt = t + y starting at (t=0, y=1), dt = 0.5:
    // k1 = 1
    // k2 = 0.25 + (1 + 0.25*1) = 1.5
    // k3 = 0.25 + (1 + 0.25*1.5) = 1.625
    // k4 = 0.5 + (1 + 0.5*1.625) = 2.3125
    expect(sampledPoints).toEqual([
      { time: 0, y: 1.0 },
      { time: 0.25, y: 1.25 },
      { time: 0.25, y: 1.375 },
      { time: 0.5, y: 1.8125 },
    ]);

    const expected = 1 + (dt / 6) * (1 + 2 * 1.5 + 2 * 1.625 + 2.3125);
    expect(next[0]).toBeCloseTo(expected, 14);
  });

  it('solves dy/dt = y, y(0) = 1 at t = 1 far more accurately than Euler', () => {
    const dt = 0.05;
    const steps = 20; // t = 1.0 s
    const exact = Math.E;

    let eulerState: readonly number[] = [1];
    let rk4State: readonly number[] = [1];
    let t = 0;

    for (let i = 0; i < steps; i++) {
      eulerState = eulerIntegrator.step(eulerState, t, dt, (_time, s) => [s[0] ?? 0]);
      rk4State = rk4Integrator.step(rk4State, t, dt, (_time, s) => [s[0] ?? 0]);
      t += dt;
    }

    const eulerError = Math.abs((eulerState[0] ?? 0) - exact);
    const rk4Error = Math.abs((rk4State[0] ?? 0) - exact);

    expect(rk4Error).toBeLessThan(2e-7);
    expect(rk4Error).toBeLessThan(eulerError * 1e-5);
  });

  it('updates all four pendulum state variables across four stages without mutating input', () => {
    const initial: PendulumState = {
      theta1: Math.PI / 4,
      theta2: Math.PI / 6,
      omega1: 0.5,
      omega2: -0.2,
    };
    const snapshotCopy = { ...initial };

    const derivativeSpy = vi.spyOn(StateDerivativeModule, 'calculateStateDerivative');
    const next = rk4Step(initial, 0.005, CONFIG);

    expect(derivativeSpy).toHaveBeenCalledTimes(4);
    derivativeSpy.mockRestore();

    expect(initial).toEqual(snapshotCopy);
    expect(next).not.toBe(initial);
    expect(next.theta1).not.toBe(initial.theta1);
    expect(next.theta2).not.toBe(initial.theta2);
    expect(next.omega1).not.toBe(initial.omega1);
    expect(next.omega2).not.toBe(initial.omega2);
  });

  it('rejects invalid timesteps for RK4', () => {
    const state: PendulumState = { theta1: 0.5, theta2: 0.5, omega1: 0, omega2: 0 };

    expect(() => rk4Step(state, 0, CONFIG)).toThrow(RangeError);
    expect(() => rk4Step(state, -0.001, CONFIG)).toThrow(RangeError);
    expect(() => rk4Step(state, Number.NaN, CONFIG)).toThrow(RangeError);
    expect(() => rk4Step(state, Number.POSITIVE_INFINITY, CONFIG)).toThrow(RangeError);
  });
});
