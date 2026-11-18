# Endtropia Hub

Plataforma SaaS multitienda para analítica KPI de pedidos WooCommerce, atribución por plataforma, pasarelas de pago, CPA por marketplace, antifraude y futura sincronización de catálogo/marketplaces sobre **Next.js App Router + InsForge**.

## Requisitos

- Node.js 22+ (desarrollado con Node 24)
- Proyecto InsForge vinculado (`npx -y @insforge/cli link`)

## Arranque local

```bash
cp .env.example .env.local
# Rellenar NEXT_PUBLIC_INSFORGE_URL, NEXT_PUBLIC_INSFORGE_ANON_KEY e INSFORGE_API_KEY
npm install
npm run dev
```

## Verificación

```bash
npm run check
```

Ejecuta `typecheck` (`tsc --noEmit`), `lint`, `test:core` (`node --test`) y `next build`.

## Documentación del Proyecto

- [AGENTS.md](./AGENTS.md) — Reglas de arquitectura, seguridad RLS y flujo de trabajo
- [MEMORY.md](./MEMORY.md) — Estado actual, decisiones técnicas y preguntas abiertas
- [DESARROLLO_POR_FASES.md](./DESARROLLO_POR_FASES.md) — Hoja de ruta fase por fase
- [CHANGELOG.md](./CHANGELOG.md) — Historial de cambios
