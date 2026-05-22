import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Settings, LockIcon, UnlockIcon, Calculator, ChevronRight, Moon, Sun, Menu, X } from 'lucide-react';

import { OverlayFeedback } from './components/OverlayFeedback';
import { MatrixInput } from './components/MatrixInput';
import { StepVisualizer, EncodeStepData, DecodeStepData } from './components/StepVisualizer';
import { 
  Matrix, 
  charToNum, 
  numToChar, 
  createEmptyMatrix, 
  getDeterminant, 
  invertMatrix, 
  multiplyMatrices 
} from './lib/math';

type AppMode = 'encode' | 'decode';

const DEFAULT_N = 3;
const createIdentity = (n: number) => {
  const m = createEmptyMatrix(n, n);
  for (let i = 0; i < n; i++) m[i][i] = 1;
  return m;
};

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('theme');
      if (stored) return stored === 'dark';
      return document.documentElement.classList.contains('dark') || window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  const [mode, setMode] = useState<AppMode>('encode');
  const [nSize, setNSize] = useState<number>(DEFAULT_N);
  const [matrixC, setMatrixC] = useState<Matrix>(createIdentity(DEFAULT_N));
  
  const [inputText, setInputText] = useState<string>('');
  const [inputNumbersStr, setInputNumbersStr] = useState<string>('');
  
  const [overlayStatus, setOverlayStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [overlayError, setOverlayError] = useState<string>('');
  
  const [stepData, setStepData] = useState<EncodeStepData | DecodeStepData | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<'encode'|'decode'|null>(null);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  // Resize MatrixC whenever N changes
  useEffect(() => {
    const newM = createEmptyMatrix(nSize, nSize);
    for (let r = 0; r < nSize; r++) {
      for (let c = 0; c < nSize; c++) {
        if (r < matrixC.length && c < matrixC[0].length) {
          newM[r][c] = matrixC[r][c];
        } else if (r === c) {
          newM[r][c] = 1;
        }
      }
    }
    setMatrixC(newM);
    setStepData(null);
  }, [nSize]);

  const handleProcessClick = (action: 'encode' | 'decode') => {
    setPendingAction(action);
    setIsConfirmOpen(true);
  };

  const confirmProcess = () => {
    setIsConfirmOpen(false);
    if (pendingAction === 'encode') processEncode();
    if (pendingAction === 'decode') processDecode();
  };

  const processEncode = async () => {
    setOverlayStatus('loading');
    setOverlayError('');
    setStepData(null);

    
    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
      const text = inputText.trim() || 'HOLA MUNDO';
      
      const det = getDeterminant(matrixC);
      if (Math.abs(det) < 1e-10) {
        throw new Error('La matriz C tiene determinante 0. No es invertible y no sirve para codificar.');
      }

      const mappedNumbers = text.split('').map(charToNum);
      const paddedNumbers = [...mappedNumbers];
      
      while (paddedNumbers.length % nSize !== 0) {
        paddedNumbers.push(0);
      }

      const columnsCount = paddedNumbers.length / nSize;
      const matrixM = createEmptyMatrix(nSize, columnsCount);

      for (let c = 0; c < columnsCount; c++) {
        for (let r = 0; r < nSize; r++) {
          matrixM[r][c] = paddedNumbers[c * nSize + r];
        }
      }

      const matrixResult = multiplyMatrices(matrixC, matrixM);
      const resultNumbers: number[] = [];
      for (let c = 0; c < columnsCount; c++) {
        for (let r = 0; r < nSize; r++) {
          resultNumbers.push(matrixResult[r][c]);
        }
      }

      setStepData({
        type: 'encode',
        inputText: text,
        mappedNumbers,
        paddedNumbers,
        matrixC,
        matrixM,
        detC: det,
        matrixResult,
        resultNumbers
      });

      setOverlayStatus('success');
    } catch (err: any) {
      setOverlayError(err.message);
      setOverlayStatus('error');
    }
  };

  const processDecode = async () => {
    setOverlayStatus('loading');
    setOverlayError('');
    setStepData(null);
    
    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
      const inputNumbers = inputNumbersStr.split(',').map(s => Number(s.trim())).filter(n => !isNaN(n));
      if (inputNumbers.length === 0 || inputNumbers.length % nSize !== 0) {
        throw new Error(`Los números deben estar separados por comas y ser múltiplos de N (${nSize}).`);
      }

      const det = getDeterminant(matrixC);
      if (Math.abs(det) < 1e-10) {
        throw new Error('La matriz C original tiene determinante 0. No tiene inversa.');
      }

      const inverseC = invertMatrix(matrixC);
      if (!inverseC) {
         throw new Error('No se pudo calcular la matriz inversa algebraicamente.');
      }

      const columnsCount = inputNumbers.length / nSize;
      const matrixY = createEmptyMatrix(nSize, columnsCount);

      for (let c = 0; c < columnsCount; c++) {
        for (let r = 0; r < nSize; r++) {
          matrixY[r][c] = inputNumbers[c * nSize + r];
        }
      }

      const matrixResult = multiplyMatrices(inverseC, matrixY);
      
      const resultNumbers: number[] = [];
      for (let c = 0; c < columnsCount; c++) {
        for (let r = 0; r < nSize; r++) {
          resultNumbers.push(matrixResult[r][c]);
        }
      }

      const resultText = resultNumbers.map(numToChar).join('');

      setStepData({
        type: 'decode',
        inputNumbers,
        matrixC,
        detC: det,
        matrixY,
        matrixCInverse: inverseC,
        matrixResult,
        resultNumbers,
        resultText
      });

      setOverlayStatus('success');
    } catch (err: any) {
      setOverlayError(err.message);
      setOverlayStatus('error');
    }
  };

  const Sidebar = () => (
    <aside className={`fixed inset-y-0 left-0 z-40 w-72 bg-neutral-50 dark:bg-neutral-950 border-r-4 border-neutral-900 dark:border-neutral-100 transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:static flex flex-col`}>
      <div className="flex items-center justify-between h-20 px-6 border-b-4 border-neutral-900 dark:border-neutral-100">
        <div className="flex items-center gap-3 text-neutral-900 dark:text-neutral-50">
          <Calculator className="w-8 h-8" strokeWidth={2.5} />
          <span className="font-display font-bold text-2xl uppercase tracking-tighter">LineAlg</span>
        </div>
        <button className="md:hidden text-neutral-900 dark:text-neutral-50" onClick={() => setIsSidebarOpen(false)}>
          <X className="w-8 h-8" strokeWidth={2.5} />
        </button>
      </div>

      <div className="flex-1 py-8 px-6 space-y-4 overflow-y-auto">
        <p className="font-mono text-sm font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-widest mb-6">Operación</p>
        
        <button
          onClick={() => { setMode('encode'); setStepData(null); setIsSidebarOpen(false); }}
          className={`w-full flex items-center gap-4 px-5 py-4 border-2 transition-all ${
            mode === 'encode' 
              ? 'bg-neutral-900 dark:bg-neutral-50 text-neutral-50 dark:text-neutral-900 border-neutral-900 dark:border-neutral-50 shadow-[4px_4px_0_0_#000] dark:shadow-[4px_4px_0_0_#fff]' 
              : 'bg-transparent border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:border-neutral-900 dark:hover:border-neutral-50 hover:text-neutral-900 dark:hover:text-neutral-50'
          }`}
        >
          <LockIcon className="w-6 h-6" strokeWidth={2.5} />
          <span className="font-display font-medium text-lg uppercase tracking-tight">Codificar</span>
        </button>
        
        <button
          onClick={() => { setMode('decode'); setStepData(null); setIsSidebarOpen(false); }}
          className={`w-full flex items-center gap-4 px-5 py-4 border-2 transition-all ${
            mode === 'decode' 
              ? 'bg-neutral-900 dark:bg-neutral-50 text-neutral-50 dark:text-neutral-900 border-neutral-900 dark:border-neutral-50 shadow-[4px_4px_0_0_#000] dark:shadow-[4px_4px_0_0_#fff]' 
              : 'bg-transparent border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:border-neutral-900 dark:hover:border-neutral-50 hover:text-neutral-900 dark:hover:text-neutral-50'
          }`}
        >
          <UnlockIcon className="w-6 h-6" strokeWidth={2.5} />
          <span className="font-display font-medium text-lg uppercase tracking-tight">Decodificar</span>
        </button>
      </div>

      <div className="p-6 border-t-4 border-neutral-900 dark:border-neutral-100">
        <button
          onClick={(e) => { e.stopPropagation(); setIsDarkMode(!isDarkMode); }}
          className="w-full flex items-center justify-between px-5 py-4 border-2 border-neutral-900 dark:border-neutral-100 text-neutral-900 dark:text-neutral-50 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors shadow-[4px_4px_0_0_#171717] dark:shadow-[4px_4px_0_0_#e5e5e5]"
        >
          <span className="font-display font-semibold text-lg uppercase tracking-tight">Modo {isDarkMode ? 'Claro' : 'Oscuro'}</span>
          {isDarkMode ? <Sun className="w-6 h-6" strokeWidth={2.5} /> : <Moon className="w-6 h-6" strokeWidth={2.5} />}
        </button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-50 selection:bg-neutral-900 dark:selection:bg-neutral-50 selection:text-neutral-50 dark:selection:text-neutral-900 flex overflow-hidden transition-colors duration-200">
      <AnimatePresence>
        <OverlayFeedback 
          status={overlayStatus} 
          errorMessage={overlayError} 
          onClose={() => setOverlayStatus('idle')} 
        />
        {isConfirmOpen && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/40 dark:bg-neutral-950/80 backdrop-blur-sm"
          >
            <div className="bg-neutral-50 dark:bg-neutral-900 border-4 border-neutral-900 dark:border-neutral-50 p-8 shadow-[8px_8px_0_0_#000] dark:shadow-[8px_8px_0_0_#fff] max-w-md w-full">
              <h2 className="font-display font-bold text-3xl uppercase tracking-tighter mb-4 text-neutral-900 dark:text-neutral-50">¿Confirmar Acción?</h2>
              <p className="font-sans text-neutral-700 dark:text-neutral-300 text-lg mb-8">
                Estás a punto de procesar la matriz con el texto ingresado. ¿Deseas continuar con la {pendingAction === 'encode' ? 'codificación' : 'decodificación'}?
              </p>
              <div className="flex gap-4">
                <button onClick={() => setIsConfirmOpen(false)} className="flex-1 py-3 border-2 border-neutral-900 dark:border-neutral-50 font-display font-bold uppercase tracking-widest hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors">
                  Cancelar
                </button>
                <button onClick={confirmProcess} className="flex-1 py-3 bg-neutral-900 dark:bg-neutral-50 text-neutral-50 dark:text-neutral-900 border-2 border-neutral-900 dark:border-neutral-50 font-display font-bold uppercase tracking-widest hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors">
                  Proceder
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Sidebar />

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-neutral-900/60 z-30 md:hidden backdrop-blur-sm" 
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <header className="h-20 flex items-center justify-between px-6 sm:px-10 border-b-4 border-neutral-900 dark:border-neutral-100 bg-neutral-50 dark:bg-neutral-950 z-10 shrink-0">
          <div className="flex items-center gap-4">
            <button className="md:hidden p-2 -ml-2 text-neutral-900 dark:text-neutral-50" onClick={() => setIsSidebarOpen(true)}>
              <Menu className="w-8 h-8" strokeWidth={2.5} />
            </button>
            <h1 className="text-3xl font-display font-black uppercase tracking-tighter hidden sm:block">
              {mode === 'encode' ? 'Motor de Codificación' : 'Motor de Decodificación'}
            </h1>
            <h1 className="text-xl font-display font-black uppercase tracking-tighter sm:hidden">
              {mode === 'encode' ? 'Codificar' : 'Decodificar'}
            </h1>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto w-full p-4 sm:p-8 lg:p-12">
          <div className="max-w-7xl mx-auto space-y-12">
            
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 lg:gap-12">
              
              {/* Input Area */}
              <div className="bg-neutral-50 dark:bg-neutral-900 border-4 border-neutral-900 dark:border-neutral-100 p-8 shadow-[8px_8px_0_0_#171717] dark:shadow-[8px_8px_0_0_#e5e5e5] flex flex-col">
                <div className="flex items-center justify-between border-b-4 border-neutral-900 dark:border-neutral-100 pb-4 mb-6">
                  <h2 className="text-2xl font-display font-bold uppercase tracking-tight">1. Ingesta de Datos</h2>
                  <span className="font-mono text-sm font-bold bg-neutral-900 dark:bg-neutral-50 text-neutral-50 dark:text-neutral-900 px-3 py-1">
                    {mode === 'encode' ? 'TEXTO' : 'NUMÉRICO'}
                  </span>
                </div>
                
                <div className="flex-1 flex flex-col gap-4">
                  <textarea 
                    value={mode === 'encode' ? inputText : inputNumbersStr}
                    onChange={e => mode === 'encode' ? setInputText(e.target.value.toUpperCase()) : setInputNumbersStr(e.target.value)}
                    placeholder={mode === 'encode' ? 'INGRESA EL MENSAJE A PROTEGER' : 'EJ: 14, 5, 23, -5...'}
                    className="w-full flex-1 min-h-[200px] bg-white dark:bg-neutral-950 border-2 border-neutral-900 dark:border-neutral-100 p-6 text-neutral-900 dark:text-white font-mono text-xl focus:outline-none focus:ring-0 focus:border-neutral-500 resize-none uppercase"
                  />
                </div>

                <button
                  onClick={() => handleProcessClick(mode)}
                  className="mt-8 w-full py-5 bg-neutral-900 dark:bg-neutral-50 text-neutral-50 dark:text-neutral-900 border-2 border-transparent hover:bg-neutral-800 dark:hover:bg-neutral-200 font-display font-black text-xl uppercase tracking-widest flex items-center justify-center gap-3 transition-colors active:translate-y-1 active:shadow-none"
                >
                  EJECUTAR {mode === 'encode' ? 'CODIFICACIÓN' : 'DECODIFICACIÓN'}
                  <ChevronRight className="w-8 h-8" strokeWidth={3} />
                </button>
              </div>

              {/* Matrix Config */}
              <div className="bg-neutral-50 dark:bg-neutral-900 border-4 border-neutral-900 dark:border-neutral-100 p-8 shadow-[8px_8px_0_0_#171717] dark:shadow-[8px_8px_0_0_#e5e5e5] flex flex-col">
                <div className="flex items-center justify-between border-b-4 border-neutral-900 dark:border-neutral-100 pb-4 mb-8">
                  <h2 className="text-2xl font-display font-bold uppercase tracking-tight flex items-center gap-3">
                    <Settings className="w-6 h-6" strokeWidth={2.5} />
                    2. Matriz Clave
                  </h2>
                  <div className="flex items-center gap-3">
                    <label className="font-mono text-sm font-bold uppercase">N=</label>
                    <select 
                      value={nSize}
                      onChange={(e) => setNSize(Number(e.target.value))}
                      className="bg-white dark:bg-neutral-800 border-2 border-neutral-900 dark:border-neutral-100 text-neutral-900 dark:text-neutral-50 font-mono font-bold px-3 py-2 focus:outline-none appearance-none"
                    >
                      {[2, 3, 4, 5].map(n => <option key={n} value={n}>{n} × {n}</option>)}
                    </select>
                  </div>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center w-full min-h-[300px]">
                  <MatrixInput n={nSize} matrix={matrixC} onChange={setMatrixC} />
                </div>
              </div>

            </div>

            {/* Bottom Visualizer Row */}
            <div className="w-full">
              {stepData ? (
                <div className="bg-neutral-50 dark:bg-neutral-900 border-4 border-neutral-900 dark:border-neutral-100 p-8 sm:p-12 shadow-[8px_8px_0_0_#171717] dark:shadow-[8px_8px_0_0_#e5e5e5]">
                  <div className="mb-12 border-b-4 border-neutral-900 dark:border-neutral-100 pb-6 flex items-center justify-between">
                    <h2 className="text-4xl font-display font-black uppercase tracking-tighter">Reporte Analítico</h2>
                    <span className="font-mono text-sm font-bold bg-neutral-900 dark:bg-neutral-50 text-neutral-50 dark:text-neutral-900 px-4 py-2">
                      ESTADO: COMPLETADO
                    </span>
                  </div>
                  <StepVisualizer data={stepData} />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-32 px-4 border-4 border-dashed border-neutral-300 dark:border-neutral-700 bg-transparent">
                  <div className="w-24 h-24 border-4 border-neutral-900 dark:border-neutral-100 bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center mb-8 shadow-[4px_4px_0_0_#000] dark:shadow-[4px_4px_0_0_#fff]">
                     <Calculator className="w-12 h-12 text-neutral-900 dark:text-neutral-50" strokeWidth={2} />
                  </div>
                  <h3 className="text-3xl font-display font-black text-neutral-400 dark:text-neutral-600 uppercase tracking-tighter mb-4 text-center">Esperando Ejecución</h3>
                </div>
              )}
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
