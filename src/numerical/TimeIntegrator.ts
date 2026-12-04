import type { PendulumConfig, PendulumState } from '@/physics';
import { eulerIntegrator, eulerStep } from './Euler';
import { rk4Integrator, rk4Step } from './RK4';
import { validateTimeStep } from './StateOperations';
import type { IntegratorMethod, StateVector, TimeIntegrator } from './types';

export type IntegrationMethod = IntegratorMethod;

/**
 * Selects a generic ODE TimeIntegrator instance for arbitrary vector systems.
 */
export function getTimeIntegrator(method: IntegrationMethod): TimeIntegrator<StateVector> {
  switch (method) {
    case 'euler':
      return eulerIntegrator;
    case 'rk4':
      return rk4Integrator;
    default: {
      const exhaustiveCheck: never = method;
      throw new RangeError(`Unsupported integration method: ${String(exhaustiveCheck)}`);
    }
  }
}

/**
 * Advances a double pendulum state by one timestep dt using the chosen numerical method.
 * Fails explicitly on invalid timesteps, invalid configurations, or unknown methods.
 */
export function integrate(
  state: PendulumState,
  dt: number,
  config: PendulumConfig,
  method: IntegrationMethod,
): PendulumState {
  validateTimeStep(dt);

  switch (method) {
    case 'euler':
      return eulerStep(state, dt, config);
    case 'rk4':
      return rk4Step(state, dt, config);
    default: {
      const exhaustiveCheck: never = method;
      throw new RangeError(`Unsupported integration method: ${String(exhaustiveCheck)}`);
    }
  }
}
