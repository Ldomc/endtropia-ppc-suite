# Graph Report - endtropia-hub  (2026-11-27)

## Corpus Check
- 358 files · ~1,017,191 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 2091 nodes · 5920 edges · 113 communities (80 shown, 33 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7057e5b9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- catalogFeeds/feedBuilder.ts
- backmarket/types.ts
- idealo/types.ts
- OrdersHeatmapSection.tsx
- orderNormalizer.ts
- cn
- public.upsert_orders_batch
- public.upsert_orders_batch
- formatEur
- productOverrides.ts
- 20261118130920_multitenant-core.sql
- ingest/orders/route.ts
- dependencies
- stores/page.tsx
- package.json
- Button
- scripts
- @radix-ui/react-separator
- MiraklChannelWorkspace.tsx
- lucide-react
- next.config.mjs
- properties
- CatalogFeedWorkspace.tsx
- process-orders/route.ts
- requireStoreRole
- orderAdapter.ts
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- getMiraklChannel
- provision/route.ts
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- KuantoKustaChannelWorkspace.tsx
- public.store_members
- plugin-download/route.ts
- next
- extends
- zod
- Badge
- public.channel_clicks
- next.config.mjs
- csvBuilder.ts
- postcss.config.mjs
- sync-catalog/route.ts
- getStoreMetricsData.ts
- properties
- type
- channelCatalog.ts
- lib/marketplaces/orders/types.ts
- feedLoader.ts
- auth.users
- IdealoChannelWorkspace.tsx
- cn
- eans
- app/page.tsx
- eanWaterfall.ts
- schema.json
- condition
- conditionType
- deliveryComment
- fulfillmentType
- maxOrderProcessingTime
- colour
- delivery
- title
- deposit
- disposalFee
- download
- gender
- MarketplaceOrdersWorkspace.tsx
- merchantId
- merchantName
- packagingUnit
- replica
- size
- sku
- configDiff.ts
- twoManHandlingFee
- kuantokusta/feedBuilder.ts
- public.marketplace_orders
- MiraklMmpClient
- semanticAudit.ts
- attributionExecutive.ts
- feeds/[channel]/config/route.ts
- backmarket/csvBuilder.ts
- public.stores
- PlatformAttributionTable.tsx
- TableQueryBuilder
- StoreModulesManager.tsx
- orderMetrics.ts
- connectorTemplate.ts
- marketplaces/page.tsx
- fraudRadar.ts
- OrderRecord
- offerHelpers.ts
- Badge
- orderAdapters.ts
- @radix-ui/react-select
- tailwindcss

## God Nodes (most connected - your core abstractions)
1. `next` - 101 edges
2. `lucide-react` - 94 edges
3. `createInsForgeAdminClient()` - 94 edges
4. `react` - 86 edges
5. `requireStoreRole()` - 79 edges
6. `createInsForgeServerClient()` - 78 edges
7. `assertSameOriginMutation()` - 58 edges
8. `Badge()` - 57 edges
9. `Button` - 53 edges
10. `formatEur()` - 51 edges

## Surprising Connections (you probably didn't know these)
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `public.find_order_forensic_candidates()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118163539_security-hardening.sql → migrations/20261118130920_multitenant-core.sql
- `LoginForm()` --indirect_call--> `signInAction()`  [INFERRED]
  src/components/LoginForm.tsx → src/app/actions/auth.ts
- `POST()` --indirect_call--> `sanitizeCatalogItem()`  [INFERRED]
  src/app/api/stores/[id]/sync-catalog/route.ts → src/lib/catalog/productMappers.ts
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts

## Import Cycles
- None detected.

## Communities (113 total, 33 thin omitted)

### Community 0 - "next"
Cohesion: 0.07
Nodes (38): next, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), GET(), RouteContext (+30 more)

### Community 1 - "catalogFeeds/feedBuilder.ts"
Cohesion: 0.11
Nodes (32): CatalogFeedConditionMapper(), CatalogFeedUrlCard(), ConditionMapperProps, FeedUrlCardProps, buildCatalogFeedOutput(), BuildCatalogFeedParams, BuildCatalogFeedResult, CatalogFeedOverrideItem (+24 more)

### Community 2 - "backmarket/types.ts"
Cohesion: 0.15
Nodes (21): BackMarketChannelWorkspace(), BackMarketConnectionCard(), BackMarketSyncCard(), ConditionMapperCard(), MiraklPriceSimulatorCard(), PricingMarginCard(), useBackMarketChannelState(), BACKMARKET_CATEGORY_RULES (+13 more)

### Community 3 - "idealo/types.ts"
Cohesion: 0.05
Nodes (64): dynamic, GET(), RouteContext, dynamic, GET(), dynamic, extractClientIp(), GET() (+56 more)

### Community 4 - "OrdersHeatmapSection.tsx"
Cohesion: 0.09
Nodes (37): AdvancedInsightsSection(), InsightTab, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta(), OrdersDailyCalendar() (+29 more)

### Community 5 - "orderNormalizer.ts"
Cohesion: 0.11
Nodes (31): MiraklClientOptions, MiraklImportStatusResponse, MiraklUploadResponse, MiraklEnvironment, MiraklOrderAdapterOptions, MIRAKL_CHANNEL_META, MiraklChannelMeta, KuantoKustaRawAddress (+23 more)

### Community 6 - "cn"
Cohesion: 0.11
Nodes (27): Endtropia Hub Scope and Permanent Exclusions, InsForge SSR Auth and Admin Client Architecture, Mandatory Phase Closure Checklist, Ponytail Engineering Standards and 300-Line Limit, Strict Multi-Tenant RLS Security Rules, Mandatory Session Startup Order, WooCommerce Zero-Overhead Rules, Migration 20261118130920_multitenant-core.sql (+19 more)

### Community 7 - "public.upsert_orders_batch"
Cohesion: 0.12
Nodes (3): public.get_store_kpi_bundle(), public.upsert_orders_batch(), public.upsert_orders_batch()

### Community 8 - "public.upsert_orders_batch"
Cohesion: 0.07
Nodes (27): NEXT_PUBLIC_APP_URL, args, context, dockerfile, build, container_name, environment, healthcheck (+19 more)

### Community 9 - "formatEur"
Cohesion: 0.15
Nodes (25): GatewayBentoOverview(), GatewayBentoOverviewProps, GatewayKpiHeader(), GatewayKpiHeaderProps, GatewayAnalyticsSection(), GatewayAnalyticsSectionProps, GatewayCardGrid(), GatewayCardGridProps (+17 more)

### Community 10 - "productOverrides.ts"
Cohesion: 0.05
Nodes (56): RawOverrideRow, CatalogFilterBar(), CatalogFilterBarProps, CatalogMobileCard(), CatalogMobileCardProps, CatalogSection(), CatalogSectionProps, CatalogTable() (+48 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.10
Nodes (25): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+17 more)

### Community 12 - "ingest/orders/route.ts"
Cohesion: 0.19
Nodes (17): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), boundedString(), buildOrderUpsertRow(), cleanSpanishPhone(), emptyToNull() (+9 more)

### Community 13 - "dependencies"
Cohesion: 0.07
Nodes (28): dependencies, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-dropdown-menu@^2.2.1 (+20 more)

### Community 14 - "stores/page.tsx"
Cohesion: 0.12
Nodes (12): StoresPage(), StoresPageProps, StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions(), StoreIntegrationCard(), StoreMembersSection() (+4 more)

### Community 15 - "package.json"
Cohesion: 0.11
Nodes (24): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/pg@^8.23.1 (+16 more)

### Community 16 - "Button"
Cohesion: 0.12
Nodes (20): react, AcceptInviteFormProps, ExpenseDialog(), ExpenseForm(), PRESET_CHANNELS, initialState, LoginForm(), LoginFormProps (+12 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.08
Nodes (24): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+16 more)

### Community 19 - "MiraklChannelWorkspace.tsx"
Cohesion: 0.17
Nodes (18): formatLastSyncLabel(), MiraklChannelWorkspace(), MiraklDiscoveryPanel(), MiraklDiscoveryPanelProps, formatMiraklHost(), PcComponentesConfigCard(), SyncStatusCard(), CategoryCommissionsCardProps (+10 more)

### Community 20 - "lucide-react"
Cohesion: 0.18
Nodes (18): AppShellProps, AppSidebar(), AppSidebarProps, buildNavGroups(), NavGroup, NavItem, StoreSwitcher(), StoreSwitcherProps (+10 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "CatalogFeedWorkspace.tsx"
Cohesion: 0.38
Nodes (5): CatalogFeedWorkspace(), CategoryCommissionsCard(), CategoryFilterCard(), StoreCategoryItem, formatCategoryBreadcrumb()

### Community 24 - "process-orders/route.ts"
Cohesion: 0.60
Nodes (5): GET(), handleProcessOrdersCron(), POST(), safeEqual(), verifyCronSecret()

### Community 25 - "requireStoreRole"
Cohesion: 0.09
Nodes (32): POST(), RouteContext, POST(), RouteContext, RFC-4180, PUT(), RouteContext, GET() (+24 more)

### Community 26 - "orderAdapter.ts"
Cohesion: 0.14
Nodes (14): BackMarketClient, BackMarketClientOptions, BackMarketRawAddress, BackMarketRawOrder, BackMarketRawOrderLine, buildBackMarketAuthHeader(), BackMarketOrderAdapter, formatBackMarketDateParam() (+6 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "getMiraklChannel"
Cohesion: 0.14
Nodes (26): GET(), handleSyncCron(), POST(), safeEqual(), verifyCronSecret(), GET(), PUT(), RouteContext (+18 more)

### Community 30 - "provision/route.ts"
Cohesion: 0.14
Nodes (26): GET(), DELETE(), POST(), provisionSchema, GET(), PATCH(), RouteContext, toggleModuleSchema (+18 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.22
Nodes (9): scripts, build, check, db:migrate, dev, lint, start, test:core (+1 more)

### Community 33 - "KuantoKustaChannelWorkspace.tsx"
Cohesion: 0.28
Nodes (13): KuantoKustaChannelWorkspace(), KuantoKustaConditionMapperCard(), KuantoKustaKmsKeyCard(), KuantoKustaRulesPanel(), KuantoKustaRulesPanelProps, KuantoKustaFeedUrlCard(), KuantoKustaFeedUrlCardProps, KuantoKustaSummaryTab() (+5 more)

### Community 34 - "public.store_members"
Cohesion: 0.18
Nodes (8): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, trg_store_members_updated_at, public.find_order_forensic_candidates(), public.prevent_last_owner_removal(), trg_store_members_protect_last_owner

### Community 35 - "plugin-download/route.ts"
Cohesion: 0.38
Nodes (7): GET(), RouteContext, getTrustedAppOrigin(), getWooConnectorTemplate(), buildConfiguredWooPlugin(), escapePhpSingleQuoted(), WooPluginConfig

### Community 36 - "next"
Cohesion: 0.10
Nodes (23): GET(), maskSecret(), PATCH(), RouteContext, updateIntegrationSchema, PATCH(), RouteContext, updateProductSchema (+15 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "zod"
Cohesion: 0.15
Nodes (14): zod, crmUpdateSchema, PATCH(), RouteContext, generateFeedHash32(), GET(), PUT(), putBodySchema (+6 more)

### Community 39 - "Badge"
Cohesion: 0.15
Nodes (13): AdminPage(), ClaimedInvite, MemberWithEmail, AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow, AdminUserRow, MemberItem (+5 more)

### Community 40 - "public.channel_clicks"
Cohesion: 0.18
Nodes (7): idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "csvBuilder.ts"
Cohesion: 0.13
Nodes (26): buildCategoryHierarchyIndex(), buildMiraklOfferCsv(), ChannelOverrideItem, ProductCatalogItem, ProductCsvError, RFC-4180, formatMiraklCsvRow(), FormatMiraklCsvRowParams (+18 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.18
Nodes (13): extractSecret(), POST(), safeEqual(), computeProductContentHash(), HashableProductData, RawWooCatalogItem, sanitizeCatalogItem(), SanitizedProductPayload (+5 more)

### Community 48 - "getStoreMetricsData.ts"
Cohesion: 0.09
Nodes (38): GET(), ordersQuerySchema, AdvancedInsightsSectionProps, ExpenseDialogProps, ExpenseFormProps, MultichannelPnLSectionProps, computePeriodComparison(), formatDayOfWeek() (+30 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "channelCatalog.ts"
Cohesion: 0.12
Nodes (32): BackMarketWorkspaceProps, CatalogFeedWorkspaceProps, ChannelRequestDialog(), ChannelRequestDialogProps, ChannelWorkspaceShellProps, buildHubCardPresentation(), formatRelativeTime(), HubCardPresentation (+24 more)

### Community 52 - "lib/marketplaces/orders/types.ts"
Cohesion: 0.11
Nodes (35): AdminClient, checkSafetyBuffer(), loadStoreProductIndex(), processStoreMarketplaceOrders(), resolveLineProduct(), StoreProductIndex, ChannelRunOptions, formatShortagesError() (+27 more)

### Community 53 - "feedLoader.ts"
Cohesion: 0.21
Nodes (13): dynamic, GET(), RouteContext, serveCatalogFeed(), StoreCategoryNode, FeedChannelOverrideRow, FeedProductRow, fetchStorePublishedProducts() (+5 more)

### Community 54 - "auth.users"
Cohesion: 0.24
Nodes (9): auth.sessions, auth.users, idx_auth_sessions_expires_at, idx_auth_sessions_user_id, idx_auth_users_email_lower, system.update_updated_at(), trg_auth_users_updated_at, public.get_store_members_with_email() (+1 more)

### Community 55 - "IdealoChannelWorkspace.tsx"
Cohesion: 0.27
Nodes (11): ChannelWorkspaceShell(), STATUS_TONE_CLS, IdealoChannelWorkspace(), IdealoFeedUrlCard(), IdealoFeedUrlCardProps, IdealoRulesTab(), IdealoRulesTabProps, IdealoSummaryTab() (+3 more)

### Community 56 - "cn"
Cohesion: 0.05
Nodes (75): CommissionEditDialog(), CommissionEditDialogProps, DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES (+67 more)

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "app/page.tsx"
Cohesion: 0.19
Nodes (18): CatalogPage(), CatalogPageProps, MarketplaceOrdersPage(), MarketplaceOrdersPageProps, OperationsPage(), OperationsPageProps, HomePage(), HomePageProps (+10 more)

### Community 62 - "eanWaterfall.ts"
Cohesion: 0.43
Nodes (6): EAN_BARCODE_REGEX, EanResolutionResult, isValidBarcode(), ResolveEanParams, resolveOfferEan(), sanitizeBarcode()

### Community 64 - "condition"
Cohesion: 0.67
Nodes (3): enum, type, condition

### Community 65 - "conditionType"
Cohesion: 0.67
Nodes (3): enum, type, conditionType

### Community 67 - "fulfillmentType"
Cohesion: 0.67
Nodes (3): enum, type, fulfillmentType

### Community 76 - "MarketplaceOrdersWorkspace.tsx"
Cohesion: 0.14
Nodes (24): ActiveReservationsPanel(), ActiveReservationsPanelProps, formatDate(), MarketplaceOrdersWorkspace(), MarketplaceOrdersWorkspaceProps, OrdersTabId, OrdersConfigTab(), OrdersConfigTabProps (+16 more)

### Community 83 - "configDiff.ts"
Cohesion: 0.39
Nodes (10): computeCatalogFeedConfigDiff(), computeIdealoConfigDiff(), computeKuantoKustaConfigDiff(), computeMiraklConfigDiff(), recordChange(), sameStringSet(), stableStringify(), baseIdealo (+2 more)

### Community 86 - "kuantokusta/feedBuilder.ts"
Cohesion: 0.09
Nodes (35): dynamic, GET(), RouteContext, KuantoKustaConditionMapperCardProps, buildKuantoKustaXmlFeed(), BuildKuantoKustaXmlParams, BuildKuantoKustaXmlResult, buildLinkWithUtms() (+27 more)

### Community 87 - "public.marketplace_orders"
Cohesion: 0.60
Nodes (5): idx_marketplace_orders_store_recent, idx_marketplace_orders_store_status, public.marketplace_orders, trg_marketplace_orders_immutable_store, trg_marketplace_orders_updated_at

### Community 89 - "MiraklMmpClient"
Cohesion: 0.26
Nodes (3): getMiraklBaseUrl(), MiraklMmpClient, MiraklOrderAdapter

### Community 90 - "semanticAudit.ts"
Cohesion: 0.16
Nodes (23): CATEGORY_LABELS, ReconciliationFindingsTable(), ReconciliationFindingsTableProps, SEVERITY_BADGE, ReconciliationWorkspace(), ReconciliationWorkspaceProps, fetchStoreProductsForAudit(), runStoreStockReconciliation() (+15 more)

### Community 91 - "attributionExecutive.ts"
Cohesion: 0.24
Nodes (11): AttributionDetailDrilldownProps, PlatformAttributionTableProps, classifyAttributionRole(), enrichAttributionRows(), FINANCING_PATTERNS, isFinancingSuspect(), AttributionCrossFlowRow, AttributionRole (+3 more)

### Community 92 - "feeds/[channel]/config/route.ts"
Cohesion: 0.18
Nodes (13): GET(), RouteContext, GET(), RouteContext, generateFeedHash32(), GET(), PUT(), putBodySchema (+5 more)

### Community 93 - "backmarket/csvBuilder.ts"
Cohesion: 0.13
Nodes (25): BACKMARKET_CSV_HEADERS, BackMarketOverrideItem, BackMarketProductError, BackMarketProductItem, buildBackMarketMarketCsvs(), buildDescription(), DEFAULT_ENUM, MARKET_ENUMS (+17 more)

### Community 94 - "public.stores"
Cohesion: 0.29
Nodes (9): public.stores, trg_stores_updated_at, idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_stores(), public.admin_list_users(), public.platform_admins, public.store_invitations (+1 more)

### Community 95 - "PlatformAttributionTable.tsx"
Cohesion: 0.12
Nodes (22): lucide-react, AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps (+14 more)

### Community 96 - "TableQueryBuilder"
Cohesion: 0.05
Nodes (47): AuthFormState, signInAction(), signInSchema, signOutAction(), POST(), getAuthCookieOptions(), isHttpsRequest(), hashPassword() (+39 more)

### Community 97 - "StoreModulesManager.tsx"
Cohesion: 0.20
Nodes (7): CATEGORY_TITLES, StoreModulesManager(), StoreOption, UiModule, MODULE_REGISTRY, ModuleCategory, ModuleDefinition

### Community 98 - "orderMetrics.ts"
Cohesion: 0.14
Nodes (26): getGatewayLabel(), getStatusBadgeStyle(), OrderSecurityTab(), VECTOR_TITLES, vectorStyle(), OrdersTableRow(), formatDateTime(), IdentityVectorMatch (+18 more)

### Community 100 - "connectorTemplate.ts"
Cohesion: 0.28
Nodes (4): pg@^8.23.1, pg, loadDatabaseUrl(), main()

### Community 101 - "marketplaces/page.tsx"
Cohesion: 0.24
Nodes (10): ConfigRow, MarketplacesPage(), MarketplacesPageProps, ModuleRow, SyncStatusCardProps, parseBackMarketExtraSettings(), parseCatalogFeedExtraSettings(), BuildMiraklCsvResult (+2 more)

### Community 102 - "fraudRadar.ts"
Cohesion: 0.30
Nodes (17): GET(), RouteContext, auditIdentityCoherence(), analyzeStoreFraudRadar(), FraudIncident, hasIdentityConflict(), isFailedOrCancelled(), areNamesSubstantiallyDifferent() (+9 more)

### Community 105 - "OrderRecord"
Cohesion: 0.18
Nodes (18): FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, ForensicPayload, OrderSecurityTabProps, OrdersTableRowProps, OrdersTableSection() (+10 more)

### Community 106 - "offerHelpers.ts"
Cohesion: 0.16
Nodes (17): MiraklPriceSimulatorCardProps, BuildMiraklCsvParams, ConditionResolution, MiraklPricingResolution, RFC-4180, CalculatePriceParams, CategoryMarginRule, categoryMarginRuleSchema (+9 more)

### Community 107 - "Badge"
Cohesion: 0.13
Nodes (20): class-variance-authority, dynamic, InvitePage(), InvitePageProps, LoginPage(), LoginPageProps, dynamic, SignupPage() (+12 more)

### Community 108 - "orderAdapters.ts"
Cohesion: 0.25
Nodes (6): KuantoKustaOrderAdapter, KuantoKustaOrderAdapterOptions, buildStoreOrderAdapters(), ConfigRow, CredRow, MarketplaceOrderAdapter

### Community 109 - "@radix-ui/react-select"
Cohesion: 0.20
Nodes (6): @astryxdesign/core@^0.7.16, @radix-ui/react-select@^2.4.1, @stylexjs/stylex@^0.19.2, @astryxdesign/core, @radix-ui/react-select, @stylexjs/stylex

### Community 111 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

## Knowledge Gaps
- **8 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `RFC-4180`, `RFC-4180` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 534 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `backmarket/types.ts`, `idealo/types.ts`, `formatEur`, `productOverrides.ts`, `ingest/orders/route.ts`, `dependencies`, `stores/page.tsx`, `package.json`, `Button`, `MiraklChannelWorkspace.tsx`, `lucide-react`, `process-orders/route.ts`, `requireStoreRole`, `getMiraklChannel`, `provision/route.ts`, `postcss.config.mjs`, `KuantoKustaChannelWorkspace.tsx`, `plugin-download/route.ts`, `next`, `zod`, `Badge`, `sync-catalog/route.ts`, `getStoreMetricsData.ts`, `channelCatalog.ts`, `feedLoader.ts`, `IdealoChannelWorkspace.tsx`, `cn`, `app/page.tsx`, `MarketplaceOrdersWorkspace.tsx`, `kuantokusta/feedBuilder.ts`, `feeds/[channel]/config/route.ts`, `TableQueryBuilder`, `marketplaces/page.tsx`, `fraudRadar.ts`, `OrderRecord`, `Badge`?**
  _High betweenness centrality (0.157) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `RFC-4180` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.06708595387840671 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `PlatformAttributionTable.tsx` to `next`, `catalogFeeds/feedBuilder.ts`, `backmarket/types.ts`, `idealo/types.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `productOverrides.ts`, `dependencies`, `stores/page.tsx`, `package.json`, `Button`, `MiraklChannelWorkspace.tsx`, `lucide-react`, `CatalogFeedWorkspace.tsx`, `KuantoKustaChannelWorkspace.tsx`, `Badge`, `channelCatalog.ts`, `IdealoChannelWorkspace.tsx`, `cn`, `app/page.tsx`, `MarketplaceOrdersWorkspace.tsx`, `kuantokusta/feedBuilder.ts`, `semanticAudit.ts`, `StoreModulesManager.tsx`, `orderMetrics.ts`, `OrderRecord`, `offerHelpers.ts`, `Badge`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Should `catalogFeeds/feedBuilder.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10668563300142248 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Button` to `catalogFeeds/feedBuilder.ts`, `backmarket/types.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `productOverrides.ts`, `dependencies`, `package.json`, `MiraklChannelWorkspace.tsx`, `lucide-react`, `CatalogFeedWorkspace.tsx`, `postcss.config.mjs`, `KuantoKustaChannelWorkspace.tsx`, `Badge`, `channelCatalog.ts`, `IdealoChannelWorkspace.tsx`, `cn`, `MarketplaceOrdersWorkspace.tsx`, `semanticAudit.ts`, `PlatformAttributionTable.tsx`, `StoreModulesManager.tsx`, `orderMetrics.ts`, `marketplaces/page.tsx`, `OrderRecord`, `offerHelpers.ts`, `Badge`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `idealo/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.054414414414414414 - nodes in this community are weakly interconnected._