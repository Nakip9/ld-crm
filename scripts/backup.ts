import path from 'path';
import { getDb } from '../lib/db';
const out = path.join(path.dirname(process.env.CRM_DB || 'data/crm.db'), `backup-${new Date().toISOString().slice(0, 10)}.db`);
getDb().backup(out).then(() => console.log('Backup written:', out));
