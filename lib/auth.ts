import crypto from 'crypto';
import { cookies } from 'next/headers';
import { getDb } from './db';
const secret = () => process.env.CRM_SECRET || 'dev-secret-change-me';
export const sign = (uid: number) => { const p = `${uid}.${Date.now() + 7 * 864e5}`; return p + '.' + crypto.createHmac('sha256', secret()).update(p).digest('hex'); };
export type User = { id: number; name: string; email: string; role: string };
import { authOff } from './authmode';
export async function currentUser(): Promise<User | null> {
  if (authOff()) return (getDb().prepare('SELECT id,name,email,role FROM users WHERE id=1').get() as User) ?? null;
  const c = (await cookies()).get('session')?.value; if (!c) return null;
  const [u, e, sig] = c.split('.'); if (!sig || +e < Date.now()) return null;
  const ok = crypto.createHmac('sha256', secret()).update(`${u}.${e}`).digest('hex');
  if (ok.length !== sig.length || !crypto.timingSafeEqual(Buffer.from(ok), Buffer.from(sig))) return null;
  return (getDb().prepare('SELECT id,name,email,role FROM users WHERE id=?').get(+u) as User) ?? null;
}
