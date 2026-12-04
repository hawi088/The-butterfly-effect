import type { PendulumConfig, PendulumState } from './types';

/**
 * Normalizes IEEE-754 negative zero (-0) to +0 for deterministic equality checks.
 */
export function normalizeZero(value: number): number {
  return value === 0 ? 0 : value;
}

export function assertFiniteNumber(value: number, name: string): void {
  if (!Number.isFinite(value)) {
    throw new RangeError(`Expected ${name} to be a finite number, received ${value}.`);
  }
}

export function assertPositiveFinite(value: number, name: string): void {
  assertFiniteNumber(value, name);
  if (value <= 0) {
    throw new RangeError(`Expected ${name} to be strictly positive (> 0), received ${value}.`);
  }
}

export function assertNonNegativeFinite(value: number, name: string): void {
  assertFiniteNumber(value, name);
  if (value < 0) {
    throw new RangeError(`Expected ${name} to be non-negative (>= 0), received ${value}.`);
  }
}

/**
 * Validates generalized coordinates and angular velocities of the double pendulum.
 */
export function validatePendulumState(state: PendulumState): void {
  assertFiniteNumber(state.theta1, 'state.theta1');
  assertFiniteNumber(state.theta2, 'state.theta2');
  assertFiniteNumber(state.omega1, 'state.omega1');
  assertFiniteNumber(state.omega2, 'state.omega2');
}

/**
 * Validates physical configuration parameters (masses, rod lengths, gravity).
 */
export function validatePendulumConfig(config: PendulumConfig): void {
  assertPositiveFinite(config.m1, 'config.m1');
  assertPositiveFinite(config.m2, 'config.m2');
  assertPositiveFinite(config.L1, 'config.L1');
  assertPositiveFinite(config.L2, 'config.L2');
  assertNonNegativeFinite(config.g, 'config.g');
}
