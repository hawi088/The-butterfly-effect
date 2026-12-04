import { describe, expect, it } from 'vitest';
import {
  DEFAULT_INITIAL_STATE,
  DEFAULT_PENDULUM_PARAMETERS,
  PENDULUM_PARAMETER_BOUNDS,
  type PendulumParameters,
  type PendulumState,
} from '@/physics';

describe('Physics domain contracts', () => {
  it('defines valid positive physical defaults in SI units', () => {
    const params: PendulumParameters = DEFAULT_PENDULUM_PARAMETERS;
    expect(params.m1).toBeGreaterThan(0);
    expect(params.m2).toBeGreaterThan(0);
    expect(params.L1).toBeGreaterThan(0);
    expect(params.L2).toBeGreaterThan(0);
    expect(params.g).toBeCloseTo(9.81);
    expect(params.damping1).toBe(0);
    expect(params.damping2).toBe(0);
  });

  it('keeps default parameters within declared UI bounds', () => {
    const keys = Object.keys(PENDULUM_PARAMETER_BOUNDS) as Array<keyof PendulumParameters>;
    for (const key of keys) {
      const value = DEFAULT_PENDULUM_PARAMETERS[key];
      const bounds = PENDULUM_PARAMETER_BOUNDS[key];
      expect(value).toBeGreaterThanOrEqual(bounds.min);
      expect(value).toBeLessThanOrEqual(bounds.max);
    }
  });

  it('defines the default 4D state vector [theta1, theta2, omega1, omega2]', () => {
    const state: PendulumState = DEFAULT_INITIAL_STATE;
    expect(state.theta1).toBeCloseTo(Math.PI / 2);
    expect(state.theta2).toBeCloseTo(Math.PI / 2);
    expect(state.omega1).toBe(0);
    expect(state.omega2).toBe(0);
  });
});
