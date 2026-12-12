import { getDb } from '../../../lib/db';
export const dynamic = 'force-dynamic';
export function GET() {
  const rows = getDb().prepare(`SELECT id,lead_id,name,country,city,area,category,tier,score,verification,phone,email,email_type,website,stage,segment,
    is_competitor,is_distributor,is_oil_gas,is_oilfield,is_water,is_epc,is_end_user,has_website,has_phone,has_email,possible_dup FROM leads ORDER BY score DESC, name`).all();
  return Response.json(rows);
}
