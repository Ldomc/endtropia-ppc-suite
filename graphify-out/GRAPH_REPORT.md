# Graph Report - endtropia-hub  (2026-11-18)

## Corpus Check
- 119 files · ~47,064 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .example 1, .css 1)

## Summary
- 736 nodes · 1944 edges · 27 communities (21 shown, 6 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d10426e9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- Badge
- OrderForensicDialog.tsx
- getStoreMetricsData.ts
- 20261118130920_multitenant-core.sql
- package.json
- Migration 20261118130920_multitenant-core.sql
- public.upsert_orders_batch
- login/page.tsx
- environment
- ingest/orders/route.ts
- compilerOptions
- Endtropia_Hub_Connector
- cn
- extends
- layout.tsx
- next.config.mjs
- postcss.config.mjs
- domain.ts
- dependencies
- components.json
- scripts
- @radix-ui/react-separator
- tailwindcss
- @radix-ui/react-dropdown-menu
- react-dom@^19.1.0

## God Nodes (most connected - your core abstractions)
1. `cn()` - 50 edges
2. `Badge()` - 43 edges
3. `next` - 41 edges
4. `Button` - 37 edges
5. `lucide-react` - 34 edges
6. `createInsForgeAdminClient()` - 34 edges
7. `react` - 30 edges
8. `createInsForgeServerClient()` - 30 edges
9. `public.upsert_orders_batch()` - 29 edges
10. `public.upsert_orders_batch()` - 29 edges

## Surprising Connections (you probably didn't know these)
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts
- `DropdownMenuSubTrigger` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts
- `DropdownMenuSubContent` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts
- `MemberRow` --references--> `StoreRole`  [EXTRACTED]
  src/lib/stores/getAccessibleStores.ts → src/types/domain.ts

## Import Cycles
- None detected.

## Communities (27 total, 6 thin omitted)

### Community 0 - "next"
Cohesion: 0.06
Nodes (72): next, zod, GET(), DELETE(), POST(), provisionSchema, POST(), signupSchema (+64 more)

### Community 1 - "Badge"
Cohesion: 0.05
Nodes (66): class-variance-authority, lucide-react, react, AdminPage(), ClaimedInvite, MemberWithEmail, dynamic, InvitePage() (+58 more)

### Community 2 - "OrderForensicDialog.tsx"
Cohesion: 0.13
Nodes (35): GET(), RouteContext, LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload, OrderForensicDialogProps, TabId (+27 more)

### Community 3 - "getStoreMetricsData.ts"
Cohesion: 0.07
Nodes (57): GET(), ordersQuerySchema, OperationsPage(), OperationsPageProps, HomePage(), HomePageProps, GatewayAnalyticsSection(), GatewayAnalyticsSectionProps (+49 more)

### Community 4 - "20261118130920_multitenant-core.sql"
Cohesion: 0.08
Nodes (38): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+30 more)

### Community 5 - "package.json"
Cohesion: 0.12
Nodes (22): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/react@^19.1.0 (+14 more)

### Community 6 - "Migration 20261118130920_multitenant-core.sql"
Cohesion: 0.11
Nodes (27): Endtropia Hub Scope and Permanent Exclusions, InsForge SSR Auth and Admin Client Architecture, Mandatory Phase Closure Checklist, Ponytail Engineering Standards and 300-Line Limit, Strict Multi-Tenant RLS Security Rules, Mandatory Session Startup Order, WooCommerce Zero-Overhead Rules, Migration 20261118130920_multitenant-core.sql (+19 more)

### Community 7 - "public.upsert_orders_batch"
Cohesion: 0.12
Nodes (3): public.get_store_kpi_bundle(), public.upsert_orders_batch(), public.upsert_orders_batch()

### Community 8 - "login/page.tsx"
Cohesion: 0.16
Nodes (17): @insforge/sdk@1.5.2, @insforge/sdk, AuthFormState, signInAction(), signInSchema, signOutAction(), POST(), LoginPage() (+9 more)

### Community 9 - "environment"
Cohesion: 0.07
Nodes (28): NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_INSFORGE_ANON_KEY, NEXT_PUBLIC_INSFORGE_URL, args, context, dockerfile, build, container_name (+20 more)

### Community 10 - "ingest/orders/route.ts"
Cohesion: 0.19
Nodes (17): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), boundedString(), buildOrderUpsertRow(), cleanSpanishPhone(), emptyToNull() (+9 more)

### Community 11 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 13 - "cn"
Cohesion: 0.09
Nodes (34): CommissionEditDialog(), CommissionEditDialogProps, StoreGatewayCommissionsCardProps, Card, CardContent, CardDescription, CardFooter, CardHeader (+26 more)

### Community 14 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 15 - "layout.tsx"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 18 - "domain.ts"
Cohesion: 0.16
Nodes (17): AppShellProps, NavTabs(), NavTabsProps, StoreSwitcher(), StoreSwitcherProps, ThemeToggle(), DropdownMenuContent, DropdownMenuItem (+9 more)

### Community 19 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, @astryxdesign/core@^0.7.16, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-select@^2.4.1 (+16 more)

### Community 20 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 21 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 22 - "@radix-ui/react-separator"
Cohesion: 0.20
Nodes (6): @astryxdesign/theme-neutral@^0.7.16, @radix-ui/react-separator@^1.2.0, tailwind-merge@^3.7.0, @astryxdesign/theme-neutral, @radix-ui/react-separator, tailwind-merge

### Community 23 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

## Knowledge Gaps
- **5 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions`, `Pure Identity Matching and 7-Vector Fraud Auditor`, `InsForge Project Infrastructure (Endtropia-Hub)`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 193 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `Badge`, `OrderForensicDialog.tsx`, `getStoreMetricsData.ts`, `package.json`, `login/page.tsx`, `ingest/orders/route.ts`, `layout.tsx`, `domain.ts`, `dependencies`?**
  _High betweenness centrality (0.108) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions` to the rest of the system?**
  _5 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.062059775366457265 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `Badge` to `OrderForensicDialog.tsx`, `getStoreMetricsData.ts`, `package.json`, `login/page.tsx`, `cn`, `domain.ts`, `dependencies`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `Badge` be split into smaller, more focused modules?**
  _Cohesion score 0.05036630036630037 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `cn` to `Badge`, `domain.ts`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `OrderForensicDialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12828282828282828 - nodes in this community are weakly interconnected._