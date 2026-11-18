# Graph Report - endtropia-hub  (2026-11-18)

## Corpus Check
- Corpus is ~29,194 words - fits in a single context window. You may not need a graph.

## Summary
- 486 nodes · 1131 edges · 19 communities (15 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11
- Community 12
- Community 13
- Community 14
- Community 15
- Community 16
- Community 17
- Community 18

## God Nodes (most connected - your core abstractions)
1. `public.upsert_orders_batch()` - 29 edges
2. `next` - 27 edges
3. `createInsForgeAdminClient()` - 22 edges
4. `lucide-react` - 21 edges
5. `createInsForgeServerClient()` - 19 edges
6. `OrderRecord` - 18 edges
7. `compilerOptions` - 18 edges
8. `formatEur()` - 17 edges
9. `requireStoreRole()` - 16 edges
10. `Endtropia_Hub_Connector` - 15 edges

## Surprising Connections (you probably didn't know these)
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `GatewayAnalyticsSectionProps` --references--> `GatewayMetricRow`  [EXTRACTED]
  src/components/GatewayAnalyticsSection.tsx → src/lib/metrics/orderMetrics.ts
- `KpiSummaryCardsProps` --references--> `OrdersKpiSummary`  [EXTRACTED]
  src/components/KpiSummaryCards.tsx → src/lib/metrics/orderMetrics.ts
- `PlatformAttributionTableProps` --references--> `PlatformAttributionRow`  [EXTRACTED]
  src/components/PlatformAttributionTable.tsx → src/lib/metrics/orderMetrics.ts
- `LoginForm()` --indirect_call--> `signInAction()`  [INFERRED]
  src/components/LoginForm.tsx → src/app/actions/auth.ts

## Import Cycles
- None detected.

## Communities (19 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.07
Nodes (46): next, zod, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), crmUpdateSchema (+38 more)

### Community 1 - "Community 1"
Cohesion: 0.11
Nodes (41): GET(), ordersQuerySchema, MultichannelPnLSectionProps, ChannelBillingModel, CommissionRule, DEFAULT_GATEWAY_COMMISSIONS, DEFAULT_MARKETPLACE_CHANNELS, estimateGatewayFee() (+33 more)

### Community 2 - "Community 2"
Cohesion: 0.09
Nodes (36): react@^19.1.0, lucide-react, react, HomePage(), HomePageProps, ExpenseDialog(), closeModal(), handleSubmit() (+28 more)

### Community 3 - "Community 3"
Cohesion: 0.08
Nodes (31): AuthFormState, signInAction(), signInSchema, signOutAction(), MemberWithEmail, LoginPage(), LoginPageProps, StoresPage() (+23 more)

### Community 4 - "Community 4"
Cohesion: 0.13
Nodes (33): escapePostgrest(), GET(), RouteContext, LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload, OrderForensicDialogProps (+25 more)

### Community 5 - "Community 5"
Cohesion: 0.11
Nodes (27): Endtropia Hub Scope and Permanent Exclusions, InsForge SSR Auth and Admin Client Architecture, Mandatory Phase Closure Checklist, Ponytail Engineering Standards and 300-Line Limit, Strict Multi-Tenant RLS Security Rules, Mandatory Session Startup Order, WooCommerce Zero-Overhead Rules, Migration 20261118130920_multitenant-core.sql (+19 more)

### Community 6 - "Community 6"
Cohesion: 0.11
Nodes (28): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+20 more)

### Community 8 - "Community 8"
Cohesion: 0.12
Nodes (22): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/react@^19.1.0 (+14 more)

### Community 9 - "Community 9"
Cohesion: 0.20
Nodes (15): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), buildOrderUpsertRow(), cleanSpanishPhone(), IncomingOrderInput, incomingOrderSchema (+7 more)

### Community 10 - "Community 10"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 12 - "Community 12"
Cohesion: 0.17
Nodes (12): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, lucide-react@^0.511.0, next@^15.3.3, react-dom@^19.1.0, @stylexjs/stylex@^0.19.2, zod@^3.24.4 (+4 more)

### Community 13 - "Community 13"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 14 - "Community 14"
Cohesion: 0.29
Nodes (4): @insforge/sdk@latest, @insforge/sdk, POST, config

### Community 15 - "Community 15"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 16 - "Community 16"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

## Knowledge Gaps
- **5 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions`, `Pure Identity Matching and 7-Vector Fraud Auditor`, `InsForge Project Infrastructure (Endtropia-Hub)`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 151 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Community 0` to `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 8`, `Community 9`, `Community 12`, `Community 14`?**
  _High betweenness centrality (0.124) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions` to the rest of the system?**
  _5 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.0710085933966531 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `Community 2` to `Community 0`, `Community 3`, `Community 4`, `Community 8`, `Community 12`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.10558069381598793 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `Community 0` to `Community 1`, `Community 3`, `Community 4`, `Community 8`, `Community 9`, `Community 12`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.08549019607843138 - nodes in this community are weakly interconnected._