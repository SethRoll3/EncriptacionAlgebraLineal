import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, XCircle } from 'lucide-react';
import React from 'react';

type OverlayFeedbackProps = {
  status: 'idle' | 'loading' | 'success' | 'error';
  errorMessage?: string;
  onClose: () => void;
};

export const OverlayFeedback: React.FC<OverlayFeedbackProps> = ({ status, errorMessage, onClose }) => {
  if (status === 'idle') return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-neutral-900/60 dark:bg-neutral-950/80 backdrop-blur-sm p-4"
    >
      <div className="flex flex-col items-center max-w-lg w-full p-10 text-center bg-neutral-50 dark:bg-neutral-900 border-4 border-neutral-900 dark:border-neutral-100 shadow-[8px_8px_0_0_#000] dark:shadow-[8px_8px_0_0_#fff]">
        
        {status === 'loading' && (
          <div className="flex flex-col items-center">
            <motion.div 
              className="grid grid-cols-3 gap-3 p-4 mb-8 border-4 border-neutral-900 dark:border-neutral-100"
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            >
              {[...Array(9)].map((_, i) => (
                <motion.div
                  key={i}
                  className="w-6 h-6 bg-neutral-900 dark:bg-neutral-50"
                  animate={{ 
                    opacity: [0.1, 1, 0.1]
                  }}
                  transition={{ 
                    duration: 1.5, 
                    repeat: Infinity, 
                    delay: i * 0.15,
                    ease: "easeInOut"
                  }}
                />
              ))}
            </motion.div>
            <h2 className="text-3xl font-display font-black text-neutral-900 dark:text-neutral-50 mb-2 uppercase tracking-tighter">Procesando Modos</h2>
            <p className="font-mono text-neutral-600 dark:text-neutral-400 font-bold uppercase tracking-widest text-sm">Calculando transformaciones...</p>
          </div>
        )}

        {status === 'success' && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', damping: 12, stiffness: 100, delay: 0.1 }}
              className="w-24 h-24 border-4 border-neutral-900 dark:border-neutral-100 flex items-center justify-center shadow-[4px_4px_0_0_#000] dark:shadow-[4px_4px_0_0_#fff] mb-8"
            >
              <CheckCircle2 strokeWidth={3} className="w-12 h-12 text-neutral-900 dark:text-neutral-50" />
            </motion.div>
            <h2 className="text-3xl font-display font-black text-neutral-900 dark:text-neutral-50 mb-4 uppercase tracking-tighter">¡Cálculo Exitoso!</h2>
            <button 
              onClick={onClose}
              className="px-8 py-4 border-2 border-neutral-900 dark:border-neutral-100 bg-neutral-900 dark:bg-neutral-50 text-neutral-50 dark:text-neutral-900 font-display font-black uppercase tracking-widest hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors"
            >
              VER REPORTE
            </button>
          </motion.div>
        )}

        {status === 'error' && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center w-full"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', damping: 12, stiffness: 100, delay: 0.1 }}
              className="w-24 h-24 border-4 border-neutral-900 dark:border-neutral-100 bg-neutral-900 dark:bg-neutral-50 flex items-center justify-center shadow-[4px_4px_0_0_#000] dark:shadow-[4px_4px_0_0_#fff] mb-8"
            >
              <XCircle strokeWidth={3} className="w-12 h-12 text-neutral-50 dark:text-neutral-900" />
            </motion.div>
            <h2 className="text-3xl font-display font-black text-neutral-900 dark:text-neutral-50 mb-6 uppercase tracking-tighter">Error de Ejecución</h2>
            <div className="border-4 border-neutral-900 dark:border-neutral-100 bg-white dark:bg-neutral-950 p-4 mb-8 w-full text-left">
              <p className="text-neutral-900 dark:text-neutral-50 font-mono font-bold uppercase text-sm tracking-wide leading-relaxed">
                {errorMessage || 'Ocurrió un error desconocido durante el proceso.'}
              </p>
            </div>
            <button 
              onClick={onClose}
              className="w-full py-4 border-2 border-neutral-900 dark:border-neutral-100 text-neutral-900 dark:text-neutral-50 font-display font-black uppercase tracking-widest hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors"
            >
              CERRAR Y VOLVER
            </button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};
