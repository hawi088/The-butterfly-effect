import { describe, expect, it } from 'vitest';
import { getTimeIntegrator, integrate, type IntegrationMethod } from '@/numerical/TimeIntegrator';
import { calculateTotalEnergy, type PendulumConfig, type PendulumState } from '@/physics';

const CONFIG: PendulumConfig = {
  m1: 1.0,
  m2: 1.0,
  L1: 1.0,
  L2: 1.0,
  g: 9.81,
};

function runSimulation(
  initial: PendulumState,
  dt: number,
  duration: number,
  method: IntegrationMethod,
): PendulumState {
  const steps = Math.round(duration / dt);
  let state = initial;
  for (let i = 0; i < steps; i++) {
    state = integrate(state, dt, CONFIG, method);
  }
  return state;
}

describe('Milestones 7 & 8: TimeIntegrator and double pendulum integration', () => {
  it('dispatches cleanly between Euler and RK4 via integrate and getTimeIntegrator', () => {
    const state: PendulumState = { theta1: Math.PI / 2, theta2: Math.PI / 4, omega1: 0, omega2: 0 };

    const rk4Next = integrate(state, 0.005, CONFIG, 'rk4');
    const eulerNext = integrate(state, 0.005, CONFIG, 'euler');

    expect(rk4Next).not.toEqual(eulerNext);
    expect(getTimeIntegrator('euler').order).toBe(1);
    expect(getTimeIntegrator('rk4').order).toBe(4);
  });

  it('rejects invalid timesteps and unknown methods without silent fallback', () => {
    const state: PendulumState = { theta1: 0.5, theta2: 0.5, omega1: 0, omega2: 0 };

    expect(() => integrate(state, 0, CONFIG, 'rk4')).toThrow(RangeError);
    expect(() => integrate(state, -0.001, CONFIG, 'euler')).toThrow(RangeError);
    expect(() => integrate(state, 0.001, CONFIG, 'verlet' as IntegrationMethod)).toThrow(
      RangeError,
    );
    expect(() => getTimeIntegrator('verlet' as IntegrationMethod)).toThrow(RangeError);
  });

  it('simulates 5 seconds of double pendulum motion with RK4 at dt = 0.001 s', () => {
    const initial: PendulumState = {
      theta1: Math.PI / 2,
      theta2: Math.PI / 4,
      omega1: 0,
      omega2: 0,
    };
    const dt = 0.001;
    const duration = 5.0;
    const steps = Math.round(duration / dt);

    const initialEnergy = calculateTotalEnergy(initial, CONFIG);
    let state = initial;
    for (let i = 0; i < steps; i++) {
      state = integrate(state, dt, CONFIG, 'rk4');
    }
    const finalEnergy = calculateTotalEnergy(state, CONFIG);
    const relativeEnergyDrift = Math.abs(finalEnergy - initialEnergy) / Math.abs(initialEnergy);

    expect(Number.isFinite(state.theta1)).toBe(true);
    expect(Number.isFinite(state.theta2)).toBe(true);
    expect(Number.isFinite(state.omega1)).toBe(true);
    expect(Number.isFinite(state.omega2)).toBe(true);
    expect(state.theta1).not.toBe(initial.theta1);
    expect(state.theta2).not.toBe(initial.theta2);
    expect(state.omega1).not.toBe(initial.omega1);
    expect(state.omega2).not.toBe(initial.omega2);
    expect(relativeEnergyDrift).toBeLessThan(1e-5);
  });

  it('demonstrates dramatically lower energy drift for RK4 than Euler and sensitivity to dt', () => {
    const initial: PendulumState = {
      theta1: Math.PI / 2,
      theta2: Math.PI / 4,
      omega1: 0,
      omega2: 0,
    };
    const initialEnergy = calculateTotalEnergy(initial, CONFIG);
    const duration = 2.0;

    const eulerFinal = runSimulation(initial, 0.005, duration, 'euler');
    const rk4Final = runSimulation(initial, 0.005, duration, 'rk4');
    const rk4Finer = runSimulation(initial, 0.001, duration, 'rk4');

    const eulerDrift = Math.abs(calculateTotalEnergy(eulerFinal, CONFIG) - initialEnergy);
    const rk4Drift = Math.abs(calculateTotalEnergy(rk4Final, CONFIG) - initialEnergy);
    const rk4FinerDrift = Math.abs(calculateTotalEnergy(rk4Finer, CONFIG) - initialEnergy);

    expect(rk4Drift).toBeLessThan(eulerDrift * 1e-2);
    expect(rk4FinerDrift).toBeLessThan(rk4Drift);
  });

  it('preserves continuous unwrapped angles beyond 2*pi without artificial wrapping', () => {
    const spinningState: PendulumState = {
      theta1: 0,
      theta2: 0,
      omega1: 15.0,
      omega2: 15.0,
    };
    const finalState = runSimulation(spinningState, 0.001, 1.0, 'rk4');

    expect(finalState.theta1).toBeGreaterThan(2 * Math.PI);
    expect(finalState.theta2).toBeGreaterThan(2 * Math.PI);
  });

  it('reports non-finite state failures explicitly', () => {
    expect(() =>
      integrate({ theta1: Number.NaN, theta2: 0, omega1: 0, omega2: 0 }, 0.001, CONFIG, 'rk4'),
    ).toThrow(RangeError);
  });
});
