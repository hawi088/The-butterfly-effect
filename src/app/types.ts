import type { AnalysisSummary, AnalysisViewId } from '@/analysis';
import type { IntegratorMethod } from '@/numerical';
import type { PendulumParameters, PendulumState } from '@/physics';
import type { TrailOptions } from '@/rendering';
import type { ExperimentMode, SimulationConfig, SimulationSnapshot } from '@/simulation';

export interface ExperimentPreset {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly mode: ExperimentMode;
  readonly initialState: PendulumState;
  readonly butterflyPerturbationDeg?: number;
}

export interface AppShellState {
  readonly config: SimulationConfig;
  readonly snapshot: SimulationSnapshot;
  readonly analysis: AnalysisSummary;
  readonly trailOptions: TrailOptions;
  readonly activeAnalysisView: AnalysisViewId;
  readonly activePresetId: string;
}

export interface SimulationControllerPort {
  getState(): AppShellState;
  subscribe(listener: () => void): () => void;
  start(): void;
  pause(): void;
  reset(): void;
  stepOnce(): void;
  setMode(mode: ExperimentMode): void;
  setIntegrator(method: IntegratorMethod): void;
  setTimeStep(timeStep: number): void;
  setTimeScale(timeScale: number): void;
  setButterflyPerturbationDeg(deg: number): void;
  updateParameters(partial: Partial<PendulumParameters>): void;
  updateInitialState(partial: Partial<PendulumState>): void;
  setTrailOptions(partial: Partial<TrailOptions>): void;
  setActiveAnalysisView(view: AnalysisViewId): void;
  applyPreset(presetId: string): void;
}
