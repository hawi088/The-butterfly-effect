import type { IntegratorMethod } from '@/numerical';
import type {
  AngularAcceleration,
  MechanicalEnergy,
  PendulumKinematics,
  PendulumParameters,
  PendulumState,
} from '@/physics';

/**
 * Simulation lifecycle states.
 */
export type SimulationStatus = 'idle' | 'running' | 'paused' | 'completed';

/**
 * Experiment mode: single double pendulum or twin butterfly comparison.
 */
export type ExperimentMode = 'single' | 'butterfly';

/**
 * Configuration for one independent double pendulum instance within a simulation run.
 */
export interface PendulumInstanceConfig {
  readonly id: string;
  readonly label: string;
  readonly parameters: PendulumParameters;
  readonly initialState: PendulumState;
  readonly accentColor: string;
}

/**
 * Complete configuration governing a CHAOS LAB simulation run.
 */
export interface SimulationConfig {
  readonly mode: ExperimentMode;
  readonly integrator: IntegratorMethod;
  /** Fixed physics integration timestep h (s). */
  readonly timeStep: number;
  /** Real-time playback multiplier (1.0 = real time). */
  readonly timeScale: number;
  /** Maximum elapsed frame delta accepted by the fixed-timestep accumulator (s). */
  readonly maxFrameDelta: number;
  /** Upper bound on sub-steps per animation frame to prevent spiral-of-death stalls. */
  readonly maxSubStepsPerFrame: number;
  /** Optional simulated duration limit (s), or null for unbounded runs. */
  readonly durationLimit: number | null;
  /** Perturbation applied to Pendulum B's initial theta1 in Butterfly mode (deg). */
  readonly butterflyPerturbationDeg: number;
  readonly pendulums: readonly PendulumInstanceConfig[];
}

/**
 * Immutable state snapshot for a single pendulum at a simulation timestamp.
 */
export interface PendulumSnapshot {
  readonly id: string;
  readonly label: string;
  readonly accentColor: string;
  readonly parameters: PendulumParameters;
  readonly state: PendulumState;
  readonly acceleration: AngularAcceleration | null;
  readonly kinematics: PendulumKinematics | null;
  readonly energy: MechanicalEnergy | null;
}

/**
 * Immutable snapshot emitted by the simulation engine for rendering and analysis consumers.
 */
export interface SimulationSnapshot {
  readonly status: SimulationStatus;
  readonly mode: ExperimentMode;
  readonly integrator: IntegratorMethod;
  readonly timeStep: number;
  readonly elapsedTime: number;
  readonly stepCount: number;
  readonly pendulums: readonly PendulumSnapshot[];
}

/**
 * Contract for the simulation engine orchestrating clock stepping and lifecycle.
 */
export interface SimulationEnginePort {
  getConfig(): SimulationConfig;
  getSnapshot(): SimulationSnapshot;
  configure(config: SimulationConfig): void;
  start(): void;
  pause(): void;
  reset(): void;
  stepOnce(): void;
  advanceByFrame(frameDeltaSeconds: number): void;
}
