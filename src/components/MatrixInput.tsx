import React from 'react';
import { Matrix } from '../lib/math';

interface MatrixInputProps {
  n: number;
  matrix: Matrix;
  onChange: (m: Matrix) => void;
}

export const MatrixInput: React.FC<MatrixInputProps> = ({ n, matrix, onChange }) => {
  const handleChange = (r: number, c: number, value: string) => {
    const newM = [...matrix.map(row => [...row])];
    newM[r][c] = value === '' || isNaN(Number(value)) ? 0 : Number(value);
    onChange(newM);
  };

  return (
    <div className="flex flex-col items-center w-full max-w-full overflow-hidden p-6 bg-white dark:bg-neutral-950 border-4 border-neutral-900 dark:border-neutral-100 shadow-[8px_8px_0_0_#171717] dark:shadow-[8px_8px_0_0_#e5e5e5] relative group">
      
      <div 
        className="grid gap-4 w-full max-w-fit mx-auto" 
        style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
      >
        {matrix.map((row, r) => (
          row.map((val, c) => (
            <input 
              key={`${r}-${c}`}
              type="number"
              value={val === 0 && matrix[r][c].toString() !== '0' ? '' : val} 
              onChange={(e) => handleChange(r, c, e.target.value)}
              className="w-16 h-16 sm:w-20 sm:h-20 text-center bg-neutral-100 dark:bg-neutral-800 font-mono text-2xl font-bold text-neutral-900 dark:text-neutral-50 border-2 border-neutral-900 dark:border-neutral-100 focus:outline-none focus:bg-white dark:focus:bg-neutral-900 focus:ring-4 focus:ring-neutral-900/20 dark:focus:ring-neutral-100/20 transition-colors placeholder:text-neutral-400"
              placeholder="0"
            />
          ))
        ))}
      </div>
    </div>
  );
};
