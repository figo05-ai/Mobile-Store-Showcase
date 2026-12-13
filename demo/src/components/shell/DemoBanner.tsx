'use client';

import React from 'react';
import { useStore } from '@/context/StoreContext';
import { RotateCcw, Volume2, VolumeX, ShieldAlert, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';

export function DemoBanner() {
  const { state, resetDemoState, setAudioEnabled } = useStore();

  return (
    <div className="bg-gradient-to-r from-slate-900 via-cyan-950/40 to-slate-900 border-b border-cyan-800/30 text-xs px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-slate-300">
      <div className="flex items-center gap-2">
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
        </span>
        <div className="flex items-center gap-1.5 font-medium text-slate-200">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            <strong className="text-white">بيئة تجريبية تفاعلية</strong> (VIRTUAL TWIN DEMO) — تعمل ببيانات افتراضية مستقلة 100% بدون أي اتصال بقواعد بيانات حية أو أجهزة دفع حقيقية.
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {/* Audio Toggle */}
        <button
          onClick={() => setAudioEnabled(!state.audioEnabled)}
          title={state.audioEnabled ? 'كتم المؤثرات الصوتية (Mute)' : 'تشغيل المؤثرات الصوتية (Sound On)'}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors flex items-center gap-1 text-[11px]"
        >
          {state.audioEnabled ? (
            <>
              <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">الصوت مفعل</span>
            </>
          ) : (
            <>
              <VolumeX className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">الصوت مكتوم</span>
            </>
          )}
        </button>

        {/* Global Reset */}
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            if (confirm('هل تريد إعادة تعيين كافة بيانات العرض التجريبي إلى الحالة الأولية؟')) {
              resetDemoState();
            }
          }}
          className="text-xs py-1 h-7 bg-slate-800 hover:bg-rose-950/60 hover:text-rose-300 hover:border-rose-500/40 border-slate-700 gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>إعادة ضبط البيانات</span>
        </Button>
      </div>
    </div>
  );
}
