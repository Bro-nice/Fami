import React from 'react';
import { CreatureId, EmotionType, PokeReactionType, PropType } from '../types';

export interface CharacterSpriteProps {
  id: CreatureId;
  facing: 'left' | 'right';
  isWalking: boolean;
  isTalking: boolean;
  isSleeping: boolean;
  isBlinking: boolean;
  walkPhase: number;
  idlePhase: number;
  prop: PropType;
  emotion: EmotionType;
  alertPop?: '!' | '♥' | '★' | '?' | null;
  pokeReaction?: PokeReactionType | null;
  pokeTimer?: number;
  isHighlighted?: boolean;
}

const OUTLINE = '#2b211c';

const CartoonProp: React.FC<{ prop: PropType; phase: number }> = ({ prop, phase }) => {
  const wiggle = Math.sin(phase * 2) * 4;
  switch (prop) {
    case 'book':
      return (
        <g transform={`translate(18, 6) rotate(${wiggle * 0.5})`}>
          <rect x="-13" y="-9" width="26" height="18" rx="3" fill="#b45309" stroke={OUTLINE} strokeWidth="2.4" />
          <path d="M-11 -6 L0 -5 L11 -6 L11 6 L0 7 L-11 6 Z" fill="#fef3c7" stroke={OUTLINE} strokeWidth="1.8" />
          <line x1="0" y1="-5" x2="0" y2="7" stroke={OUTLINE} strokeWidth="1.8" />
          <line x1="-8" y1="-2" x2="-3" y2="-2" stroke="#92400e" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="-8" y1="2" x2="-3" y2="2" stroke="#92400e" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="3" y1="-2" x2="8" y2="-2" stroke="#92400e" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="3" y1="2" x2="8" y2="2" stroke="#92400e" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case 'magnifying_glass':
      return (
        <g transform={`translate(18, 0) rotate(${-15 + Math.sin(phase * 2.5) * 14})`}>
          <line x1="0" y1="2" x2="-5" y2="16" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
          <circle cx="2" cy="-5" r="9.5" fill="#bae6fd" fillOpacity="0.65" stroke="#d97706" strokeWidth="3" />
          <path d="M-2 -8 Q2 -10 5 -6" fill="none" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );
    case 'gear':
      return (
        <g transform={`translate(16, 2) rotate(${phase * 45})`}>
          <circle cx="0" cy="0" r="9" fill="#fbbf24" stroke={OUTLINE} strokeWidth="2.2" />
          <circle cx="0" cy="0" r="3.5" fill="#78350f" stroke={OUTLINE} strokeWidth="1.6" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <rect
              key={deg}
              x="-2.2"
              y="-12.5"
              width="4.4"
              height="4"
              rx="1"
              fill="#fbbf24"
              stroke={OUTLINE}
              strokeWidth="1.6"
              transform={`rotate(${deg})`}
            />
          ))}
        </g>
      );
    case 'tea':
      return (
        <g transform="translate(16, 4)">
          <path
            d={`M-2 -14 Q${-4 + Math.sin(phase) * 2} -20 -1 -25`}
            fill="none"
            stroke="rgba(255,255,255,0.8)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d={`M4 -15 Q${6 - Math.sin(phase) * 2} -21 3 -26`}
            fill="none"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <ellipse cx="0" cy="6" rx="11" ry="3.5" fill="#fde68a" stroke={OUTLINE} strokeWidth="2" />
          <path d="M-7 -6 L7 -6 L5 5 C4 6.5 -4 6.5 -5 5 Z" fill="#fef9c3" stroke={OUTLINE} strokeWidth="2.2" />
          <path d="M7 -4 C12 -4 12 3 6 3" fill="none" stroke={OUTLINE} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    case 'sketchpad':
      return (
        <g transform={`translate(17, 4) rotate(${-8 + wiggle * 0.6})`}>
          <rect x="-11" y="-13" width="22" height="26" rx="3" fill="#fffbeb" stroke={OUTLINE} strokeWidth="2.2" />
          <circle cx="-6" cy="-5" r="3" fill="#f43f5e" />
          <path d="M-4 4 Q2 -2 7 5" fill="none" stroke="#14b8a6" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M-5 8 L6 8" stroke="#f59e0b" strokeWidth="2.2" strokeLinecap="round" />
          <g transform="translate(10, -6) rotate(25)">
            <rect x="-2.5" y="-9" width="5" height="16" rx="1.5" fill="#fb7185" stroke={OUTLINE} strokeWidth="1.8" />
            <polygon points="-2.5,-9 2.5,-9 0,-14" fill="#fb7185" stroke={OUTLINE} strokeWidth="1.6" />
          </g>
        </g>
      );
    case 'rattle':
      return (
        <g transform={`translate(14, -2) rotate(${-15 + Math.sin(phase * 4) * 22})`}>
          <rect x="-2" y="-2" width="4" height="16" rx="2" fill="#d97706" stroke={OUTLINE} strokeWidth="2" />
          <circle cx="0" cy="-6" r="7" fill="#fbbf24" stroke={OUTLINE} strokeWidth="2.2" />
          <circle cx="-2" cy="-7" r="2" fill="#fef3c7" />
          <circle cx="3" cy="-4" r="1.5" fill="#f59e0b" />
        </g>
      );
    case 'bird':
      return (
        <g transform={`translate(14, 2) rotate(${Math.sin(phase * 2.5) * 8})`}>
          <ellipse cx="0" cy="2" rx="9" ry="7" fill="#fb923c" stroke={OUTLINE} strokeWidth="2.2" />
          <circle cx="5" cy="-4" r="5" fill="#fb923c" stroke={OUTLINE} strokeWidth="2.2" />
          <polygon points="9,-5 14,-3 9,-1" fill="#fde047" stroke={OUTLINE} strokeWidth="1.6" />
          <circle cx="6.5" cy="-5" r="1.3" fill={OUTLINE} />
          <path d="M-7 0 Q-12 -5 -9 3 Z" fill="#ea580c" stroke={OUTLINE} strokeWidth="1.8" />
        </g>
      );
    case 'blocks':
      return (
        <g transform="translate(15, 4)">
          <rect x="-9" y="-2" width="10" height="10" rx="2" fill="#ef4444" stroke={OUTLINE} strokeWidth="2" />
          <rect x="2" y="-2" width="10" height="10" rx="2" fill="#3b82f6" stroke={OUTLINE} strokeWidth="2" />
          <rect x="-3" y="-12" width="10" height="10" rx="2" fill="#facc15" stroke={OUTLINE} strokeWidth="2" />
        </g>
      );
    case 'tool':
      return (
        <g transform={`translate(17, 0) rotate(${-25 + Math.sin(phase * 3) * 14})`}>
          <rect x="-2.5" y="-6" width="5" height="20" rx="2" fill="#b45309" stroke={OUTLINE} strokeWidth="2" />
          <rect x="-9" y="-12" width="18" height="7" rx="2.5" fill="#94a3b8" stroke={OUTLINE} strokeWidth="2.2" />
        </g>
      );
    case 'broom':
      return (
        <g transform={`translate(18, 4) rotate(${12 + Math.sin(phase * 3.5) * 18})`}>
          <line x1="0" y1="-22" x2="0" y2="8" stroke="#92400e" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M-8 8 L8 8 L11 19 L-11 19 Z" fill="#fbbf24" stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="-4" y1="12" x2="-5" y2="18" stroke="#d97706" strokeWidth="1.5" />
          <line x1="0" y1="12" x2="0" y2="18" stroke="#d97706" strokeWidth="1.5" />
          <line x1="4" y1="12" x2="5" y2="18" stroke="#d97706" strokeWidth="1.5" />
        </g>
      );
    case 'laptop':
      return (
        <g transform={`translate(16, 4) rotate(${wiggle * 0.3})`}>
          <path d="M-11 -9 L11 -9 L13 4 L-13 4 Z" fill="#38bdf8" stroke={OUTLINE} strokeWidth="2.2" />
          <path d="M-14 4 L14 4 L17 9 L-17 9 Z" fill="#cbd5e1" stroke={OUTLINE} strokeWidth="2.2" />
          <circle cx="0" cy="-3" r="2.2" fill="#e0f2fe" />
        </g>
      );
    case 'music':
      return (
        <g transform={`translate(18, -8) translate(0, ${Math.sin(phase * 3) * 4})`}>
          <path d="M-4 8 L-4 -6 L8 -9 L8 5" fill="none" stroke="#f43f5e" strokeWidth="3" strokeLinecap="round" />
          <circle cx="-7" cy="8" r="3.8" fill="#f43f5e" stroke={OUTLINE} strokeWidth="1.8" />
          <circle cx="5" cy="5" r="3.8" fill="#f43f5e" stroke={OUTLINE} strokeWidth="1.8" />
        </g>
      );
    default:
      return null;
  }
};

const CartoonEyes: React.FC<{
  leftX: number;
  rightX: number;
  y: number;
  radius: number;
  isBlinking: boolean;
  isSleeping: boolean;
  emotion: EmotionType;
  phase: number;
}> = ({ leftX, rightX, y, radius, isBlinking, isSleeping, emotion, phase }) => {
  if (emotion === 'dizzy') {
    return (
      <g>
        {[leftX, rightX].map((cx, i) => (
          <g key={i} transform={`translate(${cx}, ${y}) rotate(${phase * 180})`}>
            <circle cx="0" cy="0" r={radius} fill="#ffffff" stroke={OUTLINE} strokeWidth="2.2" />
            <path d="M-3 0 A3 3 0 1 1 3 0 A1.8 1.8 0 1 1 -1 0" fill="none" stroke={OUTLINE} strokeWidth="2" strokeLinecap="round" />
          </g>
        ))}
      </g>
    );
  }

  if (emotion === 'tickled') {
    return (
      <g>
        {[leftX, rightX].map((cx, i) => (
          <path
            key={i}
            d={`M${cx - radius} ${y + 2} Q${cx} ${y - radius} ${cx + radius} ${y + 2}`}
            fill="none"
            stroke={OUTLINE}
            strokeWidth="3"
            strokeLinecap="round"
          />
        ))}
      </g>
    );
  }

  if (isSleeping || isBlinking) {
    return (
      <g>
        <path
          d={`M${leftX - radius} ${y} Q${leftX} ${y + (isSleeping ? 4 : 2)} ${leftX + radius} ${y}`}
          fill="none"
          stroke={OUTLINE}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d={`M${rightX - radius} ${y} Q${rightX} ${y + (isSleeping ? 4 : 2)} ${rightX + radius} ${y}`}
          fill="none"
          stroke={OUTLINE}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </g>
    );
  }

  const pupilR = emotion === 'shocked' ? radius * 0.32 : radius * 0.52;
  const lookX = emotion === 'shocked' ? 0 : 1.5;
  return (
    <g>
      {[leftX, rightX].map((cx, i) => (
        <g key={i}>
          <circle cx={cx} cy={y} r={emotion === 'shocked' ? radius * 1.18 : radius} fill="#ffffff" stroke={OUTLINE} strokeWidth="2.2" />
          <circle cx={cx + lookX} cy={y + (emotion === 'focused' ? 1 : 0)} r={pupilR} fill="#1f1a17" />
          <circle cx={cx + lookX + pupilR * 0.35} cy={y - pupilR * 0.38} r={pupilR * 0.35} fill="#ffffff" />
          {(emotion === 'focused' || emotion === 'grumpy') && (
            <line
              x1={cx - radius}
              y1={y - radius - (emotion === 'grumpy' ? (i === 0 ? 5 : 1) : 3)}
              x2={cx + radius}
              y2={y - radius - (emotion === 'grumpy' ? (i === 0 ? 1 : 5) : i === 0 ? 1 : 4)}
              stroke={OUTLINE}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          )}
          {emotion === 'excited' && (
            <path
              d={`M${cx - radius} ${y - radius - 4} Q${cx} ${y - radius - 9} ${cx + radius} ${y - radius - 4}`}
              fill="none"
              stroke={OUTLINE}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          )}
        </g>
      ))}
    </g>
  );
};

const CartoonMouth: React.FC<{
  cx: number;
  cy: number;
  isTalking: boolean;
  isSleeping: boolean;
  emotion: EmotionType;
  phase: number;
  width?: number;
}> = ({ cx, cy, isTalking, isSleeping, emotion, phase, width = 14 }) => {
  if (isSleeping) {
    return <circle cx={cx} cy={cy + 2} r="3.2" fill="#f43f5e" stroke={OUTLINE} strokeWidth="2" />;
  }
  if (emotion === 'shocked') {
    return <ellipse cx={cx} cy={cy + 3} rx={width * 0.3} ry={width * 0.42} fill="#7f1d1d" stroke={OUTLINE} strokeWidth="2.2" />;
  }
  if (emotion === 'grumpy') {
    return (
      <path
        d={`M${cx - width * 0.42} ${cy + 5} Q${cx} ${cy - 2} ${cx + width * 0.42} ${cy + 5}`}
        fill="none"
        stroke={OUTLINE}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    );
  }
  if (isTalking || emotion === 'tickled') {
    const openH = 4 + Math.abs(Math.sin(phase * 10)) * 7;
    return (
      <ellipse
        cx={cx}
        cy={cy + 2}
        rx={width * 0.46}
        ry={openH}
        fill="#7f1d1d"
        stroke={OUTLINE}
        strokeWidth="2.2"
      />
    );
  }
  if (emotion === 'excited' || emotion === 'happy') {
    return (
      <path
        d={`M${cx - width * 0.55} ${cy} Q${cx} ${cy + width * 0.7} ${cx + width * 0.55} ${cy} Z`}
        fill="#991b1b"
        stroke={OUTLINE}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    );
  }
  if (emotion === 'focused' || emotion === 'curious') {
    return (
      <path
        d={`M${cx - width * 0.4} ${cy + 2} Q${cx} ${cy + 5} ${cx + width * 0.4} ${cy + 1}`}
        fill="none"
        stroke={OUTLINE}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    );
  }
  return (
    <path
      d={`M${cx - width * 0.48} ${cy} Q${cx} ${cy + 7} ${cx + width * 0.48} ${cy}`}
      fill="none"
      stroke={OUTLINE}
      strokeWidth="2.4"
      strokeLinecap="round"
    />
  );
};

export const CartoonCharacter: React.FC<CharacterSpriteProps> = ({
  id,
  facing,
  isWalking,
  isTalking,
  isSleeping,
  isBlinking,
  walkPhase,
  idlePhase,
  prop,
  emotion,
  alertPop,
  pokeReaction,
  pokeTimer = 0,
  isHighlighted,
}) => {
  const stepSin = isWalking ? Math.sin(walkPhase) : 0;
  let bobY = isSleeping
    ? Math.sin(idlePhase * 0.7) * 1.5
    : isWalking
    ? -Math.abs(stepSin) * 7
    : Math.sin(idlePhase * 1.4) * 2.5;
  let squashX = isWalking ? 1 + Math.abs(stepSin) * 0.04 : 1 + Math.sin(idlePhase * 1.4) * 0.015;
  let squashY = isWalking ? 1 - Math.abs(stepSin) * 0.04 : 1 - Math.sin(idlePhase * 1.4) * 0.015;
  let extraRotate = 0;

  // Talking-Tom-style dynamic physical poke animations!
  if (pokeReaction && pokeTimer > 0) {
    if (pokeReaction === 'shock_jump') {
      bobY = -Math.abs(Math.sin(pokeTimer * 9)) * 28;
      squashX = 0.92;
      squashY = 1.1;
    } else if (pokeReaction === 'tickle_laugh') {
      bobY = -Math.abs(Math.sin(pokeTimer * 18)) * 6;
      extraRotate = Math.sin(pokeTimer * 28) * 10;
      squashX = 1.07;
      squashY = 0.93;
    } else if (pokeReaction === 'spin_dizzy') {
      extraRotate = Math.sin(pokeTimer * 16) * 22;
      bobY = -4;
    } else if (pokeReaction === 'upside_down_flip') {
      extraRotate = pokeTimer * 480;
      bobY = -18;
    } else if (pokeReaction === 'grumpy_huff') {
      squashX = 1.12;
      squashY = 0.9;
    } else if (pokeReaction === 'sneeze_poof') {
      bobY = Math.sin(pokeTimer * 14) * -12;
      extraRotate = -12 * Math.sin(pokeTimer * 12);
    } else if (pokeReaction === 'boop_back') {
      squashX = 1.08;
      squashY = 1.04;
      bobY = -6;
    }
  }

  const flipX = facing === 'left' ? -1 : 1;
  const armSwing = pokeReaction
    ? Math.sin(idlePhase * 14) * 28
    : isWalking
    ? stepSin * 18
    : isTalking
    ? Math.sin(idlePhase * 5) * 12
    : Math.sin(idlePhase * 1.5) * 5;

  return (
    <div className="relative select-none pointer-events-none">
      {/* Alert Pop (! / heart / star / ?) */}
      {alertPop && (
        <div
          className="absolute -top-6 left-1/2 -translate-x-1/2 z-30 font-extrabold text-sm px-2 py-0.5 rounded-full bg-amber-300 text-[#2b211c] border-2 border-[#2b211c] shadow-md animate-bounce"
          style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
        >
          {alertPop}
        </div>
      )}

      {/* Spinning Dizzy Stars during spin_dizzy */}
      {pokeReaction === 'spin_dizzy' && pokeTimer > 0 && (
        <div
          className="absolute -top-7 left-1/2 -translate-x-1/2 text-amber-300 text-sm font-bold tracking-widest pointer-events-none"
          style={{ transform: `translateX(-50%) rotate(${pokeTimer * 240}deg)` }}
        >
          ★ · ★
        </div>
      )}

      {isSleeping && !pokeReaction && (
        <div
          className="absolute -top-5 right-1 text-xs font-bold text-indigo-200 tracking-wider"
          style={{
            transform: `translateY(${Math.sin(idlePhase * 1.2) * -6}px)`,
            opacity: 0.75 + Math.sin(idlePhase * 1.2) * 0.25,
          }}
        >
          Zzz
        </div>
      )}

      {/* Soft contact shadow on wooden planks */}
      <div
        className="mx-auto rounded-full bg-black/30 blur-[3px] transition-transform"
        style={{
          width: id === 'papa' ? 112 : id === 'mama' ? 92 : id === 'sibling' ? 72 : 56,
          height: id === 'papa' ? 20 : 15,
          position: 'absolute',
          bottom: 4,
          left: '50%',
          transform: `translateX(-50%) scale(${isWalking ? 0.92 + Math.abs(stepSin) * 0.1 : 1})`,
        }}
      />

      {isHighlighted && (
        <div
          className="absolute bottom-1 left-1/2 -translate-x-1/2 rounded-full border-2 border-amber-300/80 bg-amber-300/15"
          style={{
            width: id === 'papa' ? 124 : id === 'mama' ? 102 : id === 'sibling' ? 82 : 66,
            height: 22,
          }}
        />
      )}

      <div
        style={{
          transform: `translateY(${bobY}px) rotate(${extraRotate}deg) scaleX(${flipX * squashX}) scaleY(${squashY})`,
          transformOrigin: 'bottom center',
        }}
      >
        {id === 'papa' && (
          <svg width="140" height="165" viewBox="0 0 140 165" className="overflow-visible">
            <g transform={`translate(34, 88) rotate(${-armSwing})`}>
              <path d="M0 0 C-18 12 -20 34 -8 42 C0 46 8 38 10 24 Z" fill="#2dd4bf" stroke={OUTLINE} strokeWidth="3" />
            </g>
            <g transform={`translate(50, 134) translate(0, ${isWalking ? Math.max(0, stepSin) * -8 : 0})`}>
              <rect x="-10" y="0" width="20" height="22" rx="9" fill="#0d9488" stroke={OUTLINE} strokeWidth="3" />
              <ellipse cx="2" cy="21" rx="13" ry="6.5" fill="#14b8a6" stroke={OUTLINE} strokeWidth="2.8" />
            </g>
            <g transform={`translate(88, 134) translate(0, ${isWalking ? Math.max(0, -stepSin) * -8 : 0})`}>
              <rect x="-10" y="0" width="20" height="22" rx="9" fill="#14b8a6" stroke={OUTLINE} strokeWidth="3" />
              <ellipse cx="3" cy="21" rx="13" ry="6.5" fill="#2dd4bf" stroke={OUTLINE} strokeWidth="2.8" />
            </g>
            <ellipse cx="70" cy="100" rx="42" ry="42" fill="#2dd4bf" stroke={OUTLINE} strokeWidth="3.2" />
            <path
              d="M32 82 C32 68 108 68 108 82 L111 124 C104 137 36 137 29 124 Z"
              fill="#15803d"
              stroke={OUTLINE}
              strokeWidth="3"
            />
            <path d="M31 95 Q70 101 109 95 L110 104 Q70 110 30 104 Z" fill="#f97316" stroke={OUTLINE} strokeWidth="2.2" />
            <path d="M30 114 Q70 120 110 114 L110 122 Q70 128 30 122 Z" fill="#fb923c" stroke={OUTLINE} strokeWidth="2.2" />
            <path d="M48 74 Q70 84 92 74" fill="none" stroke="#ea580c" strokeWidth="5" strokeLinecap="round" />
            <path
              d="M36 52 C32 32 48 20 70 20 C92 20 108 32 104 52 C108 65 95 78 70 78 C45 78 32 65 36 52 Z"
              fill="#2dd4bf"
              stroke={OUTLINE}
              strokeWidth="3.2"
            />
            <path d="M62 20 L68 11 L73 19 L79 12 L82 21" fill="#2dd4bf" stroke={OUTLINE} strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M44 28 C34 15 38 6 48 11 C50 16 50 22 52 25 Z" fill="#fef3c7" stroke={OUTLINE} strokeWidth="2.8" />
            <path d="M96 28 C106 15 102 6 92 11 C90 16 90 22 88 25 Z" fill="#fef3c7" stroke={OUTLINE} strokeWidth="2.8" />
            <ellipse cx="33" cy="48" rx="7" ry="10" fill="#14b8a6" stroke={OUTLINE} strokeWidth="2.6" />
            <ellipse cx="107" cy="48" rx="7" ry="10" fill="#14b8a6" stroke={OUTLINE} strokeWidth="2.6" />
            <ellipse cx="48" cy="56" rx="6" ry="3.5" fill="#fb7185" opacity={emotion === 'tickled' ? 0.75 : 0.4} />
            <ellipse cx="92" cy="56" rx="6" ry="3.5" fill="#fb7185" opacity={emotion === 'tickled' ? 0.75 : 0.4} />
            <CartoonEyes
              leftX={56}
              rightX={84}
              y={47}
              radius={8}
              isBlinking={isBlinking}
              isSleeping={isSleeping}
              emotion={emotion}
              phase={idlePhase}
            />
            {emotion === 'focused' && (
              <g stroke="#fde047" strokeWidth="2.2" fill="none">
                <circle cx="56" cy="47" r="10.5" />
                <circle cx="84" cy="47" r="10.5" />
                <line x1="66.5" y1="47" x2="73.5" y2="47" />
              </g>
            )}
            <ellipse cx="70" cy="54" rx="5" ry="3.5" fill="#0f766e" stroke={OUTLINE} strokeWidth="2" />
            <CartoonMouth cx={70} cy={63} isTalking={isTalking} isSleeping={isSleeping} emotion={emotion} phase={idlePhase} width={22} />
            <g transform={`translate(102, 88) rotate(${armSwing})`}>
              <path d="M0 0 C18 10 20 32 8 40 C0 44 -6 36 -8 22 Z" fill="#5eead4" stroke={OUTLINE} strokeWidth="3" />
              <g transform="translate(8, 28)">
                <CartoonProp prop={prop} phase={idlePhase} />
              </g>
            </g>
          </svg>
        )}

        {id === 'mama' && (
          <svg width="122" height="152" viewBox="0 0 122 152" className="overflow-visible">
            <g transform={`translate(32, 82) rotate(${-armSwing})`}>
              <path d="M0 0 C-15 10 -16 30 -6 36 C2 40 8 32 8 20 Z" fill="#c084fc" stroke={OUTLINE} strokeWidth="2.8" />
            </g>
            <g transform={`translate(46, 124) translate(0, ${isWalking ? Math.max(0, stepSin) * -7 : 0})`}>
              <rect x="-7" y="0" width="14" height="20" rx="7" fill="#a855f7" stroke={OUTLINE} strokeWidth="2.8" />
              <ellipse cx="2" cy="19" rx="10" ry="5.5" fill="#c084fc" stroke={OUTLINE} strokeWidth="2.5" />
            </g>
            <g transform={`translate(76, 124) translate(0, ${isWalking ? Math.max(0, -stepSin) * -7 : 0})`}>
              <rect x="-7" y="0" width="14" height="20" rx="7" fill="#c084fc" stroke={OUTLINE} strokeWidth="2.8" />
              <ellipse cx="2" cy="19" rx="10" ry="5.5" fill="#d8b4fe" stroke={OUTLINE} strokeWidth="2.5" />
            </g>
            <path
              d="M36 74 C36 64 86 64 86 74 L95 123 C82 131 40 131 27 123 Z"
              fill="#facc15"
              stroke={OUTLINE}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path d="M30 112 Q61 118 92 112 L94 120 Q61 126 28 120 Z" fill="#2563eb" stroke={OUTLINE} strokeWidth="2" />
            <circle cx="44" cy="117" r="2.2" fill="#fef08a" />
            <circle cx="61" cy="118" r="2.5" fill="#fef08a" />
            <circle cx="78" cy="117" r="2.2" fill="#fef08a" />
            <path d="M46 72 L61 84 L76 72" fill="none" stroke="#2563eb" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <path
              d="M32 47 C28 28 43 17 61 17 C79 17 94 28 90 47 C93 59 82 71 61 71 C40 71 29 59 32 47 Z"
              fill="#d8b4fe"
              stroke={OUTLINE}
              strokeWidth="3"
            />
            <path d="M51 17 Q61 9 71 17" fill="#e9d5ff" stroke={OUTLINE} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M41 25 C34 14 38 7 45 12 C47 16 47 21 48 23 Z" fill="#fef3c7" stroke={OUTLINE} strokeWidth="2.5" />
            <path d="M81 25 C88 14 84 7 77 12 C75 16 75 21 74 23 Z" fill="#fef3c7" stroke={OUTLINE} strokeWidth="2.5" />
            <ellipse cx="42" cy="52" rx="5" ry="3" fill="#f472b6" opacity={emotion === 'tickled' ? 0.8 : 0.45} />
            <ellipse cx="80" cy="52" rx="5" ry="3" fill="#f472b6" opacity={emotion === 'tickled' ? 0.8 : 0.45} />
            <CartoonEyes
              leftX={49}
              rightX={73}
              y={44}
              radius={7.5}
              isBlinking={isBlinking}
              isSleeping={isSleeping}
              emotion={emotion}
              phase={idlePhase}
            />
            {!isSleeping && !isBlinking && emotion !== 'dizzy' && emotion !== 'tickled' && (
              <g stroke={OUTLINE} strokeWidth="2" strokeLinecap="round">
                <line x1="41" y1="39" x2="38" y2="36" />
                <line x1="81" y1="39" x2="84" y2="36" />
              </g>
            )}
            <ellipse cx="61" cy="50" rx="3.8" ry="2.5" fill="#9333ea" stroke={OUTLINE} strokeWidth="1.8" />
            <CartoonMouth cx={61} cy={58} isTalking={isTalking} isSleeping={isSleeping} emotion={emotion} phase={idlePhase} width={18} />
            <g transform={`translate(86, 82) rotate(${armSwing})`}>
              <path d="M0 0 C15 8 16 28 6 35 C-2 38 -6 31 -7 19 Z" fill="#d8b4fe" stroke={OUTLINE} strokeWidth="2.8" />
              <g transform="translate(8, 25)">
                <CartoonProp prop={prop} phase={idlePhase} />
              </g>
            </g>
          </svg>
        )}

        {id === 'sibling' && (
          <svg width="102" height="128" viewBox="0 0 102 128" className="overflow-visible">
            <g transform={`translate(28, 68) rotate(${-armSwing * 1.2})`}>
              <path d="M0 0 C-14 8 -14 24 -5 29 C2 32 6 26 6 16 Z" fill="#14b8a6" stroke={OUTLINE} strokeWidth="2.6" />
            </g>
            <g transform={`translate(39, 102) translate(0, ${isWalking ? Math.max(0, stepSin) * -9 : 0})`}>
              <rect x="-6" y="0" width="12" height="18" rx="6" fill="#0d9488" stroke={OUTLINE} strokeWidth="2.6" />
              <ellipse cx="2" cy="17" rx="8.5" ry="4.8" fill="#fb7185" stroke={OUTLINE} strokeWidth="2.2" />
            </g>
            <g transform={`translate(63, 102) translate(0, ${isWalking ? Math.max(0, -stepSin) * -9 : 0})`}>
              <rect x="-6" y="0" width="12" height="18" rx="6" fill="#14b8a6" stroke={OUTLINE} strokeWidth="2.6" />
              <ellipse cx="2" cy="17" rx="8.5" ry="4.8" fill="#fb7185" stroke={OUTLINE} strokeWidth="2.2" />
            </g>
            <path
              d="M32 62 C32 54 70 54 70 62 L81 102 C67 109 35 109 21 102 Z"
              fill="#fb7185"
              stroke={OUTLINE}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <circle cx="40" cy="79" r="4" fill="#fef08a" />
            <circle cx="40" cy="79" r="1.6" fill="#f97316" />
            <circle cx="62" cy="84" r="4.5" fill="#a7f3d0" />
            <circle cx="62" cy="84" r="1.8" fill="#f43f5e" />
            <circle cx="48" cy="95" r="3.8" fill="#ffffff" />
            <circle cx="48" cy="95" r="1.5" fill="#fbbf24" />
            <circle cx="51" cy="41" r="23" fill="#2dd4bf" stroke={OUTLINE} strokeWidth="2.8" />
            <path d="M44 19 L51 11 L58 19" fill="#5eead4" stroke={OUTLINE} strokeWidth="2.4" strokeLinejoin="round" />
            <circle cx="65" cy="22" r="4.5" fill="#f43f5e" stroke={OUTLINE} strokeWidth="2" />
            <path d="M35 24 C29 14 34 8 39 13 C41 16 41 20 42 22 Z" fill="#fef3c7" stroke={OUTLINE} strokeWidth="2.3" />
            <path d="M67 24 C73 14 68 8 63 13 C61 16 61 20 60 22 Z" fill="#fef3c7" stroke={OUTLINE} strokeWidth="2.3" />
            <ellipse cx="35" cy="46" rx="4.2" ry="2.6" fill="#fb7185" opacity={emotion === 'tickled' ? 0.8 : 0.45} />
            <ellipse cx="67" cy="46" rx="4.2" ry="2.6" fill="#fb7185" opacity={emotion === 'tickled' ? 0.8 : 0.45} />
            <CartoonEyes
              leftX={42}
              rightX={60}
              y={39}
              radius={7}
              isBlinking={isBlinking}
              isSleeping={isSleeping}
              emotion={emotion}
              phase={idlePhase}
            />
            <CartoonMouth cx={51} cy={51} isTalking={isTalking} isSleeping={isSleeping} emotion={emotion} phase={idlePhase} width={16} />
            <g transform={`translate(71, 68) rotate(${armSwing * 1.2})`}>
              <path d="M0 0 C14 6 15 22 6 28 C-1 31 -5 25 -6 15 Z" fill="#5eead4" stroke={OUTLINE} strokeWidth="2.6" />
              <g transform="translate(8, 20)">
                <CartoonProp prop={prop} phase={idlePhase} />
              </g>
            </g>
          </svg>
        )}

        {id === 'baby' && (
          <svg width="88" height="96" viewBox="0 0 88 96" className="overflow-visible">
            <g transform={`translate(32, 74) translate(0, ${isWalking ? Math.max(0, stepSin) * -6 : 0})`}>
              <rect x="-7" y="0" width="14" height="14" rx="6" fill="#f59e0b" stroke={OUTLINE} strokeWidth="2.5" />
              <line x1="-6" y1="6" x2="6" y2="6" stroke="#fef3c7" strokeWidth="3" />
              <ellipse cx="1" cy="14" rx="7" ry="4" fill="#c084fc" stroke={OUTLINE} strokeWidth="2.2" />
            </g>
            <g transform={`translate(56, 74) translate(0, ${isWalking ? Math.max(0, -stepSin) * -6 : 0})`}>
              <rect x="-7" y="0" width="14" height="14" rx="6" fill="#f59e0b" stroke={OUTLINE} strokeWidth="2.5" />
              <line x1="-6" y1="6" x2="6" y2="6" stroke="#fef3c7" strokeWidth="3" />
              <ellipse cx="1" cy="14" rx="7" ry="4" fill="#d8b4fe" stroke={OUTLINE} strokeWidth="2.2" />
            </g>
            <ellipse cx="44" cy="60" rx="22" ry="20" fill="#c084fc" stroke={OUTLINE} strokeWidth="2.8" />
            <path d="M26 48 C26 42 62 42 62 48 L64 73 C56 79 32 79 24 73 Z" fill="#3b82f6" stroke={OUTLINE} strokeWidth="2.6" />
            <circle cx="44" cy="56" r="2.2" fill="#fde047" />
            <circle cx="44" cy="65" r="2.2" fill="#fde047" />
            <circle cx="44" cy="31" r="20" fill="#d8b4fe" stroke={OUTLINE} strokeWidth="2.8" />
            <path d="M40 12 Q44 5 49 12" fill="none" stroke={OUTLINE} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M29 19 C25 13 29 9 33 14 Z" fill="#fef3c7" stroke={OUTLINE} strokeWidth="2.2" />
            <path d="M59 19 C63 13 59 9 55 14 Z" fill="#fef3c7" stroke={OUTLINE} strokeWidth="2.2" />
            <ellipse cx="29" cy="36" rx="4.5" ry="2.8" fill="#fb7185" opacity={emotion === 'tickled' ? 0.85 : 0.5} />
            <ellipse cx="59" cy="36" rx="4.5" ry="2.8" fill="#fb7185" opacity={emotion === 'tickled' ? 0.85 : 0.5} />
            <CartoonEyes
              leftX={36}
              rightX={52}
              y={29}
              radius={6.5}
              isBlinking={isBlinking}
              isSleeping={isSleeping}
              emotion={emotion}
              phase={idlePhase}
            />
            <CartoonMouth cx={44} cy={40} isTalking={isTalking} isSleeping={isSleeping} emotion={emotion} phase={idlePhase} width={13} />
            <g transform={`translate(24, 54) rotate(${-armSwing * 1.4})`}>
              <ellipse cx="-5" cy="6" rx="6" ry="9" fill="#c084fc" stroke={OUTLINE} strokeWidth="2.5" />
            </g>
            <g transform={`translate(64, 54) rotate(${armSwing * 1.4})`}>
              <ellipse cx="5" cy="6" rx="6" ry="9" fill="#d8b4fe" stroke={OUTLINE} strokeWidth="2.5" />
              <g transform="translate(8, 8)">
                <CartoonProp prop={prop} phase={idlePhase} />
              </g>
            </g>
          </svg>
        )}
      </div>
    </div>
  );
};
