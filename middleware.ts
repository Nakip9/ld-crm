import { NextResponse, type NextRequest } from 'next/server';
import { authOff } from './lib/authmode';
const OPEN = ['/login', '/api/login', '/api/health'];
async function valid(c: string | undefined, secret: string) {
  if (!c) return false; const [u, e, sig] = c.split('.'); if (!sig || +e < Date.now()) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${u}.${e}`));
  return [...new Uint8Array(mac)].map(b => b.toString(16).padStart(2, '0')).join('') === sig;
}
export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  if (authOff()) return path === '/login' ? NextResponse.redirect(new URL('/', req.url)) : NextResponse.next();
  if (OPEN.includes(path)) return NextResponse.next();
  const secret = process.env.CRM_SECRET || (process.env.NODE_ENV === 'production' ? '' : 'dev-secret-change-me');
  if (!secret) return new NextResponse('CRM_SECRET is not set', { status: 503 });
  if (await valid(req.cookies.get('session')?.value, secret)) return NextResponse.next();
  return path.startsWith('/api/') ? Response.json({ ok: false, error: 'Not signed in' }, { status: 401 }) : NextResponse.redirect(new URL('/login', req.url));
}
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] };
