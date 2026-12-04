import type { SimulationSnapshot } from '@/simulation';

/**
 * Canvas viewport geometry and pixel density.
 */
export interface ViewportDimensions {
  readonly width: number;
  readonly height: number;
  readonly devicePixelRatio: number;
}

/**
 * Screen-space pixel coordinates on the HTML Canvas.
 */
export interface ScreenPoint {
  readonly x: number;
  readonly y: number;
}

/**
 * Mapping between physical meters (+y downward from pivot) and Canvas pixels.
 */
export interface CoordinateTransformConfig {
  readonly pivotX: number;
  readonly pivotY: number;
  readonly pixelsPerMeter: number;
}

/**
 * Visual configuration for motion trails behind mass 2.
 */
export interface TrailOptions {
  readonly enabled: boolean;
  readonly maxPoints: number;
  readonly lineWidth: number;
  readonly fadeOut: boolean;
}

/**
 * Input payload passed to the Canvas rendering engine each frame.
 */
export interface RenderFramePayload {
  readonly snapshot: SimulationSnapshot;
  readonly viewport: ViewportDimensions;
  readonly trail: TrailOptions;
  readonly showAngleGuides: boolean;
}

/**
 * Contract for the pure Canvas 2D rendering layer.
 * Implementations consume SimulationSnapshot values without computing physics.
 */
export interface SimulationRendererPort {
  resize(viewport: ViewportDimensions): void;
  render(payload: RenderFramePayload): void;
  clearTrails(): void;
  dispose(): void;
}
