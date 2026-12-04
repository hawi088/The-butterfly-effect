import { describe, expect, it } from 'vitest';
import { calculatePositions } from '@/physics/Kinematics';
import type { PendulumConfig, PendulumState } from '@/physics/types';

const BASE_CONFIG: PendulumConfig = {
  m1: 1,
  m2: 1,
  L1: 1.2,
  L2: 0.8,
  g: 9.81,
};

describe('Step 2: calculatePositions', () => {
  it('places both masses vertically downward below the pivot when both angles are zero', () => {
    const state: PendulumState = { theta1: 0, theta2: 0, omega1: 0, omega2: 0 };
    const positions = calculatePositions(state, BASE_CONFIG);

    expect(positions.mass1.x).toBe(0);
    expect(positions.mass1.y).toBeCloseTo(1.2, 12);
    expect(positions.mass2.x).toBe(0);
    expect(positions.mass2.y).toBeCloseTo(2.0, 12);
  });

  it('points the first rod horizontally right when theta1 = 90 degrees', () => {
    const state: PendulumState = { theta1: Math.PI / 2, theta2: 0, omega1: 0, omega2: 0 };
    const positions = calculatePositions(state, BASE_CONFIG);

    expect(positions.mass1.x).toBeCloseTo(1.2, 12);
    expect(positions.mass1.y).toBeCloseTo(0, 12);
    expect(positions.mass2.x).toBeCloseTo(1.2, 12);
    expect(positions.mass2.y).toBeCloseTo(0.8, 12);
  });

  it('includes both rod contributions in mass 2 position', () => {
    const state: PendulumState = {
      theta1: Math.PI / 4,
      theta2: Math.PI / 6,
      omega1: 0.5,
      omega2: -0.2,
    };
    const config: PendulumConfig = { m1: 1, m2: 1, L1: 1, L2: 1, g: 9.81 };
    const positions = calculatePositions(state, config);

    expect(positions.mass1.x).toBeCloseTo(Math.SQRT1_2, 12);
    expect(positions.mass1.y).toBeCloseTo(Math.SQRT1_2, 12);
    expect(positions.mass2.x).toBeCloseTo(Math.SQRT1_2 + 0.5, 12);
    expect(positions.mass2.y).toBeCloseTo(Math.SQRT1_2 + Math.sqrt(3) / 2, 12);
  });

  it('preserves exact rod lengths L1 and L2 across arbitrary angles', () => {
    const anglePairs: ReadonlyArray<readonly [number, number]> = [
      [0, 0],
      [Math.PI / 3, -Math.PI / 4],
      [Math.PI, Math.PI / 2],
      [-2.15, 1.47],
      [2.85, -1.92],
    ];

    for (const [theta1, theta2] of anglePairs) {
      const positions = calculatePositions({ theta1, theta2, omega1: 0, omega2: 0 }, BASE_CONFIG);

      const length1 = Math.hypot(positions.mass1.x, positions.mass1.y);
      const length2 = Math.hypot(
        positions.mass2.x - positions.mass1.x,
        positions.mass2.y - positions.mass1.y,
      );

      expect(length1).toBeCloseTo(BASE_CONFIG.L1, 12);
      expect(length2).toBeCloseTo(BASE_CONFIG.L2, 12);
    }
  });

  it('rejects invalid configurations and non-finite state values', () => {
    const validState: PendulumState = { theta1: 0.2, theta2: 0.4, omega1: 0, omega2: 0 };

    expect(() => calculatePositions(validState, { ...BASE_CONFIG, L1: 0 })).toThrow(RangeError);
    expect(() => calculatePositions(validState, { ...BASE_CONFIG, L1: -1 })).toThrow(RangeError);
    expect(() => calculatePositions(validState, { ...BASE_CONFIG, L2: 0 })).toThrow(RangeError);
    expect(() => calculatePositions(validState, { ...BASE_CONFIG, L2: -0.5 })).toThrow(RangeError);
    expect(() => calculatePositions(validState, { ...BASE_CONFIG, m1: 0 })).toThrow(RangeError);
    expect(() => calculatePositions(validState, { ...BASE_CONFIG, m2: -2 })).toThrow(RangeError);
    expect(() => calculatePositions(validState, { ...BASE_CONFIG, g: -9.81 })).toThrow(RangeError);
    expect(() => calculatePositions(validState, { ...BASE_CONFIG, L1: Number.NaN })).toThrow(
      RangeError,
    );
    expect(() =>
      calculatePositions({ ...validState, theta1: Number.POSITIVE_INFINITY }, BASE_CONFIG),
    ).toThrow(RangeError);
    expect(() => calculatePositions({ ...validState, theta2: Number.NaN }, BASE_CONFIG)).toThrow(
      RangeError,
    );
  });

  it('allows zero gravity configuration without error', () => {
    const positions = calculatePositions(
      { theta1: Math.PI / 2, theta2: Math.PI / 2, omega1: 0, omega2: 0 },
      { ...BASE_CONFIG, g: 0 },
    );
    expect(positions.mass2.x).toBeCloseTo(2.0, 12);
    expect(positions.mass2.y).toBeCloseTo(0, 12);
  });
});
