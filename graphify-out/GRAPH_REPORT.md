# Graph Report - endtropia-hub  (2026-11-27)

## Corpus Check
- 333 files · ~1,004,301 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 1963 nodes · 5502 edges · 105 communities (73 shown, 32 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 14 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ad1b3341`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- catalogFeeds/feedBuilder.ts
- cn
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
- react
- scripts
- @radix-ui/react-separator
- MiraklChannelWorkspace.tsx
- lucide-react
- next.config.mjs
- properties
- KuantoKustaChannelWorkspace.tsx
- orderEngineCore.ts
- CatalogFeedWorkspace.tsx
- MultichannelPnLSection.tsx
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- getMiraklChannel
- provision/route.ts
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- mirakl/types.ts
- public.store_members
- plugin-download/route.ts
- next
- extends
- marketplaces/page.tsx
- process-orders/route.ts
- public.channel_clicks
- next.config.mjs
- csvBuilder.ts
- postcss.config.mjs
- sync-catalog/route.ts
- getStoreMetricsData.ts
- properties
- type
- channelCatalog.ts
- orderEngineCore.ts
- AdvancedInsightsSection.tsx
- auth.users
- IdealoChannelWorkspace.tsx
- SidebarPeriodSelector.tsx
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
- NormalizedMarketplaceOrder
- marketplaces/types.ts
- feeds/[channel]/config/route.ts
- feedLoader.ts
- public.stores
- PlatformAttributionTable.tsx
- TableQueryBuilder
- StoreModulesManager.tsx
- select.tsx
- connectorTemplate.ts
- @radix-ui/react-tooltip
- OrderSecurityTab.tsx

## God Nodes (most connected - your core abstractions)
1. `next` - 93 edges
2. `lucide-react` - 91 edges
3. `createInsForgeAdminClient()` - 84 edges
4. `react` - 83 edges
5. `createInsForgeServerClient()` - 72 edges
6. `requireStoreRole()` - 66 edges
7. `Badge()` - 55 edges
8. `Button` - 53 edges
9. `assertSameOriginMutation()` - 52 edges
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
- `CommissionEditDialogProps` --references--> `CustomGatewayFee`  [EXTRACTED]
  src/components/CommissionEditDialog.tsx → src/types/domain.ts

## Import Cycles
- None detected.

## Communities (105 total, 32 thin omitted)

### Community 0 - "next"
Cohesion: 0.08
Nodes (41): DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), GET(), RouteContext, commissionItemSchema (+33 more)

### Community 1 - "catalogFeeds/feedBuilder.ts"
Cohesion: 0.12
Nodes (30): ConditionMapperProps, FeedUrlCardProps, buildCatalogFeedOutput(), BuildCatalogFeedParams, BuildCatalogFeedResult, CatalogFeedOverrideItem, computePrices(), buildUrlWithUtms() (+22 more)

### Community 2 - "cn"
Cohesion: 0.14
Nodes (21): clsx@^2.1.1, clsx, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle (+13 more)

### Community 3 - "idealo/types.ts"
Cohesion: 0.05
Nodes (66): dynamic, GET(), RouteContext, dynamic, GET(), dynamic, extractClientIp(), GET() (+58 more)

### Community 4 - "OrdersHeatmapSection.tsx"
Cohesion: 0.13
Nodes (26): OrdersDailyCalendar(), OrdersDailyCalendarProps, SHORT_DAYS, OrdersHeatmapSection(), OrdersHeatmapSectionProps, TimingBandsView(), TimingBandsViewProps, TimingPatternView() (+18 more)

### Community 5 - "orderNormalizer.ts"
Cohesion: 0.13
Nodes (28): MiraklClientOptions, MiraklImportStatusResponse, MiraklUploadResponse, MiraklEnvironment, MiraklOrderAdapterOptions, MIRAKL_CHANNEL_META, MiraklChannelMeta, KuantoKustaRawAddress (+20 more)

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
Nodes (28): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-dropdown-menu@^2.2.1 (+20 more)

### Community 14 - "stores/page.tsx"
Cohesion: 0.11
Nodes (13): StoresPage(), StoresPageProps, StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions(), StoreIntegrationCard(), StoreMembersSection() (+5 more)

### Community 15 - "package.json"
Cohesion: 0.10
Nodes (27): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, tailwindcss@3.4.17, @types/node@^22.15.0 (+19 more)

### Community 16 - "react"
Cohesion: 0.09
Nodes (36): class-variance-authority, react, ClaimedInvite, MemberWithEmail, dynamic, SignupPage(), AcceptInviteForm(), AcceptInviteFormProps (+28 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.08
Nodes (24): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+16 more)

### Community 19 - "MiraklChannelWorkspace.tsx"
Cohesion: 0.17
Nodes (17): CategoryFilterCard(), ConditionMapperCard(), formatLastSyncLabel(), MiraklChannelWorkspace(), MiraklDiscoveryPanel(), MiraklDiscoveryPanelProps, MiraklPriceSimulatorCard(), formatMiraklHost() (+9 more)

### Community 20 - "lucide-react"
Cohesion: 0.14
Nodes (22): lucide-react, AppShellProps, AppSidebar(), AppSidebarProps, buildNavGroups(), NavGroup, NavItem, NavTabsProps (+14 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "KuantoKustaChannelWorkspace.tsx"
Cohesion: 0.21
Nodes (15): CategoryCommissionsCard(), KuantoKustaChannelWorkspace(), KuantoKustaConditionMapperCard(), KuantoKustaKmsKeyCard(), KuantoKustaRulesPanel(), KuantoKustaRulesPanelProps, KuantoKustaFeedUrlCard(), KuantoKustaFeedUrlCardProps (+7 more)

### Community 24 - "orderEngineCore.ts"
Cohesion: 0.12
Nodes (27): AdminClient, checkSafetyBuffer(), loadStoreProductIndex(), processStoreMarketplaceOrders(), resolveLineProduct(), StoreProductIndex, processChannelOrdersCore(), makePendingOrder() (+19 more)

### Community 25 - "CatalogFeedWorkspace.tsx"
Cohesion: 0.21
Nodes (14): CatalogFeedConditionMapper(), CatalogFeedUrlCard(), CatalogFeedWorkspace(), CatalogFeedWorkspaceProps, ChannelWorkspaceShell(), ChannelWorkspaceShellProps, STATUS_TONE_CLS, IdealoChannelWorkspaceProps (+6 more)

### Community 26 - "MultichannelPnLSection.tsx"
Cohesion: 0.23
Nodes (9): ExpenseDialog(), ExpenseDialogProps, ExpenseForm(), ExpenseFormProps, PRESET_CHANNELS, MultichannelPnLSectionProps, MultichannelPnLSummary, StoreDashboardData (+1 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "getMiraklChannel"
Cohesion: 0.09
Nodes (40): GET(), handleSyncCron(), POST(), safeEqual(), verifyCronSecret(), GET(), PUT(), RouteContext (+32 more)

### Community 30 - "provision/route.ts"
Cohesion: 0.11
Nodes (33): zod, GET(), DELETE(), POST(), provisionSchema, GET(), PATCH(), RouteContext (+25 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.22
Nodes (9): scripts, build, check, db:migrate, dev, lint, start, test:core (+1 more)

### Community 33 - "mirakl/types.ts"
Cohesion: 0.11
Nodes (24): KuantoKustaConditionMapperCardProps, MiraklPriceSimulatorCardProps, KK_CONDITION_PRESETS, KK_REFERENCE_RATES, KuantoKustaConditionRule, kuantoKustaConditionRuleSchema, KuantoKustaExtraSettings, kuantoKustaExtraSettingsSchema (+16 more)

### Community 34 - "public.store_members"
Cohesion: 0.18
Nodes (8): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, trg_store_members_updated_at, public.find_order_forensic_candidates(), public.prevent_last_owner_removal(), trg_store_members_protect_last_owner

### Community 35 - "plugin-download/route.ts"
Cohesion: 0.39
Nodes (5): GET(), RouteContext, getWooConnectorTemplate(), buildConfiguredWooPlugin(), escapePhpSingleQuoted()

### Community 36 - "next"
Cohesion: 0.08
Nodes (37): next, crmUpdateSchema, PATCH(), RouteContext, GET(), maskSecret(), PATCH(), RouteContext (+29 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "marketplaces/page.tsx"
Cohesion: 0.15
Nodes (16): generateFeedHash32(), GET(), PUT(), putBodySchema, RouteContext, generateFeedHash32(), GET(), PUT() (+8 more)

### Community 39 - "process-orders/route.ts"
Cohesion: 0.48
Nodes (6): GET(), handleProcessOrdersCron(), POST(), safeEqual(), verifyCronSecret(), StoreOrdersRunResult

### Community 40 - "public.channel_clicks"
Cohesion: 0.18
Nodes (7): idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "csvBuilder.ts"
Cohesion: 0.16
Nodes (22): addNodeIdentifiers(), buildCategoryHierarchyIndex(), CategoryHierarchyIndex, getProductCategoryLayers(), buildMiraklOfferCsv(), ChannelOverrideItem, ProductCatalogItem, ProductCsvError (+14 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.18
Nodes (13): extractSecret(), POST(), safeEqual(), computeProductContentHash(), HashableProductData, RawWooCatalogItem, sanitizeCatalogItem(), SanitizedProductPayload (+5 more)

### Community 48 - "getStoreMetricsData.ts"
Cohesion: 0.05
Nodes (79): GET(), RouteContext, GET(), ordersQuerySchema, getGatewayLabel(), getStatusBadgeStyle(), OrderSecurityTab(), VECTOR_TITLES (+71 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "channelCatalog.ts"
Cohesion: 0.14
Nodes (24): ChannelRequestDialog(), ChannelRequestDialogProps, buildHubCardPresentation(), formatRelativeTime(), HubCardPresentation, formatShortDate(), MarketplaceCatalogView(), MarketplaceCatalogViewProps (+16 more)

### Community 52 - "orderEngineCore.ts"
Cohesion: 0.26
Nodes (11): ChannelRunOptions, formatShortagesError(), notifyShortageOnce(), primaryProductTitle(), processSingleOrder(), summarizeLines(), StockShortageItem, WooOrderLinePayload (+3 more)

### Community 53 - "AdvancedInsightsSection.tsx"
Cohesion: 0.21
Nodes (10): AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta(), AdvancedInsightsData (+2 more)

### Community 54 - "auth.users"
Cohesion: 0.24
Nodes (9): auth.sessions, auth.users, idx_auth_sessions_expires_at, idx_auth_sessions_user_id, idx_auth_users_email_lower, system.update_updated_at(), trg_auth_users_updated_at, public.get_store_members_with_email() (+1 more)

### Community 55 - "IdealoChannelWorkspace.tsx"
Cohesion: 0.33
Nodes (10): IdealoChannelWorkspace(), IdealoConditionMapperCard(), IdealoFeedUrlCard(), IdealoFeedUrlCardProps, IdealoRulesTab(), IdealoRulesTabProps, IdealoSummaryTab(), IdealoSummaryTabProps (+2 more)

### Community 56 - "SidebarPeriodSelector.tsx"
Cohesion: 0.08
Nodes (54): CommissionEditDialog(), CommissionEditDialogProps, DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES (+46 more)

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "app/page.tsx"
Cohesion: 0.11
Nodes (25): AdminPage(), CatalogPage(), CatalogPageProps, LoginPage(), LoginPageProps, MarketplaceOrdersPage(), MarketplaceOrdersPageProps, OperationsPage() (+17 more)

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
Cohesion: 0.36
Nodes (11): computeCatalogFeedConfigDiff(), computeIdealoConfigDiff(), computeKuantoKustaConfigDiff(), computeMiraklConfigDiff(), recordChange(), sameStringSet(), stableStringify(), baseIdealo (+3 more)

### Community 86 - "kuantokusta/feedBuilder.ts"
Cohesion: 0.12
Nodes (26): dynamic, GET(), RouteContext, buildKuantoKustaXmlFeed(), BuildKuantoKustaXmlParams, BuildKuantoKustaXmlResult, buildLinkWithUtms(), computeOfferPrices() (+18 more)

### Community 87 - "public.marketplace_orders"
Cohesion: 0.60
Nodes (5): idx_marketplace_orders_store_recent, idx_marketplace_orders_store_status, public.marketplace_orders, trg_marketplace_orders_immutable_store, trg_marketplace_orders_updated_at

### Community 89 - "MiraklMmpClient"
Cohesion: 0.26
Nodes (3): getMiraklBaseUrl(), MiraklMmpClient, MiraklOrderAdapter

### Community 90 - "NormalizedMarketplaceOrder"
Cohesion: 0.31
Nodes (4): KuantoKustaOrderAdapter, KuantoKustaOrderAdapterOptions, MarketplaceOrderAdapter, NormalizedMarketplaceOrder

### Community 91 - "marketplaces/types.ts"
Cohesion: 0.23
Nodes (10): ConfigRow, CategoryFilterCardProps, ConditionMapperCardProps, PricingMarginCardProps, StoreCategoryItem, SyncStatusCardProps, BuildMiraklCsvResult, SyncExecutionResult (+2 more)

### Community 92 - "feeds/[channel]/config/route.ts"
Cohesion: 0.29
Nodes (9): GET(), RouteContext, generateFeedHash32(), GET(), PUT(), putBodySchema, RouteContext, getCatalogFeedChannel() (+1 more)

### Community 93 - "feedLoader.ts"
Cohesion: 0.17
Nodes (15): dynamic, GET(), RouteContext, CatalogFeedProductItem, serveCatalogFeed(), catalogFeedConfigInputSchema, parseCatalogFeedExtraSettings(), StoreCategoryNode (+7 more)

### Community 94 - "public.stores"
Cohesion: 0.29
Nodes (9): public.stores, trg_stores_updated_at, idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_stores(), public.admin_list_users(), public.platform_admins, public.store_invitations (+1 more)

### Community 95 - "PlatformAttributionTable.tsx"
Cohesion: 0.17
Nodes (16): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps (+8 more)

### Community 96 - "TableQueryBuilder"
Cohesion: 0.05
Nodes (49): AuthFormState, signInAction(), signInSchema, signOutAction(), POST(), getAuthCookieOptions(), isHttpsRequest(), hashPassword() (+41 more)

### Community 97 - "StoreModulesManager.tsx"
Cohesion: 0.20
Nodes (7): CATEGORY_TITLES, StoreModulesManager(), StoreOption, UiModule, MODULE_REGISTRY, ModuleCategory, ModuleDefinition

### Community 98 - "select.tsx"
Cohesion: 0.32
Nodes (7): @radix-ui/react-select@^2.4.1, @radix-ui/react-select, SelectContent, SelectItem, SelectScrollDownButton, SelectScrollUpButton, SelectTrigger

### Community 100 - "connectorTemplate.ts"
Cohesion: 0.33
Nodes (4): pg@^8.23.1, pg, loadDatabaseUrl(), main()

### Community 102 - "OrderSecurityTab.tsx"
Cohesion: 0.15
Nodes (20): FraudAndOrdersWorkspaceProps, FraudRadarSectionProps, LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload, OrderForensicDialog(), OrderForensicDialogProps (+12 more)

## Knowledge Gaps
- **8 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `RFC-4180`, `RFC-4180` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 506 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `next`, `idealo/types.ts`, `formatEur`, `productOverrides.ts`, `ingest/orders/route.ts`, `dependencies`, `stores/page.tsx`, `package.json`, `react`, `MiraklChannelWorkspace.tsx`, `lucide-react`, `KuantoKustaChannelWorkspace.tsx`, `MultichannelPnLSection.tsx`, `getMiraklChannel`, `provision/route.ts`, `postcss.config.mjs`, `plugin-download/route.ts`, `marketplaces/page.tsx`, `process-orders/route.ts`, `sync-catalog/route.ts`, `getStoreMetricsData.ts`, `channelCatalog.ts`, `IdealoChannelWorkspace.tsx`, `SidebarPeriodSelector.tsx`, `app/page.tsx`, `MarketplaceOrdersWorkspace.tsx`, `kuantokusta/feedBuilder.ts`, `feeds/[channel]/config/route.ts`, `feedLoader.ts`, `TableQueryBuilder`, `OrderSecurityTab.tsx`?**
  _High betweenness centrality (0.128) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `RFC-4180` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.08127721335268505 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `catalogFeeds/feedBuilder.ts`, `idealo/types.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `productOverrides.ts`, `dependencies`, `stores/page.tsx`, `package.json`, `react`, `MiraklChannelWorkspace.tsx`, `KuantoKustaChannelWorkspace.tsx`, `CatalogFeedWorkspace.tsx`, `MultichannelPnLSection.tsx`, `provision/route.ts`, `mirakl/types.ts`, `getStoreMetricsData.ts`, `channelCatalog.ts`, `AdvancedInsightsSection.tsx`, `IdealoChannelWorkspace.tsx`, `SidebarPeriodSelector.tsx`, `app/page.tsx`, `MarketplaceOrdersWorkspace.tsx`, `marketplaces/types.ts`, `PlatformAttributionTable.tsx`, `StoreModulesManager.tsx`, `select.tsx`, `OrderSecurityTab.tsx`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `catalogFeeds/feedBuilder.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12121212121212122 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `catalogFeeds/feedBuilder.ts`, `cn`, `idealo/types.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `productOverrides.ts`, `dependencies`, `stores/page.tsx`, `package.json`, `MiraklChannelWorkspace.tsx`, `lucide-react`, `KuantoKustaChannelWorkspace.tsx`, `CatalogFeedWorkspace.tsx`, `MultichannelPnLSection.tsx`, `postcss.config.mjs`, `mirakl/types.ts`, `marketplaces/page.tsx`, `getStoreMetricsData.ts`, `channelCatalog.ts`, `AdvancedInsightsSection.tsx`, `IdealoChannelWorkspace.tsx`, `SidebarPeriodSelector.tsx`, `MarketplaceOrdersWorkspace.tsx`, `marketplaces/types.ts`, `PlatformAttributionTable.tsx`, `StoreModulesManager.tsx`, `select.tsx`, `OrderSecurityTab.tsx`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.1396011396011396 - nodes in this community are weakly interconnected._