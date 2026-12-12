export async function actJson(body: object): Promise<any> {
  const r = await fetch('/api/act', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  return r.json();
}
export async function act(body: object): Promise<string | null> { const j = await actJson(body); return j.ok ? null : j.error; }
