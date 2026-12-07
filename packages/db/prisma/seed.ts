/**
 * Örnek (demo) veri seti. Gerçek veri değildir; alıcı firma kendi verisini girer.
 * Taşkent'te 5 demo proje (her aşamadan biri), her grup için demo kullanıcı,
 * fotoğraflı günlük raporlar ve ödeme hareketleri.
 *
 * Çalıştırma: pnpm db:seed   (önce: pnpm db:up && pnpm db:migrate)
 */
import { PrismaClient, type StageKind, type StageStatus, type PackageTier, type StylePreset, type TargetEvent } from "@prisma/client";

const prisma = new PrismaClient();

const STAGES: StageKind[] = ["KARASUV", "ROUGH", "MEYMONXONA", "PAINT", "TURNKEY"];
const SPLIT = [0.22, 0.21, 0.2, 0.22, 0.15];
const PRICE_PER_M2: Record<PackageTier, number> = { ECONOMY: 1_650_000, STANDARD: 2_100_000, PREMIUM: 2_900_000 };

const CHECKLIST: Record<StageKind, string[]> = {
  KARASUV: ["Eski qoplamalarni olib tashlash", "Devor tekisligini o'lchash", "Elektr sxemasi", "Santexnika sxemasi", "Chiqindilarni olib chiqish"],
  ROUGH: ["Devor suvog'i", "Pol styajkasi", "Elektr quvurlari", "Suv quvurlari", "Deraza qirralari", "Eshik romlari"],
  MEYMONXONA: ["Ganch bezak tayyorlash", "Shift gipsi", "Rozetkalar", "Naqsh chizmasi", "Yoritish nuqtalari"],
  PAINT: ["Shpaklyovka", "Grunt", "Bo'yoq 1-qavat", "Bo'yoq 2-qavat", "Oboy", "Laminat"],
  TURNKEY: ["Santexnika o'rnatish", "Eshiklar", "Yoritgichlar", "Umumiy tozalash", "Kalit topshirish"],
};

const day = (d: number) => new Date(Date.UTC(2026, 9, 1) + d * 86_400_000);

async function main() {
  // Önce eski demo verisini temizle (yalnızca demo kayıtları; sıralama ilişkilere göre)
  await prisma.auditLog.deleteMany();
  await prisma.project.deleteMany();
  await prisma.organization.deleteMany();
  await prisma.user.deleteMany({ where: { isDemo: true } });
  await prisma.template.deleteMany();

  const u = async (key: string, name: string, group: "CUSTOMER" | "CONTRACTOR" | "MANAGEMENT", extra: { platformPermissions?: string[]; verification?: "VERIFIED" } = {}) =>
    prisma.user.create({ data: { phone: `+99890000${key}`, name, group, isDemo: true, verification: extra.verification ?? "VERIFIED", platformPermissions: extra.platformPermissions ?? [] } });

  // Demo hesaplar (giriş ekranındaki seçimler)
  const alirizaCihan = await u("0001", "Alirıza Cihan", "CUSTOMER");
  const aziz = await u("0002", "Aziz Yusupov", "CUSTOMER");
  const sardor = await u("0003", "Sardor Aliyev", "CONTRACTOR");
  const jamshid = await u("0004", "Jamshid Toshev", "CONTRACTOR");
  const alisher = await u("0005", "Alisher Karimov", "MANAGEMENT", { platformPermissions: ["mgmt.control", "mgmt.finance"] });
  const nodira = await u("0006", "Nodira Rashidova", "MANAGEMENT", { platformPermissions: ["mgmt.finance"] });
  const malika = await u("0007", "Malika Ergasheva", "MANAGEMENT", { platformPermissions: ["mgmt.admin"] });
  // Diğer demo projelerin sahipleri ve ikinci ekip
  const rustam = await u("0011", "Rustam Nazarov", "CUSTOMER");
  const gulnora = await u("0012", "Gulnora Saidova", "CUSTOMER");
  const timur = await u("0013", "Timur Xolmatov", "CUSTOMER");
  const kamola = await u("0014", "Kamola Rahimova", "CUSTOMER");
  const bekzod = await u("0015", "Bekzod Umarov", "CONTRACTOR");

  const teamA = await prisma.organization.create({ data: { name: "Sardor usta jamoasi", kind: "CONTRACTOR_TEAM", verified: true, rating: 4.8, members: { create: [{ userId: sardor.id, isLead: true }, { userId: jamshid.id }] } } });
  const teamB = await prisma.organization.create({ data: { name: "Bekzod qurilish", kind: "CONTRACTOR_TEAM", verified: true, rating: 4.6, members: { create: [{ userId: bekzod.id, isLead: true }] } } });
  await prisma.organization.create({ data: { name: "remont360 operator", kind: "OPERATOR", verified: true, members: { create: [{ userId: alisher.id }, { userId: nodira.id }, { userId: malika.id }] } } });

  type Spec = {
    title: string; district: string; rooms: string; area: number; tier: PackageTier; style: StylePreset; target: TargetEvent;
    owner: typeof alirizaCihan; team: typeof teamA; lead: typeof sardor; workers: (typeof sardor)[];
    current: number; currentStatus: StageStatus; startDay: number;
    family?: { user: typeof aziz; permissions: string[] };
  };

  const specs: Spec[] = [
    { title: "Yunusobod 3+1", district: "Yunusobod", rooms: "3+1", area: 86, tier: "STANDARD", style: "MEYMONXONA", target: "TOY", owner: alirizaCihan, team: teamA, lead: sardor, workers: [jamshid], current: 1, currentStatus: "QUALITY_APPROVED", startDay: 0, family: { user: aziz, permissions: ["customer.viewReports"] } },
    { title: "Chilonzor 2+1", district: "Chilonzor", rooms: "2+1", area: 64, tier: "ECONOMY", style: "MODERN", target: "MOVE_IN", owner: rustam, team: teamA, lead: sardor, workers: [jamshid], current: 0, currentStatus: "ACTIVE", startDay: 50 },
    { title: "Sergeli 2+1", district: "Sergeli", rooms: "2+1", area: 58, tier: "STANDARD", style: "CLASSIC", target: "RAMAZAN_HAYIT", owner: gulnora, team: teamB, lead: bekzod, workers: [], current: 2, currentStatus: "SUBMITTED", startDay: -20 },
    { title: "Mirzo Ulug'bek 4+1", district: "Mirzo Ulug'bek", rooms: "4+1", area: 120, tier: "PREMIUM", style: "MEYMONXONA", target: "TOY", owner: timur, team: teamB, lead: bekzod, workers: [], current: 3, currentStatus: "ACTIVE", startDay: -45 },
    { title: "Yashnobod 3+1", district: "Yashnobod", rooms: "3+1", area: 92, tier: "STANDARD", style: "MODERN", target: "KURBAN_HAYIT", owner: kamola, team: teamA, lead: sardor, workers: [jamshid], current: 4, currentStatus: "CUSTOMER_APPROVED", startDay: -80 },
  ];

  for (const s of specs) {
    const total = s.area * PRICE_PER_M2[s.tier];
    const split = STAGES.map((k, i) => [k, Math.round(total * SPLIT[i])] as const);
    const durations = [14, 21, 20, 25, 12];
    let cursor = s.startDay;
    const plan = durations.map((d) => { const a = cursor; cursor += d; return [a, cursor] as const; });

    const project = await prisma.project.create({
      data: {
        ownerId: s.owner.id, title: s.title, district: s.district, rooms: s.rooms, areaM2: s.area, tier: s.tier, style: s.style,
        targetEvent: s.target, targetDate: day(cursor + 7), status: s.current === 4 && s.currentStatus === "CUSTOMER_APPROVED" ? "COMPLETED" : "IN_PROGRESS",
        members: {
          create: [
            { userId: s.owner.id, permissions: ["customer.owner"] },
            ...(s.family ? [{ userId: s.family.user.id, permissions: s.family.permissions, invitedById: s.owner.id }] : []),
            { userId: s.lead.id, permissions: ["contractor.lead"] },
            ...s.workers.map((w) => ({ userId: w.id, permissions: ["contractor.worker"] })),
          ],
        },
        roomList: { create: [{ name: "Mehmonxona" }, { name: "Oshxona" }, { name: "Hammom" }, { name: "Yotoqxona" }] },
        escrow: { create: { bankRef: `DEMO-${s.district.slice(0, 3).toUpperCase()}-${s.area}` } },
      },
      include: { escrow: true },
    });

    const bid = await prisma.bid.create({ data: { projectId: project.id, organizationId: s.team.id, amount: BigInt(total), durationDays: cursor - s.startDay, stageSplit: Object.fromEntries(split), status: "ACCEPTED" } });
    const contract = await prisma.contract.create({ data: { projectId: project.id, bidId: bid.id, targetDate: day(cursor + 7), dailyPenaltyUZS: BigInt(250_000), signedAt: day(s.startDay - 3) } });

    await prisma.transaction.create({ data: { escrowId: project.escrow!.id, kind: "DEPOSIT", amount: BigInt(total), createdAt: day(s.startDay - 2) } });

    for (let i = 0; i < STAGES.length; i++) {
      const kind = STAGES[i];
      const status: StageStatus = i < s.current ? "PAID" : i === s.current ? s.currentStatus : "PLANNED";
      const done = i < s.current || ["SUBMITTED", "QUALITY_APPROVED", "CUSTOMER_APPROVED", "PAID"].includes(status);
      const stage = await prisma.stage.create({
        data: {
          contractId: contract.id, kind, order: i, budget: BigInt(split[i][1]), status,
          plannedStart: day(plan[i][0]), plannedEnd: day(plan[i][1]),
          actualStart: i <= s.current ? day(plan[i][0]) : null, actualEnd: done ? day(plan[i][1]) : null,
          checklist: { create: CHECKLIST[kind].map((title, order) => ({ title, order, done: done || (i === s.current && order < 2) })) },
        },
      });

      if (i <= s.current) {
        for (let r = 0; r < 3; r++) {
          await prisma.dailyReport.create({
            data: {
              stageId: stage.id, authorId: (s.workers[0] ?? s.lead).id, progressPct: done ? 100 - (2 - r) * 20 : 30 + r * 15,
              note: ["Reja bo'yicha", "Material kutilmoqda", "Reja bo'yicha"][r], createdAt: day(plan[i][0] + 3 + r * 3),
              media: { create: ["mehmonxona", "oshxona", "hammom"].map((label, m) => ({ kind: "PHOTO" as const, storageKey: `demo/${kind.toLowerCase()}/${label}-${r + 1}.jpg`, label, takenAt: day(plan[i][0] + 3 + r * 3 + m / 24) })) },
            },
          });
        }
        await prisma.receipt.create({ data: { stageId: stage.id, supplier: "Demo qurilish do'koni", amount: BigInt(Math.round(split[i][1] * 0.18)), items: [{ name: "Material", qty: 1 }], createdAt: day(plan[i][0] + 2) } });
      }

      if (status === "PAID") {
        await prisma.transaction.create({ data: { escrowId: project.escrow!.id, kind: "RELEASE", amount: BigInt(split[i][1]), stageId: stage.id, createdAt: day(plan[i][1] + 2) } });
      }

      // Ödeme talebi ve onay zinciri: teslim → kalite (Kontrol) → müşteri → Finans
      if (["SUBMITTED", "QUALITY_APPROVED", "CUSTOMER_APPROVED", "PAID"].includes(status)) {
        const approvals: { kind: "QUALITY" | "CUSTOMER" | "FINANCE"; byUserId: string }[] = [];
        if (status !== "SUBMITTED") approvals.push({ kind: "QUALITY", byUserId: alisher.id });
        if (status === "CUSTOMER_APPROVED" || status === "PAID") approvals.push({ kind: "CUSTOMER", byUserId: s.owner.id });
        // Görevler ayrılığı: kaliteyi Alisher onayladıysa ödeme talimatını Nodira verir
        if (status === "PAID") approvals.push({ kind: "FINANCE", byUserId: nodira.id });
        await prisma.payoutRequest.create({
          data: { stageId: stage.id, amount: BigInt(split[i][1]), createdAt: day(plan[i][1]), approvals: { create: approvals.map((a) => ({ ...a, decision: "APPROVED" as const })) } },
        });
      }
    }

    await prisma.messageThread.create({
      data: { projectId: project.id, title: "Loyiha chat", messages: { create: [
        { authorId: s.lead.id, body: "Assalomu alaykum! Bugungi hisobot yuklandi.", createdAt: day(s.startDay + 4) },
        { authorId: s.owner.id, body: "Rahmat, rasmlarni ko'rdim.", createdAt: day(s.startDay + 4) },
      ] } },
    });
  }

  // Sergeli projesinde Kaba İnşaat'ı müşteri de onaylasın: Finans talimatı bekleyen örnek
  const sergeliRough = await prisma.stage.findFirst({ where: { kind: "ROUGH", contract: { project: { district: "Sergeli" } } }, include: { payoutRequests: true } });
  if (sergeliRough) {
    await prisma.transaction.deleteMany({ where: { stageId: sergeliRough.id, kind: "RELEASE" } });
    await prisma.stage.update({ where: { id: sergeliRough.id }, data: { status: "CUSTOMER_APPROVED" } });
    await prisma.approval.deleteMany({ where: { payoutRequestId: sergeliRough.payoutRequests[0].id, kind: "FINANCE" } });
  }

  for (const kind of STAGES) await prisma.template.create({ data: { stageKind: kind, items: CHECKLIST[kind], locale: "uz" } });

  await prisma.auditLog.create({ data: { action: "seed", entity: "system", entityId: "demo", data: { note: "Demo veri seti yüklendi" } } });
  console.log("Demo veri yüklendi: 5 proje, 12 kullanıcı.");
}

main().finally(() => prisma.$disconnect());
