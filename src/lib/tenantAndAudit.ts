export interface CompanyTenant {
  id: string;
  name: string;
  code: string;
  isActive: boolean;
}

export interface AuditLogEntry {
  id: string;
  tenantId: string;
  actor: string;
  action: string;
  entityType: 'order' | 'fleet' | 'tariff' | 'complaint' | 'return' | 'dispatch';
  entityId: string;
  summary: string;
  createdAt: string;
}

export const DEFAULT_TENANTS: CompanyTenant[] = [
  { id: 'tenant-2v', name: '2V Martial Store Lampung', code: '2V-LMP', isActive: true },
  { id: 'tenant-lc', name: 'LogiConnect Nusantara', code: 'LC-HQ', isActive: true },
];

export function filterByTenant<T extends { tenantId?: string }>(
  items: T[],
  tenantId: string | 'all'
): T[] {
  if (tenantId === 'all') return items;
  return items.filter((item) => !item.tenantId || item.tenantId === tenantId);
}

export function createAuditLogEntry(params: {
  tenantId?: string;
  actor: string;
  action: string;
  entityType: AuditLogEntry['entityType'];
  entityId: string;
  summary: string;
}): AuditLogEntry {
  return {
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    tenantId: params.tenantId || 'tenant-lc',
    actor: params.actor,
    action: params.action,
    entityType: params.entityType,
    entityId: params.entityId,
    summary: params.summary,
    createdAt: new Date().toISOString(),
  };
}
