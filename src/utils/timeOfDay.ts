export type TimePhase = 'morning' | 'day' | 'golden' | 'night';

export interface TimeAtmosphere {
  phase: TimePhase;
  label: string;
  overlayGradient: string;
  lampGlowOpacity: number;
  showFireflies: boolean;
}

export function getTimeAtmosphere(date: Date = new Date()): TimeAtmosphere {
  const hour = date.getHours();

  if (hour >= 6 && hour < 10) {
    return {
      phase: 'morning',
      label: 'Morning Light',
      overlayGradient:
        'linear-gradient(160deg, rgba(255, 226, 173, 0.14) 0%, rgba(255, 240, 200, 0.04) 55%, rgba(64, 48, 36, 0.06) 100%)',
      lampGlowOpacity: 0.12,
      showFireflies: false,
    };
  }

  if (hour >= 10 && hour < 16) {
    return {
      phase: 'day',
      label: 'Sunlit Day',
      overlayGradient:
        'linear-gradient(180deg, rgba(255, 248, 220, 0.05) 0%, rgba(255, 248, 220, 0.0) 60%, rgba(45, 32, 22, 0.04) 100%)',
      lampGlowOpacity: 0.05,
      showFireflies: false,
    };
  }

  if (hour >= 16 && hour < 19) {
    return {
      phase: 'golden',
      label: 'Golden Hour',
      overlayGradient:
        'linear-gradient(145deg, rgba(251, 146, 60, 0.18) 0%, rgba(245, 158, 11, 0.08) 50%, rgba(42, 24, 16, 0.16) 100%)',
      lampGlowOpacity: 0.28,
      showFireflies: true,
    };
  }

  return {
    phase: 'night',
    label: 'Cozy Night',
    overlayGradient:
      'radial-gradient(circle at 52% 45%, rgba(251, 191, 36, 0.06) 0%, rgba(23, 20, 44, 0.26) 60%, rgba(12, 10, 24, 0.42) 100%)',
    lampGlowOpacity: 0.45,
    showFireflies: true,
  };
}
