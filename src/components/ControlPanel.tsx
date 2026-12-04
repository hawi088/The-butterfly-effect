import type { IntegratorMethod } from '@/numerical';
import { PENDULUM_PARAMETER_BOUNDS, type PendulumParameters, type PendulumState } from '@/physics';
import type { SimulationConfig } from '@/simulation';

export interface ControlPanelProps {
  readonly config: SimulationConfig;
  readonly onUpdateParameters: (partial: Partial<PendulumParameters>) => void;
  readonly onUpdateInitialState: (partial: Partial<PendulumState>) => void;
  readonly onSetIntegrator: (method: IntegratorMethod) => void;
  readonly onSetTimeStep: (timeStep: number) => void;
  readonly onSetTimeScale: (timeScale: number) => void;
  readonly onSetButterflyPerturbationDeg: (deg: number) => void;
}

interface ParameterSliderRowProps {
  readonly id: string;
  readonly label: string;
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly unit: string;
  readonly onChange: (value: number) => void;
}

function ParameterSliderRow({
  id,
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: ParameterSliderRowProps) {
  return (
    <div className="control-row">
      <div className="control-row-header">
        <label htmlFor={id}>{label}</label>
        <span className="control-readout">
          {value.toFixed(2)} {unit}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}

/**
 * Area B: Experiment Control Panel.
 * Exposes physical parameters, initial state conditions, and numerical solver settings.
 */
export function ControlPanel({
  config,
  onUpdateParameters,
  onUpdateInitialState,
  onSetIntegrator,
  onSetTimeStep,
  onSetTimeScale,
  onSetButterflyPerturbationDeg,
}: ControlPanelProps) {
  const primary = config.pendulums[0];
  if (!primary) {
    return null;
  }

  const { parameters, initialState } = primary;
  const theta1Deg = (initialState.theta1 * 180) / Math.PI;
  const theta2Deg = (initialState.theta2 * 180) / Math.PI;

  return (
    <section className="lab-panel control-panel" aria-label="Area B: Experiment Control Panel">
      <div className="panel-header">
        <div>
          <span className="area-tag">AREA B</span>
          <h2>Experiment Control Panel</h2>
        </div>
      </div>

      <div className="control-sections">
        <div className="control-group">
          <h3>Physical Parameters</h3>
          <ParameterSliderRow
            id="param-m1"
            label="Mass 1 (m₁)"
            value={parameters.m1}
            {...PENDULUM_PARAMETER_BOUNDS.m1}
            onChange={(m1) => onUpdateParameters({ m1 })}
          />
          <ParameterSliderRow
            id="param-m2"
            label="Mass 2 (m₂)"
            value={parameters.m2}
            {...PENDULUM_PARAMETER_BOUNDS.m2}
            onChange={(m2) => onUpdateParameters({ m2 })}
          />
          <ParameterSliderRow
            id="param-l1"
            label="Length 1 (L₁)"
            value={parameters.L1}
            {...PENDULUM_PARAMETER_BOUNDS.L1}
            onChange={(L1) => onUpdateParameters({ L1 })}
          />
          <ParameterSliderRow
            id="param-l2"
            label="Length 2 (L₂)"
            value={parameters.L2}
            {...PENDULUM_PARAMETER_BOUNDS.L2}
            onChange={(L2) => onUpdateParameters({ L2 })}
          />
          <ParameterSliderRow
            id="param-g"
            label="Gravity (g)"
            value={parameters.g}
            {...PENDULUM_PARAMETER_BOUNDS.g}
            onChange={(g) => onUpdateParameters({ g })}
          />
          <ParameterSliderRow
            id="param-damping1"
            label="Damping 1 (c₁)"
            value={parameters.damping1}
            {...PENDULUM_PARAMETER_BOUNDS.damping1}
            onChange={(damping1) => onUpdateParameters({ damping1 })}
          />
          <ParameterSliderRow
            id="param-damping2"
            label="Damping 2 (c₂)"
            value={parameters.damping2}
            {...PENDULUM_PARAMETER_BOUNDS.damping2}
            onChange={(damping2) => onUpdateParameters({ damping2 })}
          />
        </div>

        <div className="control-group">
          <h3>Initial Conditions</h3>
          <ParameterSliderRow
            id="init-theta1"
            label="Initial Angle 1 (θ₁,₀)"
            value={theta1Deg}
            min={-180}
            max={180}
            step={0.5}
            unit="°"
            onChange={(deg) => onUpdateInitialState({ theta1: (deg * Math.PI) / 180 })}
          />
          <ParameterSliderRow
            id="init-theta2"
            label="Initial Angle 2 (θ₂,₀)"
            value={theta2Deg}
            min={-180}
            max={180}
            step={0.5}
            unit="°"
            onChange={(deg) => onUpdateInitialState({ theta2: (deg * Math.PI) / 180 })}
          />
          <ParameterSliderRow
            id="init-omega1"
            label="Angular Velocity 1 (ω₁,₀)"
            value={initialState.omega1}
            min={-10}
            max={10}
            step={0.1}
            unit="rad/s"
            onChange={(omega1) => onUpdateInitialState({ omega1 })}
          />
          <ParameterSliderRow
            id="init-omega2"
            label="Angular Velocity 2 (ω₂,₀)"
            value={initialState.omega2}
            min={-10}
            max={10}
            step={0.1}
            unit="rad/s"
            onChange={(omega2) => onUpdateInitialState({ omega2 })}
          />

          {config.mode === 'butterfly' && (
            <ParameterSliderRow
              id="butterfly-delta"
              label="Butterfly Perturbation (Δθ₁)"
              value={config.butterflyPerturbationDeg}
              min={0.01}
              max={5}
              step={0.01}
              unit="°"
              onChange={onSetButterflyPerturbationDeg}
            />
          )}
        </div>

        <div className="control-group">
          <h3>Numerical Integrator</h3>
          <div className="select-row">
            <label htmlFor="integrator-select">Method</label>
            <select
              id="integrator-select"
              value={config.integrator}
              onChange={(event) => onSetIntegrator(event.target.value as IntegratorMethod)}
            >
              <option value="rk4">RK4 (4th-Order Runge-Kutta)</option>
              <option value="euler">Forward Euler (1st-Order)</option>
            </select>
          </div>
          <div className="select-row">
            <label htmlFor="timestep-select">Step Size (h)</label>
            <select
              id="timestep-select"
              value={config.timeStep}
              onChange={(event) => onSetTimeStep(Number(event.target.value))}
            >
              <option value={0.01}>0.010 s (100 Hz)</option>
              <option value={0.005}>0.005 s (200 Hz)</option>
              <option value={0.0025}>0.0025 s (400 Hz)</option>
              <option value={0.001}>0.001 s (1000 Hz)</option>
            </select>
          </div>
          <div className="select-row">
            <label htmlFor="timescale-select">Playback Speed</label>
            <select
              id="timescale-select"
              value={config.timeScale}
              onChange={(event) => onSetTimeScale(Number(event.target.value))}
            >
              <option value={0.25}>0.25×</option>
              <option value={0.5}>0.5×</option>
              <option value={1}>1.0×</option>
              <option value={2}>2.0×</option>
            </select>
          </div>
        </div>
      </div>
    </section>
  );
}
