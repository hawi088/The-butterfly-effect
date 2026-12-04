import { describe, expect, it } from 'vitest';
import {
  calculateAccelerations,
  calculateStateDerivative,
  computeForceVector,
  computeMassMatrix,
  solveLinearSystem2x2,
} from '@/physics/EquationsOfMotion';
import type { PendulumConfig, PendulumState } from '@/physics/types';

const BASE_CONFIG: PendulumConfig = {
  m1: 2.0,
  m2: 1.5,
  L1: 1.2,
  L2: 0.8,
  g: 9.81,
};

describe('Chunk 3C: Equations of motion and angular accelerations', () => {
  it('computes exact mass matrix and force vector entries with correct signs', () => {
    const state: PendulumState = {
      theta1: Math.PI / 3,
      theta2: -Math.PI / 4,
      omega1: 1.5,
      omega2: -2.2,
    };
    const delta = state.theta1 - state.theta2;

    const M = computeMassMatrix(state, BASE_CONFIG);
    const f = computeForceVector(state, BASE_CONFIG);

    const expectedM11 = (BASE_CONFIG.m1 + BASE_CONFIG.m2) * BASE_CONFIG.L1 ** 2;
    const expectedM12 = BASE_CONFIG.m2 * BASE_CONFIG.L1 * BASE_CONFIG.L2 * Math.cos(delta);
    const expectedM22 = BASE_CONFIG.m2 * BASE_CONFIG.L2 ** 2;

    expect(M[0][0]).toBeCloseTo(expectedM11, 12);
    expect(M[0][1]).toBeCloseTo(expectedM12, 12);
    expect(M[1][0]).toBeCloseTo(expectedM12, 12);
    expect(M[1][1]).toBeCloseTo(expectedM22, 12);

    const expectedF1 =
      -BASE_CONFIG.m2 * BASE_CONFIG.L1 * BASE_CONFIG.L2 * Math.sin(delta) * state.omega2 ** 2 -
      (BASE_CONFIG.m1 + BASE_CONFIG.m2) * BASE_CONFIG.g * BASE_CONFIG.L1 * Math.sin(state.theta1);
    const expectedF2 =
      BASE_CONFIG.m2 * BASE_CONFIG.L1 * BASE_CONFIG.L2 * Math.sin(delta) * state.omega1 ** 2 -
      BASE_CONFIG.m2 * BASE_CONFIG.g * BASE_CONFIG.L2 * Math.sin(state.theta2);

    expect(f[0]).toBeCloseTo(expectedF1, 12);
    expect(f[1]).toBeCloseTo(expectedF2, 12);
  });

  it('produces a strictly symmetric mass matrix M12 === M21', () => {
    const angles: readonly number[] = [-Math.PI, -1.7, -0.3, 0, 0.5, Math.PI / 2, 2.4, Math.PI];

    for (const theta1 of angles) {
      for (const theta2 of angles) {
        const M = computeMassMatrix({ theta1, theta2, omega1: 0, omega2: 0 }, BASE_CONFIG);
        expect(M[0][1]).toBe(M[1][0]);
      }
    }
  });

  it('maintains a strictly positive determinant across all relative angles', () => {
    const steps = 36;
    for (let i = 0; i <= steps; i++) {
      const delta = -Math.PI + (2 * Math.PI * i) / steps;
      const M = computeMassMatrix({ theta1: delta, theta2: 0, omega1: 0, omega2: 0 }, BASE_CONFIG);
      const det = M[0][0] * M[1][1] - M[0][1] * M[1][0];
      const theoreticalDet =
        BASE_CONFIG.m2 *
        BASE_CONFIG.L1 ** 2 *
        BASE_CONFIG.L2 ** 2 *
        (BASE_CONFIG.m1 + BASE_CONFIG.m2 * Math.sin(delta) ** 2);

      expect(det).toBeGreaterThan(0);
      expect(det).toBeCloseTo(theoreticalDet, 12);
    }
  });

  it('returns zero acceleration at static downward and upright equilibria', () => {
    const equilibria: readonly PendulumState[] = [
      { theta1: 0, theta2: 0, omega1: 0, omega2: 0 },
      { theta1: Math.PI, theta2: 0, omega1: 0, omega2: 0 },
      { theta1: 0, theta2: Math.PI, omega1: 0, omega2: 0 },
      { theta1: Math.PI, theta2: Math.PI, omega1: 0, omega2: 0 },
    ];

    for (const state of equilibria) {
      const acc = calculateAccelerations(state, BASE_CONFIG);
      expect(acc.alpha1).toBeCloseTo(0, 12);
      expect(acc.alpha2).toBeCloseTo(0, 12);
    }
  });

  it('respects reflection symmetry and mass-scaling invariance', () => {
    const state: PendulumState = {
      theta1: 0.72,
      theta2: -1.15,
      omega1: 1.8,
      omega2: -0.9,
    };
    const reflectedState: PendulumState = {
      theta1: -state.theta1,
      theta2: -state.theta2,
      omega1: -state.omega1,
      omega2: -state.omega2,
    };

    const acc = calculateAccelerations(state, BASE_CONFIG);
    const reflectedAcc = calculateAccelerations(reflectedState, BASE_CONFIG);

    expect(reflectedAcc.alpha1).toBeCloseTo(-acc.alpha1, 12);
    expect(reflectedAcc.alpha2).toBeCloseTo(-acc.alpha2, 12);

    // Uniformly scaling both masses leaves gravitational + inertial accelerations unchanged.
    const scaledConfig: PendulumConfig = {
      ...BASE_CONFIG,
      m1: BASE_CONFIG.m1 * 5,
      m2: BASE_CONFIG.m2 * 5,
    };
    const scaledAcc = calculateAccelerations(state, scaledConfig);

    expect(scaledAcc.alpha1).toBeCloseTo(acc.alpha1, 12);
    expect(scaledAcc.alpha2).toBeCloseTo(acc.alpha2, 12);
  });

  it('matches independently computed reference accelerations and limiting cases', () => {
    // Reference 1: Independent SymPy LUsolve check for non-trivial coupled configuration
    const state: PendulumState = {
      theta1: Math.PI / 3,
      theta2: -Math.PI / 4,
      omega1: 1.5,
      omega2: -2.2,
    };
    const acc = calculateAccelerations(state, BASE_CONFIG);
    expect(acc.alpha1).toBeCloseTo(-7.755888170726455, 11);
    expect(acc.alpha2).toBeCloseTo(8.91983921262161, 11);

    // Reference 2: Horizontal rod 1, vertical rod 2 from rest => alpha1 = -g/L1, alpha2 = 0
    const restHorizontal = calculateAccelerations(
      { theta1: Math.PI / 2, theta2: 0, omega1: 0, omega2: 0 },
      BASE_CONFIG,
    );
    expect(restHorizontal.alpha1).toBeCloseTo(-BASE_CONFIG.g / BASE_CONFIG.L1, 12);
    expect(restHorizontal.alpha2).toBeCloseTo(0, 12);

    // Reference 3: Simple pendulum limit (m2 << m1) => alpha1 ~= -(g/L1)*sin(theta1)
    const simpleLimitConfig: PendulumConfig = { ...BASE_CONFIG, m2: 1e-12 };
    const simpleAcc = calculateAccelerations(
      { theta1: 0.6, theta2: 1.1, omega1: 0, omega2: 0 },
      simpleLimitConfig,
    );
    expect(simpleAcc.alpha1).toBeCloseTo(
      -(simpleLimitConfig.g / simpleLimitConfig.L1) * Math.sin(0.6),
      9,
    );

    // Reference 4: Zero gravity & zero velocity => zero acceleration everywhere
    const zeroGravityAcc = calculateAccelerations(
      { theta1: 1.2, theta2: -0.9, omega1: 0, omega2: 0 },
      { ...BASE_CONFIG, g: 0 },
    );
    expect(zeroGravityAcc.alpha1).toBe(0);
    expect(zeroGravityAcc.alpha2).toBe(0);
  });

  it('satisfies the linear system residual M * alpha - f ≈ 0 across diverse states', () => {
    const states: readonly PendulumState[] = [
      { theta1: Math.PI / 4, theta2: Math.PI / 6, omega1: 0.5, omega2: -0.2 },
      { theta1: Math.PI / 2, theta2: Math.PI / 2, omega1: -3.4, omega2: 4.1 },
      { theta1: -2.7, theta2: 1.9, omega1: 5.2, omega2: -6.1 },
      { theta1: 0.01, theta2: 3.13, omega1: 0.1, omega2: -0.3 },
    ];
    const configs: readonly PendulumConfig[] = [
      BASE_CONFIG,
      { m1: 0.1, m2: 10, L1: 0.3, L2: 2.5, g: 9.81 },
      { m1: 8.5, m2: 0.25, L1: 2.2, L2: 0.4, g: 1.62 },
    ];

    for (const config of configs) {
      for (const state of states) {
        const M = computeMassMatrix(state, config);
        const f = computeForceVector(state, config);
        const { alpha1, alpha2 } = calculateAccelerations(state, config);

        const residual1 = M[0][0] * alpha1 + M[0][1] * alpha2 - f[0];
        const residual2 = M[1][0] * alpha1 + M[1][1] * alpha2 - f[1];

        expect(Math.abs(residual1)).toBeLessThan(1e-11);
        expect(Math.abs(residual2)).toBeLessThan(1e-11);
      }
    }
  });

  it('populates full 4D state derivative [omega1, omega2, alpha1, alpha2]', () => {
    const state: PendulumState = {
      theta1: 0.5,
      theta2: -0.3,
      omega1: 1.25,
      omega2: -0.75,
    };
    const acc = calculateAccelerations(state, BASE_CONFIG);
    const derivative = calculateStateDerivative(state, BASE_CONFIG);

    expect(derivative.dTheta1).toBe(state.omega1);
    expect(derivative.dTheta2).toBe(state.omega2);
    expect(derivative.dOmega1).toBe(acc.alpha1);
    expect(derivative.dOmega2).toBe(acc.alpha2);
  });

  it('rejects invalid physical parameters, non-finite states, and singular 2x2 matrices', () => {
    const validState: PendulumState = { theta1: 0.3, theta2: 0.6, omega1: 0, omega2: 0 };

    expect(() => calculateAccelerations(validState, { ...BASE_CONFIG, m1: 0 })).toThrow(RangeError);
    expect(() => calculateAccelerations(validState, { ...BASE_CONFIG, m2: -1 })).toThrow(
      RangeError,
    );
    expect(() => calculateAccelerations(validState, { ...BASE_CONFIG, L1: 0 })).toThrow(RangeError);
    expect(() => calculateAccelerations(validState, { ...BASE_CONFIG, L2: -0.4 })).toThrow(
      RangeError,
    );
    expect(() => calculateAccelerations(validState, { ...BASE_CONFIG, g: -9.81 })).toThrow(
      RangeError,
    );
    expect(() =>
      calculateAccelerations({ ...validState, omega1: Number.NaN }, BASE_CONFIG),
    ).toThrow(RangeError);
    expect(() =>
      solveLinearSystem2x2(
        [
          [1, 2],
          [2, 4],
        ],
        [1, 2],
      ),
    ).toThrow(Error);
  });
});
