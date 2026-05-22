export type Matrix = number[][];

export const charToNum = (char: string): number => {
  const upper = char.toUpperCase();
  if (upper === ' ') return 0;
  const code = upper.charCodeAt(0);
  if (code >= 65 && code <= 90) return code - 64;
  return 0; // Replace non-alphabet characters with 0 (space)
};

export const numToChar = (num: number): string => {
  // Round to nearest integer to fix floating point inaccuracies from inversions
  const rounded = Math.round(num);
  if (rounded === 0) return ' ';
  if (rounded >= 1 && rounded <= 26) return String.fromCharCode(rounded + 64);
  return '?'; // For Out of bounds or unexpected symbols
};

export function createEmptyMatrix(rows: number, cols: number): Matrix {
  return Array.from({ length: rows }, () => new Array(cols).fill(0));
}

export function multiplyMatrices(A: Matrix, B: Matrix): Matrix {
  const rowsA = A.length;
  const colsA = A[0].length;
  const rowsB = B.length;
  const colsB = B[0].length;

  if (colsA !== rowsB) {
    throw new Error(`Dimension mismatch: Cannot multiply ${rowsA}x${colsA} by ${rowsB}x${colsB}`);
  }

  const result = createEmptyMatrix(rowsA, colsB);
  for (let i = 0; i < rowsA; i++) {
    for (let j = 0; j < colsB; j++) {
      let sum = 0;
      for (let k = 0; k < colsA; k++) {
        sum += A[i][k] * B[k][j];
      }
      result[i][j] = sum;
    }
  }
  return result;
}

export function getDeterminant(M: Matrix): number {
  const n = M.length;
  if (n === 1) return M[0][0];
  if (n === 2) return M[0][0] * M[1][1] - M[0][1] * M[1][0];
  if (n === 3) {
    return (
      M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) -
      M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) +
      M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0])
    );
  }
  
  // Cofactor expansion for larger matrices
  let det = 0;
  for (let i = 0; i < n; i++) {
    const subMatrix = M.slice(1).map(row => row.filter((_, colIndex) => colIndex !== i));
    det += M[0][i] * Math.pow(-1, i) * getDeterminant(subMatrix);
  }
  return det;
}

export function invertMatrix(M: Matrix): Matrix | null {
  const n = M.length;
  // Det check
  const det = getDeterminant(M);
  if (Math.abs(det) < 1e-10) return null;

  // Gauss-Jordan elimination
  // Create Augmented Matrix [M | I]
  let aug: Matrix = M.map((row, i) => {
    let newRow = [...row];
    for (let j = 0; j < n; j++) {
      newRow.push(i === j ? 1 : 0);
    }
    return newRow;
  });

  for (let i = 0; i < n; i++) {
    // Find pivot
    let maxEl = Math.abs(aug[i][i]);
    let maxRow = i;
    for (let k = i + 1; k < n; k++) {
      if (Math.abs(aug[k][i]) > maxEl) {
        maxEl = Math.abs(aug[k][i]);
        maxRow = k;
      }
    }

    // Swap rows
    if (maxRow !== i) {
      let temp = aug[i];
      aug[i] = aug[maxRow];
      aug[maxRow] = temp;
    }

    // Pivot is zero? Should have been caught by determinant, but just in case
    if (Math.abs(aug[i][i]) < 1e-10) return null;

    // Normalize Pivot row
    const pivot = aug[i][i];
    for (let j = i; j < 2 * n; j++) {
      aug[i][j] /= pivot;
    }

    // Eliminate other rows
    for (let k = 0; k < n; k++) {
      if (i !== k) {
        const factor = aug[k][i];
        for (let j = i; j < 2 * n; j++) {
          aug[k][j] -= factor * aug[i][j];
        }
      }
    }
  }

  // Extract Inverse from Augmented Matrix
  return aug.map(row => row.slice(n, 2 * n));
}
