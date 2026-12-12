import React, { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, Coffee } from 'lucide-react';
import { sound } from '../utils/audioSynth';

interface CoWorkTimerProps {
  onFocusComplete: () => void;
}

const PRESETS = [
  { label: '15m', seconds: 15 * 60 },
  { label: '25m', seconds: 25 * 60 },
];

export const CoWorkTimer: React.FC<CoWorkTimerProps> = ({ onFocusComplete }) => {
  const [presetIdx, setPresetIdx] = useState(1); // 25m default
  const [remaining, setRemaining] = useState(PRESETS[1].seconds);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          onFocusComplete();
          return PRESETS[presetIdx].seconds;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, presetIdx, onFocusComplete]);

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div
      aria-label="Co-Work focus timer"
      className="fixed bottom-20 sm:bottom-4 right-4 z-30 flex items-center gap-2 rounded-2xl bg-[#241c16]/86 backdrop-blur-xl border border-teal-200/25 px-3 py-2 shadow-[0_12px_30px_rgba(0,0,0,0.4)]"
    >
      <Coffee className="w-3.5 h-3.5 text-teal-300 shrink-0" />
      <span
        className="text-sm font-semibold tabular-nums text-amber-50 min-w-[48px]"
        style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
      >
        {formatted}
      </span>

      <div className="flex items-center gap-0.5 rounded-lg bg-white/5 p-0.5">
        {PRESETS.map((p, idx) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              sound.ensureUnlocked();
              sound.playClick(520);
              setPresetIdx(idx);
              setRunning(false);
              setRemaining(p.seconds);
            }}
            className={`px-1.5 py-0.5 rounded-md text-[10px] font-medium transition-colors cursor-pointer ${
              presetIdx === idx ? 'bg-teal-300/25 text-teal-100' : 'text-amber-100/55 hover:text-amber-50'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => {
          sound.ensureUnlocked();
          sound.playClick(running ? 420 : 620);
          setRunning((r) => !r);
        }}
        aria-label={running ? 'Pause focus timer' : 'Start focus timer'}
        title={running ? 'Pause focus timer' : 'Start focus timer'}
        className="p-1.5 rounded-lg bg-teal-300/20 hover:bg-teal-300/35 text-teal-200 transition-colors cursor-pointer"
      >
        {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
      </button>

      <button
        type="button"
        onClick={() => {
          sound.ensureUnlocked();
          sound.playClick(460);
          setRunning(false);
          setRemaining(PRESETS[presetIdx].seconds);
        }}
        aria-label="Reset focus timer"
        title="Reset focus timer"
        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/12 text-amber-100/65 hover:text-amber-50 transition-colors cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
