/**
 * Generic numeric state vector representation for ODE solvers.
 */
export type StateVector = readonly number[];

/**
 * Right-hand side of a first-order autonomous or non-autonomous ODE system: dx/dt = f(t, x).
 */
export type DerivativeFunction<TState = StateVector> = (time: number, state: TState) => TState;

/**
 * Supported explicit numerical integration schemes.
 */
export type IntegratorMethod = 'rk4' | 'euler';

/**
 * Configuration options for fixed-step time integration.
 */
export interface IntegratorConfig {
  readonly method: IntegratorMethod;
  /** Fixed integration step size h (s). */
  readonly timeStep: number;
}

/**
 * Contract for fixed-timestep ODE numerical integrators.
 * Implementations are generic over state representation and independent of physics domain logic.
 */
export interface TimeIntegrator<TState = StateVector> {
  readonly method: IntegratorMethod;
  /** Order of global truncation error (e.g., 1 for Euler, 4 for RK4). */
  readonly order: number;
  step(state: TState, time: number, dt: number, derivative: DerivativeFunction<TState>): TState;
}
