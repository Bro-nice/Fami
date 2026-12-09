import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { sound } from '../utils/audioSynth';
import { SceneActionType } from '../types';

interface CompactLiquidBarProps {
  sceneAction: SceneActionType;
  taskTitle?: string;
  isProcessing: boolean;
  onSendCommand: (cmd: string) => void;
  soundMuted: boolean;
  onToggleSound: () => void;
}

export const CompactLiquidBar: React.FC<CompactLiquidBarProps> = ({
  sceneAction,
  taskTitle,
  isProcessing,
  onSendCommand,
  soundMuted,
  onToggleSound,
}) => {
  const [inputVal, setInputVal] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const barRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!barRef.current) return;
    const rect = barRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim() || isProcessing) return;
    sound.ensureUnlocked();
    sound.playClick(560);
    onSendCommand(inputVal.trim());
    setInputVal('');
    setIsExpanded(false);
  };

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInputVal(transcript);
          onSendCommand(transcript);
        }
        setIsListening(false);
      };

      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
    }
  }, [onSendCommand]);

  const toggleVoice = () => {
    sound.playClick(500);
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch {
        setIsListening(false);
      }
    }
  };

  const modeLabel =
    sceneAction === 'idle'
      ? 'Free Play · Living by themselves'
      : taskTitle || 'Teamwork · All together';

  return (
    <div
      id="compact-liquid-container"
      className="fixed top-4 left-4 z-40 pointer-events-auto transition-all duration-300"
    >
      <div
        ref={barRef}
        onMouseMove={handleMouseMove}
        id="compact-liquid-box"
        className={`relative rounded-2xl p-[1px] transition-all duration-300 backdrop-blur-2xl ${
          isExpanded
            ? 'w-80 sm:w-96 shadow-[0_20px_50px_rgba(0,0,0,0.5)]'
            : 'w-72 sm:w-84 shadow-[0_15px_35px_rgba(0,0,0,0.4)]'
        }`}
        style={{
          background: `radial-gradient(circle at ${mousePos.x}% ${mousePos.y}%, rgba(94, 234, 212, 0.45) 0%, rgba(255, 255, 255, 0.18) 35%, rgba(255, 255, 255, 0.05) 100%)`,
          boxShadow:
            '0 12px 35px rgba(0, 0, 0, 0.45), inset 0 1px 1.5px rgba(255, 255, 255, 0.4), 0 0 20px rgba(45, 212, 191, 0.12)',
        }}
      >
        <div className="relative w-full bg-[#1b1714]/80 backdrop-blur-2xl rounded-2xl px-3.5 py-2.5 flex flex-col gap-2 border border-white/10">
          {/* Clean Unboxed Status & Sound Toggle */}
          <div className="flex items-center justify-between gap-2 text-xs px-0.5 text-amber-100/75">
            <span className="truncate font-medium tracking-tight">{modeLabel}</span>

            <button
              id="compact-sound-btn"
              type="button"
              onClick={onToggleSound}
              title={soundMuted ? 'Unmute family voices' : 'Mute family voices'}
              className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
            >
              {soundMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-rose-400" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-teal-300" />
              )}
            </button>
          </div>

          {/* Command Input */}
          <form onSubmit={handleSubmit} className="relative flex items-center gap-1.5">
            <input
              id="liquid-command-input"
              type="text"
              value={inputVal}
              onFocus={() => setIsExpanded(true)}
              onBlur={() => !inputVal && setIsExpanded(false)}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Give them a task (e.g. 'Help me study')"
              className="w-full bg-white/[0.07] hover:bg-white/[0.1] focus:bg-white/[0.15] border border-white/15 focus:border-teal-300/60 rounded-xl px-3 py-1.5 text-xs sm:text-sm text-white placeholder-white/45 focus:outline-none transition-all"
              disabled={isProcessing}
            />

            <button
              id="compact-voice-btn"
              type="button"
              onClick={toggleVoice}
              title={isListening ? 'Listening...' : 'Voice command'}
              className={`p-2 rounded-lg border transition-all shrink-0 cursor-pointer ${
                isListening
                  ? 'bg-rose-500/30 border-rose-400 text-rose-300'
                  : 'bg-white/5 hover:bg-white/10 border-white/10 text-white/75 hover:text-white'
              }`}
            >
              {isListening ? (
                <MicOff className="w-3.5 h-3.5 text-rose-300" />
              ) : (
                <Mic className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              id="compact-send-btn"
              type="submit"
              disabled={isProcessing || !inputVal.trim()}
              className="p-2 rounded-lg bg-teal-400 hover:bg-teal-300 text-[#1b1714] font-semibold transition-all disabled:opacity-30 disabled:pointer-events-none shrink-0 cursor-pointer"
            >
              {isProcessing ? (
                <span className="w-3.5 h-3.5 border-2 border-[#1b1714] border-t-transparent rounded-full animate-spin block" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
