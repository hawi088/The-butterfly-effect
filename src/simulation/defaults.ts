import { DEFAULT_INITIAL_STATE, DEFAULT_PENDULUM_PARAMETERS } from '@/physics';
import type { PendulumInstanceConfig, SimulationConfig, SimulationSnapshot } from './types';

export const DEFAULT_PHYSICS_TIMESTEP = 0.001;
export const DEFAULT_BUTTERFLY_PERTURBATION_DEG = 0.1;

export const PENDULUM_A_DEFAULT: PendulumInstanceConfig = {
  id: 'pendulum-a',
  label: 'Pendulum A',
  parameters: { ...DEFAULT_PENDULUM_PARAMETERS },
  initialState: { ...DEFAULT_INITIAL_STATE },
  accentColor: '#38bdf8',
};

export const PENDULUM_B_DEFAULT: PendulumInstanceConfig = {
  id: 'pendulum-b',
  label: 'Pendulum B',
  parameters: { ...DEFAULT_PENDULUM_PARAMETERS },
  initialState: {
    ...DEFAULT_INITIAL_STATE,
    theta1: DEFAULT_INITIAL_STATE.theta1 + (DEFAULT_BUTTERFLY_PERTURBATION_DEG * Math.PI) / 180,
  },
  accentColor: '#f59e0b',
};

export const DEFAULT_SIMULATION_CONFIG: SimulationConfig = {
  mode: 'single',
  integrator: 'rk4',
  timeStep: DEFAULT_PHYSICS_TIMESTEP,
  timeScale: 1.0,
  maxFrameDelta: 0.05,
  maxSubStepsPerFrame: 100,
  durationLimit: null,
  butterflyPerturbationDeg: DEFAULT_BUTTERFLY_PERTURBATION_DEG,
  pendulums: [PENDULUM_A_DEFAULT],
};

/**
 * Builds an initial idle snapshot directly from a simulation configuration
 * without running any physics solver.
 */
export function createInitialSnapshot(config: SimulationConfig): SimulationSnapshot {
  return {
    status: 'idle',
    mode: config.mode,
    integrator: config.integrator,
    timeStep: config.timeStep,
    elapsedTime: 0,
    stepCount: 0,
    pendulums: config.pendulums.map((pendulum) => ({
      id: pendulum.id,
      label: pendulum.label,
      accentColor: pendulum.accentColor,
      parameters: { ...pendulum.parameters },
      state: { ...pendulum.initialState },
      acceleration: null,
      kinematics: null,
      energy: null,
    })),
  };
}
