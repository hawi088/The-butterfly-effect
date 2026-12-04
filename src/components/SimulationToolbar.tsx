import type { ExperimentMode, SimulationStatus } from '@/simulation';

export interface SimulationToolbarProps {
  readonly status: SimulationStatus;
  readonly mode: ExperimentMode;
  readonly elapsedTime: number;
  readonly stepCount: number;
  readonly onStart: () => void;
  readonly onPause: () => void;
  readonly onReset: () => void;
  readonly onStepOnce: () => void;
  readonly onModeChange: (mode: ExperimentMode) => void;
}

const STATUS_LABELS: Record<SimulationStatus, string> = {
  idle: 'IDLE',
  running: 'RUNNING',
  paused: 'PAUSED',
  completed: 'COMPLETED',
};

export function SimulationToolbar({
  status,
  mode,
  elapsedTime,
  stepCount,
  onStart,
  onPause,
  onReset,
  onStepOnce,
  onModeChange,
}: SimulationToolbarProps) {
  return (
    <header className="lab-toolbar" aria-label="Simulation controls">
      <div className="lab-brand">
        <div className="lab-brand-mark" aria-hidden="true">
          <span className="lab-brand-dot" />
        </div>
        <div>
          <h1 className="lab-title">CHAOS LAB</h1>
          <p className="lab-subtitle">Double Pendulum Scientific Computing Environment</p>
        </div>
      </div>

      <div className="toolbar-group" role="group" aria-label="Experiment mode">
        <button
          type="button"
          className={`mode-btn ${mode === 'single' ? 'is-active' : ''}`}
          onClick={() => onModeChange('single')}
        >
          Single Pendulum
        </button>
        <button
          type="button"
          className={`mode-btn ${mode === 'butterfly' ? 'is-active' : ''}`}
          onClick={() => onModeChange('butterfly')}
        >
          Butterfly Challenge
        </button>
      </div>

      <div className="toolbar-group" role="group" aria-label="Simulation lifecycle">
        <button
          type="button"
          className="action-btn is-primary"
          onClick={onStart}
          disabled={status === 'running'}
        >
          Start
        </button>
        <button
          type="button"
          className="action-btn"
          onClick={onPause}
          disabled={status !== 'running'}
        >
          Pause
        </button>
        <button
          type="button"
          className="action-btn"
          onClick={onStepOnce}
          disabled={status === 'running'}
        >
          Step
        </button>
        <button type="button" className="action-btn" onClick={onReset}>
          Reset
        </button>
      </div>

      <div className="toolbar-telemetry">
        <span className={`status-pill status-${status}`}>{STATUS_LABELS[status]}</span>
        <div className="telemetry-readout">
          <span className="telemetry-label">t</span>
          <span className="telemetry-value">{elapsedTime.toFixed(3)} s</span>
        </div>
        <div className="telemetry-readout">
          <span className="telemetry-label">steps</span>
          <span className="telemetry-value">{stepCount}</span>
        </div>
      </div>
    </header>
  );
}
