'use server';

import { cookies } from 'next/headers';

// ─── CSRF Token Management ───────────────────────────────────────────────────

/**
 * Génère un token CSRF cryptographiquement sûr et le stocke dans un cookie HttpOnly.
 */
export async function generateCsrfToken(): Promise<string> {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  const token = Array.from(array, (b) => b.toString(16).padStart(2, '0')).join('');

  const cookieStore = await cookies();
  cookieStore.set('csrf-token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60, // 1 heure
    path: '/',
  });

  return token;
}

/**
 * Valide un token CSRF contre celui stocké en cookie.
 */
export async function validateCsrfToken(token: string): Promise<boolean> {
  const cookieStore = await cookies();
  const storedToken = cookieStore.get('csrf-token')?.value;
  if (!storedToken || !token) return false;

  // Comparaison en temps constant pour éviter les timing attacks
  if (storedToken.length !== token.length) return false;
  let mismatch = 0;
  for (let i = 0; i < storedToken.length; i++) {
    mismatch |= storedToken.charCodeAt(i) ^ token.charCodeAt(i);
  }
  return mismatch === 0;
}

// ─── XSS Sanitization ───────────────────────────────────────────────────────

const HTML_ENTITY_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
  '/': '&#x2F;',
  '`': '&#96;',
};

/**
 * Nettoie une chaîne de caractères pour empêcher les attaques XSS.
 * Échappe les caractères HTML dangereux et supprime les patterns de script connus.
 */
export function sanitizeInput(input: string): string {
  if (!input) return '';

  let sanitized = input;

  // Supprimer les balises script et event handlers
  sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  sanitized = sanitized.replace(/on\w+\s*=\s*["'][^"']*["']/gi, '');
  sanitized = sanitized.replace(/javascript\s*:/gi, '');
  sanitized = sanitized.replace(/data\s*:[^;]+;base64/gi, '');

  // Échapper les caractères HTML spéciaux
  sanitized = sanitized.replace(/[&<>"'`/]/g, (char) => HTML_ENTITY_MAP[char] || char);

  return sanitized.trim();
}

// ─── Rate Limiter ────────────────────────────────────────────────────────────

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

/**
 * Limiteur de débit en mémoire pour protéger les endpoints sensibles.
 * 
 * Usage:
 *   const limiter = new RateLimiter({ maxRequests: 10, windowMs: 60_000 });
 *   const allowed = limiter.check(userId);
 *   if (!allowed) return { error: 'Trop de requêtes' };
 */
export class RateLimiter {
  private store: Map<string, RateLimitEntry> = new Map();
  private readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(options: { maxRequests: number; windowMs: number }) {
    this.maxRequests = options.maxRequests;
    this.windowMs = options.windowMs;

    // Nettoyage périodique des entrées expirées (toutes les 5 minutes)
    if (typeof setInterval !== 'undefined') {
      setInterval(() => this.cleanup(), 5 * 60 * 1000);
    }
  }

  /**
   * Vérifie si un identifiant est autorisé à effectuer une requête.
   * @returns true si autorisé, false si limite dépassée
   */
  check(identifier: string): boolean {
    const now = Date.now();
    const entry = this.store.get(identifier);

    if (!entry || now > entry.resetTime) {
      this.store.set(identifier, { count: 1, resetTime: now + this.windowMs });
      return true;
    }

    if (entry.count >= this.maxRequests) {
      return false;
    }

    entry.count++;
    return true;
  }

  /**
   * Renvoie le nombre de requêtes restantes pour un identifiant.
   */
  remaining(identifier: string): number {
    const entry = this.store.get(identifier);
    if (!entry || Date.now() > entry.resetTime) return this.maxRequests;
    return Math.max(0, this.maxRequests - entry.count);
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.resetTime) {
        this.store.delete(key);
      }
    }
  }
}

// Instances globales pré-configurées
export const loginRateLimiter = new RateLimiter({ maxRequests: 5, windowMs: 15 * 60 * 1000 }); // 5 tentatives / 15min
export const apiRateLimiter = new RateLimiter({ maxRequests: 100, windowMs: 60 * 1000 }); // 100 req / min
