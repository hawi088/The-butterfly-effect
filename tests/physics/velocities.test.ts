import { describe, expect, it } from 'vitest';
import { calculatePositions, calculateVelocities } from '@/physics/Kinematics';
import type { PendulumConfig, PendulumState } from '@/physics/types';

const CONFIG: PendulumConfig = {
  m1: 1.5,
  m2: 0.8,
  L1: 1.1,
  L2: 0.75,
  g: 9.81,
};

describe('Steps 3 & 5: calculateVelocities', () => {
  it('returns zero velocity for both masses when angular velocities are zero', () => {
    const velocities = calculateVelocities(
      { theta1: Math.PI / 3, theta2: -Math.PI / 4, omega1: 0, omega2: 0 },
      CONFIG,
    );

    expect(velocities.mass1).toEqual({ x: 0, y: 0 });
    expect(velocities.mass2).toEqual({ x: 0, y: 0 });
  });

  it('gives both masses the first rod velocity contribution when only rod 1 rotates', () => {
    const state: PendulumState = { theta1: 0, theta2: Math.PI / 2, omega1: 2.0, omega2: 0 };
    const velocities = calculateVelocities(state, CONFIG);

    expect(velocities.mass1.x).toBeCloseTo(CONFIG.L1 * 2.0, 12);
    expect(velocities.mass1.y).toBe(0);
    expect(velocities.mass2).toEqual(velocities.mass1);
  });

  it('gives only mass 2 velocity when only rod 2 rotates', () => {
    const state: PendulumState = { theta1: Math.PI / 4, theta2: 0, omega1: 0, omega2: -3.0 };
    const velocities = calculateVelocities(state, CONFIG);

    expect(velocities.mass1).toEqual({ x: 0, y: 0 });
    expect(velocities.mass2.x).toBeCloseTo(CONFIG.L2 * -3.0, 12);
    expect(velocities.mass2.y).toBe(0);
  });

  it('matches finite-difference position derivatives across diverse states (h = 1e-6 s)', () => {
    const h = 1e-6;
    const testStates: readonly PendulumState[] = [
      { theta1: Math.PI / 4, theta2: Math.PI / 6, omega1: 0.5, omega2: -0.2 },
      { theta1: -1.1, theta2: 2.3, omega1: -2.4, omega2: 3.1 },
      { theta1: 0.05, theta2: -0.05, omega1: 4.5, omega2: -4.5 },
      { theta1: Math.PI, theta2: -Math.PI / 2, omega1: 1.25, omega2: 0.75 },
    ];

    for (const state of testStates) {
      const analytical = calculateVelocities(state, CONFIG);
      const pNow = calculatePositions(state, CONFIG);
      const pNext = calculatePositions(
        {
          ...state,
          theta1: state.theta1 + state.omega1 * h,
          theta2: state.theta2 + state.omega2 * h,
        },
        CONFIG,
      );

      const fdVx1 = (pNext.mass1.x - pNow.mass1.x) / h;
      const fdVy1 = (pNext.mass1.y - pNow.mass1.y) / h;
      const fdVx2 = (pNext.mass2.x - pNow.mass2.x) / h;
      const fdVy2 = (pNext.mass2.y - pNow.mass2.y) / h;

      expect(analytical.mass1.x).toBeCloseTo(fdVx1, 4);
      expect(analytical.mass1.y).toBeCloseTo(fdVy1, 4);
      expect(analytical.mass2.x).toBeCloseTo(fdVx2, 4);
      expect(analytical.mass2.y).toBeCloseTo(fdVy2, 4);
    }
  });

  it('rejects non-finite angular velocities and invalid configurations', () => {
    expect(() =>
      calculateVelocities({ theta1: 0, theta2: 0, omega1: Number.NaN, omega2: 0 }, CONFIG),
    ).toThrow(RangeError);
    expect(() =>
      calculateVelocities(
        { theta1: 0, theta2: 0, omega1: 0, omega2: Number.NEGATIVE_INFINITY },
        CONFIG,
      ),
    ).toThrow(RangeError);
    expect(() =>
      calculateVelocities({ theta1: 0, theta2: 0, omega1: 1, omega2: 1 }, { ...CONFIG, L2: -1 }),
    ).toThrow(RangeError);
  });
});
