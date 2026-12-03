import { type Actor, type Permission, expand } from "./groups";

/**
 * Yetki matrisi (mimari belgedeki RBAC tablosu).
 * "write": eylemi yapabilir, "read": yalnızca görür.
 * Kontrol her zaman API'de, proje kapsamında yapılır.
 */
export const ACTIONS = {
  "project.edit": { write: ["customer.owner", "mgmt.admin"], read: ["contractor.worker", "customer.viewReports", "mgmt.control", "mgmt.finance"] },
  "team.select": { write: ["customer.owner"], read: ["mgmt.control", "mgmt.finance", "mgmt.admin"] },
  "bid.submit": { write: ["contractor.lead"], read: ["mgmt.control", "mgmt.finance", "mgmt.admin"] },
  "schedule.manage": { write: ["contractor.lead", "mgmt.control"], read: ["customer.viewReports", "contractor.worker"] },
  "report.create": { write: ["contractor.worker", "mgmt.control"], read: ["customer.viewReports"] },
  "receipt.upload": { write: ["contractor.worker", "mgmt.control", "supplier.member"], read: ["customer.viewBudget"] },
  "budget.view": { write: [], read: ["customer.viewBudget", "contractor.lead", "mgmt.control", "mgmt.finance"] },
  "escrow.deposit": { write: ["customer.owner"], read: ["mgmt.finance"] },
  "stage.submit": { write: ["contractor.lead"], read: ["mgmt.control", "mgmt.finance", "mgmt.admin"] },
  "stage.qualityApprove": { write: ["mgmt.control"], read: [] },
  "stage.customerApprove": { write: ["customer.approveStage"], read: [] },
  "payout.instruct": { write: ["mgmt.finance"], read: [] },
  "dispute.open": { write: ["customer.owner", "contractor.lead"], read: [] },
  "dispute.decide": { write: ["mgmt.control"], read: [] },
  "message.send": { write: ["customer.viewReports", "contractor.worker", "mgmt.control"], read: [] },
  "review.write": { write: ["customer.owner"], read: ["mgmt.control", "mgmt.finance", "mgmt.admin"] },
  "admin.users": { write: ["mgmt.admin"], read: [] },
} as const satisfies Record<string, { write: readonly Permission[]; read: readonly Permission[] }>;

export type Action = keyof typeof ACTIONS;
export type Mode = "read" | "write";

export function can(actor: Pick<Actor, "permissions">, action: Action, mode: Mode = "write"): boolean {
  const have = expand(actor.permissions);
  const rule = ACTIONS[action];
  const writers = rule.write as readonly Permission[];
  if (writers.some((p) => have.has(p))) return true;
  if (mode === "read") return (rule.read as readonly Permission[]).some((p) => have.has(p));
  return false;
}

/**
 * Görevler ayrılığı: aynı aşamanın kalite onayını veren kişi
 * o aşamanın ödeme talimatını veremez.
 */
export function canInstructPayout(actor: Pick<Actor, "userId" | "permissions">, stage: { qualityApprovedBy?: string | null; customerApproved: boolean }): { ok: boolean; reason?: "noPermission" | "notReady" | "sameApprover" } {
  if (!can(actor, "payout.instruct")) return { ok: false, reason: "noPermission" };
  if (!stage.qualityApprovedBy || !stage.customerApproved) return { ok: false, reason: "notReady" };
  if (stage.qualityApprovedBy === actor.userId) return { ok: false, reason: "sameApprover" };
  return { ok: true };
}
