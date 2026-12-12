import crypto from 'crypto';
export const hashPw = (p: string) => { const s = crypto.randomBytes(16).toString('hex'); return s + ':' + crypto.scryptSync(p, s, 64).toString('hex'); };
export const checkPw = (p: string, h: string) => { const [s, k] = (h || '').split(':'); if (!s || !k) return false; const a = crypto.scryptSync(p, s, 64), b = Buffer.from(k, 'hex'); return a.length === b.length && crypto.timingSafeEqual(a, b); };
