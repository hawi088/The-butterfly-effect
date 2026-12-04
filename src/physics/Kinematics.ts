import type { PendulumConfig, PendulumPositions, PendulumState, PendulumVelocities } from './types';
import { normalizeZero, validatePendulumConfig, validatePendulumState } from './validation';

/**
 * Converts generalized angles (measured from the downward vertical, +y downward)
 * into 2D Cartesian positions (in meters) relative to the fixed pivot at (0, 0).
 */
export function calculatePositions(
  state: PendulumState,
  config: PendulumConfig,
): PendulumPositions {
  validatePendulumState(state);
  validatePendulumConfig(config);

  const { theta1, theta2 } = state;
  const { L1, L2 } = config;

  const x1 = L1 * Math.sin(theta1);
  const y1 = L1 * Math.cos(theta1);

  const x2 = x1 + L2 * Math.sin(theta2);
  const y2 = y1 + L2 * Math.cos(theta2);

  return {
    mass1: {
      x: normalizeZero(x1),
      y: normalizeZero(y1),
    },
    mass2: {
      x: normalizeZero(x2),
      y: normalizeZero(y2),
    },
  };
}

/**
 * Calculates linear Cartesian velocities (in m/s) of both point masses
 * by analytically differentiating the position equations with respect to time.
 */
export function calculateVelocities(
  state: PendulumState,
  config: PendulumConfig,
): PendulumVelocities {
  validatePendulumState(state);
  validatePendulumConfig(config);

  const { theta1, theta2, omega1, omega2 } = state;
  const { L1, L2 } = config;

  const vx1 = L1 * omega1 * Math.cos(theta1);
  const vy1 = -L1 * omega1 * Math.sin(theta1);

  const vx2 = vx1 + L2 * omega2 * Math.cos(theta2);
  const vy2 = vy1 - L2 * omega2 * Math.sin(theta2);

  return {
    mass1: {
      x: normalizeZero(vx1),
      y: normalizeZero(vy1),
    },
    mass2: {
      x: normalizeZero(vx2),
      y: normalizeZero(vy2),
    },
  };
}
