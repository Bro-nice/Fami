export interface ShareCardPayload {
  speakerName: string;
  accentColor: string;
  quote: string;
  storyTitle: string;
  solvedCount: number;
  streak: number;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 4);
}

/**
 * Generates a warm cottage postcard PNG offscreen and shares it via
 * Web Share API (if available) or triggers a direct PNG download.
 */
export async function exportMomentPostcard(payload: ShareCardPayload): Promise<'shared' | 'downloaded'> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 600;
  const ctx = canvas.getContext('2d');
  if (!ctx) return 'downloaded';

  // Warm sunlit woodland backdrop gradient
  const bg = ctx.createLinearGradient(0, 0, 1080, 600);
  bg.addColorStop(0, '#2a2018');
  bg.addColorStop(0.5, '#3b2b1e');
  bg.addColorStop(1, '#1d1611');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 600);

  // Soft sunlit window glow accent
  const glow = ctx.createRadialGradient(220, 140, 20, 220, 140, 420);
  glow.addColorStop(0, 'rgba(251, 191, 36, 0.25)');
  glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1080, 600);

  // Postcard inner border
  ctx.strokeStyle = 'rgba(253, 230, 138, 0.32)';
  ctx.lineWidth = 3;
  ctx.roundRect(36, 36, 1008, 528, 28);
  ctx.stroke();

  // Header badge
  ctx.fillStyle = payload.accentColor;
  ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`${payload.speakerName} says:`, 86, 128);

  // Quote body
  ctx.fillStyle = '#fef3c7';
  ctx.font = '600 44px "Bricolage Grotesque", Georgia, serif';
  const lines = wrapLines(ctx, `“${payload.quote}”`, 908);
  lines.forEach((line, idx) => {
    ctx.fillText(line, 86, 212 + idx * 62);
  });

  // Footer meta line
  ctx.fillStyle = 'rgba(254, 243, 199, 0.72)';
  ctx.font = '500 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `${payload.storyTitle}  ·  ${payload.solvedCount} mysteries solved  ·  ${payload.streak}d streak`,
    86,
    492
  );

  ctx.fillStyle = 'rgba(45, 212, 191, 0.9)';
  ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Monster Family Studio', 86, 530);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return 'downloaded';

  const file = new File([blob], 'monster-family-moment.png', { type: 'image/png' });
  if (typeof navigator !== 'undefined' && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({
        title: 'Monster Family Studio Moment',
        text: `${payload.speakerName}: "${payload.quote}"`,
        files: [file],
      });
      return 'shared';
    } catch {
      // User cancelled or share unavailable -> fallback to download
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'monster-family-moment.png';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'downloaded';
}
