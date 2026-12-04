import { useEffect, useRef } from 'react';
import type { TrailOptions } from '@/rendering';
import type { SimulationSnapshot } from '@/simulation';

export interface SimulationCanvasProps {
  readonly snapshot: SimulationSnapshot;
  readonly trailOptions: TrailOptions;
}

function toDegrees(radians: number): string {
  return ((radians * 180) / Math.PI).toFixed(1);
}

/**
 * Area A: Simulation Environment shell.
 * Hosts the HTML Canvas 2D surface and live angular state telemetry.
 * Kinematics and pendulum rendering will plug in through SimulationRendererPort.
 */
export function SimulationCanvas({ snapshot, trailOptions }: SimulationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth || 640;
    const height = canvas.clientHeight || 420;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Clear laboratory backdrop
    ctx.fillStyle = '#090d14';
    ctx.fillRect(0, 0, width, height);

    // Draw subtle coordinate grid
    const gridSpacing = 32;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    for (let x = gridSpacing; x < width; x += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = gridSpacing; y < height; y += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Draw fixed pivot reference reticle (top-center)
    const pivotX = width / 2;
    const pivotY = height * 0.28;

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(pivotX, height - 24);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(pivotX, pivotY, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('FIXED PIVOT (0, 0) · +y DOWNWARD', pivotX, pivotY - 16);
    ctx.fillText(
      'RENDERING ENGINE SHELL READY — AWAITING PHYSICS & KINEMATICS IMPLEMENTATION',
      pivotX,
      height - 28,
    );
  }, [snapshot]);

  return (
    <section className="lab-panel simulation-stage" aria-label="Area A: Simulation Environment">
      <div className="panel-header">
        <div>
          <span className="area-tag">AREA A</span>
          <h2>Simulation Environment</h2>
        </div>
        <span className="panel-meta">
          Integrator: {snapshot.integrator.toUpperCase()} · h = {snapshot.timeStep}s · Trails:{' '}
          {trailOptions.enabled ? 'ON' : 'OFF'}
        </span>
      </div>

      <div className="canvas-wrapper">
        <canvas
          ref={canvasRef}
          className="simulation-canvas"
          aria-label="Double pendulum simulation canvas"
        />

        <div className="stage-hud" aria-label="Current angular state">
          {snapshot.pendulums.map((pendulum) => (
            <div key={pendulum.id} className="hud-card">
              <div className="hud-card-title">
                <span
                  className="swatch"
                  style={{ backgroundColor: pendulum.accentColor }}
                  aria-hidden="true"
                />
                <span>{pendulum.label}</span>
              </div>
              <dl className="hud-grid">
                <div>
                  <dt>θ₁</dt>
                  <dd>{toDegrees(pendulum.state.theta1)}°</dd>
                </div>
                <div>
                  <dt>θ₂</dt>
                  <dd>{toDegrees(pendulum.state.theta2)}°</dd>
                </div>
                <div>
                  <dt>ω₁</dt>
                  <dd>{pendulum.state.omega1.toFixed(2)} rad/s</dd>
                </div>
                <div>
                  <dt>ω₂</dt>
                  <dd>{pendulum.state.omega2.toFixed(2)} rad/s</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
