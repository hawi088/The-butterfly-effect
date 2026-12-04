import { describe, expect, it } from 'vitest';
import { calculateStateDerivative } from '@/numerical/StateDerivative';
import { calculateAccelerations, type PendulumConfig, type PendulumState } from '@/physics';

const CONFIG: PendulumConfig = {
  m1: 1.5,
  m2: 1.0,
  L1: 1.2,
  L2: 0.9,
  g: 9.81,
};

describe('Milestone 1: calculateStateDerivative', () => {
  it('returns angular velocities for the first two components and accelerations for the last two', () => {
    const state: PendulumState = {
      theta1: Math.PI / 4,
      theta2: -Math.PI / 3,
      omega1: 1.75,
      omega2: -2.5,
    };

    const derivative = calculateStateDerivative(state, CONFIG);
    const accelerations = calculateAccelerations(state, CONFIG);

    expect(Object.keys(derivative).sort()).toEqual(['dOmega1', 'dOmega2', 'dTheta1', 'dTheta2']);
    expect(derivative.dTheta1).toBe(state.omega1);
    expect(derivative.dTheta2).toBe(state.omega2);
    expect(derivative.dOmega1).toBe(accelerations.alpha1);
    expect(derivative.dOmega2).toBe(accelerations.alpha2);
  });

  it('returns zero derivatives at static downward equilibrium', () => {
    const derivative = calculateStateDerivative(
      { theta1: 0, theta2: 0, omega1: 0, omega2: 0 },
      CONFIG,
    );
    expect(derivative).toEqual({
      dTheta1: 0,
      dTheta2: 0,
      dOmega1: 0,
      dOmega2: 0,
    });
  });

  it('rejects invalid states and physical parameters explicitly', () => {
    const validState: PendulumState = { theta1: 0.2, theta2: 0.4, omega1: 0.1, omega2: -0.1 };

    expect(() => calculateStateDerivative({ ...validState, theta1: Number.NaN }, CONFIG)).toThrow(
      RangeError,
    );
    expect(() =>
      calculateStateDerivative({ ...validState, omega2: Number.POSITIVE_INFINITY }, CONFIG),
    ).toThrow(RangeError);
    expect(() => calculateStateDerivative(validState, { ...CONFIG, L1: 0 })).toThrow(RangeError);
    expect(() => calculateStateDerivative(validState, { ...CONFIG, m2: -1 })).toThrow(RangeError);
  });
});
