# Graph Report - endtropia-hub  (2026-11-18)

## Corpus Check
- Corpus is ~38,530 words - fits in a single context window. You may not need a graph.

## Summary
- 598 nodes · 1479 edges · 18 communities (14 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.89)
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

## God Nodes (most connected - your core abstractions)
1. `next` - 37 edges
2. `createInsForgeAdminClient()` - 34 edges
3. `public.upsert_orders_batch()` - 29 edges
4. `public.upsert_orders_batch()` - 29 edges
5. `lucide-react` - 25 edges
6. `assertSameOriginMutation()` - 25 edges
7. `createInsForgeServerClient()` - 25 edges
8. `OrderRecord` - 18 edges
9. `compilerOptions` - 18 edges
10. `formatEur()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts
- `trg_store_members_protect_last_owner` --triggers--> `public.store_members`  [EXTRACTED]
  migrations/20261118163539_security-hardening.sql → migrations/20261118130920_multitenant-core.sql
- `public.find_order_forensic_candidates()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118163539_security-hardening.sql → migrations/20261118130920_multitenant-core.sql
- `LoginForm()` --indirect_call--> `signInAction()`  [INFERRED]
  src/components/LoginForm.tsx → src/app/actions/auth.ts

## Import Cycles
- None detected.

## Communities (18 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.06
Nodes (72): next, zod, GET(), DELETE(), POST(), provisionSchema, POST(), signupSchema (+64 more)

### Community 1 - "Community 1"
Cohesion: 0.06
Nodes (47): lucide-react, react, ClaimedInvite, MemberWithEmail, HomePage(), HomePageProps, StoresPage(), StoresPageProps (+39 more)

### Community 2 - "Community 2"
Cohesion: 0.09
Nodes (46): GET(), RouteContext, FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, LEAD_OPTIONS, OrderCommercialTab() (+38 more)

### Community 3 - "Community 3"
Cohesion: 0.10
Nodes (43): GET(), ordersQuerySchema, GatewayAnalyticsSectionProps, KpiSummaryCardsProps, MultichannelPnLSectionProps, PlatformAttributionTableProps, ChannelBillingModel, CommissionRule (+35 more)

### Community 4 - "Community 4"
Cohesion: 0.08
Nodes (38): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+30 more)

### Community 5 - "Community 5"
Cohesion: 0.05
Nodes (46): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, lucide-react@^0.511.0, next@^15.3.3, react@^19.1.0, react-dom@^19.1.0, @stylexjs/stylex@^0.19.2 (+38 more)

### Community 6 - "Community 6"
Cohesion: 0.11
Nodes (27): Endtropia Hub Scope and Permanent Exclusions, InsForge SSR Auth and Admin Client Architecture, Mandatory Phase Closure Checklist, Ponytail Engineering Standards and 300-Line Limit, Strict Multi-Tenant RLS Security Rules, Mandatory Session Startup Order, WooCommerce Zero-Overhead Rules, Migration 20261118130920_multitenant-core.sql (+19 more)

### Community 7 - "Community 7"
Cohesion: 0.12
Nodes (3): public.get_store_kpi_bundle(), public.upsert_orders_batch(), public.upsert_orders_batch()

### Community 8 - "Community 8"
Cohesion: 0.11
Nodes (20): @insforge/sdk@1.5.2, @insforge/sdk, AuthFormState, signInAction(), signInSchema, signOutAction(), AdminPage(), POST() (+12 more)

### Community 9 - "Community 9"
Cohesion: 0.07
Nodes (28): NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_INSFORGE_ANON_KEY, NEXT_PUBLIC_INSFORGE_URL, args, context, dockerfile, build, container_name (+20 more)

### Community 10 - "Community 10"
Cohesion: 0.16
Nodes (17): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), boundedString(), buildOrderUpsertRow(), cleanSpanishPhone(), emptyToNull() (+9 more)

### Community 11 - "Community 11"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 13 - "Community 13"
Cohesion: 0.47
Nodes (3): dynamic, SignupPage(), PublicSignupForm()

### Community 14 - "Community 14"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

## Knowledge Gaps
- **5 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions`, `Pure Identity Matching and 7-Vector Fraud Auditor`, `InsForge Project Infrastructure (Endtropia-Hub)`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 164 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Community 0` to `Community 1`, `Community 2`, `Community 3`, `Community 5`, `Community 8`, `Community 10`, `Community 13`, `Community 15`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions` to the rest of the system?**
  _5 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.06251213356629781 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `Community 1` to `Community 0`, `Community 2`, `Community 5`, `Community 8`, `Community 13`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.05754385964912281 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `Community 0` to `Community 2`, `Community 3`, `Community 5`, `Community 8`, `Community 10`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.09435028248587571 - nodes in this community are weakly interconnected._