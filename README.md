# remont360

Garantili tadilat yönetim platformu.

## Klasörler

- `demo/index.html`: tıklanabilir demo platform (tek sayfa). Vercel'de yayınlanan budur. Tüm veriler örnek/demo verisidir.
- `packages/db`: PostgreSQL veritabanı şeması (Prisma) ve örnek veri (seed).
- `packages/i18n`: 4 dil metinleri (Türkçe, Özbekçe, Rusça, İngilizce).
- `packages/shell`: menü grupları, modül kaydı ve yetki kuralları.
- `apps/web` (Next.js) ve `apps/api` (NestJS): henüz eklenmedi.

## Yayın (Vercel)

`vercel.json` Vercel'e `demo` klasörünü olduğu gibi yayınlamasını söyler; derleme adımı yoktur.

## Geliştirme

```bash
cp .env.example .env   # .env asla repoya eklenmez
pnpm install
pnpm db:up && pnpm db:migrate && pnpm db:seed
```
