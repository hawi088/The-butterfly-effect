import type { AnalysisSummary, AnalysisViewId } from '@/analysis';
import type { IntegratorMethod } from '@/numerical';
import { DEFAULT_INITIAL_STATE, type PendulumParameters, type PendulumState } from '@/physics';
import type { TrailOptions } from '@/rendering';
import {
  createInitialSnapshot,
  DEFAULT_BUTTERFLY_PERTURBATION_DEG,
  DEFAULT_SIMULATION_CONFIG,
  PENDULUM_A_DEFAULT,
  PENDULUM_B_DEFAULT,
  type ExperimentMode,
  type PendulumInstanceConfig,
  type SimulationConfig,
  type SimulationStatus,
} from '@/simulation';
import type { AppShellState, ExperimentPreset, SimulationControllerPort } from './types';

export const EXPERIMENT_PRESETS: readonly ExperimentPreset[] = [
  {
    id: 'standard-90',
    name: 'Standard 90° Release',
    description: 'Single double pendulum released from horizontal (θ₁ = 90°, θ₂ = 90°).',
    mode: 'single',
    initialState: { ...DEFAULT_INITIAL_STATE },
  },
  {
    id: 'butterfly-challenge',
    name: 'Butterfly Challenge',
    description: 'Twin pendulums: θ₁,A = 90.0° vs θ₁,B = 90.1° with identical parameters.',
    mode: 'butterfly',
    initialState: { ...DEFAULT_INITIAL_STATE },
    butterflyPerturbationDeg: DEFAULT_BUTTERFLY_PERTURBATION_DEG,
  },
  {
    id: 'small-angle',
    name: 'Small-Angle Regime',
    description: 'Near-equilibrium release (θ₁ = 10°, θ₂ = 10°) for quasi-linear motion.',
    mode: 'single',
    initialState: {
      theta1: (10 * Math.PI) / 180,
      theta2: (10 * Math.PI) / 180,
      omega1: 0,
      omega2: 0,
    },
  },
  {
    id: 'high-energy-inverted',
    name: 'Inverted High-Energy',
    description: 'Near-inverted configuration (θ₁ = 165°, θ₂ = 170°) with rapid onset of chaos.',
    mode: 'butterfly',
    initialState: {
      theta1: (165 * Math.PI) / 180,
      theta2: (170 * Math.PI) / 180,
      omega1: 0,
      omega2: 0,
    },
    butterflyPerturbationDeg: DEFAULT_BUTTERFLY_PERTURBATION_DEG,
  },
];

const INITIAL_ANALYSIS_SUMMARY: AnalysisSummary = {
  sampleCount: 0,
  elapsedTime: 0,
  initialEnergy: null,
  currentEnergy: null,
  maxRelativeEnergyError: null,
  currentAngularDivergence: null,
  maxAngularDivergence: null,
  lyapunov: {
    exponent: null,
    sampleCount: 0,
    windowStartTime: null,
    windowEndTime: null,
  },
};

const DEFAULT_TRAIL_OPTIONS: TrailOptions = {
  enabled: true,
  maxPoints: 600,
  lineWidth: 2,
  fadeOut: true,
};

function buildPendulumsForConfig(
  mode: ExperimentMode,
  parameters: PendulumParameters,
  initialState: PendulumState,
  butterflyPerturbationDeg: number,
): readonly PendulumInstanceConfig[] {
  const pendulumA: PendulumInstanceConfig = {
    ...PENDULUM_A_DEFAULT,
    parameters: { ...parameters },
    initialState: { ...initialState },
  };

  if (mode === 'single') {
    return [pendulumA];
  }

  const perturbationRad = (butterflyPerturbationDeg * Math.PI) / 180;
  const pendulumB: PendulumInstanceConfig = {
    ...PENDULUM_B_DEFAULT,
    parameters: { ...parameters },
    initialState: {
      ...initialState,
      theta1: initialState.theta1 + perturbationRad,
    },
  };

  return [pendulumA, pendulumB];
}

/**
 * Application controller mediating between the React UI shell and the core
 * simulation/analysis contracts. Physics and numerical stepping will attach here.
 */
export class SimulationController implements SimulationControllerPort {
  private state: AppShellState;
  private readonly listeners = new Set<() => void>();

  constructor(initialConfig: SimulationConfig = DEFAULT_SIMULATION_CONFIG) {
    this.state = {
      config: initialConfig,
      snapshot: createInitialSnapshot(initialConfig),
      analysis: INITIAL_ANALYSIS_SUMMARY,
      trailOptions: DEFAULT_TRAIL_OPTIONS,
      activeAnalysisView: 'overview',
      activePresetId: 'standard-90',
    };
  }

  getState(): AppShellState {
    return this.state;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  start(): void {
    this.updateSnapshotStatus('running');
  }

  pause(): void {
    if (this.state.snapshot.status === 'running') {
      this.updateSnapshotStatus('paused');
    }
  }

  reset(): void {
    this.state = {
      ...this.state,
      snapshot: createInitialSnapshot(this.state.config),
      analysis: INITIAL_ANALYSIS_SUMMARY,
    };
    this.notify();
  }

  stepOnce(): void {
    // Lifecycle shell transition only; numerical physics stepping will be wired in the simulation engine phase.
    const nextStatus: SimulationStatus =
      this.state.snapshot.status === 'idle' || this.state.snapshot.status === 'running'
        ? 'paused'
        : this.state.snapshot.status;
    this.updateSnapshotStatus(nextStatus);
  }

  setMode(mode: ExperimentMode): void {
    const primary = this.getPrimaryPendulum();
    const pendulums = buildPendulumsForConfig(
      mode,
      primary.parameters,
      primary.initialState,
      this.state.config.butterflyPerturbationDeg,
    );
    this.reconfigure({
      ...this.state.config,
      mode,
      pendulums,
    });
  }

  setIntegrator(integrator: IntegratorMethod): void {
    this.reconfigure({
      ...this.state.config,
      integrator,
    });
  }

  setTimeStep(timeStep: number): void {
    if (!Number.isFinite(timeStep) || timeStep <= 0) {
      return;
    }
    this.reconfigure({
      ...this.state.config,
      timeStep,
    });
  }

  setTimeScale(timeScale: number): void {
    if (!Number.isFinite(timeScale) || timeScale <= 0) {
      return;
    }
    this.state = {
      ...this.state,
      config: {
        ...this.state.config,
        timeScale,
      },
    };
    this.notify();
  }

  setButterflyPerturbationDeg(butterflyPerturbationDeg: number): void {
    if (!Number.isFinite(butterflyPerturbationDeg)) {
      return;
    }
    const primary = this.getPrimaryPendulum();
    const pendulums = buildPendulumsForConfig(
      this.state.config.mode,
      primary.parameters,
      primary.initialState,
      butterflyPerturbationDeg,
    );
    this.reconfigure({
      ...this.state.config,
      butterflyPerturbationDeg,
      pendulums,
    });
  }

  updateParameters(partial: Partial<PendulumParameters>): void {
    const primary = this.getPrimaryPendulum();
    const nextParameters: PendulumParameters = {
      ...primary.parameters,
      ...partial,
    };
    const pendulums = buildPendulumsForConfig(
      this.state.config.mode,
      nextParameters,
      primary.initialState,
      this.state.config.butterflyPerturbationDeg,
    );
    this.reconfigure({
      ...this.state.config,
      pendulums,
    });
  }

  updateInitialState(partial: Partial<PendulumState>): void {
    const primary = this.getPrimaryPendulum();
    const nextInitialState: PendulumState = {
      ...primary.initialState,
      ...partial,
    };
    const pendulums = buildPendulumsForConfig(
      this.state.config.mode,
      primary.parameters,
      nextInitialState,
      this.state.config.butterflyPerturbationDeg,
    );
    this.reconfigure(
      {
        ...this.state.config,
        pendulums,
      },
      'custom',
    );
  }

  setTrailOptions(partial: Partial<TrailOptions>): void {
    this.state = {
      ...this.state,
      trailOptions: {
        ...this.state.trailOptions,
        ...partial,
      },
    };
    this.notify();
  }

  setActiveAnalysisView(activeAnalysisView: AnalysisViewId): void {
    this.state = {
      ...this.state,
      activeAnalysisView,
    };
    this.notify();
  }

  applyPreset(presetId: string): void {
    const preset = EXPERIMENT_PRESETS.find((item) => item.id === presetId);
    if (!preset) {
      return;
    }

    const perturbationDeg =
      preset.butterflyPerturbationDeg ?? this.state.config.butterflyPerturbationDeg;
    const primary = this.getPrimaryPendulum();
    const pendulums = buildPendulumsForConfig(
      preset.mode,
      primary.parameters,
      preset.initialState,
      perturbationDeg,
    );

    this.reconfigure(
      {
        ...this.state.config,
        mode: preset.mode,
        butterflyPerturbationDeg: perturbationDeg,
        pendulums,
      },
      preset.id,
    );
  }

  private getPrimaryPendulum(): PendulumInstanceConfig {
    return this.state.config.pendulums[0] ?? PENDULUM_A_DEFAULT;
  }

  private reconfigure(config: SimulationConfig, activePresetId = this.state.activePresetId): void {
    this.state = {
      ...this.state,
      config,
      snapshot: createInitialSnapshot(config),
      analysis: INITIAL_ANALYSIS_SUMMARY,
      activePresetId,
    };
    this.notify();
  }

  private updateSnapshotStatus(status: SimulationStatus): void {
    if (this.state.snapshot.status === status) {
      return;
    }
    this.state = {
      ...this.state,
      snapshot: {
        ...this.state.snapshot,
        status,
      },
    };
    this.notify();
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }
}
