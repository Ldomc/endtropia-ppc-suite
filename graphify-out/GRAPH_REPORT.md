# Graph Report - endtropia-hub  (2026-11-21)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 982 nodes · 2709 edges · 47 communities (39 shown, 8 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `29404658`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- lucide-react
- domain.ts
- domain.ts
- getStoreMetricsData.ts
- stores/page.tsx
- 20261118130920_multitenant-core.sql
- cn
- public.upsert_orders_batch
- public.upsert_orders_batch
- formatEur
- dependencies
- 20261118130920_multitenant-core.sql
- ingest/orders/route.ts
- dependencies
- components.json
- package.json
- layout.tsx
- scripts
- @radix-ui/react-separator
- format.ts
- tailwindcss
- next.config.mjs
- next
- PlatformAttributionTable.tsx
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- next.config.mjs
- sync-catalog/route.ts
- public.stores
- plugin-download/route.ts
- StoreModulesManager.tsx
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- requestGuards.ts
- 20261118163539_security-hardening.sql
- @radix-ui/react-separator
- app/page.tsx
- extends
- tailwindcss
- public.get_store_advanced_insights
- public.get_store_kpi_bundle
- next.config.mjs
- @radix-ui/react-dropdown-menu
- react-dom@^19.1.0
- postcss.config.mjs

## God Nodes (most connected - your core abstractions)
1. `lucide-react` - 53 edges
2. `formatEur()` - 51 edges
3. `Button` - 51 edges
4. `react` - 51 edges
5. `cn()` - 50 edges
6. `next` - 48 edges
7. `createInsForgeAdminClient()` - 41 edges
8. `Badge()` - 37 edges
9. `createInsForgeServerClient()` - 34 edges
10. `assertSameOriginMutation()` - 33 edges

## Surprising Connections (you probably didn't know these)
- `AdvancedInsightsSectionProps` --references--> `AdvancedInsightsData`  [EXTRACTED]
  src/components/AdvancedInsightsSection.tsx → src/types/domain.ts
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `public.find_order_forensic_candidates()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118163539_security-hardening.sql → migrations/20261118130920_multitenant-core.sql
- `public.get_store_advanced_insights()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261119114648_accurate-device-insights.sql → migrations/20261118130920_multitenant-core.sql

## Import Cycles
- None detected.

## Communities (47 total, 8 thin omitted)

### Community 0 - "lucide-react"
Cohesion: 0.05
Nodes (59): class-variance-authority, lucide-react, react, signInAction(), ClaimedInvite, MemberWithEmail, dynamic, InvitePage() (+51 more)

### Community 1 - "domain.ts"
Cohesion: 0.06
Nodes (70): GET(), ordersQuerySchema, ExpenseDialogProps, ExpenseFormProps, FraudRadarSectionProps, KpiSummaryCardsProps, MultichannelPnLSectionProps, OrdersDailyCalendar() (+62 more)

### Community 2 - "domain.ts"
Cohesion: 0.06
Nodes (52): AdminPage(), CatalogPage(), CatalogPageProps, LoginPage(), LoginPageProps, OperationsPage(), OperationsPageProps, StoreModulesManager() (+44 more)

### Community 3 - "getStoreMetricsData.ts"
Cohesion: 0.08
Nodes (42): CommissionEditDialog(), CommissionEditDialogProps, DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES (+34 more)

### Community 4 - "stores/page.tsx"
Cohesion: 0.11
Nodes (37): GET(), RouteContext, FraudAndOrdersWorkspace(), FraudRadarSection(), LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload (+29 more)

### Community 5 - "20261118130920_multitenant-core.sql"
Cohesion: 0.11
Nodes (31): zod, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), crmUpdateSchema, PATCH() (+23 more)

### Community 6 - "cn"
Cohesion: 0.11
Nodes (27): Endtropia Hub Scope and Permanent Exclusions, InsForge SSR Auth and Admin Client Architecture, Mandatory Phase Closure Checklist, Ponytail Engineering Standards and 300-Line Limit, Strict Multi-Tenant RLS Security Rules, Mandatory Session Startup Order, WooCommerce Zero-Overhead Rules, Migration 20261118130920_multitenant-core.sql (+19 more)

### Community 7 - "public.upsert_orders_batch"
Cohesion: 0.12
Nodes (3): public.get_store_kpi_bundle(), public.upsert_orders_batch(), public.upsert_orders_batch()

### Community 8 - "public.upsert_orders_batch"
Cohesion: 0.07
Nodes (28): NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_INSFORGE_ANON_KEY, NEXT_PUBLIC_INSFORGE_URL, args, context, dockerfile, build, container_name (+20 more)

### Community 9 - "formatEur"
Cohesion: 0.17
Nodes (22): GatewayBentoOverview(), GatewayBentoOverviewProps, GatewayKpiHeader(), GatewayKpiHeaderProps, GatewayAnalyticsSection(), GatewayAnalyticsSectionProps, GatewayCardGrid(), GatewayCardGridProps (+14 more)

### Community 10 - "dependencies"
Cohesion: 0.10
Nodes (18): CatalogFilterBar(), CatalogFilterBarProps, CatalogSection(), CatalogSectionProps, CatalogTable(), CatalogTableProps, CatalogTableRow(), CatalogFilterParams (+10 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.13
Nodes (21): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+13 more)

### Community 12 - "ingest/orders/route.ts"
Cohesion: 0.17
Nodes (20): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), POST(), RouteContext, syncBodySchema, boundedString() (+12 more)

### Community 13 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, @astryxdesign/core@^0.7.16, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-select@^2.4.1 (+16 more)

### Community 14 - "components.json"
Cohesion: 0.22
Nodes (17): POST(), POST(), signupSchema, acceptSchema, POST(), ROLE_RANK, createStoreSchema, POST() (+9 more)

### Community 15 - "package.json"
Cohesion: 0.12
Nodes (22): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/react@^19.1.0 (+14 more)

### Community 16 - "layout.tsx"
Cohesion: 0.17
Nodes (18): AdvancedInsightsSection(), AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta() (+10 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.17
Nodes (17): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+9 more)

### Community 19 - "format.ts"
Cohesion: 0.18
Nodes (13): AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps, AttributionVisualCards(), AttributionVisualCardsProps, RoleBadge() (+5 more)

### Community 20 - "tailwindcss"
Cohesion: 0.19
Nodes (13): TimingBandsViewProps, TimingPatternViewProps, TimingWeeksViewProps, UnifiedTimingChartProps, TimingInsightParagraphs, TimingInsightTab, NaturalWeekStat, SHORT_DAY_NAMES (+5 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "next"
Cohesion: 0.24
Nodes (11): next, GET(), DELETE(), provisionSchema, GET(), PATCH(), RouteContext, toggleModuleSchema (+3 more)

### Community 23 - "PlatformAttributionTable.tsx"
Cohesion: 0.29
Nodes (11): AttributionCrossFlowMatrix(), AttributionExecutiveCallout(), AttributionExecutiveCalloutProps, PlatformAttributionTable(), AttributionExecutiveReport, classifyAttributionRole(), enrichAttributionRows(), FINANCING_PATTERNS (+3 more)

### Community 24 - "postcss.config.mjs"
Cohesion: 0.24
Nodes (10): @insforge/sdk@1.5.2, @insforge/sdk, AuthFormState, signInSchema, signOutAction(), POST(), getAuthCookieOptions(), isHttpsRequest() (+2 more)

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.21
Nodes (9): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, trg_store_members_updated_at, public.get_store_members_with_email(), public.resolve_user_id_by_email(), public.admin_list_users() (+1 more)

### Community 26 - "next.config.mjs"
Cohesion: 0.24
Nodes (9): PATCH(), POST(), RouteContext, assertSafeExternalUrl(), BLOCKED_HOST_SUFFIXES, isBlockedIp(), isBlockedIpv4(), parseIpv4Octets() (+1 more)

### Community 27 - "sync-catalog/route.ts"
Cohesion: 0.24
Nodes (8): POST(), RouteContext, syncCatalogBodySchema, computeProductContentHash(), HashableProductData, RawWooCatalogItem, sanitizeCatalogItem(), SanitizedProductPayload

### Community 28 - "public.stores"
Cohesion: 0.25
Nodes (9): public.store_integrations, public.stores, trg_store_integrations_updated_at, trg_stores_updated_at, idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_stores(), public.store_invitations (+1 more)

### Community 29 - "plugin-download/route.ts"
Cohesion: 0.36
Nodes (5): GET(), RouteContext, buildConfiguredWooPlugin(), escapePhpSingleQuoted(), WooPluginConfig

### Community 30 - "StoreModulesManager.tsx"
Cohesion: 0.28
Nodes (6): CATEGORY_TITLES, StoreOption, UiModule, MODULE_REGISTRY, ModuleCategory, ModuleDefinition

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 33 - "requestGuards.ts"
Cohesion: 0.39
Nodes (6): GET(), maskSecret(), RouteContext, updateIntegrationSchema, getTrustedAppOrigin(), SAFE_FEED_SECRET_REGEX

### Community 34 - "20261118163539_security-hardening.sql"
Cohesion: 0.33
Nodes (3): public.find_order_forensic_candidates(), public.prevent_last_owner_removal(), trg_store_members_protect_last_owner

### Community 35 - "@radix-ui/react-separator"
Cohesion: 0.20
Nodes (6): @astryxdesign/theme-neutral@^0.7.16, @radix-ui/react-separator@^1.2.0, tailwind-merge@^3.7.0, @astryxdesign/theme-neutral, @radix-ui/react-separator, tailwind-merge

### Community 36 - "app/page.tsx"
Cohesion: 0.53
Nodes (4): HomePage(), HomePageProps, GrowthPill(), KpiSummaryCards()

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

## Knowledge Gaps
- **5 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions`, `Pure Identity Matching and 7-Vector Fraud Auditor`, `InsForge Project Infrastructure (Endtropia-Hub)`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 254 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `lucide-react`, `domain.ts`, `domain.ts`, `getStoreMetricsData.ts`, `stores/page.tsx`, `20261118130920_multitenant-core.sql`, `formatEur`, `dependencies`, `ingest/orders/route.ts`, `dependencies`, `components.json`, `package.json`, `postcss.config.mjs`, `next.config.mjs`, `sync-catalog/route.ts`, `plugin-download/route.ts`, `postcss.config.mjs`, `requestGuards.ts`, `app/page.tsx`?**
  _High betweenness centrality (0.112) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions` to the rest of the system?**
  _5 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `lucide-react` be split into smaller, more focused modules?**
  _Cohesion score 0.051089108910891086 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `domain.ts`, `domain.ts`, `getStoreMetricsData.ts`, `app/page.tsx`, `stores/page.tsx`, `formatEur`, `dependencies`, `dependencies`, `package.json`, `layout.tsx`, `format.ts`, `tailwindcss`, `PlatformAttributionTable.tsx`, `StoreModulesManager.tsx`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `domain.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06153846153846154 - nodes in this community are weakly interconnected._
- **Why does `react` connect `lucide-react` to `domain.ts`, `domain.ts`, `getStoreMetricsData.ts`, `stores/page.tsx`, `formatEur`, `dependencies`, `dependencies`, `package.json`, `layout.tsx`, `format.ts`, `tailwindcss`, `PlatformAttributionTable.tsx`, `StoreModulesManager.tsx`, `postcss.config.mjs`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `domain.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05964912280701754 - nodes in this community are weakly interconnected._