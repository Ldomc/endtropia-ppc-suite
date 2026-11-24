# Graph Report - endtropia-hub  (2026-11-24)

## Corpus Check
- 224 files · ~938,702 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 1311 nodes · 3426 edges · 95 communities (60 shown, 35 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `613b49cd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- MultichannelPnLSection.tsx
- format.ts
- cn
- SidebarPeriodSelector.tsx
- fraudRadar.ts
- stores/page.tsx
- cn
- public.upsert_orders_batch
- public.upsert_orders_batch
- formatEur
- dependencies
- 20261118130920_multitenant-core.sql
- ingest/orders/route.ts
- dependencies
- PlatformAttributionTable.tsx
- package.json
- react
- scripts
- @radix-ui/react-separator
- syncExecutor.ts
- Badge
- next.config.mjs
- properties
- StoreMembersSection.tsx
- app/page.tsx
- 20261118193320_custom-gateway-commissions.sql
- getStoreMetricsData.ts
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- next
- provision/route.ts
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- mirakl/types.ts
- public.store_members
- AttributionVisualCards.tsx
- lucide-react
- extends
- plugin-download/route.ts
- StoreModulesManager.tsx
- public.get_store_advanced_insights
- next.config.mjs
- csvBuilder.ts
- postcss.config.mjs
- sync-catalog/route.ts
- lucide-react
- properties
- type
- requireStoreRole
- AppSidebar.tsx
- utils.ts
- login/page.tsx
- OrdersTableRow.tsx
- server.ts
- StoreMembersSection
- urlSafety.ts
- eanWaterfall.ts
- schema.json
- condition
- conditionType
- separator.tsx
- fulfillmentType
- StoreIntegrationCard
- colour
- delivery
- imageUrls
- deposit
- disposalFee
- download
- gender
- kbas
- merchantId
- merchantName
- packagingUnit
- replica
- size
- sku
- oens
- twoManHandlingFee
- branchId
- brand
- SyncSummary
- eec
- freeReturnDays
- material
- url
- used
- voucherCode

## God Nodes (most connected - your core abstractions)
1. `lucide-react` - 66 edges
2. `react` - 62 edges
3. `next` - 61 edges
4. `createInsForgeAdminClient()` - 55 edges
5. `Button` - 53 edges
6. `formatEur()` - 51 edges
7. `cn()` - 50 edges
8. `Badge()` - 43 edges
9. `createInsForgeServerClient()` - 43 edges
10. `requireStoreRole()` - 38 edges

## Surprising Connections (you probably didn't know these)
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `public.find_order_forensic_candidates()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118163539_security-hardening.sql → migrations/20261118130920_multitenant-core.sql
- `public.get_store_advanced_insights()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261119103713_store-insights-daily-calendar.sql → migrations/20261118130920_multitenant-core.sql
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts
- `Separator` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/separator.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (95 total, 35 thin omitted)

### Community 0 - "MultichannelPnLSection.tsx"
Cohesion: 0.21
Nodes (9): ExpenseDialog(), ExpenseDialogProps, ExpenseForm(), ExpenseFormProps, PRESET_CHANNELS, MultichannelPnLSection(), MultichannelPnLSectionProps, MultichannelPnLSummary (+1 more)

### Community 1 - "format.ts"
Cohesion: 0.13
Nodes (24): GatewayBentoOverview(), GatewayBentoOverviewProps, GatewayKpiHeader(), GatewayKpiHeaderProps, GatewayAnalyticsSection(), GatewayAnalyticsSectionProps, GatewayCardGrid(), GatewayCardGridProps (+16 more)

### Community 2 - "cn"
Cohesion: 0.16
Nodes (21): Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, DropdownMenuSubContent, DropdownMenuSubTrigger (+13 more)

### Community 3 - "SidebarPeriodSelector.tsx"
Cohesion: 0.07
Nodes (64): GET(), ordersQuerySchema, ProductDetailDialog(), AttributesTab(), DescriptionTab(), GeneralTab(), CommissionEditDialog(), CommissionEditDialogProps (+56 more)

### Community 4 - "fraudRadar.ts"
Cohesion: 0.14
Nodes (33): GET(), RouteContext, OrderCommercialTabProps, ForensicPayload, OrderForensicDialogProps, TabId, getGatewayLabel(), getStatusBadgeStyle() (+25 more)

### Community 5 - "stores/page.tsx"
Cohesion: 0.20
Nodes (10): StoresPage(), StoresPageProps, StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions(), SyncOrdersButton(), WebhookHealthBadge() (+2 more)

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
Cohesion: 0.15
Nodes (27): OrdersDailyCalendar(), OrdersDailyCalendarProps, SHORT_DAYS, OrdersHeatmapSection(), OrdersHeatmapSectionProps, TimingBandsView(), TimingBandsViewProps, TimingPatternView() (+19 more)

### Community 10 - "dependencies"
Cohesion: 0.09
Nodes (22): CatalogFilterBar(), CatalogFilterBarProps, CatalogMobileCard(), CatalogMobileCardProps, CatalogSection(), CatalogSectionProps, CatalogTable(), CatalogTableProps (+14 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.11
Nodes (24): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+16 more)

### Community 12 - "ingest/orders/route.ts"
Cohesion: 0.19
Nodes (17): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), boundedString(), buildOrderUpsertRow(), cleanSpanishPhone(), emptyToNull() (+9 more)

### Community 13 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-dropdown-menu@^2.2.1 (+16 more)

### Community 14 - "PlatformAttributionTable.tsx"
Cohesion: 0.18
Nodes (18): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailedTable(), AttributionExecutiveCallout(), AttributionExecutiveCalloutProps, PlatformAttributionTable(), PlatformAttributionTableProps, usePersistentState() (+10 more)

### Community 15 - "package.json"
Cohesion: 0.10
Nodes (25): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, tailwindcss@3.4.17, @types/node@^22.15.0 (+17 more)

### Community 16 - "react"
Cohesion: 0.16
Nodes (13): react, AcceptInviteFormProps, initialState, LoginFormProps, NewStoreDialog(), handleSubmit(), IntegrationSummary, StoreIntegrationCardProps (+5 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.12
Nodes (20): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+12 more)

### Community 19 - "syncExecutor.ts"
Cohesion: 0.20
Nodes (12): GET(), handleSyncCron(), POST(), safeEqual(), verifyCronSecret(), MiraklMmpClient, AdminClient, executePcComponentesSync() (+4 more)

### Community 20 - "Badge"
Cohesion: 0.19
Nodes (11): class-variance-authority, dynamic, InvitePage(), InvitePageProps, dynamic, SignupPage(), AcceptInviteForm(), PublicSignupForm() (+3 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.10
Nodes (21): type, type, type, type, type, type, type, type (+13 more)

### Community 23 - "StoreMembersSection.tsx"
Cohesion: 0.16
Nodes (12): ClaimedInvite, MemberWithEmail, AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow, AdminUserRow, MemberItem, PendingInvite (+4 more)

### Community 24 - "app/page.tsx"
Cohesion: 0.24
Nodes (13): AdminPage(), CatalogPage(), CatalogPageProps, MarketplacesPage(), MarketplacesPageProps, OperationsPage(), OperationsPageProps, HomePage() (+5 more)

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.24
Nodes (8): public.get_store_members_with_email(), public.resolve_user_id_by_email(), idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_users(), public.platform_admins, public.store_invitations, trg_store_invitations_immutable_store_id

### Community 26 - "getStoreMetricsData.ts"
Cohesion: 0.08
Nodes (47): CityDistributionSectionProps, DeviceAnalyticsSectionProps, GrowthPill(), KpiSummaryCards(), KpiSummaryCardsProps, computePeriodComparison(), formatDayOfWeek(), getHeatmapIntensity() (+39 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "next"
Cohesion: 0.16
Nodes (19): DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), POST(), PATCH(), commissionItemSchema (+11 more)

### Community 30 - "provision/route.ts"
Cohesion: 0.20
Nodes (19): zod, DELETE(), POST(), provisionSchema, POST(), signupSchema, acceptSchema, ROLE_RANK (+11 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 33 - "mirakl/types.ts"
Cohesion: 0.14
Nodes (16): MiraklClientOptions, MiraklImportStatusResponse, MiraklUploadResponse, calculateOfferPrice(), CalculatePriceParams, categoryMarginRuleSchema, MarketplaceConfigInput, MiraklEnvironment (+8 more)

### Community 34 - "public.store_members"
Cohesion: 0.16
Nodes (11): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, public.admin_list_stores() (+3 more)

### Community 35 - "AttributionVisualCards.tsx"
Cohesion: 0.29
Nodes (8): AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTableProps, AttributionVisualCards(), AttributionVisualCardsProps, RoleBadge(), EnrichedAttributionRow, PlatformDetailItem

### Community 36 - "lucide-react"
Cohesion: 0.16
Nodes (11): lucide-react, AdvancedInsightsSection(), AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), DeviceAnalyticsSection(), getDeviceMeta(), NavTabsProps (+3 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "plugin-download/route.ts"
Cohesion: 0.17
Nodes (12): GET(), maskSecret(), RouteContext, updateIntegrationSchema, GET(), RouteContext, getTrustedAppOrigin(), SAFE_FEED_SECRET_REGEX (+4 more)

### Community 39 - "StoreModulesManager.tsx"
Cohesion: 0.20
Nodes (7): CATEGORY_TITLES, StoreModulesManager(), StoreOption, UiModule, MODULE_REGISTRY, ModuleCategory, ModuleDefinition

### Community 42 - "csvBuilder.ts"
Cohesion: 0.19
Nodes (18): addNodeIdentifiers(), buildCategoryHierarchyIndex(), CategoryHierarchyIndex, getProductCategoryLayers(), StoreCategoryNode, BuildMiraklCsvParams, buildMiraklOfferCsv(), ChannelOverrideItem (+10 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.12
Nodes (19): extractSecret(), POST(), safeEqual(), PATCH(), RouteContext, updateProductSchema, POST(), RouteContext (+11 more)

### Community 48 - "lucide-react"
Cohesion: 0.16
Nodes (18): CategoryCommissionsCard(), CategoryFilterCard(), ConditionMapperCard(), MarketplaceSection(), PcComponentesConfigCard(), PricingMarginCard(), SyncStatusCard(), CategoryCommissionsCardProps (+10 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.12
Nodes (16): items, type, items, type, items, type, items, type (+8 more)

### Community 51 - "requireStoreRole"
Cohesion: 0.10
Nodes (24): GET(), RouteContext, GET(), OFFICIAL_MIRAKL_STATES, RouteContext, GET(), RouteContext, GET() (+16 more)

### Community 52 - "AppSidebar.tsx"
Cohesion: 0.18
Nodes (16): AppShellProps, AppSidebar(), AppSidebarProps, buildNavGroups(), NavGroup, NavItem, StoreSwitcher(), StoreSwitcherProps (+8 more)

### Community 53 - "utils.ts"
Cohesion: 0.13
Nodes (12): clsx@^2.1.1, @radix-ui/react-tabs@^1.2.1, @radix-ui/react-tooltip@^1.4.1, tailwind-merge@^3.7.0, clsx, @radix-ui/react-tabs, @radix-ui/react-tooltip, tailwind-merge (+4 more)

### Community 54 - "login/page.tsx"
Cohesion: 0.16
Nodes (15): @insforge/sdk@1.5.2, @insforge/sdk, AuthFormState, signInAction(), signInSchema, signOutAction(), POST(), LoginPage() (+7 more)

### Community 55 - "OrdersTableRow.tsx"
Cohesion: 0.20
Nodes (17): FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, OrderForensicDialog(), OrdersTableRow(), OrdersTableRowProps, OrdersTableSection() (+9 more)

### Community 56 - "server.ts"
Cohesion: 0.19
Nodes (12): next, GET(), GET(), PATCH(), RouteContext, toggleModuleSchema, crmUpdateSchema, RouteContext (+4 more)

### Community 61 - "urlSafety.ts"
Cohesion: 0.20
Nodes (11): PATCH(), POST(), RouteContext, syncBodySchema, POST(), assertSafeExternalUrl(), BLOCKED_HOST_SUFFIXES, isBlockedIp() (+3 more)

### Community 62 - "eanWaterfall.ts"
Cohesion: 0.43
Nodes (6): EAN_BARCODE_REGEX, EanResolutionResult, isValidBarcode(), ResolveEanParams, resolveOfferEan(), sanitizeBarcode()

### Community 64 - "condition"
Cohesion: 0.67
Nodes (3): enum, type, condition

### Community 65 - "conditionType"
Cohesion: 0.67
Nodes (3): enum, type, conditionType

### Community 66 - "separator.tsx"
Cohesion: 0.50
Nodes (3): @radix-ui/react-separator@^1.2.0, @radix-ui/react-separator, Separator

### Community 67 - "fulfillmentType"
Cohesion: 0.67
Nodes (3): enum, type, fulfillmentType

### Community 71 - "imageUrls"
Cohesion: 0.67
Nodes (3): items, type, imageUrls

### Community 76 - "kbas"
Cohesion: 0.67
Nodes (3): items, type, kbas

### Community 83 - "oens"
Cohesion: 0.67
Nodes (3): items, type, oens

### Community 88 - "SyncSummary"
Cohesion: 0.67
Nodes (3): BuildMiraklCsvResult, SyncExecutionResult, SyncSummary

## Knowledge Gaps
- **7 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `RFC-4180`, `Endtropia Hub Scope and Permanent Exclusions` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 370 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **35 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `server.ts` to `MultichannelPnLSection.tsx`, `format.ts`, `SidebarPeriodSelector.tsx`, `fraudRadar.ts`, `stores/page.tsx`, `dependencies`, `ingest/orders/route.ts`, `dependencies`, `package.json`, `react`, `syncExecutor.ts`, `Badge`, `app/page.tsx`, `next`, `provision/route.ts`, `postcss.config.mjs`, `lucide-react`, `plugin-download/route.ts`, `sync-catalog/route.ts`, `requireStoreRole`, `AppSidebar.tsx`, `login/page.tsx`, `OrdersTableRow.tsx`, `urlSafety.ts`?**
  _High betweenness centrality (0.120) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `RFC-4180` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `format.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1265597147950089 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `MultichannelPnLSection.tsx`, `format.ts`, `cn`, `SidebarPeriodSelector.tsx`, `fraudRadar.ts`, `stores/page.tsx`, `formatEur`, `dependencies`, `dependencies`, `PlatformAttributionTable.tsx`, `package.json`, `react`, `Badge`, `StoreMembersSection.tsx`, `app/page.tsx`, `getStoreMetricsData.ts`, `AttributionVisualCards.tsx`, `StoreModulesManager.tsx`, `lucide-react`, `AppSidebar.tsx`, `login/page.tsx`, `OrdersTableRow.tsx`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `SidebarPeriodSelector.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06540447504302926 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `MultichannelPnLSection.tsx`, `format.ts`, `cn`, `SidebarPeriodSelector.tsx`, `fraudRadar.ts`, `formatEur`, `dependencies`, `dependencies`, `PlatformAttributionTable.tsx`, `package.json`, `Badge`, `StoreMembersSection.tsx`, `app/page.tsx`, `postcss.config.mjs`, `AttributionVisualCards.tsx`, `lucide-react`, `StoreModulesManager.tsx`, `lucide-react`, `AppSidebar.tsx`, `utils.ts`, `OrdersTableRow.tsx`, `separator.tsx`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `fraudRadar.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1378048780487805 - nodes in this community are weakly interconnected._