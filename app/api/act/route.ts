import * as A from '../../../lib/actions';
import { currentUser } from '../../../lib/auth';
export const dynamic = 'force-dynamic';
export async function POST(req: Request) {
  const u = await currentUser();
  if (!u) return Response.json({ ok: false, error: 'Not signed in' }, { status: 401 });
  const b = await req.json();
  try {
    if (['thresholds', 'user'].includes(b.type) && u.role !== 'admin') throw new Error('Admin only');
    let extra = {};
    if (b.type === 'stage') A.setStage(b.id, b.stage, b.note, u.id);
    else if (b.type === 'audit') A.completeAudit(b.id, b.audit, u.id);
    else if (b.type === 'dup') A.decideDup(b.group, b.decision, b.primary, b.note, u.id);
    else if (b.type === 'thresholds') A.setThresholds(+b.high, +b.medium, +b.low);
    else if (b.type === 'contact') A.editContact(b.id, b.field, b.value ?? '', b.source ?? '', u.id);
    else if (b.type === 'note') A.addNote(b.id, b.body ?? '', u.id);
    else if (b.type === 'task') A.addTask(b.id, b.title ?? '', b.due ?? '', u.id);
    else if (b.type === 'taskdone') A.toggleTask(+b.taskId);
    else if (b.type === 'bulk') extra = A.bulk(b.ids ?? [], { stage: b.stage, owner: b.owner }, u.id);
    else if (b.type === 'user') A.addUser(u, b.name ?? '', b.email ?? '', b.password ?? '', b.role);
    else throw new Error('Unknown action');
    return Response.json({ ok: true, ...extra });
  } catch (e: any) { return Response.json({ ok: false, error: String(e.message).includes('UNIQUE') ? 'Username already exists' : e.message }, { status: 400 }); }
}
