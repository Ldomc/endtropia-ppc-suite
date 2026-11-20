# Graph Report - endtropia-hub  (2026-11-20)

## Corpus Check
- 159 files · ~75,472 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .example 1, .css 1)

## Summary
- 913 nodes · 2482 edges · 35 communities (28 shown, 7 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1252df22`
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
- Button
- public.upsert_orders_batch
- PlatformAttributionTable.tsx
- dependencies
- stores/page.tsx
- ingest/orders/route.ts
- @radix-ui/react-separator
- components.json
- PeriodFilterBar.tsx
- layout.tsx
- scripts
- @radix-ui/react-separator
- extends
- tailwindcss
- next.config.mjs
- @radix-ui/react-dropdown-menu
- Badge
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- next.config.mjs
- formatEur
- @radix-ui/react-dropdown-menu
- login/page.tsx
- react-dom@^19.1.0
- postcss.config.mjs
- app/page.tsx

## God Nodes (most connected - your core abstractions)
1. `formatEur()` - 51 edges
2. `Button` - 51 edges
3. `cn()` - 50 edges
4. `lucide-react` - 49 edges
5. `react` - 48 edges
6. `next` - 42 edges
7. `Badge()` - 37 edges
8. `createInsForgeAdminClient()` - 34 edges
9. `createInsForgeServerClient()` - 30 edges
10. `public.upsert_orders_batch()` - 29 edges

## Surprising Connections (you probably didn't know these)
- `PeriodDialogSidebarProps` --references--> `PeriodKey`  [EXTRACTED]
  src/components/PeriodDialogSidebar.tsx → src/types/domain.ts
- `PeriodFilterBarProps` --references--> `PeriodKey`  [EXTRACTED]
  src/components/PeriodFilterBar.tsx → src/types/domain.ts
- `DateShortcutOption` --references--> `PeriodKey`  [EXTRACTED]
  src/lib/metrics/dateRangeUtils.ts → src/types/domain.ts
- `StoreSwitcherProps` --references--> `StoreAccess`  [EXTRACTED]
  src/components/StoreSwitcher.tsx → src/types/domain.ts
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts

## Import Cycles
- None detected.

## Communities (35 total, 7 thin omitted)

### Community 0 - "next"
Cohesion: 0.06
Nodes (75): next, zod, GET(), DELETE(), POST(), provisionSchema, POST(), signupSchema (+67 more)

### Community 1 - "Badge"
Cohesion: 0.09
Nodes (51): GET(), RouteContext, FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, LEAD_OPTIONS, OrderCommercialTab() (+43 more)

### Community 2 - "domain.ts"
Cohesion: 0.08
Nodes (48): GET(), ordersQuerySchema, computePeriodComparison(), formatDayOfWeek(), normalizeCities(), normalizeDevices(), SPANISH_DAYS, ChannelBillingModel (+40 more)

### Community 3 - "getStoreMetricsData.ts"
Cohesion: 0.06
Nodes (44): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+36 more)

### Community 4 - "stores/page.tsx"
Cohesion: 0.09
Nodes (33): StoreSwitcher(), StoreSwitcherProps, ThemeToggle(), Card, CardContent, CardDescription, CardFooter, CardHeader (+25 more)

### Community 5 - "20261118130920_multitenant-core.sql"
Cohesion: 0.11
Nodes (27): Endtropia Hub Scope and Permanent Exclusions, InsForge SSR Auth and Admin Client Architecture, Mandatory Phase Closure Checklist, Ponytail Engineering Standards and 300-Line Limit, Strict Multi-Tenant RLS Security Rules, Mandatory Session Startup Order, WooCommerce Zero-Overhead Rules, Migration 20261118130920_multitenant-core.sql (+19 more)

### Community 6 - "cn"
Cohesion: 0.12
Nodes (3): public.get_store_kpi_bundle(), public.upsert_orders_batch(), public.upsert_orders_batch()

### Community 7 - "Button"
Cohesion: 0.15
Nodes (19): lucide-react, react, AcceptInviteForm(), AcceptInviteFormProps, ExpenseDialog(), ExpenseDialogProps, ExpenseForm(), ExpenseFormProps (+11 more)

### Community 8 - "public.upsert_orders_batch"
Cohesion: 0.07
Nodes (28): NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_INSFORGE_ANON_KEY, NEXT_PUBLIC_INSFORGE_URL, args, context, dockerfile, build, container_name (+20 more)

### Community 9 - "PlatformAttributionTable.tsx"
Cohesion: 0.13
Nodes (21): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps (+13 more)

### Community 10 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, @astryxdesign/core@^0.7.16, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-select@^2.4.1 (+16 more)

### Community 11 - "stores/page.tsx"
Cohesion: 0.12
Nodes (11): StoresPage(), StoresPageProps, NewStoreDialog(), handleSubmit(), StoreIntegrationCard(), StoreMembersSection(), SyncOrdersButton(), SyncOrdersButtonProps (+3 more)

### Community 12 - "ingest/orders/route.ts"
Cohesion: 0.12
Nodes (22): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/react@^19.1.0 (+14 more)

### Community 13 - "@radix-ui/react-separator"
Cohesion: 0.20
Nodes (6): @astryxdesign/theme-neutral@^0.7.16, @radix-ui/react-separator@^1.2.0, tailwind-merge@^3.7.0, @astryxdesign/theme-neutral, @radix-ui/react-separator, tailwind-merge

### Community 14 - "components.json"
Cohesion: 0.19
Nodes (17): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), boundedString(), buildOrderUpsertRow(), cleanSpanishPhone(), emptyToNull() (+9 more)

### Community 15 - "PeriodFilterBar.tsx"
Cohesion: 0.09
Nodes (38): CommissionEditDialog(), CommissionEditDialogProps, DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES (+30 more)

### Community 16 - "layout.tsx"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 17 - "scripts"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 19 - "extends"
Cohesion: 0.29
Nodes (8): @insforge/sdk@1.5.2, @insforge/sdk, signOutAction(), POST(), getAuthCookieOptions(), isHttpsRequest(), config, middleware()

### Community 20 - "tailwindcss"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 21 - "next.config.mjs"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 22 - "@radix-ui/react-dropdown-menu"
Cohesion: 0.47
Nodes (4): StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions()

### Community 23 - "Badge"
Cohesion: 0.13
Nodes (18): class-variance-authority, ClaimedInvite, MemberWithEmail, dynamic, SignupPage(), AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow (+10 more)

### Community 24 - "postcss.config.mjs"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

### Community 27 - "formatEur"
Cohesion: 0.06
Nodes (67): AdvancedInsightsSection(), AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta() (+59 more)

### Community 29 - "login/page.tsx"
Cohesion: 0.26
Nodes (9): AuthFormState, signInAction(), signInSchema, LoginPage(), LoginPageProps, initialState, LoginForm(), LoginFormProps (+1 more)

### Community 33 - "app/page.tsx"
Cohesion: 0.19
Nodes (17): AdminPage(), OperationsPage(), OperationsPageProps, HomePage(), HomePageProps, AppShell(), AppShellProps, MultichannelPnLSection() (+9 more)

## Knowledge Gaps
- **5 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions`, `Pure Identity Matching and 7-Vector Fraud Auditor`, `InsForge Project Infrastructure (Endtropia-Hub)`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 236 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `app/page.tsx`, `Badge`, `domain.ts`, `stores/page.tsx`, `Button`, `dependencies`, `stores/page.tsx`, `ingest/orders/route.ts`, `components.json`, `PeriodFilterBar.tsx`, `extends`, `tailwindcss`, `Badge`, `formatEur`, `login/page.tsx`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions` to the rest of the system?**
  _5 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.0619865571321882 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `Button` to `next`, `app/page.tsx`, `Badge`, `stores/page.tsx`, `PlatformAttributionTable.tsx`, `dependencies`, `stores/page.tsx`, `ingest/orders/route.ts`, `PeriodFilterBar.tsx`, `Badge`, `formatEur`, `login/page.tsx`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `Badge` be split into smaller, more focused modules?**
  _Cohesion score 0.08729081863410222 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Button` to `Badge`, `stores/page.tsx`, `PlatformAttributionTable.tsx`, `dependencies`, `stores/page.tsx`, `ingest/orders/route.ts`, `PeriodFilterBar.tsx`, `tailwindcss`, `Badge`, `formatEur`, `login/page.tsx`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `domain.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07629288274449565 - nodes in this community are weakly interconnected._