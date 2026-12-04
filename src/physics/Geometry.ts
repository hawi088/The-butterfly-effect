import type { Point2D, ScreenTransform } from './types';
import { assertFiniteNumber, assertPositiveFinite, normalizeZero } from './validation';

export type { ScreenTransform } from './types';

/**
 * Validates that a screen coordinate transform has finite pivot coordinates
 * and a strictly positive pixels-per-meter scale factor.
 */
export function validateScreenTransform(transform: ScreenTransform): void {
  assertFiniteNumber(transform.pivotX, 'transform.pivotX');
  assertFiniteNumber(transform.pivotY, 'transform.pivotY');
  assertPositiveFinite(transform.pixelsPerMeter, 'transform.pixelsPerMeter');
}

/**
 * Maps a physical position in meters (+x right, +y downward from pivot)
 * into screen pixel coordinates without mutating the input position.
 */
export function toScreenCoordinates(position: Point2D, transform: ScreenTransform): Point2D {
  assertFiniteNumber(position.x, 'position.x');
  assertFiniteNumber(position.y, 'position.y');
  validateScreenTransform(transform);

  return {
    x: normalizeZero(transform.pivotX + transform.pixelsPerMeter * position.x),
    y: normalizeZero(transform.pivotY + transform.pixelsPerMeter * position.y),
  };
}
