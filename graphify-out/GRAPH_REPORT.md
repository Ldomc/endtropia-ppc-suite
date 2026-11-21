# Graph Report - endtropia-hub  (2026-11-21)

## Corpus Check
- 185 files · ~905,655 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .example 1, .css 1)

## Summary
- 1028 nodes · 2816 edges · 60 communities (46 shown, 14 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `aa471422`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- MultichannelPnLSection.tsx
- sqlBundleMappers.ts
- AppSidebar.tsx
- react
- stores/page.tsx
- sync-orders/route.ts
- cn
- public.upsert_orders_batch
- public.upsert_orders_batch
- domain.ts
- dependencies
- 20261118130920_multitenant-core.sql
- ingest/orders/route.ts
- dependencies
- getStoreMetricsData.ts
- package.json
- stores/page.tsx
- scripts
- @radix-ui/react-separator
- app/page.tsx
- lucide-react
- next.config.mjs
- admin/page.tsx
- StoreMembersSection.tsx
- login/page.tsx
- 20261118193320_custom-gateway-commissions.sql
- @radix-ui/react-select
- @radix-ui/react-dialog
- createInsForgeServerClient
- provision/route.ts
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- [productId]/route.ts
- public.store_members
- next
- public.get_store_advanced_insights
- extends
- plugin-download/route.ts
- public.get_store_advanced_insights
- public.get_store_kpi_bundle
- next.config.mjs
- GatewayAnalyticsSection.tsx
- orderMetrics.ts
- postcss.config.mjs
- requestGuards.ts
- GatewayCardGrid.tsx
- admin/page.tsx
- assertSameOriginMutation
- advancedAnalytics.ts
- KpiSummaryCards.tsx
- StoreGatewayCommissionsCard
- ChannelExpense
- @radix-ui/react-dropdown-menu
- @radix-ui/react-separator

## God Nodes (most connected - your core abstractions)
1. `lucide-react` - 57 edges
2. `react` - 56 edges
3. `Button` - 53 edges
4. `formatEur()` - 51 edges
5. `next` - 51 edges
6. `cn()` - 50 edges
7. `createInsForgeAdminClient()` - 41 edges
8. `Badge()` - 37 edges
9. `createInsForgeServerClient()` - 34 edges
10. `assertSameOriginMutation()` - 33 edges

## Surprising Connections (you probably didn't know these)
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts
- `DropdownMenuSubContent` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts
- `DropdownMenuSubTrigger` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `public.find_order_forensic_candidates()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118163539_security-hardening.sql → migrations/20261118130920_multitenant-core.sql

## Import Cycles
- None detected.

## Communities (60 total, 14 thin omitted)

### Community 0 - "MultichannelPnLSection.tsx"
Cohesion: 0.27
Nodes (4): ExpenseDialog(), ExpenseForm(), MultichannelPnLSection(), usePersistentState()

### Community 1 - "sqlBundleMappers.ts"
Cohesion: 0.14
Nodes (15): AttributionDetailDrilldownProps, MultichannelPnLSectionProps, DEFAULT_GATEWAY_COMMISSIONS, AttributionRole, MultichannelPnLRow, MultichannelPnLSummary, PlatformDetailItem, EMPTY_KPI_SUMMARY (+7 more)

### Community 2 - "AppSidebar.tsx"
Cohesion: 0.17
Nodes (18): AppShellProps, AppSidebar(), AppSidebarProps, buildNavGroups(), NavGroup, NavItem, StoreSwitcher(), StoreSwitcherProps (+10 more)

### Community 3 - "react"
Cohesion: 0.05
Nodes (78): react, CommissionEditDialog(), CommissionEditDialogProps, DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay() (+70 more)

### Community 4 - "stores/page.tsx"
Cohesion: 0.09
Nodes (50): GET(), RouteContext, FraudAndOrdersWorkspaceProps, FraudRadarSectionProps, LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload (+42 more)

### Community 5 - "sync-orders/route.ts"
Cohesion: 0.18
Nodes (12): POST(), RouteContext, syncBodySchema, POST(), RouteContext, POST(), assertSafeExternalUrl(), BLOCKED_HOST_SUFFIXES (+4 more)

### Community 6 - "cn"
Cohesion: 0.11
Nodes (27): Endtropia Hub Scope and Permanent Exclusions, InsForge SSR Auth and Admin Client Architecture, Mandatory Phase Closure Checklist, Ponytail Engineering Standards and 300-Line Limit, Strict Multi-Tenant RLS Security Rules, Mandatory Session Startup Order, WooCommerce Zero-Overhead Rules, Migration 20261118130920_multitenant-core.sql (+19 more)

### Community 7 - "public.upsert_orders_batch"
Cohesion: 0.12
Nodes (3): public.get_store_kpi_bundle(), public.upsert_orders_batch(), public.upsert_orders_batch()

### Community 8 - "public.upsert_orders_batch"
Cohesion: 0.07
Nodes (28): NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_INSFORGE_ANON_KEY, NEXT_PUBLIC_INSFORGE_URL, args, context, dockerfile, build, container_name (+20 more)

### Community 9 - "domain.ts"
Cohesion: 0.06
Nodes (66): lucide-react, AdvancedInsightsSectionProps, InsightTab, AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailedTable(), AttributionDetailedTableProps (+58 more)

### Community 10 - "dependencies"
Cohesion: 0.09
Nodes (20): CatalogFilterBar(), CatalogFilterBarProps, CatalogMobileCard(), CatalogMobileCardProps, CatalogSection(), CatalogSectionProps, CatalogTable(), CatalogTableProps (+12 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.13
Nodes (22): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+14 more)

### Community 12 - "ingest/orders/route.ts"
Cohesion: 0.19
Nodes (17): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), boundedString(), buildOrderUpsertRow(), cleanSpanishPhone(), emptyToNull() (+9 more)

### Community 13 - "dependencies"
Cohesion: 0.09
Nodes (23): dependencies, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-slot@^1.5.0, @radix-ui/react-tooltip@^1.4.1 (+15 more)

### Community 14 - "getStoreMetricsData.ts"
Cohesion: 0.16
Nodes (12): GET(), ordersQuerySchema, filterExpensesByPeriod(), filterOrdersByPeriod(), getPeriodBounds(), getPreviousPeriodBounds(), VALID_PERIODS, getStoreMetricsData() (+4 more)

### Community 15 - "package.json"
Cohesion: 0.10
Nodes (25): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, tailwindcss@3.4.17, @types/node@^22.15.0 (+17 more)

### Community 16 - "stores/page.tsx"
Cohesion: 0.12
Nodes (11): StoresPage(), StoresPageProps, NewStoreDialog(), handleSubmit(), StoreIntegrationCard(), StoreMembersSection(), SyncOrdersButton(), SyncOrdersButtonProps (+3 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.15
Nodes (18): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+10 more)

### Community 19 - "app/page.tsx"
Cohesion: 0.23
Nodes (13): CatalogPage(), CatalogPageProps, OperationsPage(), OperationsPageProps, HomePage(), HomePageProps, AdvancedInsightsSection(), AppShell() (+5 more)

### Community 20 - "lucide-react"
Cohesion: 0.20
Nodes (11): dynamic, InvitePage(), InvitePageProps, dynamic, SignupPage(), AcceptInviteForm(), AcceptInviteFormProps, PublicSignupForm() (+3 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "admin/page.tsx"
Cohesion: 0.28
Nodes (6): CATEGORY_TITLES, StoreOption, UiModule, MODULE_REGISTRY, ModuleCategory, ModuleDefinition

### Community 23 - "StoreMembersSection.tsx"
Cohesion: 0.17
Nodes (16): ClaimedInvite, MemberWithEmail, AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow, AdminUserRow, FraudAndOrdersWorkspace(), FraudRadarSection() (+8 more)

### Community 24 - "login/page.tsx"
Cohesion: 0.16
Nodes (17): @insforge/sdk@1.5.2, @insforge/sdk, AuthFormState, signInAction(), signInSchema, signOutAction(), POST(), LoginPage() (+9 more)

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.24
Nodes (8): public.get_store_members_with_email(), public.resolve_user_id_by_email(), idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_users(), public.platform_admins, public.store_invitations, trg_store_invitations_immutable_store_id

### Community 26 - "@radix-ui/react-select"
Cohesion: 0.20
Nodes (6): @astryxdesign/core@^0.7.16, @radix-ui/react-select@^2.4.1, @radix-ui/react-tabs@^1.2.1, @astryxdesign/core, @radix-ui/react-select, @radix-ui/react-tabs

### Community 29 - "createInsForgeServerClient"
Cohesion: 0.14
Nodes (24): next, zod, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), crmUpdateSchema (+16 more)

### Community 30 - "provision/route.ts"
Cohesion: 0.26
Nodes (13): POST(), signupSchema, acceptSchema, POST(), ROLE_RANK, buildInviteUrl(), generateInvitationToken(), hashInvitationToken() (+5 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 33 - "[productId]/route.ts"
Cohesion: 0.24
Nodes (8): POST(), RouteContext, syncCatalogBodySchema, computeProductContentHash(), HashableProductData, RawWooCatalogItem, sanitizeCatalogItem(), SanitizedProductPayload

### Community 34 - "public.store_members"
Cohesion: 0.16
Nodes (11): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, public.admin_list_stores() (+3 more)

### Community 35 - "next"
Cohesion: 0.22
Nodes (11): GET(), DELETE(), POST(), provisionSchema, GET(), PATCH(), RouteContext, toggleModuleSchema (+3 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "plugin-download/route.ts"
Cohesion: 0.24
Nodes (8): GET(), RouteContext, getTrustedAppOrigin(), getWooConnectorTemplate(), buildConfiguredWooPlugin(), escapePhpSingleQuoted(), slugifyStoreName(), WooPluginConfig

### Community 42 - "GatewayAnalyticsSection.tsx"
Cohesion: 0.20
Nodes (9): GatewayBentoOverview(), GatewayBentoOverviewProps, GatewayAnalyticsSectionProps, GatewayCardGridProps, GatewayTableViewProps, GatewayExecutiveReport, generateGatewayExecutiveReport(), GatewayMetricRow (+1 more)

### Community 43 - "orderMetrics.ts"
Cohesion: 0.35
Nodes (11): DEFAULT_MARKETPLACE_CHANNELS, estimateGatewayFee(), normalizeChannelSlug(), resolveGatewayKey(), computeGatewayMetrics(), computeMultichannelPnL(), computeOrdersKpis(), computePlatformAttribution() (+3 more)

### Community 47 - "requestGuards.ts"
Cohesion: 0.24
Nodes (8): GET(), maskSecret(), PATCH(), RouteContext, updateIntegrationSchema, createStoreSchema, SAFE_FEED_SECRET_REGEX, Store

### Community 48 - "GatewayCardGrid.tsx"
Cohesion: 0.29
Nodes (10): GatewayCardGrid(), getFlagBadgeClass(), getGatewayIcon(), GatewayTableView(), getFlagBadgeClass(), SortCriteria, computeGatewayFlags(), GatewayFlag (+2 more)

### Community 49 - "admin/page.tsx"
Cohesion: 0.28
Nodes (3): AdminPage(), StoreModulesManager(), SuperAdminConsole()

### Community 50 - "assertSameOriginMutation"
Cohesion: 0.31
Nodes (8): DELETE(), GET(), inviteMemberSchema, PATCH(), patchMemberSchema, POST(), RouteContext, assertSameOriginMutation()

### Community 51 - "advancedAnalytics.ts"
Cohesion: 0.43
Nodes (6): computePeriodComparison(), formatDayOfWeek(), getHeatmapIntensity(), normalizeCities(), normalizeDevices(), SPANISH_DAYS

### Community 52 - "KpiSummaryCards.tsx"
Cohesion: 0.43
Nodes (6): GrowthPill(), KpiSummaryCards(), KpiSummaryCardsProps, OrdersKpiSummary, RawSqlKpiBundle, PeriodComparison

### Community 53 - "StoreGatewayCommissionsCard"
Cohesion: 0.47
Nodes (4): StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions()

### Community 54 - "ChannelExpense"
Cohesion: 0.50
Nodes (4): ExpenseDialogProps, ExpenseFormProps, PRESET_CHANNELS, ChannelExpense

## Knowledge Gaps
- **5 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions`, `Pure Identity Matching and 7-Vector Fraud Auditor`, `InsForge Project Infrastructure (Endtropia-Hub)`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 283 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `createInsForgeServerClient` to `MultichannelPnLSection.tsx`, `AppSidebar.tsx`, `react`, `stores/page.tsx`, `sync-orders/route.ts`, `domain.ts`, `dependencies`, `ingest/orders/route.ts`, `dependencies`, `getStoreMetricsData.ts`, `package.json`, `stores/page.tsx`, `app/page.tsx`, `lucide-react`, `StoreMembersSection.tsx`, `login/page.tsx`, `provision/route.ts`, `postcss.config.mjs`, `[productId]/route.ts`, `next`, `plugin-download/route.ts`, `GatewayAnalyticsSection.tsx`, `requestGuards.ts`, `admin/page.tsx`, `assertSameOriginMutation`, `ChannelExpense`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions` to the rest of the system?**
  _5 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `sqlBundleMappers.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13970588235294118 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `domain.ts` to `MultichannelPnLSection.tsx`, `AppSidebar.tsx`, `react`, `stores/page.tsx`, `dependencies`, `GatewayAnalyticsSection.tsx`, `dependencies`, `package.json`, `stores/page.tsx`, `GatewayCardGrid.tsx`, `lucide-react`, `KpiSummaryCards.tsx`, `admin/page.tsx`, `StoreMembersSection.tsx`, `login/page.tsx`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.05003734129947722 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `MultichannelPnLSection.tsx`, `AppSidebar.tsx`, `stores/page.tsx`, `domain.ts`, `dependencies`, `GatewayAnalyticsSection.tsx`, `dependencies`, `package.json`, `GatewayCardGrid.tsx`, `stores/page.tsx`, `app/page.tsx`, `lucide-react`, `StoreMembersSection.tsx`, `admin/page.tsx`, `ChannelExpense`, `login/page.tsx`, `postcss.config.mjs`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `stores/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08701923076923077 - nodes in this community are weakly interconnected._