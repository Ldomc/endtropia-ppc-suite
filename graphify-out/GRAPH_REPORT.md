# Graph Report - endtropia-hub  (2026-11-18)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 743 nodes · 1999 edges · 26 communities (20 shown, 6 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9bc216b9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- Badge
- domain.ts
- getStoreMetricsData.ts
- stores/page.tsx
- 20261118130920_multitenant-core.sql
- cn
- Migration 20261118130920_multitenant-core.sql
- public.upsert_orders_batch
- environment
- dependencies
- package.json
- ingest/orders/route.ts
- compilerOptions
- components.json
- Endtropia_Hub_Connector
- layout.tsx
- scripts
- @radix-ui/react-separator
- extends
- tailwindcss
- next.config.mjs
- @radix-ui/react-dropdown-menu
- react-dom@^19.1.0
- postcss.config.mjs

## God Nodes (most connected - your core abstractions)
1. `cn()` - 50 edges
2. `Badge()` - 41 edges
3. `next` - 41 edges
4. `Button` - 39 edges
5. `lucide-react` - 35 edges
6. `createInsForgeAdminClient()` - 34 edges
7. `react` - 32 edges
8. `createInsForgeServerClient()` - 30 edges
9. `public.upsert_orders_batch()` - 29 edges
10. `public.upsert_orders_batch()` - 29 edges

## Surprising Connections (you probably didn't know these)
- `MemberRow` --references--> `StoreRole`  [EXTRACTED]
  src/lib/stores/getAccessibleStores.ts → src/types/domain.ts
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `AdminDirectorySection()` --calls--> `Store`  [EXTRACTED]
  src/components/AdminDirectorySection.tsx → src/types/domain.ts
- `ClaimedInvite` --references--> `StoreRole`  [EXTRACTED]
  src/app/api/invitations/accept/route.ts → src/types/domain.ts

## Import Cycles
- None detected.

## Communities (26 total, 6 thin omitted)

### Community 0 - "next"
Cohesion: 0.06
Nodes (73): next, zod, GET(), DELETE(), POST(), provisionSchema, POST(), signupSchema (+65 more)

### Community 1 - "Badge"
Cohesion: 0.06
Nodes (56): class-variance-authority, lucide-react, react, ClaimedInvite, MemberWithEmail, dynamic, InvitePage(), InvitePageProps (+48 more)

### Community 2 - "domain.ts"
Cohesion: 0.08
Nodes (59): GET(), RouteContext, FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, LEAD_OPTIONS, OrderCommercialTab() (+51 more)

### Community 3 - "getStoreMetricsData.ts"
Cohesion: 0.09
Nodes (45): GET(), ordersQuerySchema, HomePage(), HomePageProps, GatewayAnalyticsSectionProps, GatewayCardGrid(), GatewayCardGridProps, getGatewayIcon() (+37 more)

### Community 4 - "stores/page.tsx"
Cohesion: 0.07
Nodes (40): @insforge/sdk@1.5.2, @insforge/sdk, AuthFormState, signInAction(), signInSchema, signOutAction(), AdminPage(), POST() (+32 more)

### Community 5 - "20261118130920_multitenant-core.sql"
Cohesion: 0.08
Nodes (38): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+30 more)

### Community 6 - "cn"
Cohesion: 0.10
Nodes (32): StoreSwitcher(), ThemeToggle(), Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle (+24 more)

### Community 7 - "Migration 20261118130920_multitenant-core.sql"
Cohesion: 0.11
Nodes (27): Endtropia Hub Scope and Permanent Exclusions, InsForge SSR Auth and Admin Client Architecture, Mandatory Phase Closure Checklist, Ponytail Engineering Standards and 300-Line Limit, Strict Multi-Tenant RLS Security Rules, Mandatory Session Startup Order, WooCommerce Zero-Overhead Rules, Migration 20261118130920_multitenant-core.sql (+19 more)

### Community 8 - "public.upsert_orders_batch"
Cohesion: 0.12
Nodes (3): public.get_store_kpi_bundle(), public.upsert_orders_batch(), public.upsert_orders_batch()

### Community 9 - "environment"
Cohesion: 0.07
Nodes (28): NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_INSFORGE_ANON_KEY, NEXT_PUBLIC_INSFORGE_URL, args, context, dockerfile, build, container_name (+20 more)

### Community 10 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, @astryxdesign/core@^0.7.16, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-select@^2.4.1 (+16 more)

### Community 11 - "package.json"
Cohesion: 0.12
Nodes (22): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/react@^19.1.0 (+14 more)

### Community 12 - "ingest/orders/route.ts"
Cohesion: 0.19
Nodes (17): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), boundedString(), buildOrderUpsertRow(), cleanSpanishPhone(), emptyToNull() (+9 more)

### Community 13 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 14 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 16 - "layout.tsx"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 17 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.20
Nodes (6): @astryxdesign/theme-neutral@^0.7.16, @radix-ui/react-separator@^1.2.0, tailwind-merge@^3.7.0, @astryxdesign/theme-neutral, @radix-ui/react-separator, tailwind-merge

### Community 19 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 20 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

## Knowledge Gaps
- **5 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions`, `Pure Identity Matching and 7-Vector Fraud Auditor`, `InsForge Project Infrastructure (Endtropia-Hub)`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 192 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `Badge`, `domain.ts`, `getStoreMetricsData.ts`, `stores/page.tsx`, `cn`, `dependencies`, `package.json`, `ingest/orders/route.ts`, `layout.tsx`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions` to the rest of the system?**
  _5 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.061239731142643763 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `Badge` to `domain.ts`, `getStoreMetricsData.ts`, `stores/page.tsx`, `cn`, `dependencies`, `package.json`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `Badge` be split into smaller, more focused modules?**
  _Cohesion score 0.060073260073260075 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `cn` to `Badge`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `domain.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07625707625707626 - nodes in this community are weakly interconnected._