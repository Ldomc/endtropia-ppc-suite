# Graph Report - endtropia-hub  (2026-11-20)

## Corpus Check
- 159 files · ~78,348 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .example 1, .css 1)

## Summary
- 914 nodes · 2485 edges · 41 communities (32 shown, 9 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ac85ea92`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- fraudRadar.ts
- domain.ts
- getStoreMetricsData.ts
- stores/page.tsx
- 20261118130920_multitenant-core.sql
- cn
- lucide-react
- public.upsert_orders_batch
- PlatformAttributionTable.tsx
- dependencies
- StoreMembersSection.tsx
- ingest/orders/route.ts
- @radix-ui/react-separator
- components.json
- PeriodFilterBar.tsx
- layout.tsx
- scripts
- @radix-ui/react-separator
- OrdersTableRow.tsx
- tailwindcss
- next.config.mjs
- OrderSecurityTab.tsx
- Button
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- next.config.mjs
- OrdersHeatmapSection.tsx
- formatEur
- login/page.tsx
- react-dom@^19.1.0
- postcss.config.mjs
- domain.ts
- Badge
- format.ts
- GatewayCardGrid.tsx
- StoreIntegrationCard
- @radix-ui/react-select
- tailwindcss-animate@^1.0.7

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
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts
- `DropdownMenuSubContent` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `FraudAndOrdersWorkspaceProps` --references--> `FraudRadarSummary`  [EXTRACTED]
  src/components/FraudAndOrdersWorkspace.tsx → src/lib/fraud/fraudRadar.ts
- `FraudAndOrdersWorkspaceProps` --references--> `OrderRecord`  [EXTRACTED]
  src/components/FraudAndOrdersWorkspace.tsx → src/types/domain.ts

## Import Cycles
- None detected.

## Communities (41 total, 9 thin omitted)

### Community 0 - "next"
Cohesion: 0.06
Nodes (73): @insforge/sdk, next, zod, GET(), DELETE(), POST(), provisionSchema, POST() (+65 more)

### Community 1 - "fraudRadar.ts"
Cohesion: 0.28
Nodes (18): GET(), RouteContext, auditIdentityCoherence(), IdentityVectorMatch, analyzeStoreFraudRadar(), FraudIncident, hasIdentityConflict(), isFailedOrCancelled() (+10 more)

### Community 2 - "domain.ts"
Cohesion: 0.08
Nodes (35): ExpenseDialog(), ExpenseDialogProps, ExpenseForm(), ExpenseFormProps, PRESET_CHANNELS, MultichannelPnLSectionProps, DEFAULT_MARKETPLACE_CHANNELS, estimateGatewayFee() (+27 more)

### Community 3 - "getStoreMetricsData.ts"
Cohesion: 0.06
Nodes (44): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+36 more)

### Community 4 - "stores/page.tsx"
Cohesion: 0.12
Nodes (25): Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, DropdownMenuSubTrigger, SelectContent (+17 more)

### Community 5 - "20261118130920_multitenant-core.sql"
Cohesion: 0.11
Nodes (27): Endtropia Hub Scope and Permanent Exclusions, InsForge SSR Auth and Admin Client Architecture, Mandatory Phase Closure Checklist, Ponytail Engineering Standards and 300-Line Limit, Strict Multi-Tenant RLS Security Rules, Mandatory Session Startup Order, WooCommerce Zero-Overhead Rules, Migration 20261118130920_multitenant-core.sql (+19 more)

### Community 6 - "cn"
Cohesion: 0.12
Nodes (3): public.get_store_kpi_bundle(), public.upsert_orders_batch(), public.upsert_orders_batch()

### Community 7 - "lucide-react"
Cohesion: 0.17
Nodes (13): lucide-react, react, initialState, LoginFormProps, NewStoreDialog(), handleSubmit(), IntegrationSummary, StoreIntegrationCardProps (+5 more)

### Community 8 - "public.upsert_orders_batch"
Cohesion: 0.07
Nodes (28): NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_INSFORGE_ANON_KEY, NEXT_PUBLIC_INSFORGE_URL, args, context, dockerfile, build, container_name (+20 more)

### Community 9 - "PlatformAttributionTable.tsx"
Cohesion: 0.24
Nodes (12): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps, PlatformAttributionTable(), PlatformAttributionTableProps, AttributionExecutiveReport, classifyAttributionRole() (+4 more)

### Community 10 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, clsx@^2.1.1, @insforge/sdk@1.5.2, lucide-react@^0.511.0, next@^15.3.3 (+16 more)

### Community 11 - "StoreMembersSection.tsx"
Cohesion: 0.18
Nodes (8): ClaimedInvite, MemberWithEmail, MemberItem, PendingInvite, StoreMembersSection(), StoreMembersSectionProps, MemberRow, StoreRole

### Community 12 - "ingest/orders/route.ts"
Cohesion: 0.12
Nodes (22): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/react@^19.1.0 (+14 more)

### Community 13 - "@radix-ui/react-separator"
Cohesion: 0.20
Nodes (6): @radix-ui/react-separator@^1.2.0, @radix-ui/react-slot@^1.5.0, tailwind-merge@^3.7.0, @radix-ui/react-separator, @radix-ui/react-slot, tailwind-merge

### Community 14 - "components.json"
Cohesion: 0.18
Nodes (17): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), boundedString(), buildOrderUpsertRow(), cleanSpanishPhone(), emptyToNull() (+9 more)

### Community 15 - "PeriodFilterBar.tsx"
Cohesion: 0.08
Nodes (40): CommissionEditDialog(), CommissionEditDialogProps, DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES (+32 more)

### Community 16 - "layout.tsx"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 17 - "scripts"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 19 - "OrdersTableRow.tsx"
Cohesion: 0.17
Nodes (16): FraudAndOrdersWorkspace(), FraudRadarSection(), FraudRadarSectionProps, OrdersTableRow(), OrdersTableRowProps, OrdersTableSection(), OrdersTableSectionProps, StatusFilter (+8 more)

### Community 20 - "tailwindcss"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 21 - "next.config.mjs"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 22 - "OrderSecurityTab.tsx"
Cohesion: 0.17
Nodes (18): LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload, OrderForensicDialog(), OrderForensicDialogProps, TabId, getGatewayLabel() (+10 more)

### Community 23 - "Button"
Cohesion: 0.22
Nodes (8): AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow, AdminUserRow, SuperAdminConsole(), SyncOrdersButton(), Button, buttonVariants

### Community 24 - "postcss.config.mjs"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

### Community 27 - "OrdersHeatmapSection.tsx"
Cohesion: 0.13
Nodes (27): OrdersDailyCalendar(), OrdersDailyCalendarProps, SHORT_DAYS, OrdersHeatmapSection(), OrdersHeatmapSectionProps, TimingBandsView(), TimingBandsViewProps, TimingPatternView() (+19 more)

### Community 28 - "formatEur"
Cohesion: 0.22
Nodes (11): GatewayBentoOverview(), GatewayBentoOverviewProps, GatewayKpiHeader(), GatewayKpiHeaderProps, GatewayAnalyticsSection(), GatewayAnalyticsSectionProps, MultichannelPnLSection(), formatEur() (+3 more)

### Community 29 - "login/page.tsx"
Cohesion: 0.18
Nodes (13): AuthFormState, signInAction(), signInSchema, signOutAction(), POST(), LoginPage(), LoginPageProps, LoginForm() (+5 more)

### Community 33 - "domain.ts"
Cohesion: 0.06
Nodes (65): AdminPage(), GET(), ordersQuerySchema, OperationsPage(), OperationsPageProps, HomePage(), HomePageProps, StoresPage() (+57 more)

### Community 34 - "Badge"
Cohesion: 0.20
Nodes (11): dynamic, InvitePage(), InvitePageProps, dynamic, SignupPage(), AcceptInviteForm(), AcceptInviteFormProps, PublicSignupForm() (+3 more)

### Community 36 - "format.ts"
Cohesion: 0.19
Nodes (11): AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps, AttributionVisualCards(), AttributionVisualCardsProps, RoleBadge(), compactEurFormatter (+3 more)

### Community 37 - "GatewayCardGrid.tsx"
Cohesion: 0.24
Nodes (12): GatewayCardGrid(), GatewayCardGridProps, getFlagBadgeClass(), getGatewayIcon(), GatewayTableView(), GatewayTableViewProps, getFlagBadgeClass(), SortCriteria (+4 more)

## Knowledge Gaps
- **5 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions`, `Pure Identity Matching and 7-Vector Fraud Auditor`, `InsForge Project Infrastructure (Endtropia-Hub)`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 235 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `domain.ts`, `fraudRadar.ts`, `Badge`, `domain.ts`, `lucide-react`, `dependencies`, `ingest/orders/route.ts`, `components.json`, `PeriodFilterBar.tsx`, `OrdersTableRow.tsx`, `tailwindcss`, `formatEur`, `login/page.tsx`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions` to the rest of the system?**
  _5 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.06309454474859251 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `domain.ts`, `Badge`, `domain.ts`, `format.ts`, `GatewayCardGrid.tsx`, `stores/page.tsx`, `PlatformAttributionTable.tsx`, `dependencies`, `StoreMembersSection.tsx`, `ingest/orders/route.ts`, `PeriodFilterBar.tsx`, `OrdersTableRow.tsx`, `OrderSecurityTab.tsx`, `Button`, `OrdersHeatmapSection.tsx`, `formatEur`, `login/page.tsx`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `domain.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08325624421831637 - nodes in this community are weakly interconnected._
- **Why does `react` connect `lucide-react` to `domain.ts`, `Badge`, `domain.ts`, `format.ts`, `GatewayCardGrid.tsx`, `stores/page.tsx`, `PlatformAttributionTable.tsx`, `dependencies`, `StoreMembersSection.tsx`, `ingest/orders/route.ts`, `PeriodFilterBar.tsx`, `OrdersTableRow.tsx`, `tailwindcss`, `OrderSecurityTab.tsx`, `Button`, `OrdersHeatmapSection.tsx`, `formatEur`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `getStoreMetricsData.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05737704918032787 - nodes in this community are weakly interconnected._