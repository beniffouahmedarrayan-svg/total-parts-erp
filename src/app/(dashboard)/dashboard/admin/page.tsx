import { getAuditLogs } from '@/features/audit/actions';
import AdminClient from './AdminClient';

export default async function AdminPage() {
  const logs = await getAuditLogs();
  
  const serialized = logs.map((l) => ({
    id: l.id,
    action: l.action,
    entity: l.entity,
    entityId: l.entityId,
    details: l.details,
    createdAt: l.createdAt.toISOString(),
    user: { name: l.user.name, email: l.user.email }
  }));

  return <AdminClient logs={serialized} />;
}
