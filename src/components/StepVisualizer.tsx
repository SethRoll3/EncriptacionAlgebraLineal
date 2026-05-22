import React from 'react';
import { motion } from 'motion/react';
import { Matrix } from '../lib/math';

export type EncodeStepData = {
  type: 'encode';
  inputText: string;
  mappedNumbers: number[];
  paddedNumbers: number[];
  matrixM: Matrix; // Message Mat
  matrixC: Matrix; // Encoding Mat
  detC: number;
  matrixResult: Matrix; // Encoded Mat
  resultNumbers: number[];
};

export type DecodeStepData = {
  type: 'decode';
  inputNumbers: number[];
  matrixY: Matrix; // Encoded Mat
  matrixC: Matrix; // Original Encoding Mat
  detC: number;
  matrixCInverse: Matrix; // Inverse
  matrixResult: Matrix; // Decoded Mat
  resultNumbers: number[];
  resultText: string;
};

type StepVisualizerProps = {
  data: EncodeStepData | DecodeStepData;
};

function formatValue(val: number): string | number {
  if (Number.isInteger(val)) return val;
  if (Math.abs(val) < 1e-6) return 0;

  let h1 = 1, h2 = 0, k1 = 0, k2 = 1;
  let b = Math.abs(val);
  do {
    let a = Math.floor(b);
    let aux = h1; h1 = a * h1 + h2; h2 = aux;
    aux = k1; k1 = a * k1 + k2; k2 = aux;
    b = 1 / (b - a);
  } while (Math.abs(Math.abs(val) - h1 / k1) > 1.0E-5 && k1 < 10000);

  if (k1 === 1 || k1 > 1000) return Number(val.toFixed(3));

  return `${val < 0 ? '-' : ''}${h1}/${k1}`;
}

const MathMatrix: React.FC<{ matrix: Matrix, title?: string }> = ({ matrix, title }) => {
  return (
    <div className="flex flex-col items-center group">
      {title && <span className="font-mono text-sm font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-widest mb-4">{title}</span>}
      <div className="flex items-center relative py-4 px-6 bg-white dark:bg-neutral-900 border-4 border-neutral-900 dark:border-neutral-100 shadow-[4px_4px_0_0_#171717] dark:shadow-[4px_4px_0_0_#e5e5e5] transition-transform duration-300 group-hover:-translate-y-1 group-hover:shadow-[8px_8px_0_0_#171717] dark:group-hover:shadow-[8px_8px_0_0_#e5e5e5]">
        <table className="border-collapse font-mono text-neutral-900 dark:text-neutral-50 font-bold text-xl">
          <tbody>
            {matrix.map((row, i) => (
              <tr key={i}>
                {row.map((val, j) => (
                  <td key={j} className="px-4 py-2 text-center whitespace-nowrap min-w-[3rem]">
                    {formatValue(val)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const StepContainer: React.FC<{ title: string; children: React.ReactNode; delay: number }> = ({ title, children, delay }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
      className="bg-neutral-50 dark:bg-neutral-900 border-4 border-neutral-900 dark:border-neutral-100 p-6 sm:p-10 shadow-[8px_8px_0_0_#171717] dark:shadow-[8px_8px_0_0_#e5e5e5] w-full"
    >
      <h3 className="text-2xl font-display font-black text-neutral-900 dark:text-neutral-50 uppercase tracking-tighter mb-8 flex items-center gap-4">
        <span className="w-8 h-8 bg-neutral-900 dark:bg-neutral-50 text-neutral-50 dark:text-neutral-900 flex items-center justify-center text-sm">
          #
        </span>
        {title}
      </h3>
      <div className="overflow-x-auto pb-4 custom-scrollbar">
        {children}
      </div>
    </motion.div>
  );
};

export const StepVisualizer: React.FC<StepVisualizerProps> = ({ data }) => {
  if (data.type === 'encode') {
    return (
      <div className="flex flex-col gap-10 w-full mt-4">
        <StepContainer title="1. Mapeo Numérico" delay={0.1}>
          <div className="flex flex-row flex-wrap gap-4 font-mono">
            {data.inputText.split('').map((char, i) => (
              <div key={i} className="flex flex-col items-center bg-white dark:bg-neutral-950 px-4 py-3 border-2 border-neutral-900 dark:border-neutral-100 shadow-[4px_4px_0_0_#171717] dark:shadow-[4px_4px_0_0_#e5e5e5]">
                <span className="text-neutral-500 dark:text-neutral-400 text-xs mb-2 font-display uppercase font-bold">{char === ' ' ? '(sp)' : char}</span>
                <span className="text-neutral-900 dark:text-neutral-50 font-black text-xl">{data.mappedNumbers[i]}</span>
              </div>
            ))}
          </div>
          {data.paddedNumbers.length > data.mappedNumbers.length && (
            <p className="font-mono text-sm uppercase font-bold bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-50 p-4 border-l-4 border-neutral-900 dark:border-neutral-50 mt-6 inline-block">
              INFO: Se rellenaron espacios vacíos (0) (N={data.matrixC.length}).
            </p>
          )}
        </StepContainer>

        <StepContainer title="2. Matrices Iniciales" delay={0.3}>
          <div className="flex flex-col lg:flex-row items-center justify-center gap-12">
            <MathMatrix matrix={data.matrixC} title="Matriz Codificadora C (n×n)" />
            <MathMatrix matrix={data.matrixM} title="Matriz del Mensaje M (n×k)" />
          </div>
          <div className="mt-12 text-center">
            <span className="inline-flex items-center gap-3 bg-neutral-900 dark:bg-neutral-50 px-6 py-3 font-mono text-sm border-2 border-neutral-900 dark:border-neutral-100 text-neutral-50 dark:text-neutral-900 font-bold uppercase tracking-widest">
              Det(C): {data.detC} (Invertible)
            </span>
          </div>
        </StepContainer>

        <StepContainer title="3. Operación Matricial (C × M)" delay={0.5}>
          <div className="flex items-center justify-center gap-8 flex-wrap">
            <MathMatrix matrix={data.matrixC} />
            <span className="text-4xl font-display font-black text-neutral-900 dark:text-neutral-50">×</span>
            <MathMatrix matrix={data.matrixM} />
            <span className="text-4xl font-display font-black text-neutral-900 dark:text-neutral-50">=</span>
            <MathMatrix matrix={data.matrixResult} title="Matriz Resultante" />
          </div>
        </StepContainer>

        <StepContainer title="4. Resultado Codificado" delay={0.7}>
          <div className="p-8 bg-neutral-900 dark:bg-neutral-50 border-4 border-neutral-900 dark:border-neutral-100">
            <p className="font-mono text-2xl text-neutral-50 dark:text-neutral-900 break-all text-center font-bold tracking-widest leading-loose">
              {data.resultNumbers.join(' . ')}
            </p>
          </div>
        </StepContainer>
      </div>
    );
  }

  // DECODE MODE
  return (
    <div className="flex flex-col gap-10 w-full mt-4">
      <StepContainer title="1. Matriz Y (Mensaje)" delay={0.1}>
        <div className="flex flex-col items-center justify-center">
          <p className="text-neutral-900 dark:text-neutral-50 mb-8 font-mono font-bold uppercase tracking-widest max-w-full overflow-auto break-words bg-white dark:bg-neutral-950 px-6 py-4 border-4 border-neutral-900 dark:border-neutral-100 text-center shadow-[4px_4px_0_0_#171717] dark:shadow-[4px_4px_0_0_#e5e5e5]">
            DATOS: {data.inputNumbers.join(', ')}
          </p>
          <MathMatrix matrix={data.matrixY} title="Matriz Y (n×k)" />
        </div>
      </StepContainer>

      <StepContainer title="2. Matriz C (Original)" delay={0.3}>
        <div className="flex flex-col items-center justify-center">
          <MathMatrix matrix={data.matrixC} title="Matriz C (n×n)" />
          <div className="mt-12 text-center">
            <span className="inline-flex items-center gap-3 bg-neutral-900 dark:bg-neutral-50 px-6 py-3 font-mono text-sm border-2 border-neutral-900 dark:border-neutral-100 text-neutral-50 dark:text-neutral-900 font-bold uppercase tracking-widest">
              Det(C): {data.detC} (Invertible)
            </span>
          </div>
        </div>
      </StepContainer>

      <StepContainer title="3. Inversa (C⁻¹)" delay={0.5}>
        <div className="flex flex-col items-center justify-center">
          <MathMatrix matrix={data.matrixCInverse} title="Inversa C⁻¹ (n×n)" />
        </div>
      </StepContainer>

      <StepContainer title="4. Operación (C⁻¹ × Y)" delay={0.7}>
        <div className="flex items-center justify-center gap-8 flex-wrap">
          <MathMatrix matrix={data.matrixCInverse} />
          <span className="text-4xl font-display font-black text-neutral-900 dark:text-neutral-50">×</span>
          <MathMatrix matrix={data.matrixY} />
          <span className="text-4xl font-display font-black text-neutral-900 dark:text-neutral-50">=</span>
          <MathMatrix matrix={data.matrixResult} title="Matriz M (Decodificada)" />
        </div>
      </StepContainer>

      <StepContainer title="5. Reconversión a Texto" delay={0.9}>
        <div className="flex flex-row flex-wrap gap-4 mb-12 font-mono border-b-4 border-neutral-900 dark:border-neutral-100 pb-12">
          {data.resultNumbers.map((num, i) => {
            const char = data.resultText[i];
            return (
              <div key={i} className="flex flex-col items-center bg-white dark:bg-neutral-950 px-4 py-3 border-2 border-neutral-900 dark:border-neutral-100 shadow-[4px_4px_0_0_#171717] dark:shadow-[4px_4px_0_0_#e5e5e5]">
                <span className="text-neutral-500 dark:text-neutral-400 font-bold mb-2 text-sm">{Math.round(num)}</span>
                <span className="text-neutral-900 dark:text-neutral-50 text-2xl font-black font-display uppercase">{char === ' ' ? '(sp)' : char}</span>
              </div>
            );
          })}
        </div>
        <div className="p-10 bg-neutral-900 dark:bg-neutral-50 border-4 border-neutral-900 dark:border-neutral-100 text-center">
          <h4 className="text-neutral-400 dark:text-neutral-600 font-mono font-bold text-sm mb-6 uppercase tracking-widest">Texto Final</h4>
          <p className="font-display font-black text-5xl sm:text-6xl text-neutral-50 dark:text-neutral-900 tracking-tighter uppercase break-words">
            "{data.resultText}"
          </p>
        </div>
      </StepContainer>
    </div>
  );
};
