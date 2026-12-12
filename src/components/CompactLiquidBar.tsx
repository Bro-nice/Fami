import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff } from 'lucide-react';
import { sound } from '../utils/audioSynth';
import { SceneActionType } from '../types';

interface CompactLiquidBarProps {
  mode: 'story' | 'cowork';
  sceneAction: SceneActionType;
  taskTitle?: string;
  isProcessing: boolean;
  onSendCommand: (cmd: string) => void;
  soundMuted: boolean;
  onToggleSound: () => void;
}

export const CompactLiquidBar: React.FC<CompactLiquidBarProps> = ({
  mode,
  isProcessing,
  onSendCommand,
}) => {
  const [inputVal, setInputVal] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [micSupported, setMicSupported] = useState(false);
  const recognitionRef = useRef<any>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim() || isProcessing) return;
    sound.ensureUnlocked();
    sound.playClick(560);
    onSendCommand(inputVal.trim());
    setInputVal('');
  };

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      setMicSupported(true);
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
    } else {
      setMicSupported(false);
    }
  }, [onSendCommand]);

  const toggleVoice = () => {
    sound.ensureUnlocked();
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

  return (
    <div
      id="compact-liquid-container"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100vw-2rem)] max-w-md pointer-events-auto"
    >
      <form
        id="compact-liquid-box"
        onSubmit={handleSubmit}
        className="flex items-center gap-1.5 rounded-full bg-[#1f1914]/72 hover:bg-[#1f1914]/84 focus-within:bg-[#1f1914]/90 backdrop-blur-2xl border border-amber-100/16 focus-within:border-amber-200/35 px-2 py-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.32)] transition-all"
      >
        <input
          id="liquid-command-input"
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder={
            mode === 'cowork'
              ? 'Message the family quietly...'
              : 'Ask the family to do something...'
          }
          className="w-full bg-transparent px-3 py-1 text-xs sm:text-sm text-amber-50 placeholder-amber-100/45 focus:outline-none"
          disabled={isProcessing}
        />

        {micSupported && (
          <button
            id="compact-voice-btn"
            type="button"
            onClick={toggleVoice}
            aria-label={isListening ? 'Stop voice command' : 'Start voice command'}
            title={
              isListening
                ? 'Listening...'
                : "Voice command (uses your browser's speech recognition)"
            }
            className={`p-2 rounded-full transition-colors shrink-0 cursor-pointer ${
              isListening
                ? 'bg-rose-500/30 text-rose-200'
                : 'text-amber-100/65 hover:text-amber-50 hover:bg-white/10'
            }`}
          >
            {isListening ? (
              <MicOff className="w-3.5 h-3.5" />
            ) : (
              <Mic className="w-3.5 h-3.5" />
            )}
          </button>
        )}

        <button
          id="compact-send-btn"
          type="submit"
          disabled={isProcessing || !inputVal.trim()}
          aria-label="Send message"
          className="p-2 rounded-full bg-amber-200/90 hover:bg-amber-100 text-[#1b1510] transition-all disabled:opacity-25 disabled:pointer-events-none shrink-0 cursor-pointer"
        >
          {isProcessing ? (
            <span className="w-3.5 h-3.5 border-2 border-[#1b1510] border-t-transparent rounded-full animate-spin block" />
          ) : (
            <Send className="w-3.5 h-3.5" />
          )}
        </button>
      </form>
    </div>
  );
};
