import { describe, expect, it } from 'vitest';
import {
  calculateKineticEnergy,
  calculateMechanicalEnergy,
  calculatePotentialEnergy,
  calculateTotalEnergy,
} from '@/physics/Energy';
import { calculatePositions } from '@/physics/Kinematics';
import type { PendulumConfig, PendulumState } from '@/physics/types';

const DEFAULT_CONFIG: PendulumConfig = {
  m1: 1,
  m2: 1,
  L1: 1,
  L2: 1,
  g: 9.81,
};

describe('Chunk 3A: Mechanical energy calculations', () => {
  it('returns zero kinetic energy when both masses are stationary at the bottom', () => {
    const state: PendulumState = { theta1: 0, theta2: 0, omega1: 0, omega2: 0 };
    expect(calculateKineticEnergy(state, DEFAULT_CONFIG)).toBe(0);
  });

  it('achieves minimum potential energy when both angles are zero', () => {
    const bottomState: PendulumState = { theta1: 0, theta2: 0, omega1: 0, omega2: 0 };
    const bottomPotential = calculatePotentialEnergy(bottomState, DEFAULT_CONFIG);

    const otherStates: readonly PendulumState[] = [
      { theta1: 0.1, theta2: 0, omega1: 0, omega2: 0 },
      { theta1: 0, theta2: -0.25, omega1: 0, omega2: 0 },
      { theta1: Math.PI / 2, theta2: Math.PI / 2, omega1: 0, omega2: 0 },
      { theta1: Math.PI, theta2: Math.PI, omega1: 0, omega2: 0 },
    ];

    expect(bottomPotential).toBeCloseTo(
      -(DEFAULT_CONFIG.m1 + DEFAULT_CONFIG.m2) * DEFAULT_CONFIG.g * DEFAULT_CONFIG.L1 -
        DEFAULT_CONFIG.m2 * DEFAULT_CONFIG.g * DEFAULT_CONFIG.L2,
      12,
    );

    for (const state of otherStates) {
      expect(calculatePotentialEnergy(state, DEFAULT_CONFIG)).toBeGreaterThan(bottomPotential);
    }
  });

  it('matches -m1*g*y1 - m2*g*y2 from Cartesian positions', () => {
    const config: PendulumConfig = { m1: 1.4, m2: 0.9, L1: 1.3, L2: 0.7, g: 9.81 };
    const state: PendulumState = { theta1: 0.85, theta2: -1.12, omega1: 1.2, omega2: -0.6 };

    const positions = calculatePositions(state, config);
    const expectedV =
      -config.m1 * config.g * positions.mass1.y - config.m2 * config.g * positions.mass2.y;

    expect(calculatePotentialEnergy(state, config)).toBeCloseTo(expectedV, 12);
  });

  it('produces strictly positive kinetic energy for nonzero angular velocity and scales quadratically', () => {
    const state: PendulumState = { theta1: 0.4, theta2: -0.7, omega1: 1.5, omega2: -0.8 };
    const doubledState: PendulumState = {
      ...state,
      omega1: state.omega1 * 2,
      omega2: state.omega2 * 2,
    };

    const t1 = calculateKineticEnergy(state, DEFAULT_CONFIG);
    const t2 = calculateKineticEnergy(doubledState, DEFAULT_CONFIG);

    expect(t1).toBeGreaterThan(0);
    expect(t2).toBeGreaterThan(t1);
    expect(t2).toBeCloseTo(4 * t1, 12);
  });

  it('computes total energy equal to kinetic + potential energy', () => {
    const state: PendulumState = { theta1: 1.1, theta2: 2.2, omega1: -1.7, omega2: 2.3 };
    const kinetic = calculateKineticEnergy(state, DEFAULT_CONFIG);
    const potential = calculatePotentialEnergy(state, DEFAULT_CONFIG);
    const total = calculateTotalEnergy(state, DEFAULT_CONFIG);
    const breakdown = calculateMechanicalEnergy(state, DEFAULT_CONFIG);

    expect(total).toBeCloseTo(kinetic + potential, 12);
    expect(breakdown.kinetic).toBe(kinetic);
    expect(breakdown.potential).toBe(potential);
    expect(breakdown.total).toBe(total);
  });

  it('matches hand-calculated Example 1 (horizontal rod 1, vertical rod 2, omega1 = 3)', () => {
    const config: PendulumConfig = { m1: 2, m2: 1, L1: 1, L2: 1, g: 10 };
    const state: PendulumState = { theta1: Math.PI / 2, theta2: 0, omega1: 3, omega2: 0 };

    // Hand calculation:
    // v1 = (0, -3), v2 = (0, -3) => T = 0.5*2*9 + 0.5*1*9 = 13.5 J
    // V = -(2+1)*10*1*cos(pi/2) - 1*10*1*cos(0) = -10 J
    // E = 13.5 - 10 = 3.5 J
    expect(calculateKineticEnergy(state, config)).toBeCloseTo(13.5, 12);
    expect(calculatePotentialEnergy(state, config)).toBeCloseTo(-10, 12);
    expect(calculateTotalEnergy(state, config)).toBeCloseTo(3.5, 12);
  });

  it('matches hand-calculated Example 2 (vertical rod 1, horizontal rod 2, nonzero omegas)', () => {
    const config: PendulumConfig = { m1: 1, m2: 2, L1: 1.5, L2: 0.5, g: 9.81 };
    const state: PendulumState = { theta1: 0, theta2: Math.PI / 2, omega1: 2, omega2: -4 };

    // Hand calculation:
    // v1 = (3, 0) => v1^2 = 9; v2 = (3, 2) => v2^2 = 13
    // T = 0.5*1*9 + 0.5*2*13 = 4.5 + 13 = 17.5 J
    // V = -(1+2)*9.81*1.5*1 - 2*9.81*0.5*0 = -44.145 J
    // E = 17.5 - 44.145 = -26.645 J
    expect(calculateKineticEnergy(state, config)).toBeCloseTo(17.5, 12);
    expect(calculatePotentialEnergy(state, config)).toBeCloseTo(-44.145, 12);
    expect(calculateTotalEnergy(state, config)).toBeCloseTo(-26.645, 12);
  });

  it('rejects invalid state and configuration inputs', () => {
    const validState: PendulumState = { theta1: 0, theta2: 0, omega1: 0, omega2: 0 };

    expect(() => calculateKineticEnergy(validState, { ...DEFAULT_CONFIG, m1: 0 })).toThrow(
      RangeError,
    );
    expect(() => calculatePotentialEnergy(validState, { ...DEFAULT_CONFIG, g: -1 })).toThrow(
      RangeError,
    );
    expect(() =>
      calculateTotalEnergy({ ...validState, omega2: Number.NaN }, DEFAULT_CONFIG),
    ).toThrow(RangeError);
  });
});
