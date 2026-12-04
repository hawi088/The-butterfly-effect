import type { PendulumConfig, PendulumState } from '@/physics';
import { calculateStateDerivative } from './StateDerivative';
import {
  addScaledState,
  addScaledVector,
  assertFiniteStateVector,
  validateTimeStep,
} from './StateOperations';
import type { DerivativeFunction, StateVector, TimeIntegrator } from './types';

/**
 * Generic single-step Forward Euler ODE solver: x_{n+1} = x_n + dt * f(t_n, x_n).
 */
export function eulerStepVector(
  state: StateVector,
  time: number,
  dt: number,
  derivative: DerivativeFunction<StateVector>,
): number[] {
  validateTimeStep(dt);
  if (!Number.isFinite(time)) {
    throw new RangeError(`Expected simulation time to be finite, received ${time}.`);
  }
  assertFiniteStateVector(state, 'state');

  const k1 = derivative(time, state);
  return addScaledVector(state, k1, dt);
}

/**
 * Generic Forward Euler TimeIntegrator implementation (order 1).
 */
export const eulerIntegrator: TimeIntegrator<StateVector> = {
  method: 'euler',
  order: 1,
  step: eulerStepVector,
};

/**
 * Advances a double pendulum state by one timestep dt using Forward Euler integration.
 * Evaluates the derivative once, leaves input state unmutated, and keeps angles continuous.
 */
export function eulerStep(state: PendulumState, dt: number, config: PendulumConfig): PendulumState {
  validateTimeStep(dt);
  const derivative = calculateStateDerivative(state, config);
  return addScaledState(state, derivative, dt);
}
