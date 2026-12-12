import { getT } from '../../lib/lang';
import UserForm from '../../components/UserForm';
import ThresholdForm from '../../components/ThresholdForm';
import { getDb } from '../../lib/db';
import { STAGES } from '../../lib/actions';
export const dynamic = 'force-dynamic';
export default async function Settings() {
  const t = await getT();
  const db = getDb();
  const th = JSON.parse((db.prepare(`SELECT value FROM settings WHERE key='thresholds'`).get() as any).value);
  const users = db.prepare('SELECT name,email,role FROM users').all() as any[];
  return (<><h1>{t("Settings")}</h1><p className="sub">{t("Changes are stored in the database and applied immediately.")}</p>
    <div className="card"><h2>{t("Score tier thresholds")}</h2><ThresholdForm th={th} /></div>
    <div className="card" style={{ marginTop: 14 }}><h2>{t("Pipeline stages")}</h2>{STAGES.map(s => <span key={s} className="badge" style={{ margin: 3 }}>{t(s)}</span>)}
      <p className="muted" style={{ fontSize: 13 }}>{t("Plus “Closed - Competitor (Do Not Pitch)”, which is system-locked.")}</p></div>
    <div className="card" style={{ marginTop: 14 }}><h2>{t("Users")}</h2>{users.map(u => <div key={u.email}>{u.name} · {u.email} · {t(u.role)}</div>)}<UserForm /></div></>);
}
