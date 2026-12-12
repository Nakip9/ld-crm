import { getDb } from '../../../lib/db';
export const dynamic = 'force-dynamic';
export const GET = () => Response.json(getDb().prepare('SELECT id,name FROM users ORDER BY name').all());
