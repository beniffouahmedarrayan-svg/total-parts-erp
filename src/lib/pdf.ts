import { Currency } from '@/lib/enums';;

// ─── Company Information ─────────────────────────────────────────────────────

export const companyInfo = {
  name: 'TOTALPARTS SARL',
  address: 'Zone Industrielle, Lot 45',
  city: 'Casablanca',
  country: 'Maroc',
  phone: '+212 5 22 00 00 00',
  fax: '+212 5 22 00 00 01',
  email: 'contact@totalparts.ma',
  website: 'www.totalparts.ma',
  ice: '001234567000089',
  rc: 'RC 123456',
  patente: '12345678',
  if: '12345678',
  cnss: '1234567',
  rib: 'XXXX XXXX XXXX XXXX XXXX XXXX',
  bank: 'Banque Populaire',
} as const;

// ─── Currency Formatting ─────────────────────────────────────────────────────

const CURRENCY_CONFIG: Record<Currency, { locale: string; symbol: string; code: string }> = {
  MAD: { locale: 'fr-MA', symbol: 'DH', code: 'MAD' },
  EUR: { locale: 'fr-FR', symbol: '€', code: 'EUR' },
  USD: { locale: 'en-US', symbol: '$', code: 'USD' },
};

/**
 * Formate un montant en devise.
 * @example formatCurrency(1500.50, 'MAD') => "1 500,50 DH"
 */
export function formatCurrency(amount: number | string, currency: Currency = 'MAD'): string {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(numAmount)) return '0,00 DH';

  const config = CURRENCY_CONFIG[currency];

  const formatted = new Intl.NumberFormat(config.locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numAmount);

  if (currency === 'MAD') return `${formatted} DH`;
  if (currency === 'EUR') return `${formatted} €`;
  return `$${formatted}`;
}

// ─── Date Formatting ─────────────────────────────────────────────────────────

/**
 * Formate une date en format français.
 * @example formatDate(new Date()) => "15/06/2026"
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return '';

  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(d);
}

/**
 * Formate une date avec l'heure.
 * @example formatDateTime(new Date()) => "15/06/2026 à 14:30"
 */
export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return '';

  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

// ─── Reference Generation ────────────────────────────────────────────────────

/**
 * Génère la partie date d'une référence au format YYYYMMDD.
 */
export function getDatePart(): string {
  const now = new Date();
  const y = now.getFullYear().toString();
  const m = (now.getMonth() + 1).toString().padStart(2, '0');
  const d = now.getDate().toString().padStart(2, '0');
  return `${y}${m}${d}`;
}

// ─── Number to Words (French) ────────────────────────────────────────────────

const units = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf',
  'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
const tens = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt'];

function convertBelow1000(n: number): string {
  if (n === 0) return '';
  if (n < 20) return units[n];
  if (n < 100) {
    const t = Math.floor(n / 10);
    const u = n % 10;
    if (t === 7 || t === 9) {
      return tens[t] + '-' + units[10 + u];
    }
    if (u === 0) return tens[t] + (t === 8 ? 's' : '');
    if (u === 1 && t !== 8) return tens[t] + ' et un';
    return tens[t] + '-' + units[u];
  }
  const h = Math.floor(n / 100);
  const rest = n % 100;
  let result = h === 1 ? 'cent' : units[h] + ' cent';
  if (rest === 0 && h > 1) result += 's';
  if (rest > 0) result += ' ' + convertBelow1000(rest);
  return result;
}

/**
 * Convertit un montant en lettres (français).
 * @example numberToFrenchWords(1250.50) => "mille deux cent cinquante dirhams et cinquante centimes"
 */
export function numberToFrenchWords(amount: number, currency: Currency = 'MAD'): string {
  const currencyNames: Record<Currency, { main: string; sub: string }> = {
    MAD: { main: 'dirhams', sub: 'centimes' },
    EUR: { main: 'euros', sub: 'centimes' },
    USD: { main: 'dollars', sub: 'cents' },
  };

  const intPart = Math.floor(amount);
  const decPart = Math.round((amount - intPart) * 100);

  let result = '';

  if (intPart === 0) {
    result = 'zéro';
  } else if (intPart < 1000) {
    result = convertBelow1000(intPart);
  } else if (intPart < 1000000) {
    const thousands = Math.floor(intPart / 1000);
    const rest = intPart % 1000;
    result = (thousands === 1 ? 'mille' : convertBelow1000(thousands) + ' mille');
    if (rest > 0) result += ' ' + convertBelow1000(rest);
  } else {
    const millions = Math.floor(intPart / 1000000);
    const rest = intPart % 1000000;
    result = convertBelow1000(millions) + (millions === 1 ? ' million' : ' millions');
    if (rest > 0) {
      const thousands = Math.floor(rest / 1000);
      const remainder = rest % 1000;
      if (thousands > 0) {
        result += ' ' + (thousands === 1 ? 'mille' : convertBelow1000(thousands) + ' mille');
      }
      if (remainder > 0) result += ' ' + convertBelow1000(remainder);
    }
  }

  const names = currencyNames[currency];
  result += ' ' + names.main;

  if (decPart > 0) {
    result += ' et ' + convertBelow1000(decPart) + ' ' + names.sub;
  }

  return result.charAt(0).toUpperCase() + result.slice(1);
}

// ─── Status Utilities ────────────────────────────────────────────────────────

export const STATUS_COLORS: Record<string, string> = {
  DRAFT: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
  SENT: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  ACCEPTED: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  REJECTED: 'bg-red-500/10 text-red-400 border-red-500/20',
  EXPIRED: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  ISSUED: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  PARTIALLY_PAID: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  PAID: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  OVERDUE: 'bg-red-500/10 text-red-400 border-red-500/20',
  CANCELLED: 'bg-gray-800 text-gray-400 border-gray-700',
};

export const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Brouillon',
  SENT: 'Envoyé',
  ACCEPTED: 'Accepté',
  REJECTED: 'Refusé',
  EXPIRED: 'Expiré',
  ISSUED: 'Émise',
  PARTIALLY_PAID: 'Partiellement Payée',
  PAID: 'Payée',
  OVERDUE: 'En Retard',
  CANCELLED: 'Annulée',
};

// ─── Calculations ────────────────────────────────────────────────────────────

/**
 * Calcule les totaux HT, TVA et TTC à partir des lignes du devis.
 * @param items - Array of { quantity, unitPrice, discount }
 * @param tvaRate - Taux de TVA en pourcentage (ex: 20 pour 20%)
 */
export function calculateTotals(items: Array<{ quantity: number; unitPrice: number; discount?: number }>, tvaRate: number = 20) {
  const totalHT = items.reduce((sum, item) => {
    const qty = Number(item.quantity) || 0;
    const price = Number(item.unitPrice) || 0;
    const disc = Number(item.discount) || 0;
    return sum + qty * price * (1 - disc / 100);
  }, 0);

  const tvaAmount = totalHT * (tvaRate / 100);
  const totalTTC = totalHT + tvaAmount;

  return { totalHT, tvaAmount, totalTTC };
}
