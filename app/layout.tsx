import '../styles/tokens.css';
import './globals.css';
import Nav from '../components/Nav';
import { LangProvider } from '../components/I18n';
import { getLang, getT } from '../lib/lang';
import { currentUser } from '../lib/auth';
import { authOff, demoMode } from '../lib/authmode';
export const metadata = { title: 'LD Export CRM', description: 'Internal export sales CRM. Not an official LD website.' };
export default async function Root({ children }: { children: React.ReactNode }) {
  const lang = await getLang(), t = await getT(), u = await currentUser();
  return (
    <html lang={lang}><body><LangProvider lang={lang}><div className="shell">
      <aside className="side">
        <div className="brand"><svg width="30" height="30" viewBox="0 0 32 32" aria-hidden><path d="M16 2 28 9v14L16 30 4 23V9z" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M11 12h10M11 16h10M11 20h6" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round"/></svg>
          <div>LD Export CRM<small>{t('Saudi Arabia · Qatar · internal tool')}</small></div></div>
        <Nav />
        {u && !authOff() && <div className="who"><span>{u.name}</span><form action="/api/logout" method="post"><button>{t('Sign out')}</button></form></div>}
      </aside>
      <main className="main">{demoMode() && <div className="banner b-warn" role="status">{t('Demo mode: changes are kept only temporarily and may reset at any time.')}</div>}{children}</main>
    </div></LangProvider></body></html>
  );
}
