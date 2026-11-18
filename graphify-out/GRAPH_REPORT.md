# Graph Report - endtropia-hub  (2026-11-18)

## Corpus Check
- Corpus is ~24,104 words - fits in a single context window. You may not need a graph.

## Summary
- 363 nodes · 731 edges · 17 communities (13 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Orders KPI Metrics and Dashboard UI
- Marketplace Expenses and Dialogs
- Orders KPI Metrics and Dashboard UI
- Governance Docs and Phased Roadmap
- Community 4
- Marketplace Expenses and Dialogs
- Orders KPI Metrics and Dashboard UI
- Package Dependencies and Tooling
- TypeScript Compiler Configuration
- WooCommerce Ingestion and Connector
- Package Dependencies and Tooling
- NPM Build and Check Scripts
- Community 12
- Community 13
- Community 14
- Community 15
- Community 16

## God Nodes (most connected - your core abstractions)
1. `public.upsert_orders_batch()` - 29 edges
2. `compilerOptions` - 18 edges
3. `next` - 16 edges
4. `Endtropia_Hub_Connector` - 15 edges
5. `public.orders` - 14 edges
6. `lucide-react` - 13 edges
7. `createInsForgeServerClient()` - 13 edges
8. `HomePage()` - 12 edges
9. `formatEur()` - 11 edges
10. `public.store_members` - 10 edges

## Surprising Connections (you probably didn't know these)
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `LoginForm()` --indirect_call--> `signInAction()`  [INFERRED]
  src/components/LoginForm.tsx → src/app/actions/auth.ts
- `GET()` --calls--> `createInsForgeServerClient()`  [EXTRACTED]
  src/app/api/expenses/route.ts → src/lib/insforge/server.ts
- `POST()` --calls--> `normalizeChannelSlug()`  [EXTRACTED]
  src/app/api/expenses/route.ts → src/lib/metrics/commissions.ts
- `DELETE()` --calls--> `createInsForgeServerClient()`  [EXTRACTED]
  src/app/api/expenses/route.ts → src/lib/insforge/server.ts

## Import Cycles
- None detected.

## Communities (17 total, 4 thin omitted)

### Community 0 - "Orders KPI Metrics and Dashboard UI"
Cohesion: 0.09
Nodes (43): GET(), ordersQuerySchema, GatewayAnalyticsSectionProps, KpiSummaryCardsProps, MultichannelPnLSectionProps, PlatformAttributionTableProps, ChannelBillingModel, CommissionRule (+35 more)

### Community 1 - "Marketplace Expenses and Dialogs"
Cohesion: 0.10
Nodes (28): zod@^3.24.4, next, zod, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST() (+20 more)

### Community 2 - "Orders KPI Metrics and Dashboard UI"
Cohesion: 0.11
Nodes (27): lucide-react, react, HomePage(), HomePageProps, ExpenseDialog(), closeModal(), handleSubmit(), ExpenseDialogProps (+19 more)

### Community 3 - "Governance Docs and Phased Roadmap"
Cohesion: 0.11
Nodes (27): Endtropia Hub Scope and Permanent Exclusions, InsForge SSR Auth and Admin Client Architecture, Mandatory Phase Closure Checklist, Ponytail Engineering Standards and 300-Line Limit, Strict Multi-Tenant RLS Security Rules, Mandatory Session Startup Order, WooCommerce Zero-Overhead Rules, Migration 20261118130920_multitenant-core.sql (+19 more)

### Community 5 - "Marketplace Expenses and Dialogs"
Cohesion: 0.13
Nodes (26): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+18 more)

### Community 6 - "Orders KPI Metrics and Dashboard UI"
Cohesion: 0.14
Nodes (22): AuthFormState, signInAction(), signInSchema, signOutAction(), LoginPage(), LoginPageProps, AppShell(), AppShellProps (+14 more)

### Community 7 - "Package Dependencies and Tooling"
Cohesion: 0.12
Nodes (22): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/react@^19.1.0 (+14 more)

### Community 8 - "TypeScript Compiler Configuration"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 10 - "Package Dependencies and Tooling"
Cohesion: 0.17
Nodes (12): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, lucide-react@^0.511.0, next@^15.3.3, react@^19.1.0, react-dom@^19.1.0, @stylexjs/stylex@^0.19.2 (+4 more)

### Community 11 - "NPM Build and Check Scripts"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 12 - "Community 12"
Cohesion: 0.29
Nodes (4): @insforge/sdk@latest, @insforge/sdk, POST, config

### Community 13 - "Community 13"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 14 - "Community 14"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

## Knowledge Gaps
- **5 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions`, `Pure Identity Matching and 7-Vector Fraud Auditor`, `InsForge Project Infrastructure (Endtropia-Hub)`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 117 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Marketplace Expenses and Dialogs` to `Orders KPI Metrics and Dashboard UI`, `Orders KPI Metrics and Dashboard UI`, `Orders KPI Metrics and Dashboard UI`, `Package Dependencies and Tooling`, `Package Dependencies and Tooling`, `Community 12`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions` to the rest of the system?**
  _5 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Orders KPI Metrics and Dashboard UI` be split into smaller, more focused modules?**
  _Cohesion score 0.09292929292929293 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `Orders KPI Metrics and Dashboard UI` to `Package Dependencies and Tooling`, `Orders KPI Metrics and Dashboard UI`, `Package Dependencies and Tooling`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `Marketplace Expenses and Dialogs` be split into smaller, more focused modules?**
  _Cohesion score 0.10128205128205128 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `Marketplace Expenses and Dialogs` to `Orders KPI Metrics and Dashboard UI`, `Orders KPI Metrics and Dashboard UI`, `Package Dependencies and Tooling`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `Orders KPI Metrics and Dashboard UI` be split into smaller, more focused modules?**
  _Cohesion score 0.11201079622132254 - nodes in this community are weakly interconnected._