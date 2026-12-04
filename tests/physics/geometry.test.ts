import { describe, expect, it } from 'vitest';
import { toScreenCoordinates } from '@/physics/Geometry';
import type { Point2D, ScreenTransform } from '@/physics/types';

describe('Step 4: toScreenCoordinates', () => {
  const transform: ScreenTransform = {
    pivotX: 400,
    pivotY: 100,
    pixelsPerMeter: 200,
  };

  it('maps the physical pivot (0, 0) to (pivotX, pivotY)', () => {
    expect(toScreenCoordinates({ x: 0, y: 0 }, transform)).toEqual({ x: 400, y: 100 });
  });

  it('maps 1 meter to pixelsPerMeter pixels along +x and downward +y', () => {
    expect(toScreenCoordinates({ x: 1, y: 0 }, transform)).toEqual({ x: 600, y: 100 });
    expect(toScreenCoordinates({ x: 0, y: 1 }, transform)).toEqual({ x: 400, y: 300 });
  });

  it('maps arbitrary physical coordinates to exact screen pixel coordinates', () => {
    const position: Point2D = { x: 0.5, y: 0.8 };
    expect(toScreenCoordinates(position, transform)).toEqual({ x: 500, y: 260 });
  });

  it('does not mutate the original physical coordinates when screen scale changes', () => {
    const physicalPosition: Point2D = { x: 0.75, y: -0.4 };
    const zoomedOut = toScreenCoordinates(physicalPosition, {
      ...transform,
      pixelsPerMeter: 100,
    });
    const zoomedIn = toScreenCoordinates(physicalPosition, {
      ...transform,
      pixelsPerMeter: 350,
    });

    expect(physicalPosition).toEqual({ x: 0.75, y: -0.4 });
    expect(zoomedOut).not.toEqual(zoomedIn);
  });

  it('rejects invalid screen scales and non-finite coordinates', () => {
    const validPos: Point2D = { x: 0.5, y: 0.5 };

    expect(() => toScreenCoordinates(validPos, { ...transform, pixelsPerMeter: 0 })).toThrow(
      RangeError,
    );
    expect(() => toScreenCoordinates(validPos, { ...transform, pixelsPerMeter: -150 })).toThrow(
      RangeError,
    );
    expect(() =>
      toScreenCoordinates(validPos, { ...transform, pixelsPerMeter: Number.NaN }),
    ).toThrow(RangeError);
    expect(() =>
      toScreenCoordinates(validPos, { ...transform, pivotX: Number.POSITIVE_INFINITY }),
    ).toThrow(RangeError);
    expect(() => toScreenCoordinates({ x: Number.NaN, y: 0 }, transform)).toThrow(RangeError);
  });
});
