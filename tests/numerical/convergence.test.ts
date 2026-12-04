import { describe, expect, it } from 'vitest';
import { eulerIntegrator } from '@/numerical/Euler';
import { rk4Integrator, rk4Step } from '@/numerical/RK4';
import type { TimeIntegrator } from '@/numerical/types';
import type { PendulumConfig, PendulumState } from '@/physics';

function integrateExponential(
  integrator: TimeIntegrator<readonly number[]>,
  dt: number,
  totalTime = 1.0,
): number {
  const steps = Math.round(totalTime / dt);
  let state: readonly number[] = [1];
  let t = 0;
  for (let i = 0; i < steps; i++) {
    state = integrator.step(state, t, dt, (_time, current) => [current[0] ?? 0]);
    t += dt;
  }
  return Math.abs((state[0] ?? 0) - Math.exp(totalTime));
}

function integratePendulumRK4(
  initial: PendulumState,
  config: PendulumConfig,
  dt: number,
  totalTime: number,
): PendulumState {
  const steps = Math.round(totalTime / dt);
  let state = initial;
  for (let i = 0; i < steps; i++) {
    state = rk4Step(state, dt, config);
  }
  return state;
}

describe('Milestone 6: Timestep convergence analysis', () => {
  it('demonstrates first-order global convergence (p ≈ 1) for Forward Euler', () => {
    const stepSizes = [0.1, 0.05, 0.025, 0.0125] as const;
    const errors = stepSizes.map((h) => integrateExponential(eulerIntegrator, h));

    const orders: number[] = [];
    for (let i = 0; i < errors.length - 1; i++) {
      const eCoarse = errors[i]!;
      const eFine = errors[i + 1]!;
      const observedOrder = Math.log2(eCoarse / eFine);
      orders.push(observedOrder);
      expect(observedOrder).toBeGreaterThan(0.92);
      expect(observedOrder).toBeLessThan(1.05);
    }
    expect(orders[orders.length - 1]).toBeGreaterThan(0.98);
  });

  it('demonstrates fourth-order global convergence (p ≈ 4) for RK4', () => {
    const stepSizes = [0.1, 0.05, 0.025, 0.0125] as const;
    const errors = stepSizes.map((h) => integrateExponential(rk4Integrator, h));

    const orders: number[] = [];
    for (let i = 0; i < errors.length - 1; i++) {
      const eCoarse = errors[i]!;
      const eFine = errors[i + 1]!;
      const observedOrder = Math.log2(eCoarse / eFine);
      orders.push(observedOrder);
      expect(observedOrder).toBeGreaterThan(3.92);
      expect(observedOrder).toBeLessThan(4.05);
    }
    expect(orders[orders.length - 1]).toBeGreaterThan(3.98);
  });

  it('demonstrates ~4th-order convergence on the coupled double pendulum trajectory', () => {
    const initial: PendulumState = {
      theta1: Math.PI / 4,
      theta2: Math.PI / 6,
      omega1: 0,
      omega2: 0,
    };
    const config: PendulumConfig = { m1: 1, m2: 1, L1: 1, L2: 1, g: 9.81 };
    const duration = 0.4;

    // Fine reference trajectory to measure global error at matching physical time.
    const reference = integratePendulumRK4(initial, config, 0.00025, duration);
    const stepSizes = [0.02, 0.01, 0.005] as const;

    const errors = stepSizes.map((h) => {
      const approx = integratePendulumRK4(initial, config, h, duration);
      return Math.hypot(
        approx.theta1 - reference.theta1,
        approx.theta2 - reference.theta2,
        approx.omega1 - reference.omega1,
        approx.omega2 - reference.omega2,
      );
    });

    for (let i = 0; i < errors.length - 1; i++) {
      const ratio = errors[i]! / errors[i + 1]!;
      const observedOrder = Math.log2(ratio);
      expect(observedOrder).toBeGreaterThan(3.8);
      expect(observedOrder).toBeLessThan(4.2);
    }
  });
});
