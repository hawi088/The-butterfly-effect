import { describe, expect, it } from 'vitest';
import type {
  PendulumConfig,
  PendulumPositions,
  PendulumState,
  PendulumVelocities,
  Point2D,
  ScreenTransform,
} from '@/physics/types';

describe('Step 1: Physical data structures', () => {
  it('accepts valid independent state and configuration objects', () => {
    const state: PendulumState = {
      theta1: Math.PI / 4,
      theta2: Math.PI / 6,
      omega1: 0.5,
      omega2: -0.2,
    };
    const config: PendulumConfig = {
      m1: 1.0,
      m2: 1.5,
      L1: 1.2,
      L2: 0.8,
      g: 9.81,
    };

    expect(Object.keys(state).sort()).toEqual(['omega1', 'omega2', 'theta1', 'theta2']);
    expect(Object.keys(config).sort()).toEqual(['L1', 'L2', 'g', 'm1', 'm2']);
  });

  it('defines distinct structures for positions, velocities, 2D points, and screen transforms', () => {
    const p1: Point2D = { x: 0.5, y: 0.8 };
    const p2: Point2D = { x: 1.1, y: 1.4 };

    const positions: PendulumPositions = { mass1: p1, mass2: p2 };
    const velocities: PendulumVelocities = {
      mass1: { x: 0.2, y: -0.1 },
      mass2: { x: 0.4, y: 0.3 },
    };
    const transform: ScreenTransform = {
      pivotX: 400,
      pivotY: 100,
      pixelsPerMeter: 200,
    };

    expect(positions.mass1).toEqual({ x: 0.5, y: 0.8 });
    expect(velocities.mass2).toEqual({ x: 0.4, y: 0.3 });
    expect(transform.pixelsPerMeter).toBe(200);
  });
});
