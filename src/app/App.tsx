import { useEffect, useMemo, useState } from 'react';
import {
  AnalysisPanel,
  ControlPanel,
  ExperimentPanel,
  SimulationCanvas,
  SimulationToolbar,
} from '@/components';
import { EXPERIMENT_PRESETS, SimulationController } from './SimulationController';

export function App() {
  const controller = useMemo(() => new SimulationController(), []);
  const [appState, setAppState] = useState(() => controller.getState());

  useEffect(() => {
    return controller.subscribe(() => {
      setAppState(controller.getState());
    });
  }, [controller]);

  const { config, snapshot, analysis, trailOptions, activeAnalysisView, activePresetId } = appState;

  return (
    <div className="chaos-lab-shell">
      <SimulationToolbar
        status={snapshot.status}
        mode={config.mode}
        elapsedTime={snapshot.elapsedTime}
        stepCount={snapshot.stepCount}
        onStart={() => controller.start()}
        onPause={() => controller.pause()}
        onReset={() => controller.reset()}
        onStepOnce={() => controller.stepOnce()}
        onModeChange={(mode) => controller.setMode(mode)}
      />

      <main className="lab-workspace">
        <div className="workspace-primary">
          <SimulationCanvas snapshot={snapshot} trailOptions={trailOptions} />
          <ExperimentPanel
            presets={EXPERIMENT_PRESETS}
            activePresetId={activePresetId}
            trailOptions={trailOptions}
            onApplyPreset={(presetId) => controller.applyPreset(presetId)}
            onToggleTrails={(enabled) => controller.setTrailOptions({ enabled })}
          />
          <AnalysisPanel
            summary={analysis}
            activeView={activeAnalysisView}
            mode={config.mode}
            onSelectView={(view) => controller.setActiveAnalysisView(view)}
          />
        </div>

        <aside className="workspace-sidebar">
          <ControlPanel
            config={config}
            onUpdateParameters={(partial) => controller.updateParameters(partial)}
            onUpdateInitialState={(partial) => controller.updateInitialState(partial)}
            onSetIntegrator={(method) => controller.setIntegrator(method)}
            onSetTimeStep={(timeStep) => controller.setTimeStep(timeStep)}
            onSetTimeScale={(timeScale) => controller.setTimeScale(timeScale)}
            onSetButterflyPerturbationDeg={(deg) => controller.setButterflyPerturbationDeg(deg)}
          />
        </aside>
      </main>
    </div>
  );
}
