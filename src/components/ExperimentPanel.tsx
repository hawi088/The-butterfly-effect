import type { ExperimentPreset } from '@/app/types';
import type { TrailOptions } from '@/rendering';

export interface ExperimentPanelProps {
  readonly presets: readonly ExperimentPreset[];
  readonly activePresetId: string;
  readonly trailOptions: TrailOptions;
  readonly onApplyPreset: (presetId: string) => void;
  readonly onToggleTrails: (enabled: boolean) => void;
}

export function ExperimentPanel({
  presets,
  activePresetId,
  trailOptions,
  onApplyPreset,
  onToggleTrails,
}: ExperimentPanelProps) {
  return (
    <section
      className="lab-panel experiment-panel"
      aria-label="Experiment presets and visual options"
    >
      <div className="panel-header">
        <div>
          <span className="area-tag">EXPERIMENTS</span>
          <h2>Presets &amp; Display</h2>
        </div>
        <label className="checkbox-toggle">
          <input
            type="checkbox"
            checked={trailOptions.enabled}
            onChange={(event) => onToggleTrails(event.target.checked)}
          />
          <span>Motion trails</span>
        </label>
      </div>

      <div className="preset-grid">
        {presets.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className={`preset-card ${activePresetId === preset.id ? 'is-active' : ''}`}
            onClick={() => onApplyPreset(preset.id)}
          >
            <span className="preset-title">{preset.name}</span>
            <span className="preset-description">{preset.description}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
