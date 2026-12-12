import type { Request, Response, NextFunction } from 'express';

const CHARACTER_IDS = ['papa', 'mama', 'sibling', 'baby'] as const;
export type ValidCharacterId = (typeof CHARACTER_IDS)[number];

/**
 * Removes control characters, normalizes whitespace, and caps string length
 * before any untrusted text enters prompts, logs, or API responses.
 */
export function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function sanitizeStringArray(value: unknown, maxItems: number, maxItemLen: number): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  for (const item of value) {
    if (out.length >= maxItems) break;
    const cleaned = sanitizeText(item, maxItemLen);
    if (cleaned) out.push(cleaned);
  }
  return out;
}

export interface SanitizedBrainSnapshot {
  memories: string[];
  pokeCount: number;
}

export function sanitizePrivateBrains(value: unknown): Record<ValidCharacterId, SanitizedBrainSnapshot> {
  const src = value && typeof value === 'object' ? (value as Record<string, any>) : {};
  const result = {} as Record<ValidCharacterId, SanitizedBrainSnapshot>;

  for (const id of CHARACTER_IDS) {
    const entry = src[id] && typeof src[id] === 'object' ? src[id] : {};
    const rawPoke = Number(entry.pokeCount);
    const pokeCount = Number.isFinite(rawPoke) ? Math.max(0, Math.min(9999, Math.floor(rawPoke))) : 0;
    result[id] = {
      memories: sanitizeStringArray(entry.memories, 4, 140),
      pokeCount,
    };
  }

  return result;
}

/**
 * Minimal security headers compatible with iframe preview embedding.
 */
export function securityHeadersMiddleware(_req: Request, res: Response, next: NextFunction) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), geolocation=(), payment=()');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  next();
}

/**
 * Rejects cross-origin API calls from unexpected origins while allowing
 * same-origin browser requests and server-to-server calls without an Origin header.
 */
export function sameOriginApiGuard(req: Request, res: Response, next: NextFunction) {
  const origin = req.headers.origin;
  if (!origin) return next();

  const forwardedHost = (req.headers['x-forwarded-host'] as string | undefined)?.split(',')[0]?.trim();
  const host = (forwardedHost || req.headers.host || '').trim();

  try {
    const parsedOrigin = new URL(origin);
    if (host && parsedOrigin.host === host) {
      return next();
    }
    // Allow localhost dev testing across loopback variants
    if (parsedOrigin.hostname === 'localhost' || parsedOrigin.hostname === '127.0.0.1') {
      return next();
    }
  } catch {
    // Invalid origin header
  }

  return res.status(403).json({ error: 'Cross-origin request blocked.' });
}

interface RateLimitEntry {
  timestamps: number[];
}

export interface RateLimitOptions {
  windowMs: number;
  max: number;
  label: string;
}

/**
 * Sliding-window in-memory per-IP rate limiter (zero external dependencies).
 * Periodically prunes expired buckets to keep memory bounded.
 */
export function createRateLimiter(options: RateLimitOptions) {
  const buckets = new Map<string, RateLimitEntry>();
  const { windowMs, max, label } = options;

  const pruneInterval = setInterval(() => {
    const cutoff = Date.now() - windowMs;
    for (const [key, bucket] of buckets.entries()) {
      bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);
      if (bucket.timestamps.length === 0) {
        buckets.delete(key);
      }
    }
  }, Math.max(30_000, windowMs));
  pruneInterval.unref?.();

  return (req: Request, res: Response, next: NextFunction) => {
    const forwarded = (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0]?.trim();
    const clientIp = forwarded || req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const cutoff = now - windowMs;

    let entry = buckets.get(clientIp);
    if (!entry) {
      entry = { timestamps: [] };
      buckets.set(clientIp, entry);
    }

    entry.timestamps = entry.timestamps.filter((t) => t > cutoff);
    if (entry.timestamps.length >= max) {
      const oldest = entry.timestamps[0] || now;
      const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        error: `Too many requests for ${label}. Please wait ${retryAfterSec}s.`,
        retryAfterSec,
      });
    }

    entry.timestamps.push(now);
    next();
  };
}
