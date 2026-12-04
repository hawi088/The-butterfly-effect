import { describe, expect, it } from 'vitest';
import type { IntegratorConfig, StateVector, TimeIntegrator } from '@/numerical';
import {
  createInitialSnapshot,
  DEFAULT_PHYSICS_TIMESTEP,
  DEFAULT_SIMULATION_CONFIG,
} from '@/simulation';

describe('Numerical and simulation contracts', () => {
  it('supports generic ODE integrator contract shapes', () => {
    const config: IntegratorConfig = {
      method: 'rk4',
      timeStep: DEFAULT_PHYSICS_TIMESTEP,
    };

    const identityStepper: TimeIntegrator<StateVector> = {
      method: config.method,
      order: 4,
      step: (state) => [...state],
    };

    expect(identityStepper.order).toBe(4);
    expect(identityStepper.step([1, 0, 0, 0], 0, config.timeStep, () => [0, 0, 0, 0])).toEqual([
      1, 0, 0, 0,
    ]);
  });

  it('creates an idle initial snapshot from simulation configuration', () => {
    const snapshot = createInitialSnapshot(DEFAULT_SIMULATION_CONFIG);
    expect(snapshot.status).toBe('idle');
    expect(snapshot.elapsedTime).toBe(0);
    expect(snapshot.stepCount).toBe(0);
    expect(snapshot.pendulums).toHaveLength(1);
    expect(snapshot.pendulums[0]?.id).toBe('pendulum-a');
  });
});
