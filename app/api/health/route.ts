import { getDb } from '../../../lib/db';
export const dynamic = 'force-dynamic';
export function GET() {
  try { return Response.json({ ok: true, leads: (getDb().prepare('SELECT COUNT(*) n FROM leads').get() as any).n }); }
  catch (e: any) { return Response.json({ ok: false, error: e.message }, { status: 503 }); }
}
