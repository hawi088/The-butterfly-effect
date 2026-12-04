import type { ForceVector2, MassMatrix2x2 } from './types';
import { normalizeZero } from './validation';

/**
 * Solves a 2x2 linear system A * x = b using Gaussian elimination with partial pivoting
 * rather than forming an explicit matrix inverse.
 */
export function solveLinearSystem2x2(
  matrix: MassMatrix2x2,
  rhs: ForceVector2,
): readonly [number, number] {
  const [[a00, a01], [a10, a11]] = matrix;
  const [b0, b1] = rhs;

  // Choose pivot row by largest magnitude in column 0 for numerical stability.
  const swapRows = Math.abs(a10) > Math.abs(a00);
  const r00 = swapRows ? a10 : a00;
  const r01 = swapRows ? a11 : a01;
  const r10 = swapRows ? a00 : a10;
  const r11 = swapRows ? a01 : a11;
  const rhs0 = swapRows ? b1 : b0;
  const rhs1 = swapRows ? b0 : b1;

  if (r00 === 0 || !Number.isFinite(r00)) {
    throw new Error('Linear system is singular or non-finite in column 0.');
  }

  const factor = r10 / r00;
  const reducedPivot = r11 - factor * r01;
  const reducedRhs = rhs1 - factor * rhs0;

  if (reducedPivot === 0 || !Number.isFinite(reducedPivot)) {
    throw new Error('Linear system is singular or non-finite in column 1.');
  }

  const x1 = reducedRhs / reducedPivot;
  const x0 = (rhs0 - r01 * x1) / r00;

  return [normalizeZero(x0), normalizeZero(x1)];
}
