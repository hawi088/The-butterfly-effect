import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App, SimulationController } from '@/app';

describe('CHAOS LAB application shell', () => {
  it('renders the toolbar and all three laboratory workspace areas', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'CHAOS LAB' })).toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: /Area A: Simulation Environment/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: /Area B: Experiment Control Panel/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: /Area C: Analysis Environment/i }),
    ).toBeInTheDocument();
  });

  it('transitions simulation lifecycle states and switches between Single and Butterfly modes', () => {
    render(<App />);

    expect(screen.getByText('IDLE')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(screen.getByText('RUNNING')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    expect(screen.getByText('PAUSED')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Butterfly Challenge' }));
    expect(screen.getByText('Pendulum A')).toBeInTheDocument();
    expect(screen.getByText('Pendulum B')).toBeInTheDocument();
    expect(screen.getByText('IDLE')).toBeInTheDocument();
  });

  it('updates parameters cleanly through SimulationController', () => {
    const controller = new SimulationController();
    controller.setMode('butterfly');
    controller.updateParameters({ m1: 2.5, g: 3.71 });

    const { config, snapshot } = controller.getState();
    expect(config.pendulums).toHaveLength(2);
    expect(config.pendulums[0]?.parameters.m1).toBe(2.5);
    expect(config.pendulums[1]?.parameters.g).toBe(3.71);
    expect(snapshot.status).toBe('idle');
  });
});
