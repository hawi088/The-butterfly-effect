import type {
  AngularAcceleration,
  ForceVector2,
  MassMatrix2x2,
  PendulumConfig,
  PendulumState,
  StateDerivative,
} from './types';
import { normalizeZero, validatePendulumConfig, validatePendulumState } from './validation';

/**
 * Constructs the 2x2 symmetric mass matrix M(q) for the double pendulum:
 *
 * M(q) = [ (m1 + m2) * L1^2,      m2 * L1 * L2 * cos(delta) ]
 *        [ m2 * L1 * L2 * cos(delta), m2 * L2^2             ]
 *
 * where delta = theta1 - theta2.
 */
export function computeMassMatrix(state: PendulumState, config: PendulumConfig): MassMatrix2x2 {
  validatePendulumState(state);
  validatePendulumConfig(config);

  const { theta1, theta2 } = state;
  const { m1, m2, L1, L2 } = config;
  const delta = theta1 - theta2;

  const m11 = (m1 + m2) * L1 * L1;
  const m12 = m2 * L1 * L2 * Math.cos(delta);
  const m22 = m2 * L2 * L2;

  return [
    [normalizeZero(m11), normalizeZero(m12)],
    [normalizeZero(m12), normalizeZero(m22)],
  ];
}

/**
 * Constructs the 2D generalized force vector f(q, q') containing the
 * centrifugal coupling terms and gravitational restoring torques:
 *
 * f1 = -m2 * L1 * L2 * sin(delta) * omega2^2 - (m1 + m2) * g * L1 * sin(theta1)
 * f2 = +m2 * L1 * L2 * sin(delta) * omega1^2 - m2 * g * L2 * sin(theta2)
 */
export function computeForceVector(state: PendulumState, config: PendulumConfig): ForceVector2 {
  validatePendulumState(state);
  validatePendulumConfig(config);

  const { theta1, theta2, omega1, omega2 } = state;
  const { m1, m2, L1, L2, g } = config;
  const delta = theta1 - theta2;
  const sinDelta = Math.sin(delta);

  const f1 = -m2 * L1 * L2 * sinDelta * omega2 * omega2 - (m1 + m2) * g * L1 * Math.sin(theta1);
  const f2 = m2 * L1 * L2 * sinDelta * omega1 * omega1 - m2 * g * L2 * Math.sin(theta2);

  return [normalizeZero(f1), normalizeZero(f2)];
}

/**
 * Solves a 2x2 linear system A * x = b using Gaussian elimination with partial pivoting
 * rather than forming an explicit matrix inverse.
 */
export function solveLinearSystem2x2(
  matrix: MassMatrix2x2,
  rhs: ForceVector2,
): readonly [number, number] {
  const [[a00, a01], [a10, a11]] = matrix;
  const [b0, b1] = rhs;

  // Choose pivot row by largest magnitude in column 0 for numerical stability.
  const swapRows = Math.abs(a10) > Math.abs(a00);
  const r00 = swapRows ? a10 : a00;
  const r01 = swapRows ? a11 : a01;
  const r10 = swapRows ? a00 : a10;
  const r11 = swapRows ? a01 : a11;
  const rhs0 = swapRows ? b1 : b0;
  const rhs1 = swapRows ? b0 : b1;

  if (r00 === 0 || !Number.isFinite(r00)) {
    throw new Error('Linear system is singular or non-finite in column 0.');
  }

  const factor = r10 / r00;
  const reducedPivot = r11 - factor * r01;
  const reducedRhs = rhs1 - factor * rhs0;

  if (reducedPivot === 0 || !Number.isFinite(reducedPivot)) {
    throw new Error('Linear system is singular or non-finite in column 1.');
  }

  const x1 = reducedRhs / reducedPivot;
  const x0 = (rhs0 - r01 * x1) / r00;

  return [normalizeZero(x0), normalizeZero(x1)];
}

/**
 * Computes angular accelerations [alpha1, alpha2] (rad/s^2) by building and
 * solving M(q) * q'' = f(q, q').
 */
export function calculateAccelerations(
  state: PendulumState,
  config: PendulumConfig,
): AngularAcceleration {
  const massMatrix = computeMassMatrix(state, config);
  const forceVector = computeForceVector(state, config);
  const [alpha1, alpha2] = solveLinearSystem2x2(massMatrix, forceVector);

  return {
    alpha1,
    alpha2,
  };
}

/**
 * Evaluates the first-order state-space derivative dx/dt = [omega1, omega2, alpha1, alpha2]^T.
 */
export function calculateStateDerivative(
  state: PendulumState,
  config: PendulumConfig,
): StateDerivative {
  const { alpha1, alpha2 } = calculateAccelerations(state, config);

  return {
    dTheta1: normalizeZero(state.omega1),
    dTheta2: normalizeZero(state.omega2),
    dOmega1: alpha1,
    dOmega2: alpha2,
  };
}
