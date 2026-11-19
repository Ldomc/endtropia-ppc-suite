# Graph Report - endtropia-hub  (2026-11-19)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 745 nodes · 2001 edges · 33 communities (25 shown, 8 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `761b3728`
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
- 20261118193320_custom-gateway-commissions.sql
- next.config.mjs
- clsx
- @radix-ui/react-dropdown-menu
- @radix-ui/react-tooltip
- tailwind-merge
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
- `PeriodFilterBarProps` --references--> `PeriodKey`  [EXTRACTED]
  src/components/PeriodFilterBar.tsx → src/types/domain.ts
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts
- `LoginForm()` --indirect_call--> `signInAction()`  [INFERRED]
  src/components/LoginForm.tsx → src/app/actions/auth.ts
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `FraudRadarSectionProps` --references--> `FraudRadarSummary`  [EXTRACTED]
  src/components/FraudRadarSection.tsx → src/lib/fraud/fraudRadar.ts

## Import Cycles
- None detected.

## Communities (33 total, 8 thin omitted)

### Community 0 - "next"
Cohesion: 0.06
Nodes (75): next, zod, GET(), DELETE(), POST(), provisionSchema, POST(), signupSchema (+67 more)

### Community 1 - "Badge"
Cohesion: 0.08
Nodes (57): GET(), RouteContext, FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, GatewayAnalyticsSection(), GatewayAnalyticsSectionProps (+49 more)

### Community 2 - "domain.ts"
Cohesion: 0.10
Nodes (41): GET(), ordersQuerySchema, KpiSummaryCardsProps, MultichannelPnLSectionProps, PlatformAttributionTableProps, ChannelBillingModel, CommissionRule, DEFAULT_GATEWAY_COMMISSIONS (+33 more)

### Community 3 - "getStoreMetricsData.ts"
Cohesion: 0.07
Nodes (39): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+31 more)

### Community 4 - "stores/page.tsx"
Cohesion: 0.10
Nodes (32): StoreSwitcher(), ThemeToggle(), Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle (+24 more)

### Community 5 - "20261118130920_multitenant-core.sql"
Cohesion: 0.11
Nodes (27): Endtropia Hub Scope and Permanent Exclusions, InsForge SSR Auth and Admin Client Architecture, Mandatory Phase Closure Checklist, Ponytail Engineering Standards and 300-Line Limit, Strict Multi-Tenant RLS Security Rules, Mandatory Session Startup Order, WooCommerce Zero-Overhead Rules, Migration 20261118130920_multitenant-core.sql (+19 more)

### Community 6 - "cn"
Cohesion: 0.12
Nodes (3): public.get_store_kpi_bundle(), public.upsert_orders_batch(), public.upsert_orders_batch()

### Community 7 - "Migration 20261118130920_multitenant-core.sql"
Cohesion: 0.14
Nodes (18): react, AcceptInviteForm(), AcceptInviteFormProps, ExpenseDialogProps, PRESET_CHANNELS, initialState, LoginForm(), LoginFormProps (+10 more)

### Community 8 - "public.upsert_orders_batch"
Cohesion: 0.07
Nodes (28): NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_INSFORGE_ANON_KEY, NEXT_PUBLIC_INSFORGE_URL, args, context, dockerfile, build, container_name (+20 more)

### Community 9 - "environment"
Cohesion: 0.15
Nodes (20): lucide-react, ClaimedInvite, MemberWithEmail, AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow, AdminUserRow, AppShellProps (+12 more)

### Community 10 - "dependencies"
Cohesion: 0.08
Nodes (26): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-select@^2.4.1 (+18 more)

### Community 11 - "package.json"
Cohesion: 0.14
Nodes (13): AdminPage(), OperationsPage(), OperationsPageProps, StoresPage(), StoresPageProps, AppShell(), StoreMembersSection(), SuperAdminConsole() (+5 more)

### Community 12 - "ingest/orders/route.ts"
Cohesion: 0.12
Nodes (22): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/react@^19.1.0 (+14 more)

### Community 13 - "compilerOptions"
Cohesion: 0.16
Nodes (15): class-variance-authority, LoginPage(), LoginPageProps, HomePage(), HomePageProps, ExpenseDialog(), closeModal(), handleSubmit() (+7 more)

### Community 14 - "components.json"
Cohesion: 0.19
Nodes (17): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), boundedString(), buildOrderUpsertRow(), cleanSpanishPhone(), emptyToNull() (+9 more)

### Community 15 - "Endtropia_Hub_Connector"
Cohesion: 0.22
Nodes (15): CommissionEditDialog(), CommissionEditDialogProps, PeriodFilterBar(), applyCustomRange(), applyQuickMonth(), PeriodFilterBarProps, PRIMARY_PRESETS, StoreGatewayCommissionsCardProps (+7 more)

### Community 16 - "layout.tsx"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 17 - "scripts"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 19 - "extends"
Cohesion: 0.22
Nodes (12): @insforge/sdk@1.5.2, @insforge/sdk, AuthFormState, signInAction(), signInSchema, signOutAction(), POST(), getAuthCookieOptions() (+4 more)

### Community 20 - "tailwindcss"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 21 - "next.config.mjs"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 22 - "@radix-ui/react-dropdown-menu"
Cohesion: 0.47
Nodes (4): StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions()

### Community 23 - "react-dom@^19.1.0"
Cohesion: 0.50
Nodes (3): dynamic, SignupPage(), PublicSignupForm()

### Community 24 - "postcss.config.mjs"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

## Knowledge Gaps
- **5 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions`, `Pure Identity Matching and 7-Vector Fraud Auditor`, `InsForge Project Infrastructure (Endtropia-Hub)`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 193 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `Badge`, `domain.ts`, `stores/page.tsx`, `Migration 20261118130920_multitenant-core.sql`, `environment`, `dependencies`, `package.json`, `ingest/orders/route.ts`, `compilerOptions`, `components.json`, `Endtropia_Hub_Connector`, `extends`, `tailwindcss`, `react-dom@^19.1.0`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions` to the rest of the system?**
  _5 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.0619865571321882 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `environment` to `next`, `Badge`, `domain.ts`, `stores/page.tsx`, `Migration 20261118130920_multitenant-core.sql`, `dependencies`, `package.json`, `ingest/orders/route.ts`, `compilerOptions`, `Endtropia_Hub_Connector`, `react-dom@^19.1.0`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `Badge` be split into smaller, more focused modules?**
  _Cohesion score 0.07552973342447027 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `stores/page.tsx` to `Endtropia_Hub_Connector`, `compilerOptions`, `Migration 20261118130920_multitenant-core.sql`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `domain.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09503843466107617 - nodes in this community are weakly interconnected._