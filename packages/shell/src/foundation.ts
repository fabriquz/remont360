import type { ModuleManifest } from "./registry";

/**
 * Altyapı modülü: her grubun Ana Sayfa, Mesajlar ve Profil girişleri.
 * Diğer menü öğelerini (Projem, Ödemeler, Rapor...) kendi modülleri getirir.
 */
export const foundationModule: ModuleManifest = {
  id: "foundation",
  nameKey: "modules.foundation",
  phase: "foundation",
  nav: [
    { id: "customer.home", labelKey: "nav.home", icon: "home", href: "/", groups: ["CUSTOMER"], order: 0 },
    { id: "contractor.today", labelKey: "nav.today", icon: "clock", href: "/", groups: ["CONTRACTOR"], order: 0 },
    { id: "mgmt.panel", labelKey: "nav.panel", icon: "grid", href: "/", groups: ["MANAGEMENT"], order: 0 },
    { id: "all.messages", labelKey: "nav.messages", icon: "chat", href: "/mesajlar", groups: ["CUSTOMER", "CONTRACTOR"], order: 80 },
    { id: "all.profile", labelKey: "nav.profile", icon: "user", href: "/profil", groups: ["CUSTOMER", "CONTRACTOR", "MANAGEMENT"], order: 90 },
  ],
};
