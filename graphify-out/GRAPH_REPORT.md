# Graph Report - endtropia-hub  (2026-11-24)

## Corpus Check
- 217 files · ~933,506 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 1273 nodes · 3319 edges · 85 communities (54 shown, 31 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `75bc22bf`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- react
- getStoreMetricsData.ts
- cn
- SidebarPeriodSelector.tsx
- stores/page.tsx
- assertSafeExternalUrl
- cn
- public.upsert_orders_batch
- public.upsert_orders_batch
- domain.ts
- dependencies
- 20261118130920_multitenant-core.sql
- ingest/orders/route.ts
- dependencies
- PlatformAttributionTable.tsx
- package.json
- stores/page.tsx
- scripts
- @radix-ui/react-separator
- sync/route.ts
- Badge
- next.config.mjs
- properties
- StoreMembersSection.tsx
- app/page.tsx
- 20261118193320_custom-gateway-commissions.sql
- sqlBundleMappers.ts
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- createInsForgeServerClient
- provision/route.ts
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- mirakl/types.ts
- public.store_members
- AttributionVisualCards.tsx
- advancedAnalytics.ts
- extends
- plugin-download/route.ts
- idx_orders_custom_fields_gin
- public.get_store_advanced_insights
- next.config.mjs
- orderMetrics.ts
- postcss.config.mjs
- StoreModulesManager.tsx
- lucide-react
- properties
- type
- assertSameOriginMutation
- ChannelExpense
- @radix-ui/react-separator
- login/page.tsx
- OrdersTableRow.tsx
- tailwindcss
- @radix-ui/react-dropdown-menu
- react-dom@^19.1.0
- StoreGatewayCommissionsCard
- schema.json
- condition
- conditionType
- eans
- fulfillmentType
- colour
- delivery
- deliveryComment
- deposit
- disposalFee
- download
- gender
- maxOrderProcessingTime
- merchantId
- merchantName
- packagingUnit
- replica
- size
- sku
- title
- twoManHandlingFee

## God Nodes (most connected - your core abstractions)
1. `lucide-react` - 65 edges
2. `react` - 61 edges
3. `next` - 60 edges
4. `Button` - 53 edges
5. `createInsForgeAdminClient()` - 52 edges
6. `formatEur()` - 51 edges
7. `cn()` - 50 edges
8. `createInsForgeServerClient()` - 47 edges
9. `Badge()` - 43 edges
10. `requireStoreRole()` - 38 edges

## Surprising Connections (you probably didn't know these)
- `BuildMiraklCsvResult` --references--> `SyncSummary`  [EXTRACTED]
  src/lib/marketplaces/mirakl/csvBuilder.ts → src/lib/marketplaces/mirakl/types.ts
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts
- `GET()` --calls--> `createInsForgeServerClient()`  [EXTRACTED]
  src/app/api/expenses/route.ts → src/lib/insforge/server.ts
- `POST()` --indirect_call--> `sanitizeCatalogItem()`  [INFERRED]
  src/app/api/stores/[id]/sync-catalog/route.ts → src/lib/catalog/productMappers.ts
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql

## Import Cycles
- None detected.

## Communities (85 total, 31 thin omitted)

### Community 0 - "react"
Cohesion: 0.13
Nodes (20): react, AdvancedInsightsSection(), AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), ExpenseDialog(), ExpenseForm(), PRESET_CHANNELS (+12 more)

### Community 1 - "getStoreMetricsData.ts"
Cohesion: 0.19
Nodes (17): GET(), ordersQuerySchema, OperationsPage(), OperationsPageProps, filterExpensesByPeriod(), filterOrdersByPeriod(), getPeriodBounds(), getPreviousPeriodBounds() (+9 more)

### Community 2 - "cn"
Cohesion: 0.10
Nodes (31): StoreSwitcher(), Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, DropdownMenuContent (+23 more)

### Community 3 - "SidebarPeriodSelector.tsx"
Cohesion: 0.08
Nodes (49): CommissionEditDialog(), CommissionEditDialogProps, DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES (+41 more)

### Community 4 - "stores/page.tsx"
Cohesion: 0.11
Nodes (39): GET(), RouteContext, LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload, OrderForensicDialogProps, TabId (+31 more)

### Community 5 - "assertSafeExternalUrl"
Cohesion: 0.20
Nodes (11): POST(), RouteContext, syncCatalogBodySchema, POST(), RouteContext, assertSafeExternalUrl(), BLOCKED_HOST_SUFFIXES, isBlockedIp() (+3 more)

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
Cohesion: 0.07
Nodes (57): CityDistributionSectionProps, DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta(), GatewayBentoOverview(), GatewayBentoOverviewProps, GatewayKpiHeader(), GatewayKpiHeaderProps (+49 more)

### Community 10 - "dependencies"
Cohesion: 0.10
Nodes (25): CatalogFilterBar(), CatalogFilterBarProps, CatalogMobileCard(), CatalogMobileCardProps, CatalogSectionProps, CatalogTable(), CatalogTableProps, CatalogTableRow() (+17 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.12
Nodes (23): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+15 more)

### Community 12 - "ingest/orders/route.ts"
Cohesion: 0.19
Nodes (18): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), POST(), RouteContext, syncBodySchema, boundedString() (+10 more)

### Community 13 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, @astryxdesign/core@^0.7.16, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-select@^2.4.1 (+16 more)

### Community 14 - "PlatformAttributionTable.tsx"
Cohesion: 0.20
Nodes (16): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailedTable(), AttributionExecutiveCallout(), AttributionExecutiveCalloutProps, OrderForensicDialog(), PlatformAttributionTable(), PlatformAttributionTableProps (+8 more)

### Community 15 - "package.json"
Cohesion: 0.12
Nodes (22): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/react@^19.1.0 (+14 more)

### Community 16 - "stores/page.tsx"
Cohesion: 0.12
Nodes (8): StoresPageProps, StoreIntegrationCard(), StoreMembersSection(), SyncOrdersButton(), SyncOrdersButtonProps, WebhookHealthBadge(), WebhookHealthBadgeProps, formatTimeAgo()

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.13
Nodes (19): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+11 more)

### Community 19 - "sync/route.ts"
Cohesion: 0.16
Nodes (12): GET(), GET(), RouteContext, POST(), RouteContext, RFC-4180, MiraklClientOptions, MiraklImportStatusResponse (+4 more)

### Community 20 - "Badge"
Cohesion: 0.18
Nodes (12): class-variance-authority, dynamic, InvitePage(), InvitePageProps, dynamic, SignupPage(), AcceptInviteForm(), AcceptInviteFormProps (+4 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "StoreMembersSection.tsx"
Cohesion: 0.16
Nodes (12): ClaimedInvite, MemberWithEmail, AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow, AdminUserRow, MemberItem, PendingInvite (+4 more)

### Community 24 - "app/page.tsx"
Cohesion: 0.12
Nodes (25): AdminPage(), CatalogPage(), CatalogPageProps, MarketplacesPage(), MarketplacesPageProps, HomePage(), HomePageProps, StoresPage() (+17 more)

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.24
Nodes (8): public.get_store_members_with_email(), public.resolve_user_id_by_email(), idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_users(), public.platform_admins, public.store_invitations, trg_store_invitations_immutable_store_id

### Community 26 - "sqlBundleMappers.ts"
Cohesion: 0.20
Nodes (15): ChannelBillingModel, CommissionRule, DEFAULT_GATEWAY_COMMISSIONS, estimateGatewayFee(), MarketplaceChannelConfig, normalizeChannelSlug(), resolveGatewayKey(), computePnLFromAggregates() (+7 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "createInsForgeServerClient"
Cohesion: 0.14
Nodes (25): next, GET(), RouteContext, commissionItemSchema, GET(), PUT(), RouteContext, updateCommissionsSchema (+17 more)

### Community 30 - "provision/route.ts"
Cohesion: 0.15
Nodes (26): GET(), DELETE(), POST(), provisionSchema, GET(), PATCH(), RouteContext, toggleModuleSchema (+18 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 33 - "mirakl/types.ts"
Cohesion: 0.06
Nodes (42): extractSecret(), POST(), safeEqual(), computeProductContentHash(), HashableProductData, RawWooCatalogItem, sanitizeCatalogItem(), SanitizedProductPayload (+34 more)

### Community 34 - "public.store_members"
Cohesion: 0.16
Nodes (11): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, public.admin_list_stores() (+3 more)

### Community 35 - "AttributionVisualCards.tsx"
Cohesion: 0.22
Nodes (10): AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTableProps, AttributionVisualCards(), AttributionVisualCardsProps, RoleBadge(), AttributionRole, EnrichedAttributionRow (+2 more)

### Community 36 - "advancedAnalytics.ts"
Cohesion: 0.22
Nodes (12): GrowthPill(), KpiSummaryCards(), KpiSummaryCardsProps, computePeriodComparison(), formatDayOfWeek(), getHeatmapIntensity(), normalizeCities(), normalizeDevices() (+4 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "plugin-download/route.ts"
Cohesion: 0.25
Nodes (7): GET(), RouteContext, getTrustedAppOrigin(), getWooConnectorTemplate(), buildConfiguredWooPlugin(), escapePhpSingleQuoted(), WooPluginConfig

### Community 42 - "orderMetrics.ts"
Cohesion: 0.47
Nodes (7): DEFAULT_MARKETPLACE_CHANNELS, computeGatewayMetrics(), computeMultichannelPnL(), computeOrdersKpis(), computePlatformAttribution(), r1(), r2()

### Community 47 - "StoreModulesManager.tsx"
Cohesion: 0.28
Nodes (6): CATEGORY_TITLES, StoreOption, UiModule, MODULE_REGISTRY, ModuleCategory, ModuleDefinition

### Community 48 - "lucide-react"
Cohesion: 0.16
Nodes (18): lucide-react, CategoryFilterCard(), ConditionMapperCard(), MarketplaceSection(), PcComponentesConfigCard(), PricingMarginCard(), SyncStatusCard(), CategoryFilterCardProps (+10 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "assertSameOriginMutation"
Cohesion: 0.10
Nodes (25): zod, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), acceptSchema, ROLE_RANK (+17 more)

### Community 52 - "ChannelExpense"
Cohesion: 0.40
Nodes (6): ExpenseDialogProps, ExpenseFormProps, MultichannelPnLSectionProps, MultichannelPnLSummary, StoreDashboardData, ChannelExpense

### Community 53 - "@radix-ui/react-separator"
Cohesion: 0.20
Nodes (6): @astryxdesign/theme-neutral@^0.7.16, @radix-ui/react-separator@^1.2.0, tailwind-merge@^3.7.0, @astryxdesign/theme-neutral, @radix-ui/react-separator, tailwind-merge

### Community 54 - "login/page.tsx"
Cohesion: 0.15
Nodes (17): @insforge/sdk@1.5.2, @insforge/sdk, AuthFormState, signInAction(), signInSchema, signOutAction(), POST(), LoginPage() (+9 more)

### Community 55 - "OrdersTableRow.tsx"
Cohesion: 0.31
Nodes (9): FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, OrdersTableRow(), OrdersTableRowProps, OrdersTableSection(), StatusFilter (+1 more)

### Community 56 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

### Community 62 - "StoreGatewayCommissionsCard"
Cohesion: 0.47
Nodes (4): StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions()

### Community 64 - "condition"
Cohesion: 0.67
Nodes (3): enum, type, condition

### Community 65 - "conditionType"
Cohesion: 0.67
Nodes (3): enum, type, conditionType

### Community 66 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 67 - "fulfillmentType"
Cohesion: 0.67
Nodes (3): enum, type, fulfillmentType

## Knowledge Gaps
- **7 isolated node(s):** `RFC-4180`, `RFC-4180`, `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 366 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `createInsForgeServerClient` to `react`, `getStoreMetricsData.ts`, `cn`, `SidebarPeriodSelector.tsx`, `stores/page.tsx`, `assertSafeExternalUrl`, `domain.ts`, `dependencies`, `ingest/orders/route.ts`, `dependencies`, `package.json`, `stores/page.tsx`, `sync/route.ts`, `Badge`, `app/page.tsx`, `provision/route.ts`, `postcss.config.mjs`, `mirakl/types.ts`, `plugin-download/route.ts`, `lucide-react`, `assertSameOriginMutation`, `login/page.tsx`, `OrdersTableRow.tsx`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180`, `next/core-web-vitals` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.12698412698412698 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `react`, `cn`, `AttributionVisualCards.tsx`, `SidebarPeriodSelector.tsx`, `advancedAnalytics.ts`, `stores/page.tsx`, `domain.ts`, `dependencies`, `dependencies`, `PlatformAttributionTable.tsx`, `package.json`, `stores/page.tsx`, `StoreModulesManager.tsx`, `Badge`, `OrdersTableRow.tsx`, `login/page.tsx`, `StoreMembersSection.tsx`, `app/page.tsx`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.09830866807610994 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `cn`, `AttributionVisualCards.tsx`, `SidebarPeriodSelector.tsx`, `stores/page.tsx`, `domain.ts`, `dependencies`, `dependencies`, `PlatformAttributionTable.tsx`, `StoreModulesManager.tsx`, `package.json`, `lucide-react`, `stores/page.tsx`, `Badge`, `StoreMembersSection.tsx`, `login/page.tsx`, `OrdersTableRow.tsx`, `app/page.tsx`, `postcss.config.mjs`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `SidebarPeriodSelector.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08038075092543628 - nodes in this community are weakly interconnected._