import type { AnalysisSummary, AnalysisViewId } from '@/analysis';
import type { ExperimentMode } from '@/simulation';

export interface AnalysisPanelProps {
  readonly summary: AnalysisSummary;
  readonly activeView: AnalysisViewId;
  readonly mode: ExperimentMode;
  readonly onSelectView: (view: AnalysisViewId) => void;
}

const ANALYSIS_TABS: ReadonlyArray<{ readonly id: AnalysisViewId; readonly label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'angles', label: 'Angles θ(t)' },
  { id: 'velocities', label: 'Velocities ω(t)' },
  { id: 'energy', label: 'Energy E(t)' },
  { id: 'phase-space', label: 'Phase Space' },
  { id: 'butterfly', label: 'Divergence d(t)' },
];

function formatMetric(value: number | null, unit: string, precision = 4): string {
  if (value === null) {
    return '—';
  }
  return `${value.toFixed(precision)} ${unit}`.trim();
}

/**
 * Area C: Analysis Environment shell.
 * Displays scientific telemetry readouts and graph slots for time-series,
 * energy conservation, phase space, and Lyapunov divergence analysis.
 */
export function AnalysisPanel({ summary, activeView, mode, onSelectView }: AnalysisPanelProps) {
  return (
    <section className="lab-panel analysis-panel" aria-label="Area C: Analysis Environment">
      <div className="panel-header">
        <div>
          <span className="area-tag">AREA C</span>
          <h2>Analysis Environment</h2>
        </div>
        <span className="panel-meta">Samples: {summary.sampleCount}</span>
      </div>

      <div className="analysis-tabs" role="tablist" aria-label="Scientific analysis views">
        {ANALYSIS_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeView === tab.id}
            className={`tab-btn ${activeView === tab.id ? 'is-active' : ''}`}
            onClick={() => onSelectView(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <span className="metric-label">Total Energy E</span>
          <span className="metric-value">{formatMetric(summary.currentEnergy, 'J')}</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Max Relative Error ε_E</span>
          <span className="metric-value">
            {summary.maxRelativeEnergyError === null
              ? '—'
              : summary.maxRelativeEnergyError.toExponential(2)}
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Angular Divergence d(t)</span>
          <span className="metric-value">
            {mode === 'butterfly'
              ? formatMetric(summary.currentAngularDivergence, 'rad')
              : 'Single mode'}
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Lyapunov Estimate λ</span>
          <span className="metric-value">
            {mode === 'butterfly' ? formatMetric(summary.lyapunov.exponent, 's⁻¹') : 'Single mode'}
          </span>
        </div>
      </div>

      <div className="chart-placeholder" role="region" aria-label="Active analysis chart viewport">
        <p className="chart-placeholder-title">
          {ANALYSIS_TABS.find((t) => t.id === activeView)?.label} Plot Viewport
        </p>
        <p className="chart-placeholder-subtitle">
          Analysis contracts are established. Time-series, energy drift, phase-space (θ, ω), and
          Lyapunov divergence graphs will populate once the physics and simulation engines are
          implemented.
        </p>
      </div>
    </section>
  );
}
