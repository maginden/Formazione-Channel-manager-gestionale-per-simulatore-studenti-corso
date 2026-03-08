'use client';

import React, { useState } from 'react';
import PMSDashboard from '@/components/PMSDashboard';
import DaPippinoPMS from '@/components/DaPippinoPMS';
import { PlayCircle, ShieldCheck, Hotel } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Home() {
  const [mode, setMode] = useState<'training' | 'live'>('training');

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {/* Top Global Navigation */}
      <div className="bg-slate-900 text-white px-6 py-3 flex items-center justify-between border-b border-slate-800 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-500 p-1.5 rounded-lg">
            <Hotel className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight hidden sm:inline-block">
            Hotel<span className="text-emerald-400">Pippino</span>
          </span>
        </div>

        <div className="flex bg-white/10 p-1 rounded-xl">
          <button
            onClick={() => setMode('training')}
            className={cn(
              "flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-bold transition-all",
              mode === 'training' ? "bg-emerald-500 text-white shadow-lg" : "text-slate-400 hover:text-white"
            )}
          >
            <PlayCircle className="w-4 h-4" />
            <span className="hidden xs:inline">Simulatore Training</span>
            <span className="xs:hidden">Training</span>
          </button>
          <button
            onClick={() => setMode('live')}
            className={cn(
              "flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-bold transition-all",
              mode === 'live' ? "bg-blue-500 text-white shadow-lg" : "text-slate-400 hover:text-white"
            )}
          >
            <ShieldCheck className="w-4 h-4" />
            <span className="hidden xs:inline">Gestionale Live</span>
            <span className="xs:hidden">Live</span>
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Operatore</span>
            <span className="text-xs font-medium text-emerald-400">Veravox</span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="relative">
        {mode === 'training' ? (
          <PMSDashboard />
        ) : (
          <div className="p-4 sm:p-8 max-w-7xl mx-auto">
            <DaPippinoPMS />
          </div>
        )}
      </div>
    </div>
  );
}
