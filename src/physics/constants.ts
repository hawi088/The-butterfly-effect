import type { PendulumParameters, PendulumState } from './types';

export interface ParameterBounds {
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly unit: string;
}

/**
 * Standard initial physical parameters for CHAOS LAB experiments.
 */
export const DEFAULT_PENDULUM_PARAMETERS: PendulumParameters = {
  m1: 1.0,
  m2: 1.0,
  L1: 1.0,
  L2: 1.0,
  g: 9.81,
  damping1: 0.0,
  damping2: 0.0,
};

/**
 * Default initial state (90 deg for rod 1, 90 deg for rod 2, zero initial velocity).
 */
export const DEFAULT_INITIAL_STATE: PendulumState = {
  theta1: Math.PI / 2,
  theta2: Math.PI / 2,
  omega1: 0,
  omega2: 0,
};

/**
 * Admissible parameter ranges for UI controls and validation.
 */
export const PENDULUM_PARAMETER_BOUNDS: Record<keyof PendulumParameters, ParameterBounds> = {
  m1: { min: 0.1, max: 10, step: 0.1, unit: 'kg' },
  m2: { min: 0.1, max: 10, step: 0.1, unit: 'kg' },
  L1: { min: 0.2, max: 3, step: 0.05, unit: 'm' },
  L2: { min: 0.2, max: 3, step: 0.05, unit: 'm' },
  g: { min: 0, max: 25, step: 0.01, unit: 'm/s²' },
  damping1: { min: 0, max: 2, step: 0.01, unit: 'N·m·s/rad' },
  damping2: { min: 0, max: 2, step: 0.01, unit: 'N·m·s/rad' },
};
