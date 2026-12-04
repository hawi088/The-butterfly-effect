/**
 * Core physical configuration for an idealized planar double pendulum.
 * All quantities use SI units.
 */
export interface PendulumConfig {
  /** Mass of the first bob (kg). */
  readonly m1: number;
  /** Mass of the second bob (kg). */
  readonly m2: number;
  /** Length of the first rigid massless rod (m). */
  readonly L1: number;
  /** Length of the second rigid massless rod (m). */
  readonly L2: number;
  /** Gravitational acceleration (m/s^2). */
  readonly g: number;
}

/**
 * Extended physical parameters including rotational damping coefficients.
 * Used in later chunks when damping forces are introduced.
 */
export interface PendulumParameters extends PendulumConfig {
  /** Linear rotational damping coefficient at pivot 1 (N*m*s/rad). */
  readonly damping1: number;
  /** Linear rotational damping coefficient at joint 2 (N*m*s/rad). */
  readonly damping2: number;
}

/**
 * Generalized coordinates and velocities of the double pendulum:
 * x = [theta1, theta2, omega1, omega2]^T.
 * Both angles are measured independently from the downward vertical.
 */
export interface PendulumState {
  /** First rod angle from downward vertical (rad). */
  readonly theta1: number;
  /** Second rod angle from downward vertical (rad). */
  readonly theta2: number;
  /** Angular velocity of the first rod (rad/s). */
  readonly omega1: number;
  /** Angular velocity of the second rod (rad/s). */
  readonly omega2: number;
}

/**
 * 2D Cartesian point or vector with +x right and +y downward from the fixed pivot.
 */
export interface Point2D {
  readonly x: number;
  readonly y: number;
}

/**
 * Alias preserved for compatibility with downstream module contracts.
 */
export type CartesianPoint = Point2D;

/**
 * Cartesian positions (m) of both point masses relative to the fixed pivot at (0, 0).
 */
export interface PendulumPositions {
  readonly mass1: Point2D;
  readonly mass2: Point2D;
}

/**
 * Cartesian linear velocities (m/s) of both point masses.
 */
export interface PendulumVelocities {
  readonly mass1: Point2D;
  readonly mass2: Point2D;
}

/**
 * Mapping between physical coordinates (m, +y downward) and screen coordinates (px).
 */
export interface ScreenTransform {
  readonly pivotX: number;
  readonly pivotY: number;
  readonly pixelsPerMeter: number;
}

/**
 * Angular accelerations obtained by solving M(q) * q'' = f(q, q').
 */
export interface AngularAcceleration {
  /** Angular acceleration of the first rod (rad/s^2). */
  readonly alpha1: number;
  /** Angular acceleration of the second rod (rad/s^2). */
  readonly alpha2: number;
}

/**
 * Time derivative of the 4D state vector dx/dt = [omega1, omega2, alpha1, alpha2]^T.
 */
export interface StateDerivative {
  readonly dTheta1: number;
  readonly dTheta2: number;
  readonly dOmega1: number;
  readonly dOmega2: number;
}

/**
 * Cartesian positions and linear velocities of both point masses.
 */
export interface PendulumKinematics {
  readonly position1: CartesianPoint;
  readonly position2: CartesianPoint;
  readonly velocity1: CartesianPoint;
  readonly velocity2: CartesianPoint;
}

/**
 * Mechanical energy decomposition of the double pendulum (J).
 */
export interface MechanicalEnergy {
  readonly kinetic: number;
  readonly potential: number;
  readonly total: number;
}

/**
 * 2x2 symmetric mass matrix M(q) in the Lagrangian formulation.
 */
export type MassMatrix2x2 = readonly [readonly [number, number], readonly [number, number]];

/**
 * 2D generalized force vector f(q, q') in the Lagrangian formulation.
 */
export type ForceVector2 = readonly [number, number];

/**
 * Contract for the pure double pendulum physics engine.
 * Implementations must remain independent of integration, rendering, and UI layers.
 */
export interface PhysicsModel {
  computeAccelerations(state: PendulumState, params: PendulumParameters): AngularAcceleration;
  computeStateDerivative(state: PendulumState, params: PendulumParameters): StateDerivative;
  computeKinematics(state: PendulumState, params: PendulumParameters): PendulumKinematics;
  computeEnergy(state: PendulumState, params: PendulumParameters): MechanicalEnergy;
}
