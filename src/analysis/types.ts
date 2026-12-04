import type { SimulationSnapshot } from '@/simulation';

/**
 * Generic scalar measurement sampled at simulation time t.
 */
export interface TimeSeriesSample {
  readonly time: number;
  readonly value: number;
}

/**
 * Phase-space coordinate pair (theta, omega) at simulation time t.
 */
export interface PhaseSpaceSample {
  readonly time: number;
  readonly theta: number;
  readonly omega: number;
}

/**
 * Energy conservation diagnostic sample at time t.
 */
export interface EnergySample {
  readonly time: number;
  readonly kinetic: number;
  readonly potential: number;
  readonly total: number;
  readonly relativeError: number;
}

/**
 * Wrapped angular distance d(t) between Pendulum A and Pendulum B.
 */
export interface DivergenceSample {
  readonly time: number;
  readonly angularDistance: number;
  readonly logDistance: number | null;
}

/**
 * Numerical estimate of the largest Lyapunov exponent lambda.
 */
export interface LyapunovEstimate {
  readonly exponent: number | null;
  readonly sampleCount: number;
  readonly windowStartTime: number | null;
  readonly windowEndTime: number | null;
}

/**
 * Aggregated metrics displayed in the Analysis Environment (Area C).
 */
export interface AnalysisSummary {
  readonly sampleCount: number;
  readonly elapsedTime: number;
  readonly initialEnergy: number | null;
  readonly currentEnergy: number | null;
  readonly maxRelativeEnergyError: number | null;
  readonly currentAngularDivergence: number | null;
  readonly maxAngularDivergence: number | null;
  readonly lyapunov: LyapunovEstimate;
}

export type AnalysisViewId =
  'overview' | 'angles' | 'velocities' | 'energy' | 'phase-space' | 'butterfly';

/**
 * Contract for the scientific analysis engine.
 */
export interface AnalysisEnginePort {
  record(snapshot: SimulationSnapshot): void;
  reset(): void;
  getSummary(): AnalysisSummary;
}
