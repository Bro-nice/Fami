import React, { useState } from 'react';
import { RoomObjectId, RoomObjectState, SceneActionType } from '../types';

interface CartoonRoomBackgroundProps {
  sceneAction: SceneActionType;
  isCollaborating: boolean;
  taskTitle?: string;
  objectStates: Record<RoomObjectId, RoomObjectState>;
  activeObjectHighlight?: RoomObjectId | null;
  solvedStories: string[];
  onInspectObject: (objectId: RoomObjectId) => void;
}

export const CartoonRoomBackground: React.FC<CartoonRoomBackgroundProps> = ({
  sceneAction,
  isCollaborating,
  taskTitle,
  objectStates,
  activeObjectHighlight,
  solvedStories,
  onInspectObject,
}) => {
  const isNight = sceneAction === 'sleep';
  const [hoveredObj, setHoveredObj] = useState<RoomObjectId | null>(null);

  const clockSolved = solvedStories.includes('cuckoo_clock_mystery');
  const cipherSolved = solvedStories.includes('forest_bird_cipher');
  const picnicSolved = solvedStories.includes('acorn_feast_challenge');
  const towerSolved = solvedStories.includes('impossible_tower_paradox');

  const renderObjectTooltip = (id: RoomObjectId) => {
    const obj = objectStates[id];
    if (!obj) return null;
    if (hoveredObj !== id && activeObjectHighlight !== id) return null;
    return (
      <div className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap rounded-lg bg-[#181411]/92 border border-amber-200/35 px-2.5 py-1 text-[11px] text-amber-50 shadow-lg">
        <span className="font-semibold text-amber-200">{obj.name}</span>
        <span className="mx-1.5 text-amber-200/40">·</span>
        <span>{obj.clueFound ? 'Clue Found' : 'Inspect'}</span>
      </div>
    );
  };

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden select-none">
      {/* Upper Wall: Warm sunlit forest-cottage plaster or starlit evening */}
      <div
        className="absolute inset-x-0 top-0 h-[48%] transition-colors duration-1000 pointer-events-none"
        style={{
          background: isNight
            ? 'linear-gradient(180deg, #161b30 0%, #242a48 100%)'
            : 'linear-gradient(180deg, #f9eedc 0%, #efdac0 100%)',
        }}
      >
        <div
          className="absolute inset-x-0 bottom-0 h-16 border-t-4 transition-colors duration-1000"
          style={{
            backgroundColor: isNight ? '#1f233b' : '#e4cba9',
            borderColor: isNight ? '#353c5e' : '#cda97b',
          }}
        />
      </div>

      {/* Interactive Object 1: Forest Window with Pines & Singing Bluebirds */}
      <button
        type="button"
        onClick={() => onInspectObject('forest_window')}
        onMouseEnter={() => setHoveredObj('forest_window')}
        onMouseLeave={() => setHoveredObj((p) => (p === 'forest_window' ? null : p))}
        aria-label="Inspect Forest Window"
        className={`absolute left-[29%] top-[7%] w-[21%] max-w-[270px] min-w-[160px] h-[28%] rounded-t-2xl rounded-b-md border-[6px] border-[#8b5a2b] overflow-visible shadow-inner cursor-pointer transition-transform duration-200 hover:scale-[1.02] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 z-10 ${
          activeObjectHighlight === 'forest_window' ? 'ring-2 ring-amber-300' : ''
        }`}
      >
        {renderObjectTooltip('forest_window')}
        {objectStates.forest_window.clueFound && (
          <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-amber-300 border-2 border-[#2b211c] text-[10px] font-bold text-[#2b211c] flex items-center justify-center z-20">
            ★
          </span>
        )}
        <div
          className="w-full h-full relative overflow-hidden rounded-t-lg transition-colors duration-1000"
          style={{
            background: isNight
              ? 'linear-gradient(180deg, #0b1326 0%, #172342 100%)'
              : 'linear-gradient(180deg, #7dd3fc 0%, #d9f3ff 100%)',
          }}
        >
          <svg viewBox="0 0 240 160" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
            {isNight ? (
              <>
                <circle cx="190" cy="34" r="14" fill="#fef3c7" />
                <circle cx="48" cy="28" r="2" fill="#ffffff" />
                <circle cx="96" cy="42" r="1.5" fill="#ffffff" />
                <circle cx="138" cy="22" r="2" fill="#ffffff" />
              </>
            ) : (
              <>
                <circle cx="192" cy="34" r="17" fill="#fde047" opacity="0.9" />
                <ellipse cx="70" cy="38" rx="34" ry="12" fill="rgba(255,255,255,0.85)" />
                <ellipse cx="145" cy="52" rx="26" ry="10" fill="rgba(255,255,255,0.75)" />
              </>
            )}
            <path d="M0 160 L0 112 Q60 95 130 115 Q190 98 240 112 L240 160 Z" fill={isNight ? '#0f291e' : '#22c55e'} />
            <polygon points="35,126 52,72 69,126" fill={isNight ? '#0a1f16' : '#15803d'} />
            <polygon points="75,132 95,66 115,132" fill={isNight ? '#112e21' : '#166534'} />
            <polygon points="150,128 170,74 190,128" fill={isNight ? '#0a1f16' : '#15803d'} />
            <polygon points="196,134 214,82 232,134" fill={isNight ? '#112e21' : '#166534'} />
            {/* Forest Bluebird Perched on Sill (extra friend joins when cipher solved!) */}
            <g transform="translate(132, 134)">
              <ellipse cx="0" cy="4" rx="7" ry="5" fill="#38bdf8" stroke="#2b211c" strokeWidth="1.5" />
              <circle cx="5" cy="-1" r="4" fill="#38bdf8" stroke="#2b211c" strokeWidth="1.5" />
              <polygon points="9,-2 13,0 9,2" fill="#facc15" />
            </g>
            {cipherSolved && (
              <g transform="translate(88, 130)">
                <ellipse cx="0" cy="4" rx="6" ry="4.5" fill="#fbbf24" stroke="#2b211c" strokeWidth="1.4" />
                <circle cx="4.5" cy="-1" r="3.5" fill="#fbbf24" stroke="#2b211c" strokeWidth="1.4" />
                <polygon points="8,-2 11.5,0 8,2" fill="#ef4444" />
              </g>
            )}
          </svg>
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-1.5 bg-[#8b5a2b]" />
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1.5 bg-[#8b5a2b]" />
        </div>
      </button>

      {/* Interactive Object 2: Carved Cuckoo Clock (physically comes alive & pops cuckoo when solved!) */}
      <button
        type="button"
        onClick={() => onInspectObject('wall_clock')}
        onMouseEnter={() => setHoveredObj('wall_clock')}
        onMouseLeave={() => setHoveredObj((p) => (p === 'wall_clock' ? null : p))}
        aria-label="Inspect Cuckoo Clock"
        className={`absolute left-[54%] top-[8%] w-20 sm:w-24 h-auto cursor-pointer transition-transform duration-200 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 z-10 ${
          activeObjectHighlight === 'wall_clock' ? 'scale-105 drop-shadow-[0_0_12px_rgba(252,211,77,0.8)]' : ''
        }`}
      >
        {renderObjectTooltip('wall_clock')}
        <svg viewBox="0 0 100 135" className="w-full h-auto drop-shadow-md">
          {/* Animated Pendulum when clockSolved */}
          <g
            style={
              clockSolved
                ? {
                    transformOrigin: '40px 95px',
                    animation: 'clockSwing 1.4s ease-in-out infinite',
                  }
                : undefined
            }
          >
            <line x1="40" y1="95" x2="40" y2="128" stroke="#78350f" strokeWidth="2.5" />
            <circle cx="40" cy="128" r="6" fill="#facc15" stroke="#2b211c" strokeWidth="2" />
          </g>
          <line x1="60" y1="95" x2="60" y2="122" stroke="#78350f" strokeWidth="2.5" />
          <rect x="56" y="114" width="8" height="14" rx="2" fill="#d97706" stroke="#2b211c" strokeWidth="2" />
          <polygon points="10,42 50,8 90,42" fill="#92400e" stroke="#2b211c" strokeWidth="3" strokeLinejoin="round" />
          <rect x="18" y="42" width="64" height="56" rx="6" fill="#b45309" stroke="#2b211c" strokeWidth="3" />
          <rect x="42" y="22" width="16" height="16" rx="4" fill={clockSolved ? '#fde047' : '#451a03'} stroke="#2b211c" strokeWidth="2" />
          {/* Singing Golden Cuckoo Bird pops out when solved! */}
          {clockSolved && (
            <g transform="translate(50, 29)">
              <circle cx="0" cy="0" r="6" fill="#f59e0b" stroke="#2b211c" strokeWidth="1.8" />
              <polygon points="5,-1 10,1 5,3" fill="#ef4444" stroke="#2b211c" strokeWidth="1.2" />
              <circle cx="2" cy="-1.5" r="1.2" fill="#2b211c" />
            </g>
          )}
          <circle cx="50" cy="70" r="19" fill="#fef9c3" stroke="#2b211c" strokeWidth="2.5" />
          <line x1="50" y1="70" x2="50" y2="57" stroke="#2b211c" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="50" y1="70" x2={clockSolved ? '62' : '61'} y2={clockSolved ? '64' : '74'} stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="50" cy="70" r="2.5" fill="#2b211c" />
        </svg>
      </button>

      {/* Interactive Object 3: Barnaby's Oak Bookshelf */}
      <button
        type="button"
        onClick={() => onInspectObject('bookshelf')}
        onMouseEnter={() => setHoveredObj('bookshelf')}
        onMouseLeave={() => setHoveredObj((p) => (p === 'bookshelf' ? null : p))}
        aria-label="Inspect Oak Bookshelf"
        className={`absolute left-[2%] top-[15%] w-[135px] sm:w-[170px] cursor-pointer transition-transform duration-200 hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 z-10 ${
          activeObjectHighlight === 'bookshelf' ? 'drop-shadow-[0_0_14px_rgba(45,212,191,0.75)]' : ''
        }`}
      >
        {renderObjectTooltip('bookshelf')}
        {objectStates.bookshelf.clueFound && (
          <span className="absolute -top-1 right-1 w-5 h-5 rounded-full bg-amber-300 border-2 border-[#2b211c] text-[10px] font-bold text-[#2b211c] flex items-center justify-center z-20">
            ★
          </span>
        )}
        <svg viewBox="0 0 180 260" className="w-full h-auto drop-shadow-md">
          <rect x="12" y="10" width="156" height="240" rx="8" fill="#92582c" stroke="#2b211c" strokeWidth="3.5" />
          <rect x="22" y="22" width="136" height="58" rx="3" fill="#6d3e1b" stroke="#2b211c" strokeWidth="2.5" />
          <rect x="22" y="92" width="136" height="58" rx="3" fill="#6d3e1b" stroke="#2b211c" strokeWidth="2.5" />
          <rect x="22" y="162" width="136" height="68" rx="3" fill="#6d3e1b" stroke="#2b211c" strokeWidth="2.5" />
          <rect x="28" y="34" width="14" height="44" rx="2" fill="#ef4444" stroke="#2b211c" strokeWidth="2" />
          <rect x="43" y="38" width="12" height="40" rx="2" fill="#f59e0b" stroke="#2b211c" strokeWidth="2" />
          <rect x="56" y="32" width="15" height="46" rx="2" fill="#14b8a6" stroke="#2b211c" strokeWidth="2" />
          <rect x="72" y="40" width="13" height="38" rx="2" fill="#3b82f6" stroke="#2b211c" strokeWidth="2" />
          <circle cx="126" cy="54" r="16" fill="#38bdf8" stroke="#2b211c" strokeWidth="2.2" />
          <path d="M118 48 Q126 52 132 45 M120 60 Q128 57 134 62" fill="none" stroke="#22c55e" strokeWidth="4" strokeLinecap="round" />
          <path d="M114 76 L138 76 M126 70 L126 76" stroke="#b45309" strokeWidth="3" strokeLinecap="round" />
          <rect x="30" y="106" width="16" height="42" rx="2" fill="#a855f7" stroke="#2b211c" strokeWidth="2" />
          <rect x="48" y="112" width="14" height="36" rx="2" fill="#ec4899" stroke="#2b211c" strokeWidth="2" />
          <rect x="96" y="105" width="54" height="12" rx="2" fill="#10b981" stroke="#2b211c" strokeWidth="2" />
          <rect x="102" y="117" width="46" height="12" rx="2" fill="#fbbf24" stroke="#2b211c" strokeWidth="2" />
          <rect x="34" y="182" width="54" height="44" rx="6" fill="#fb923c" stroke="#2b211c" strokeWidth="2.4" />
          <rect x="96" y="188" width="50" height="38" rx="6" fill="#38bdf8" stroke="#2b211c" strokeWidth="2.4" />
        </svg>
      </button>

      {/* Interactive Object 4: Kiki's Art Easel (transforms into glowing finished woodland mural when cipher solved!) */}
      <button
        type="button"
        onClick={() => onInspectObject('easel')}
        onMouseEnter={() => setHoveredObj('easel')}
        onMouseLeave={() => setHoveredObj((p) => (p === 'easel' ? null : p))}
        aria-label="Inspect Art Easel"
        className={`hidden sm:block absolute left-[19%] top-[27%] w-[92px] cursor-pointer transition-transform duration-200 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 z-10 ${
          activeObjectHighlight === 'easel' ? 'drop-shadow-[0_0_14px_rgba(251,191,36,0.85)]' : ''
        }`}
      >
        {renderObjectTooltip('easel')}
        {objectStates.easel.clueFound && (
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-300 border-2 border-[#2b211c] text-[10px] font-bold text-[#2b211c] flex items-center justify-center z-20">
            ★
          </span>
        )}
        <svg viewBox="0 0 110 150" className="w-full h-auto drop-shadow">
          <line x1="55" y1="15" x2="22" y2="142" stroke="#92582c" strokeWidth="6" strokeLinecap="round" />
          <line x1="55" y1="15" x2="88" y2="142" stroke="#92582c" strokeWidth="6" strokeLinecap="round" />
          <line x1="55" y1="15" x2="55" y2="138" stroke="#78421b" strokeWidth="5" strokeLinecap="round" />
          <rect
            x="22"
            y="28"
            width="66"
            height="62"
            rx="4"
            fill={cipherSolved ? '#dcfce7' : '#fffdf7'}
            stroke="#2b211c"
            strokeWidth="2.8"
          />
          {cipherSolved ? (
            <>
              <circle cx="70" cy="43" r="8" fill="#facc15" />
              <polygon points="32,82 48,48 64,82" fill="#16a34a" />
              <polygon points="52,82 68,54 82,82" fill="#15803d" />
              <path d="M30 46 Q42 38 54 46" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="44" cy="52" r="10" fill="#fde047" stroke="#2b211c" strokeWidth="1.8" />
              <path d="M35 76 Q55 58 76 76" fill="none" stroke="#14b8a6" strokeWidth="4" strokeLinecap="round" />
              <circle cx="68" cy="46" r="5" fill="#fb7185" />
            </>
          )}
        </svg>
      </button>

      {/* Interactive Object 5: Amara's Tea Table & Fern */}
      <button
        type="button"
        onClick={() => onInspectObject('tea_table')}
        onMouseEnter={() => setHoveredObj('tea_table')}
        onMouseLeave={() => setHoveredObj((p) => (p === 'tea_table' ? null : p))}
        aria-label="Inspect Tea Table"
        className={`absolute right-[3%] top-[27%] w-[155px] sm:w-[195px] cursor-pointer transition-transform duration-200 hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 z-10 ${
          activeObjectHighlight === 'tea_table' ? 'drop-shadow-[0_0_14px_rgba(192,132,252,0.85)]' : ''
        }`}
      >
        {renderObjectTooltip('tea_table')}
        {objectStates.tea_table.clueFound && (
          <span className="absolute -top-1 left-2 w-5 h-5 rounded-full bg-amber-300 border-2 border-[#2b211c] text-[10px] font-bold text-[#2b211c] flex items-center justify-center z-20">
            ★
          </span>
        )}
        <svg viewBox="0 0 210 210" className="w-full h-auto drop-shadow-md">
          <path d="M148 118 Q130 85 118 96 Q135 110 148 122" fill="#16a34a" stroke="#2b211c" strokeWidth="2.4" />
          <path d="M155 116 Q155 72 142 82 Q146 105 154 120" fill="#22c55e" stroke="#2b211c" strokeWidth="2.4" />
          <path d="M162 118 Q182 80 194 94 Q178 110 164 122" fill="#15803d" stroke="#2b211c" strokeWidth="2.4" />
          <path d="M158 118 Q174 68 164 70 Q154 95 156 120" fill="#4ade80" stroke="#2b211c" strokeWidth="2.4" />
          <path d="M135 120 L180 120 L173 166 L142 166 Z" fill="#d97706" stroke="#2b211c" strokeWidth="2.8" strokeLinejoin="round" />
          <rect x="131" y="114" width="53" height="10" rx="4" fill="#b45309" stroke="#2b211c" strokeWidth="2.6" />
          <line x1="42" y1="128" x2="34" y2="176" stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
          <line x1="94" y1="128" x2="102" y2="176" stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="68" cy="126" rx="46" ry="14" fill="#b45309" stroke="#2b211c" strokeWidth="2.8" />
          <circle cx="58" cy="111" r="13" fill="#fef08a" stroke="#2b211c" strokeWidth="2.4" />
          <path d="M70 109 C78 106 78 118 70 116" fill="none" stroke="#2b211c" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M46 112 L38 104" stroke="#fef08a" strokeWidth="5" strokeLinecap="round" />
          <path d="M46 112 L38 104" stroke="#2b211c" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="58" cy="96" r="4" fill="#eab308" stroke="#2b211c" strokeWidth="2" />
          <rect x="82" y="110" width="12" height="11" rx="3" fill="#ffffff" stroke="#2b211c" strokeWidth="2" />
        </svg>
      </button>

      {/* Honey-Oak Wooden Plank Floor */}
      <div
        className="absolute inset-x-0 bottom-0 h-[52%] border-t-[6px] border-[#7a4b25] transition-all duration-1000 pointer-events-none"
        style={{
          background: isNight
            ? 'linear-gradient(180deg, #4b3220 0%, #332014 100%)'
            : 'linear-gradient(180deg, #d79c63 0%, #bd7b42 48%, #a66733 100%)',
        }}
      >
        <svg className="w-full h-full opacity-35" preserveAspectRatio="none" viewBox="0 0 1200 500">
          <g stroke="#4a2810" strokeWidth="2.2" fill="none">
            <line x1="0" y1="65" x2="1200" y2="65" />
            <line x1="0" y1="138" x2="1200" y2="138" />
            <line x1="0" y1="220" x2="1200" y2="220" />
            <line x1="0" y1="312" x2="1200" y2="312" />
            <line x1="0" y1="410" x2="1200" y2="410" />
            <line x1="210" y1="0" x2="170" y2="65" />
            <line x1="560" y1="0" x2="545" y2="65" />
            <line x1="910" y1="0" x2="945" y2="65" />
            <line x1="370" y1="65" x2="340" y2="138" />
            <line x1="770" y1="65" x2="800" y2="138" />
            <line x1="150" y1="138" x2="110" y2="220" />
            <line x1="600" y1="138" x2="600" y2="220" />
            <line x1="1010" y1="138" x2="1060" y2="220" />
            <line x1="330" y1="220" x2="290" y2="312" />
            <line x1="840" y1="220" x2="885" y2="312" />
            <line x1="510" y1="312" x2="500" y2="410" />
            <line x1="960" y1="312" x2="1020" y2="410" />
          </g>
        </svg>
      </div>

      {/* Physical Studio Trophy 1: Balanced Blue-Red-Yellow Block Tower when Paradox is Solved! */}
      {towerSolved && (
        <svg
          viewBox="0 0 80 120"
          className="absolute left-[22%] bottom-[16%] w-14 sm:w-16 h-auto drop-shadow-md pointer-events-none z-10"
        >
          <rect x="14" y="74" width="52" height="36" rx="5" fill="#3b82f6" stroke="#2b211c" strokeWidth="3" />
          <rect x="20" y="42" width="40" height="32" rx="4" fill="#ef4444" stroke="#2b211c" strokeWidth="3" />
          <rect x="25" y="14" width="30" height="28" rx="4" fill="#facc15" stroke="#2b211c" strokeWidth="3" />
          <polygon points="40,2 44,10 52,10 46,15 48,22 40,18 32,22 34,15 28,10 36,10" fill="#fde047" stroke="#2b211c" strokeWidth="1.5" />
        </svg>
      )}

      {/* Physical Studio Trophy 2: Woodland Picnic Basket when Picnic Challenge is Solved! */}
      {picnicSolved && (
        <svg
          viewBox="0 0 110 90"
          className="absolute right-[24%] bottom-[15%] w-16 sm:w-20 h-auto drop-shadow-md pointer-events-none z-10"
        >
          <path d="M26 36 C26 10 84 10 84 36" fill="none" stroke="#92400e" strokeWidth="5" />
          <rect x="16" y="34" width="78" height="44" rx="8" fill="#d97706" stroke="#2b211c" strokeWidth="3" />
          <path d="M16 44 L94 44 L90 54 L20 54 Z" fill="#fef2f2" stroke="#2b211c" strokeWidth="2" />
          <circle cx="38" cy="30" r="8" fill="#f43f5e" stroke="#2b211c" strokeWidth="2" />
          <circle cx="62" cy="30" r="8" fill="#fbbf24" stroke="#2b211c" strokeWidth="2" />
        </svg>
      )}

      {/* Interactive Object 6: Toby's Wooden Toy Chest */}
      <button
        type="button"
        onClick={() => onInspectObject('toy_chest')}
        onMouseEnter={() => setHoveredObj('toy_chest')}
        onMouseLeave={() => setHoveredObj((p) => (p === 'toy_chest' ? null : p))}
        aria-label="Inspect Wooden Toy Chest"
        className={`absolute right-[12%] bottom-[17%] w-[84px] sm:w-[98px] cursor-pointer transition-transform duration-200 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 z-10 ${
          activeObjectHighlight === 'toy_chest' ? 'drop-shadow-[0_0_14px_rgba(129,140,248,0.85)]' : ''
        }`}
      >
        {renderObjectTooltip('toy_chest')}
        {objectStates.toy_chest.clueFound && (
          <span className="absolute -top-2 -right-1 w-5 h-5 rounded-full bg-amber-300 border-2 border-[#2b211c] text-[10px] font-bold text-[#2b211c] flex items-center justify-center z-20">
            ★
          </span>
        )}
        <svg viewBox="0 0 110 85" className="w-full h-auto drop-shadow-md">
          <rect x="10" y="28" width="90" height="48" rx="6" fill="#d97706" stroke="#2b211c" strokeWidth="3" />
          <path d="M8 28 C8 14 102 14 102 28 Z" fill="#f59e0b" stroke="#2b211c" strokeWidth="3" />
          <rect x="46" y="24" width="18" height="14" rx="3" fill="#fef08a" stroke="#2b211c" strokeWidth="2.4" />
          <rect x="22" y="13" width="14" height="14" rx="2" fill="#ef4444" stroke="#2b211c" strokeWidth="2" transform="rotate(-12 29 20)" />
        </svg>
      </button>

      {/* Interactive Object 7: Central Woven Braided Rug */}
      <button
        type="button"
        onClick={() => onInspectObject('woven_rug')}
        onMouseEnter={() => setHoveredObj('woven_rug')}
        onMouseLeave={() => setHoveredObj((p) => (p === 'woven_rug' ? null : p))}
        aria-label="Inspect Woven Rug"
        className={`absolute left-1/2 bottom-[9%] -translate-x-1/2 w-[56%] max-w-[660px] min-w-[300px] h-[25%] flex items-center justify-center cursor-pointer focus:outline-none z-0 ${
          activeObjectHighlight === 'woven_rug' ? 'drop-shadow-[0_0_18px_rgba(251,191,36,0.55)]' : ''
        }`}
      >
        {renderObjectTooltip('woven_rug')}
        <svg viewBox="0 0 420 170" className="w-full h-full drop-shadow-md">
          <ellipse cx="210" cy="88" rx="196" ry="72" fill="#eab308" stroke="#2b211c" strokeWidth="3.5" />
          <ellipse
            cx="210"
            cy="88"
            rx="164"
            ry="58"
            fill="#f97316"
            stroke="#2b211c"
            strokeWidth="2.5"
            strokeDasharray="10 6"
          />
          <ellipse cx="210" cy="88" rx="126" ry="44" fill="#fef3c7" stroke="#2b211c" strokeWidth="2.4" />
          <ellipse cx="210" cy="88" rx="84" ry="28" fill="#14b8a6" stroke="#2b211c" strokeWidth="2.4" />
        </svg>

        {isCollaborating && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="px-4 py-1.5 rounded-xl bg-[#181411]/88 border-2 border-amber-300/80 shadow-lg -translate-y-4">
              <p
                className="text-xs sm:text-sm font-semibold text-amber-200 tracking-wide whitespace-nowrap"
                style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
              >
                {taskTitle || 'Working Together'}
              </p>
            </div>
          </div>
        )}
      </button>

      {/* Sunbeams / Evening Ambience Overlay */}
      {!isNight ? (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(125deg, rgba(254, 249, 195, 0.25) 12%, rgba(254, 240, 138, 0.08) 44%, transparent 70%)',
          }}
        />
      ) : (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(circle at 50% 60%, rgba(99, 102, 241, 0.1) 0%, rgba(10, 12, 26, 0.45) 100%)',
          }}
        />
      )}
    </div>
  );
};
