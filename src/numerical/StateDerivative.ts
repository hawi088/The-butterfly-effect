import {
  calculateAccelerations,
  validatePendulumConfig,
  validatePendulumState,
  type PendulumConfig,
  type PendulumState,
  type StateDerivative,
} from '@/physics';
import { assertFiniteStateDerivative } from './StateOperations';

/**
 * Computes the instantaneous rate of change dx/dt = [omega1, omega2, alpha1, alpha2]^T
 * for the double pendulum state vector x = [theta1, theta2, omega1, omega2]^T.
 */
export function calculateStateDerivative(
  state: PendulumState,
  config: PendulumConfig,
): StateDerivative {
  validatePendulumState(state);
  validatePendulumConfig(config);

  const { alpha1, alpha2 } = calculateAccelerations(state, config);

  const derivative: StateDerivative = {
    dTheta1: state.omega1 === 0 ? 0 : state.omega1,
    dTheta2: state.omega2 === 0 ? 0 : state.omega2,
    dOmega1: alpha1,
    dOmega2: alpha2,
  };

  assertFiniteStateDerivative(derivative);
  return derivative;
}
