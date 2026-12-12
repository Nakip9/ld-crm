import { getT } from '../lib/lang';
import { count, groupCount, tasksDue } from '../lib/queries';
import { Bars } from '../components/Bars';
import CountUp from '../components/CountUp';
import Link from 'next/link';
export const dynamic = 'force-dynamic';
const tierColor = { High: 'var(--t-high)', Medium: 'var(--t-medium)', Low: 'var(--t-low)', 'Below 40': 'var(--t-below)' };
export default async function Dashboard() {
  const t = await getT();
  const total = count(), comp = count('is_competitor=1'), pursuit = total - comp;
  const tiers = ['High', 'Medium', 'Low', 'Below 40'].map(k => ({ k, n: count(`tier='${k}' AND is_competitor=0`) }));
  const backlog = count(`is_competitor=0 AND verification<>'Verified'`);
  const stages = groupCount('stage');
  return (<>
    <h1>{t("Dashboard")}</h1><p className="sub">{t('{n} researched leads · competitors are tracked but never pitched.',{n:total.toLocaleString('ru-RU')})}</p>
    <div className="grid g4">
      <div className="card kpi"><div className="v"><CountUp n={pursuit} /></div><div className="l">{t("Pursuable leads")}</div><div className="n">{t('{n} competitors excluded',{n:comp})}</div></div>
      <div className="card kpi"><div className="v"><CountUp n={tiers[0].n + tiers[1].n} /></div><div className="l">{t("High + Medium tier")}</div><div className="n">{t("score 60+ (editable thresholds)")}</div></div>
      <div className="card kpi"><div className="v"><CountUp n={backlog} /></div><div className="l">{t("Audit backlog")}</div><div className="n">{t("not yet verified")}</div></div>
      <div className="card kpi"><div className="v"><CountUp n={count('has_email=1 AND is_competitor=0')} /></div><div className="l">{t("With email on file")}</div><div className="n">{t('{n} with phone',{n:count('has_phone=1 AND is_competitor=0')})}</div></div>
    </div>
    <div className="grid g2" style={{ marginTop: 14 }}>
      <div className="card"><h2>{t("By country")}</h2><Bars rows={groupCount('country').map(x=>({...x,k:t(x.k)}))} total={total} /></div>
      <div className="card"><h2>{t("By tier (excl. competitors)")}</h2><Bars rows={tiers.map(x=>({...x,k:t(x.k)}))} total={pursuit} colors={Object.fromEntries(Object.entries(tierColor).map(([k,v])=>[t(k),v]))} /></div>
      <div className="card"><h2>{t("By category")}</h2><Bars rows={groupCount('category').map(x=>({...x,k:t(x.k)}))} /></div>
      <div className="card"><h2>{t("Pipeline stage")}</h2><Bars rows={stages.map(x=>({...x,k:t(x.k)}))} total={total} />
        <p className="muted" style={{ fontSize: 13 }}>{t("Every lead starts un-contacted. “Contacted” is logged manually — the app never sends messages.")}</p></div>
      <div className="card"><h2>{t('Tasks due')}</h2>{tasksDue().length ? tasksDue().map(x => <div key={x.id} style={{ margin: '6px 0' }}><Link href={`/leads/${x.lead_id}`}>{x.title}</Link> <span className="muted">· {x.name}{x.due ? ` · ${x.due}` : ''}</span></div>) : <p className="muted">{t('No tasks')}</p>}</div>
    </div>
    <p style={{ marginTop: 16 }}><Link href="/leads">{t("Open leads table →")}</Link></p>
  </>);
}
