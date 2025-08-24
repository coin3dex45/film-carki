'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X, ExternalLink, Key } from 'lucide-react';
import { GlassCard, Button } from '@/shared/components/ui/GlassCard';

interface ApiWarningProps {
  show: boolean;
  onDismiss: () => void;
}

export const ApiWarning: React.FC<ApiWarningProps> = ({ show, onDismiss }) => {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="w-full max-w-6xl mb-8"
        >
          <GlassCard className="border-amber-500/30 bg-amber-500/5">
            <div className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  {/* Warning Icon */}
                  <motion.div
                    animate={{ 
                      scale: [1, 1.1, 1],
                      rotate: [0, -5, 5, 0]
                    }}
                    transition={{ 
                      duration: 2, 
                      repeat: Infinity, 
                      ease: 'easeInOut'
                    }}
                    className="text-amber-400 mt-1"
                  >
                    <AlertTriangle size={28} />
                  </motion.div>
                  
                  <div className="flex-1">
                    {/* Title */}
                    <motion.h3
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 }}
                      className="text-amber-200 font-bold text-xl mb-3 flex items-center gap-2"
                    >
                      <Key size={20} />
                      TMDB API Key Gerekli
                    </motion.h3>
                    
                    {/* Description */}
                    <motion.p
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 }}
                      className="text-amber-100 text-sm leading-relaxed mb-4"
                    >
                      Gerçek film verilerini görmek için TMDB API key'i yapılandırmanız gerekiyor. 
                      Şu an <span className="font-semibold text-amber-200">örnek verilerle</span> çalışıyor.
                    </motion.p>
                    
                    {/* Steps */}
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 }}
                      className="space-y-2 mb-4"
                    >
                      <p className="font-semibold text-amber-200 text-sm mb-2">Kurulum Adımları:</p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <motion.div
                          whileHover={{ scale: 1.02 }}
                          className="bg-amber-500/10 rounded-lg p-3 border border-amber-500/20"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <span className="w-6 h-6 bg-amber-500 text-amber-900 rounded-full flex items-center justify-center text-xs font-bold">1</span>
                            <span className="text-amber-200 text-sm font-medium">TMDB'ye Kayıt</span>
                          </div>
                          <a 
                            href="https://www.themoviedb.org/" 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="text-xs text-amber-100 hover:text-amber-50 underline flex items-center gap-1"
                          >
                            themoviedb.org
                            <ExternalLink size={12} />
                          </a>
                        </motion.div>
                        
                        <motion.div
                          whileHover={{ scale: 1.02 }}
                          className="bg-amber-500/10 rounded-lg p-3 border border-amber-500/20"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <span className="w-6 h-6 bg-amber-500 text-amber-900 rounded-full flex items-center justify-center text-xs font-bold">2</span>
                            <span className="text-amber-200 text-sm font-medium">API Key Al</span>
                          </div>
                          <a 
                            href="https://www.themoviedb.org/settings/api" 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="text-xs text-amber-100 hover:text-amber-50 underline flex items-center gap-1"
                          >
                            API Ayarları
                            <ExternalLink size={12} />
                          </a>
                        </motion.div>
                        
                        <motion.div
                          whileHover={{ scale: 1.02 }}
                          className="bg-amber-500/10 rounded-lg p-3 border border-amber-500/20"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <span className="w-6 h-6 bg-amber-500 text-amber-900 rounded-full flex items-center justify-center text-xs font-bold">3</span>
                            <span className="text-amber-200 text-sm font-medium">Konfigüre Et</span>
                          </div>
                          <code className="text-xs bg-amber-800/30 px-2 py-1 rounded text-amber-100">
                            .env.local
                          </code>
                        </motion.div>
                      </div>
                    </motion.div>
                    
                    {/* Code Example */}
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 }}
                      className="bg-amber-800/20 rounded-lg p-3 border border-amber-500/20"
                    >
                      <p className="text-amber-200 text-xs mb-2">Örnek .env.local:</p>
                      <code className="text-amber-100 text-xs font-mono">
                        NEXT_PUBLIC_TMDB_API_KEY=your_api_key_here
                      </code>
                    </motion.div>
                  </div>
                </div>
                
                {/* Close Button */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  <Button
                    onClick={onDismiss}
                    variant="ghost"
                    size="sm"
                    className="text-amber-300 hover:text-amber-100 p-2"
                  >
                    <X size={20} />
                  </Button>
                </motion.div>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
