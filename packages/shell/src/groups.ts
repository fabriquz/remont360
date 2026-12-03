/**
 * Kullanıcı grupları ve grup içi izinler.
 * Grup içindeki farklar ayrı rol değildir; açılıp kapanan izinlerdir.
 * İzinler her zaman proje kapsamında verilir (ProjectMember).
 */
export const GROUPS = ["CUSTOMER", "CONTRACTOR", "MANAGEMENT", "SUPPLIER"] as const;
export type Group = (typeof GROUPS)[number];

export const PERMISSIONS = {
  CUSTOMER: ["customer.owner", "customer.viewReports", "customer.viewBudget", "customer.approveStage"],
  CONTRACTOR: ["contractor.lead", "contractor.worker"],
  MANAGEMENT: ["mgmt.control", "mgmt.finance", "mgmt.admin"],
  SUPPLIER: ["supplier.member"],
} as const satisfies Record<Group, readonly string[]>;

export type Permission = (typeof PERMISSIONS)[Group][number];

/** İlk sürümde açık olan gruplar. Tedarikçi Faz 3. */
export const ACTIVE_GROUPS: readonly Group[] = ["CUSTOMER", "CONTRACTOR", "MANAGEMENT"];

/** Ev sahibi tüm müşteri izinlerine sahiptir; aile üyesi yalnızca açılanlara. */
export const IMPLIED: Partial<Record<Permission, Permission[]>> = {
  "customer.owner": ["customer.viewReports", "customer.viewBudget", "customer.approveStage"],
  "contractor.lead": ["contractor.worker"],
};

export interface Actor {
  userId: string;
  group: Group;
  permissions: Permission[];
}

export function expand(perms: readonly Permission[]): Set<Permission> {
  const out = new Set<Permission>(perms);
  for (const p of perms) for (const q of IMPLIED[p] ?? []) out.add(q);
  return out;
}

export function isPermissionOfGroup(group: Group, p: string): p is Permission {
  return (PERMISSIONS[group] as readonly string[]).includes(p);
}
