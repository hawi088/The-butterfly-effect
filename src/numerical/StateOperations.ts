import type { PendulumState, StateDerivative } from '@/physics';
import type { StateVector } from './types';

/**
 * Normalizes IEEE-754 negative zero (-0) to +0.
 */
function normalizeZero(value: number): number {
  return value === 0 ? 0 : value;
}

/**
 * Validates that an integration timestep is finite and strictly positive.
 */
export function validateTimeStep(dt: number): void {
  if (!Number.isFinite(dt) || dt <= 0) {
    throw new RangeError(`Expected integration timestep dt to be finite and > 0, received ${dt}.`);
  }
}

/**
 * Verifies that every component of a PendulumState is finite.
 */
export function assertFinitePendulumState(state: PendulumState): void {
  if (
    !Number.isFinite(state.theta1) ||
    !Number.isFinite(state.theta2) ||
    !Number.isFinite(state.omega1) ||
    !Number.isFinite(state.omega2)
  ) {
    throw new RangeError(
      `Non-finite pendulum state encountered: [${state.theta1}, ${state.theta2}, ${state.omega1}, ${state.omega2}].`,
    );
  }
}

/**
 * Verifies that every component of a StateDerivative is finite.
 */
export function assertFiniteStateDerivative(derivative: StateDerivative): void {
  if (
    !Number.isFinite(derivative.dTheta1) ||
    !Number.isFinite(derivative.dTheta2) ||
    !Number.isFinite(derivative.dOmega1) ||
    !Number.isFinite(derivative.dOmega2)
  ) {
    throw new RangeError(
      `Non-finite state derivative encountered: [${derivative.dTheta1}, ${derivative.dTheta2}, ${derivative.dOmega1}, ${derivative.dOmega2}].`,
    );
  }
}

/**
 * Verifies that a generic state vector is non-empty and contains only finite numbers.
 */
export function assertFiniteStateVector(vector: StateVector, label = 'state vector'): void {
  if (vector.length === 0) {
    throw new RangeError(`Expected ${label} to be non-empty.`);
  }
  for (let i = 0; i < vector.length; i++) {
    const value = vector[i];
    if (value === undefined || !Number.isFinite(value)) {
      throw new RangeError(`Expected finite number at ${label}[${i}], received ${value}.`);
    }
  }
}

/**
 * Computes x_new = x + scale * k for 4D double-pendulum states without mutating inputs.
 * Angles remain continuous (unwrapped) across steps.
 */
export function addScaledState(
  state: PendulumState,
  derivative: StateDerivative,
  scale: number,
): PendulumState {
  if (!Number.isFinite(scale)) {
    throw new RangeError(`Expected scale factor to be finite, received ${scale}.`);
  }
  assertFinitePendulumState(state);
  assertFiniteStateDerivative(derivative);

  const next: PendulumState = {
    theta1: normalizeZero(state.theta1 + scale * derivative.dTheta1),
    theta2: normalizeZero(state.theta2 + scale * derivative.dTheta2),
    omega1: normalizeZero(state.omega1 + scale * derivative.dOmega1),
    omega2: normalizeZero(state.omega2 + scale * derivative.dOmega2),
  };

  assertFinitePendulumState(next);
  return next;
}

/**
 * Combines the four RK4 derivative stages:
 * x_{n+1} = x_n + (dt / 6) * (k1 + 2*k2 + 2*k3 + k4).
 */
export function combineRK4Derivatives(
  state: PendulumState,
  k1: StateDerivative,
  k2: StateDerivative,
  k3: StateDerivative,
  k4: StateDerivative,
  dt: number,
): PendulumState {
  validateTimeStep(dt);
  assertFinitePendulumState(state);
  assertFiniteStateDerivative(k1);
  assertFiniteStateDerivative(k2);
  assertFiniteStateDerivative(k3);
  assertFiniteStateDerivative(k4);

  const weight = dt / 6;
  const next: PendulumState = {
    theta1: normalizeZero(
      state.theta1 + weight * (k1.dTheta1 + 2 * k2.dTheta1 + 2 * k3.dTheta1 + k4.dTheta1),
    ),
    theta2: normalizeZero(
      state.theta2 + weight * (k1.dTheta2 + 2 * k2.dTheta2 + 2 * k3.dTheta2 + k4.dTheta2),
    ),
    omega1: normalizeZero(
      state.omega1 + weight * (k1.dOmega1 + 2 * k2.dOmega1 + 2 * k3.dOmega1 + k4.dOmega1),
    ),
    omega2: normalizeZero(
      state.omega2 + weight * (k1.dOmega2 + 2 * k2.dOmega2 + 2 * k3.dOmega2 + k4.dOmega2),
    ),
  };

  assertFinitePendulumState(next);
  return next;
}

/**
 * Computes x_new = x + scale * k for arbitrary-dimension ODE state vectors.
 */
export function addScaledVector(
  state: StateVector,
  derivative: StateVector,
  scale: number,
): number[] {
  if (!Number.isFinite(scale)) {
    throw new RangeError(`Expected scale factor to be finite, received ${scale}.`);
  }
  assertFiniteStateVector(state, 'state');
  assertFiniteStateVector(derivative, 'derivative');
  if (state.length !== derivative.length) {
    throw new RangeError(
      `State dimension (${state.length}) does not match derivative dimension (${derivative.length}).`,
    );
  }

  return state.map((value, index) => {
    const derivValue = derivative[index];
    if (derivValue === undefined) {
      throw new RangeError(`Missing derivative component at index ${index}.`);
    }
    const nextValue = normalizeZero(value + scale * derivValue);
    if (!Number.isFinite(nextValue)) {
      throw new RangeError(`Non-finite state component produced at index ${index}.`);
    }
    return nextValue;
  });
}

/**
 * Combines four RK4 stage vectors for arbitrary-dimension ODE systems.
 */
export function combineRK4Vectors(
  state: StateVector,
  k1: StateVector,
  k2: StateVector,
  k3: StateVector,
  k4: StateVector,
  dt: number,
): number[] {
  validateTimeStep(dt);
  assertFiniteStateVector(state, 'state');
  assertFiniteStateVector(k1, 'k1');
  assertFiniteStateVector(k2, 'k2');
  assertFiniteStateVector(k3, 'k3');
  assertFiniteStateVector(k4, 'k4');

  const n = state.length;
  if (k1.length !== n || k2.length !== n || k3.length !== n || k4.length !== n) {
    throw new RangeError('RK4 stage dimensions do not match state dimension.');
  }

  const weight = dt / 6;
  return state.map((value, index) => {
    const d1 = k1[index];
    const d2 = k2[index];
    const d3 = k3[index];
    const d4 = k4[index];
    if (d1 === undefined || d2 === undefined || d3 === undefined || d4 === undefined) {
      throw new RangeError(`Missing RK4 derivative component at index ${index}.`);
    }
    const nextValue = normalizeZero(value + weight * (d1 + 2 * d2 + 2 * d3 + d4));
    if (!Number.isFinite(nextValue)) {
      throw new RangeError(`Non-finite RK4 output component at index ${index}.`);
    }
    return nextValue;
  });
}
