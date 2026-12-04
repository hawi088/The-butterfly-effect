import { calculateVelocities } from './Kinematics';
import type { MechanicalEnergy, PendulumConfig, PendulumState } from './types';
import { normalizeZero, validatePendulumConfig, validatePendulumState } from './validation';

/**
 * Calculates total kinetic energy T (in joules) of both point masses:
 * T = 0.5 * m1 * (vx1^2 + vy1^2) + 0.5 * m2 * (vx2^2 + vy2^2).
 */
export function calculateKineticEnergy(state: PendulumState, config: PendulumConfig): number {
  const velocities = calculateVelocities(state, config);
  const v1Squared = velocities.mass1.x ** 2 + velocities.mass1.y ** 2;
  const v2Squared = velocities.mass2.x ** 2 + velocities.mass2.y ** 2;

  return normalizeZero(0.5 * config.m1 * v1Squared + 0.5 * config.m2 * v2Squared);
}

/**
 * Calculates gravitational potential energy V (in joules) with zero potential
 * referenced at the fixed pivot and +y pointing downward:
 * V = -(m1 + m2) * g * L1 * cos(theta1) - m2 * g * L2 * cos(theta2).
 */
export function calculatePotentialEnergy(state: PendulumState, config: PendulumConfig): number {
  validatePendulumState(state);
  validatePendulumConfig(config);

  const { theta1, theta2 } = state;
  const { m1, m2, L1, L2, g } = config;

  const rod1Contribution = -(m1 + m2) * g * L1 * Math.cos(theta1);
  const rod2Contribution = -m2 * g * L2 * Math.cos(theta2);

  return normalizeZero(rod1Contribution + rod2Contribution);
}

/**
 * Calculates total mechanical energy E = T + V (in joules).
 */
export function calculateTotalEnergy(state: PendulumState, config: PendulumConfig): number {
  const kinetic = calculateKineticEnergy(state, config);
  const potential = calculatePotentialEnergy(state, config);

  return normalizeZero(kinetic + potential);
}

/**
 * Computes kinetic, potential, and total mechanical energy together (in joules).
 */
export function calculateMechanicalEnergy(
  state: PendulumState,
  config: PendulumConfig,
): MechanicalEnergy {
  const kinetic = calculateKineticEnergy(state, config);
  const potential = calculatePotentialEnergy(state, config);

  return {
    kinetic,
    potential,
    total: normalizeZero(kinetic + potential),
  };
}
