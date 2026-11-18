# Graph Report - endtropia-hub  (2026-11-18)

## Corpus Check
- Corpus is ~5,699 words - fits in a single context window. You may not need a graph.

## Summary
- 190 nodes · 320 edges · 10 communities (8 shown, 2 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- SSR Auth Actions and UI Shell
- Governance Docs and Phased Roadmap
- Package Dependencies and Tooling
- Multi-Tenant SQL Schema and RLS
- TypeScript Compiler Configuration
- InsForge SSR Middleware and Routes
- NPM Build and Check Scripts
- ESLint Rules Configuration
- Next.js Runtime Configuration
- PostCSS and Tailwind Pipeline

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 18 edges
2. `public.orders` - 13 edges
3. `public.store_members` - 10 edges
4. `next` - 9 edges
5. `Migration 20261118130920_multitenant-core.sql` - 9 edges
6. `scripts` - 8 edges
7. `StoreAccess` - 8 edges
8. `lucide-react` - 7 edges
9. `Table public.store_integrations` - 7 edges
10. `public.stores` - 6 edges

## Surprising Connections (you probably didn't know these)
- `LoginForm()` --indirect_call--> `signInAction()`  [INFERRED]
  src/components/LoginForm.tsx → src/app/actions/auth.ts
- `StoreSwitcherProps` --references--> `StoreAccess`  [EXTRACTED]
  src/components/StoreSwitcher.tsx → src/types/domain.ts
- `getSessionContext()` --calls--> `createInsForgeServerClient()`  [EXTRACTED]
  src/lib/stores/getAccessibleStores.ts → src/lib/insforge/server.ts
- `Root Next.js App Directory Decision (src/)` --rationale_for--> `Fase 0: Foundation, Cleanup, InsForge Auth/RLS and Governance`  [EXTRACTED]
  MEMORY.md → DESARROLLO_POR_FASES.md
- `Two-Stage WooCommerce Ingestion (n8n to Direct)` --rationale_for--> `Endpoint POST /api/ingest/orders`  [EXTRACTED]
  MEMORY.md → DESARROLLO_POR_FASES.md

## Import Cycles
- None detected.

## Communities (10 total, 2 thin omitted)

### Community 0 - "SSR Auth Actions and UI Shell"
Cohesion: 0.12
Nodes (25): lucide-react, AuthFormState, signInAction(), signInSchema, signOutAction(), LoginPage(), LoginPageProps, HomePage() (+17 more)

### Community 1 - "Governance Docs and Phased Roadmap"
Cohesion: 0.11
Nodes (27): Endtropia Hub Scope and Permanent Exclusions, InsForge SSR Auth and Admin Client Architecture, Mandatory Phase Closure Checklist, Ponytail Engineering Standards and 300-Line Limit, Strict Multi-Tenant RLS Security Rules, Mandatory Session Startup Order, WooCommerce Zero-Overhead Rules, Migration 20261118130920_multitenant-core.sql (+19 more)

### Community 2 - "Package Dependencies and Tooling"
Cohesion: 0.08
Nodes (32): dependencies, lucide-react@^0.511.0, next@^15.3.3, react@^19.1.0, react-dom@^19.1.0, zod@^3.24.4, devDependencies, autoprefixer@^10.4.21 (+24 more)

### Community 3 - "Multi-Tenant SQL Schema and RLS"
Cohesion: 0.13
Nodes (26): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+18 more)

### Community 4 - "TypeScript Compiler Configuration"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 5 - "InsForge SSR Middleware and Routes"
Cohesion: 0.15
Nodes (7): @insforge/sdk@latest, @insforge/sdk, next, POST, metadata, createInsForgeServerClient(), config

### Community 6 - "NPM Build and Check Scripts"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 7 - "ESLint Rules Configuration"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

## Knowledge Gaps
- **5 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions`, `InsForge Project Infrastructure (Endtropia-Hub)`, `Pure Identity Matching and 7-Vector Fraud Auditor`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 58 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `InsForge SSR Middleware and Routes` to `SSR Auth Actions and UI Shell`, `Package Dependencies and Tooling`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions` to the rest of the system?**
  _5 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `SSR Auth Actions and UI Shell` be split into smaller, more focused modules?**
  _Cohesion score 0.12162162162162163 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `SSR Auth Actions and UI Shell` to `Package Dependencies and Tooling`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `Governance Docs and Phased Roadmap` be split into smaller, more focused modules?**
  _Cohesion score 0.1126984126984127 - nodes in this community are weakly interconnected._
- **Why does `scripts` connect `NPM Build and Check Scripts` to `Package Dependencies and Tooling`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `Package Dependencies and Tooling` be split into smaller, more focused modules?**
  _Cohesion score 0.08021390374331551 - nodes in this community are weakly interconnected._