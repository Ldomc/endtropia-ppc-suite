# Graph Report - endtropia-hub  (2026-11-21)

## Corpus Check
- 180 files · ~903,543 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .example 1, .css 1)

## Summary
- 998 nodes · 2744 edges · 42 communities (31 shown, 11 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e678319c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Button
- domain.ts
- domain.ts
- getStoreMetricsData.ts
- stores/page.tsx
- next
- cn
- public.upsert_orders_batch
- public.upsert_orders_batch
- domain.ts
- dependencies
- 20261118130920_multitenant-core.sql
- ingest/orders/route.ts
- dependencies
- Input
- package.json
- stores/page.tsx
- scripts
- @radix-ui/react-separator
- PlatformAttributionTable.tsx
- lucide-react
- next.config.mjs
- admin/page.tsx
- StoreMembersSection.tsx
- login/page.tsx
- 20261118193320_custom-gateway-commissions.sql
- @radix-ui/react-select
- @radix-ui/react-dialog
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- public.store_members
- @radix-ui/react-separator
- public.get_store_advanced_insights
- extends
- public.get_store_advanced_insights
- public.get_store_kpi_bundle
- next.config.mjs
- @radix-ui/react-dropdown-menu
- postcss.config.mjs

## God Nodes (most connected - your core abstractions)
1. `lucide-react` - 55 edges
2. `react` - 53 edges
3. `formatEur()` - 51 edges
4. `Button` - 51 edges
5. `cn()` - 50 edges
6. `next` - 50 edges
7. `createInsForgeAdminClient()` - 41 edges
8. `Badge()` - 37 edges
9. `createInsForgeServerClient()` - 34 edges
10. `assertSameOriginMutation()` - 33 edges

## Surprising Connections (you probably didn't know these)
- `ExpenseDialogProps` --references--> `ChannelExpense`  [EXTRACTED]
  src/components/ExpenseDialog.tsx → src/types/domain.ts
- `ExpenseFormProps` --references--> `ChannelExpense`  [EXTRACTED]
  src/components/expenses/ExpenseForm.tsx → src/types/domain.ts
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts
- `POST()` --indirect_call--> `sanitizeCatalogItem()`  [INFERRED]
  src/app/api/stores/[id]/sync-catalog/route.ts → src/lib/catalog/productMappers.ts
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql

## Import Cycles
- None detected.

## Communities (42 total, 11 thin omitted)

### Community 0 - "Button"
Cohesion: 0.13
Nodes (21): AdvancedInsightsSection(), AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), ExpenseDialog(), ExpenseDialogProps, ExpenseForm(), ExpenseFormProps (+13 more)

### Community 1 - "domain.ts"
Cohesion: 0.05
Nodes (76): GET(), ordersQuerySchema, CatalogPage(), CatalogPageProps, OperationsPage(), OperationsPageProps, HomePage(), HomePageProps (+68 more)

### Community 2 - "domain.ts"
Cohesion: 0.08
Nodes (40): AppShellProps, AppSidebar(), AppSidebarProps, StoreSwitcher(), StoreSwitcherProps, ThemeToggle(), Card, CardContent (+32 more)

### Community 3 - "getStoreMetricsData.ts"
Cohesion: 0.08
Nodes (42): CommissionEditDialog(), CommissionEditDialogProps, DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES (+34 more)

### Community 4 - "stores/page.tsx"
Cohesion: 0.09
Nodes (47): GET(), RouteContext, FraudAndOrdersWorkspace(), FraudRadarSection(), FraudRadarSectionProps, LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps (+39 more)

### Community 5 - "next"
Cohesion: 0.05
Nodes (86): next, zod, GET(), DELETE(), POST(), provisionSchema, GET(), PATCH() (+78 more)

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
Nodes (52): CityDistributionSectionProps, DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta(), GatewayBentoOverview(), GatewayBentoOverviewProps, GatewayKpiHeader(), GatewayKpiHeaderProps (+44 more)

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

### Community 14 - "Input"
Cohesion: 0.18
Nodes (9): dynamic, SignupPage(), NewStoreDialog(), handleSubmit(), PublicSignupForm(), IntegrationSummary, StoreIntegrationCardProps, Input (+1 more)

### Community 15 - "package.json"
Cohesion: 0.10
Nodes (25): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, tailwindcss@3.4.17, @types/node@^22.15.0 (+17 more)

### Community 16 - "stores/page.tsx"
Cohesion: 0.11
Nodes (13): StoresPage(), StoresPageProps, StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions(), StoreIntegrationCard(), StoreMembersSection() (+5 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.15
Nodes (18): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+10 more)

### Community 19 - "PlatformAttributionTable.tsx"
Cohesion: 0.17
Nodes (16): lucide-react, react, AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout() (+8 more)

### Community 20 - "lucide-react"
Cohesion: 0.24
Nodes (9): dynamic, InvitePage(), InvitePageProps, AcceptInviteForm(), AcceptInviteFormProps, StatusFilter, Badge(), BadgeProps (+1 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "admin/page.tsx"
Cohesion: 0.19
Nodes (8): AdminPage(), CATEGORY_TITLES, StoreModulesManager(), StoreOption, UiModule, MODULE_REGISTRY, ModuleCategory, ModuleDefinition

### Community 23 - "StoreMembersSection.tsx"
Cohesion: 0.16
Nodes (12): ClaimedInvite, MemberWithEmail, AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow, AdminUserRow, MemberItem, PendingInvite (+4 more)

### Community 24 - "login/page.tsx"
Cohesion: 0.16
Nodes (17): @insforge/sdk@1.5.2, @insforge/sdk, AuthFormState, signInAction(), signInSchema, signOutAction(), POST(), LoginPage() (+9 more)

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.24
Nodes (8): public.get_store_members_with_email(), public.resolve_user_id_by_email(), idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_users(), public.platform_admins, public.store_invitations, trg_store_invitations_immutable_store_id

### Community 26 - "@radix-ui/react-select"
Cohesion: 0.20
Nodes (6): @astryxdesign/core@^0.7.16, @radix-ui/react-select@^2.4.1, @radix-ui/react-tabs@^1.2.1, @astryxdesign/core, @radix-ui/react-select, @radix-ui/react-tabs

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 34 - "public.store_members"
Cohesion: 0.16
Nodes (11): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, public.admin_list_stores() (+3 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

## Knowledge Gaps
- **5 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions`, `Pure Identity Matching and 7-Vector Fraud Auditor`, `InsForge Project Infrastructure (Endtropia-Hub)`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 262 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `Button`, `domain.ts`, `domain.ts`, `getStoreMetricsData.ts`, `stores/page.tsx`, `domain.ts`, `dependencies`, `ingest/orders/route.ts`, `dependencies`, `Input`, `package.json`, `stores/page.tsx`, `PlatformAttributionTable.tsx`, `lucide-react`, `admin/page.tsx`, `login/page.tsx`, `postcss.config.mjs`?**
  _High betweenness centrality (0.117) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions` to the rest of the system?**
  _5 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Button` be split into smaller, more focused modules?**
  _Cohesion score 0.13306451612903225 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `PlatformAttributionTable.tsx` to `Button`, `domain.ts`, `domain.ts`, `getStoreMetricsData.ts`, `stores/page.tsx`, `domain.ts`, `dependencies`, `dependencies`, `Input`, `package.json`, `stores/page.tsx`, `lucide-react`, `admin/page.tsx`, `StoreMembersSection.tsx`, `login/page.tsx`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `domain.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.052028732284993204 - nodes in this community are weakly interconnected._
- **Why does `react` connect `PlatformAttributionTable.tsx` to `Button`, `domain.ts`, `getStoreMetricsData.ts`, `stores/page.tsx`, `domain.ts`, `dependencies`, `dependencies`, `Input`, `package.json`, `stores/page.tsx`, `lucide-react`, `admin/page.tsx`, `StoreMembersSection.tsx`, `login/page.tsx`, `postcss.config.mjs`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `domain.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08395989974937343 - nodes in this community are weakly interconnected._