import type { Actor, Group, Permission } from "./groups";
import { expand } from "./groups";

/** Kabuğun tanıdığı simgeler. Yeni simge gerekirse ui paketine eklenir. */
export type IconName =
  | "home" | "folder" | "wallet" | "chat" | "user" | "camera" | "clock"
  | "list" | "grid" | "users" | "cog" | "shield" | "plus";

export interface NavItem {
  /** benzersiz kimlik, ör. "customer.home" */
  id: string;
  /** i18n anahtarı, ör. "nav.home" */
  labelKey: string;
  icon: IconName;
  href: string;
  groups: Group[];
  /** verilirse kullanıcıda bunlardan en az biri olmalı */
  anyOf?: Permission[];
  /** soldan sağa sıra */
  order: number;
}

/**
 * Her modül kabuğa bir manifest ile takılır: kendi menü öğelerini getirir.
 * Ekranlar web uygulamasında modülün klasöründe, API uçları API'de modülün klasöründe durur.
 */
export interface ModuleManifest {
  id: string;
  /** i18n anahtarı */
  nameKey: string;
  phase: "foundation" | "mvp" | "phase2" | "phase3";
  nav: NavItem[];
}

/** Menüde en fazla 5 öğe: aynı yapı mobilde alt sekme çubuğuna birebir taşınır. */
export const MAX_NAV_ITEMS = 5;

export function buildNav(actor: Pick<Actor, "group" | "permissions">, manifests: readonly ModuleManifest[]): NavItem[] {
  const have = expand(actor.permissions);
  const seen = new Set<string>();
  return manifests
    .flatMap((m) => m.nav)
    .filter((n) => n.groups.includes(actor.group))
    .filter((n) => !n.anyOf || n.anyOf.some((p) => have.has(p)))
    .filter((n) => (seen.has(n.id) ? false : (seen.add(n.id), true)))
    .sort((a, b) => a.order - b.order)
    .slice(0, MAX_NAV_ITEMS);
}
