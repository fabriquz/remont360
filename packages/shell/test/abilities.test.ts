import { describe, expect, it } from "vitest";
import { buildNav, can, canInstructPayout, foundationModule, type ModuleManifest } from "../src";

describe("can", () => {
  it("ev sahibi aşamayı onaylar, usta onaylayamaz", () => {
    expect(can({ permissions: ["customer.owner"] }, "stage.customerApprove")).toBe(true);
    expect(can({ permissions: ["contractor.lead"] }, "stage.customerApprove")).toBe(false);
  });
  it("aile üyesi yalnızca açılan izni kullanır", () => {
    const family = { permissions: ["customer.viewReports" as const] };
    expect(can(family, "report.create", "read")).toBe(true);
    expect(can(family, "budget.view", "read")).toBe(false);
  });
  it("ekip lideri usta işlerini de yapar", () => {
    expect(can({ permissions: ["contractor.lead"] }, "report.create")).toBe(true);
  });
});

describe("canInstructPayout", () => {
  const finance = { userId: "u1", permissions: ["mgmt.control", "mgmt.finance"] as const };
  it("kaliteyi onaylayan kişi ödeme talimatı veremez", () => {
    expect(canInstructPayout({ ...finance, permissions: [...finance.permissions] }, { qualityApprovedBy: "u1", customerApproved: true }).reason).toBe("sameApprover");
  });
  it("başka biri verebilir", () => {
    expect(canInstructPayout({ ...finance, permissions: [...finance.permissions] }, { qualityApprovedBy: "u2", customerApproved: true }).ok).toBe(true);
  });
  it("müşteri onayı yoksa hazır değil", () => {
    expect(canInstructPayout({ ...finance, permissions: [...finance.permissions] }, { qualityApprovedBy: "u2", customerApproved: false }).reason).toBe("notReady");
  });
});

describe("buildNav", () => {
  const extra: ModuleManifest = {
    id: "x", nameKey: "x", phase: "mvp",
    nav: [
      { id: "a", labelKey: "a", icon: "folder", href: "/a", groups: ["CUSTOMER"], order: 10 },
      { id: "b", labelKey: "b", icon: "wallet", href: "/b", groups: ["CUSTOMER"], anyOf: ["customer.viewBudget"], order: 20 },
    ],
  };
  it("izne göre süzer ve sıralar", () => {
    const owner = buildNav({ group: "CUSTOMER", permissions: ["customer.owner"] }, [foundationModule, extra]).map((n) => n.id);
    expect(owner).toEqual(["customer.home", "a", "b", "all.messages", "all.profile"]);
    const family = buildNav({ group: "CUSTOMER", permissions: ["customer.viewReports"] }, [foundationModule, extra]).map((n) => n.id);
    expect(family).not.toContain("b");
  });
});
