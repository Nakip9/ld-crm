import { cookies } from 'next/headers';
import { getDb } from '../../../lib/db';
import { checkPw } from '../../../lib/password';
import { sign } from '../../../lib/auth';
const tries = new Map<string, { n: number; t: number }>();
export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for') || 'local', now = Date.now(), a = tries.get(ip), fresh = a && now - a.t < 9e5;
  if (fresh && a!.n >= 10) return Response.json({ ok: false, error: 'Too many attempts, try later' }, { status: 429 });
  const { user, password } = await req.json();
  const u = getDb().prepare('SELECT id,password_hash FROM users WHERE email=?').get(String(user)) as any;
  if (!u || !checkPw(String(password), u.password_hash)) {
    tries.set(ip, { n: (fresh ? a!.n : 0) + 1, t: fresh ? a!.t : now });
    return Response.json({ ok: false, error: 'Invalid username or password' }, { status: 401 });
  }
  tries.delete(ip);
  (await cookies()).set('session', sign(u.id), { httpOnly: true, sameSite: 'lax', secure: process.env.COOKIE_SECURE === '1', path: '/', maxAge: 604800 });
  return Response.json({ ok: true });
}
