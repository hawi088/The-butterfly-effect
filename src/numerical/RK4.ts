import type { PendulumConfig, PendulumState } from '@/physics';
import { calculateStateDerivative } from './StateDerivative';
import {
  addScaledState,
  addScaledVector,
  assertFiniteStateVector,
  combineRK4Derivatives,
  combineRK4Vectors,
  validateTimeStep,
} from './StateOperations';
import type { DerivativeFunction, StateVector, TimeIntegrator } from './types';

/**
 * Generic single-step 4th-order Runge-Kutta (RK4) ODE solver.
 */
export function rk4StepVector(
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

  const halfDt = dt * 0.5;
  const k1 = derivative(time, state);
  const k2 = derivative(time + halfDt, addScaledVector(state, k1, halfDt));
  const k3 = derivative(time + halfDt, addScaledVector(state, k2, halfDt));
  const k4 = derivative(time + dt, addScaledVector(state, k3, dt));

  return combineRK4Vectors(state, k1, k2, k3, k4, dt);
}

/**
 * Generic 4th-order Runge-Kutta TimeIntegrator implementation (order 4).
 */
export const rk4Integrator: TimeIntegrator<StateVector> = {
  method: 'rk4',
  order: 4,
  step: rk4StepVector,
};

/**
 * Advances a double pendulum state by one timestep dt using 4th-order Runge-Kutta (RK4).
 * Evaluates four derivative stages, leaves input state unmutated, and keeps angles continuous.
 */
export function rk4Step(state: PendulumState, dt: number, config: PendulumConfig): PendulumState {
  validateTimeStep(dt);

  const halfDt = dt * 0.5;
  const k1 = calculateStateDerivative(state, config);
  const k2 = calculateStateDerivative(addScaledState(state, k1, halfDt), config);
  const k3 = calculateStateDerivative(addScaledState(state, k2, halfDt), config);
  const k4 = calculateStateDerivative(addScaledState(state, k3, dt), config);

  return combineRK4Derivatives(state, k1, k2, k3, k4, dt);
}
