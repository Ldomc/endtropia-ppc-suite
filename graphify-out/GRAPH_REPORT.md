# Graph Report - endtropia-hub  (2026-11-27)

## Corpus Check
- 313 files · ~994,569 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 1866 nodes · 5150 edges · 102 communities (72 shown, 30 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 14 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d0237cd3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- MiraklChannelWorkspace.tsx
- cn
- idealo/types.ts
- OrdersHeatmapSection.tsx
- client.ts
- cn
- public.upsert_orders_batch
- public.upsert_orders_batch
- formatEur
- catalog.ts
- 20261118130920_multitenant-core.sql
- ingest/orders/route.ts
- dependencies
- fraudRadar.ts
- package.json
- react
- scripts
- @radix-ui/react-separator
- requireStoreRole
- domain.ts
- next.config.mjs
- properties
- StoreGatewayCommissionsCard
- orderEngineCore.ts
- kuantokusta/feedServer.ts
- @radix-ui/react-select
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- createInsForgeAdminClient
- provision/route.ts
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- mirakl/types.ts
- public.store_members
- requestGuards.ts
- assertSafeExternalUrl
- extends
- kuantokusta/config/route.ts
- orderEngine.ts
- public.channel_clicks
- next.config.mjs
- csvBuilder.ts
- postcss.config.mjs
- sync-catalog/route.ts
- AdvancedInsightsSection.tsx
- properties
- type
- MarketplaceSection.tsx
- orderNormalizer.ts
- getStoreMetricsData.ts
- auth.users
- orderMetrics.ts
- SidebarPeriodSelector.tsx
- eans
- tailwindcss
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
- IdealoChannelWorkspace.tsx
- twoManHandlingFee
- kuantokusta/feedBuilder.ts
- public.marketplace_orders
- NormalizedMarketplaceOrder
- productOverrides.ts
- KuantoKustaChannelWorkspace.tsx
- PlatformAttributionTable.tsx
- TableQueryBuilder
- stores/page.tsx
- configDiff.ts
- connectorTemplate.ts
- esFiscalCsv.test.ts
- OrderSecurityTab.tsx
- syncExecutor.ts
- DateRangeCalendar.tsx

## God Nodes (most connected - your core abstractions)
1. `lucide-react` - 88 edges
2. `next` - 87 edges
3. `react` - 80 edges
4. `createInsForgeAdminClient()` - 77 edges
5. `createInsForgeServerClient()` - 65 edges
6. `requireStoreRole()` - 59 edges
7. `Badge()` - 55 edges
8. `Button` - 53 edges
9. `formatEur()` - 51 edges
10. `cn()` - 50 edges

## Surprising Connections (you probably didn't know these)
- `public.find_order_forensic_candidates()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118163539_security-hardening.sql → migrations/20261118130920_multitenant-core.sql
- `LoginForm()` --indirect_call--> `signInAction()`  [INFERRED]
  src/components/LoginForm.tsx → src/app/actions/auth.ts
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts
- `ProductMarketplacesTabProps` --references--> `Product`  [EXTRACTED]
  src/components/catalog/ProductMarketplacesTab.tsx → src/types/catalog.ts
- `UseMiraklChannelStateParams` --references--> `MarketplaceChannelSnapshot`  [EXTRACTED]
  src/components/marketplaces/useMiraklChannelState.ts → src/components/marketplaces/types.ts

## Import Cycles
- None detected.

## Communities (102 total, 30 thin omitted)

### Community 0 - "next"
Cohesion: 0.08
Nodes (33): next, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), crmUpdateSchema, PATCH() (+25 more)

### Community 1 - "MiraklChannelWorkspace.tsx"
Cohesion: 0.12
Nodes (26): ConfigRow, CategoryCommissionsCard(), ConditionMapperCard(), formatLastSyncLabel(), MiraklChannelWorkspace(), MiraklPriceSimulatorCard(), formatMiraklHost(), PcComponentesConfigCard() (+18 more)

### Community 2 - "cn"
Cohesion: 0.12
Nodes (26): Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, DropdownMenuSubContent, DropdownMenuSubTrigger (+18 more)

### Community 3 - "idealo/types.ts"
Cohesion: 0.05
Nodes (67): dynamic, GET(), RouteContext, dynamic, GET(), dynamic, extractClientIp(), GET() (+59 more)

### Community 4 - "OrdersHeatmapSection.tsx"
Cohesion: 0.13
Nodes (27): OrdersDailyCalendar(), OrdersDailyCalendarProps, SHORT_DAYS, OrdersHeatmapSection(), OrdersHeatmapSectionProps, TimingBandsView(), TimingBandsViewProps, TimingPatternView() (+19 more)

### Community 5 - "client.ts"
Cohesion: 0.13
Nodes (17): getMiraklBaseUrl(), MiraklClientOptions, MiraklImportStatusResponse, MiraklMmpClient, MiraklUploadResponse, MiraklEnvironment, MiraklOrderAdapter, MiraklOrderAdapterOptions (+9 more)

### Community 6 - "cn"
Cohesion: 0.11
Nodes (27): Endtropia Hub Scope and Permanent Exclusions, InsForge SSR Auth and Admin Client Architecture, Mandatory Phase Closure Checklist, Ponytail Engineering Standards and 300-Line Limit, Strict Multi-Tenant RLS Security Rules, Mandatory Session Startup Order, WooCommerce Zero-Overhead Rules, Migration 20261118130920_multitenant-core.sql (+19 more)

### Community 8 - "public.upsert_orders_batch"
Cohesion: 0.07
Nodes (27): NEXT_PUBLIC_APP_URL, args, context, dockerfile, build, container_name, environment, healthcheck (+19 more)

### Community 9 - "formatEur"
Cohesion: 0.13
Nodes (28): GatewayBentoOverview(), GatewayBentoOverviewProps, GatewayKpiHeader(), GatewayKpiHeaderProps, GatewayAnalyticsSection(), GatewayAnalyticsSectionProps, GatewayCardGrid(), GatewayCardGridProps (+20 more)

### Community 10 - "catalog.ts"
Cohesion: 0.09
Nodes (22): CatalogFilterBar(), CatalogFilterBarProps, CatalogMobileCard(), CatalogMobileCardProps, CatalogSection(), CatalogSectionProps, CatalogTable(), CatalogTableProps (+14 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.09
Nodes (26): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+18 more)

### Community 12 - "ingest/orders/route.ts"
Cohesion: 0.17
Nodes (20): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), POST(), RouteContext, syncBodySchema, boundedString() (+12 more)

### Community 13 - "dependencies"
Cohesion: 0.07
Nodes (28): dependencies, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-dropdown-menu@^2.2.1 (+20 more)

### Community 14 - "fraudRadar.ts"
Cohesion: 0.30
Nodes (17): GET(), RouteContext, auditIdentityCoherence(), analyzeStoreFraudRadar(), FraudIncident, hasIdentityConflict(), isFailedOrCancelled(), areNamesSubstantiallyDifferent() (+9 more)

### Community 15 - "package.json"
Cohesion: 0.11
Nodes (24): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/pg@^8.23.1 (+16 more)

### Community 16 - "react"
Cohesion: 0.08
Nodes (33): class-variance-authority, react, ClaimedInvite, MemberWithEmail, AcceptInviteForm(), AcceptInviteFormProps, AdminDirectorySection(), AdminDirectorySectionProps (+25 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.08
Nodes (24): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+16 more)

### Community 19 - "requireStoreRole"
Cohesion: 0.11
Nodes (28): commissionItemSchema, GET(), PUT(), RouteContext, updateCommissionsSchema, PUT(), RouteContext, GET() (+20 more)

### Community 20 - "domain.ts"
Cohesion: 0.16
Nodes (19): lucide-react, AppShellProps, AppSidebar(), AppSidebarProps, buildNavGroups(), NavGroup, NavItem, NavTabsProps (+11 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "StoreGatewayCommissionsCard"
Cohesion: 0.27
Nodes (7): CommissionEditDialogProps, StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions(), StoreGatewayCommissionsCardProps, CustomGatewayFee

### Community 24 - "orderEngineCore.ts"
Cohesion: 0.12
Nodes (27): ChannelRunOptions, formatShortagesError(), notifyShortageOnce(), primaryProductTitle(), processChannelOrdersCore(), processSingleOrder(), summarizeLines(), makePendingOrder() (+19 more)

### Community 25 - "kuantokusta/feedServer.ts"
Cohesion: 0.21
Nodes (11): dynamic, GET(), RouteContext, KuantoKustaChannelOverride, KuantoKustaProductItem, fetchStoreProducts(), safeTokenEqual(), serveKuantoKustaXmlFeed() (+3 more)

### Community 26 - "@radix-ui/react-select"
Cohesion: 0.20
Nodes (6): @astryxdesign/core@^0.7.16, @radix-ui/react-select@^2.4.1, @stylexjs/stylex@^0.19.2, @astryxdesign/core, @radix-ui/react-select, @stylexjs/stylex

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "createInsForgeAdminClient"
Cohesion: 0.14
Nodes (20): GET(), handleSyncCron(), POST(), safeEqual(), verifyCronSecret(), GET(), PUT(), RouteContext (+12 more)

### Community 30 - "provision/route.ts"
Cohesion: 0.12
Nodes (28): GET(), DELETE(), POST(), provisionSchema, GET(), PATCH(), RouteContext, toggleModuleSchema (+20 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.22
Nodes (9): scripts, build, check, db:migrate, dev, lint, start, test:core (+1 more)

### Community 33 - "mirakl/types.ts"
Cohesion: 0.23
Nodes (12): MiraklPriceSimulatorCardProps, CalculatePriceParams, categoryMarginRuleSchema, MarketplaceConfigInput, miraklEnvironmentSchema, MiraklOfferItem, PriceStrategy, RoundStrategy (+4 more)

### Community 34 - "public.store_members"
Cohesion: 0.13
Nodes (17): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, idx_store_invitations_email_lower (+9 more)

### Community 35 - "requestGuards.ts"
Cohesion: 0.18
Nodes (14): GET(), maskSecret(), PATCH(), RouteContext, updateIntegrationSchema, GET(), RouteContext, createStoreSchema (+6 more)

### Community 36 - "assertSafeExternalUrl"
Cohesion: 0.17
Nodes (13): PATCH(), RouteContext, updateProductSchema, POST(), RouteContext, computeProductContentHash(), HashableProductData, assertSafeExternalUrl() (+5 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "kuantokusta/config/route.ts"
Cohesion: 0.47
Nodes (5): generateFeedHash32(), GET(), PUT(), putBodySchema, RouteContext

### Community 39 - "orderEngine.ts"
Cohesion: 0.18
Nodes (18): GET(), handleProcessOrdersCron(), POST(), safeEqual(), verifyCronSecret(), AdminClient, checkSafetyBuffer(), loadStoreProductIndex() (+10 more)

### Community 40 - "public.channel_clicks"
Cohesion: 0.18
Nodes (7): idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "csvBuilder.ts"
Cohesion: 0.18
Nodes (22): addNodeIdentifiers(), buildCategoryHierarchyIndex(), CategoryHierarchyIndex, getProductCategoryLayers(), BuildMiraklCsvParams, buildMiraklOfferCsv(), ProductCatalogItem, RFC-4180 (+14 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.18
Nodes (15): zod, extractSecret(), POST(), safeEqual(), POST(), RouteContext, syncCatalogBodySchema, RawWooCatalogItem (+7 more)

### Community 48 - "AdvancedInsightsSection.tsx"
Cohesion: 0.10
Nodes (26): HomePage(), HomePageProps, AdvancedInsightsSection(), AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection() (+18 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "MarketplaceSection.tsx"
Cohesion: 0.11
Nodes (33): MarketplacesPage(), MarketplacesPageProps, ModuleRow, ChannelRequestDialog(), ChannelRequestDialogProps, ChannelWorkspaceShellProps, STATUS_TONE_CLS, IdealoChannelWorkspaceProps (+25 more)

### Community 52 - "orderNormalizer.ts"
Cohesion: 0.28
Nodes (14): cleanStr(), extractMiraklNif(), mapKkAddress(), mapMiraklAddress(), mapMiraklLine(), MIRAKL_CHANNEL_META, MIRAKL_READY_ORDER_STATES, MIRAKL_VALID_WOO_LINE_STATES (+6 more)

### Community 53 - "getStoreMetricsData.ts"
Cohesion: 0.12
Nodes (27): GET(), ordersQuerySchema, EMPTY_SUMMARY, GET(), RouteContext, OperationsPage(), OperationsPageProps, FraudAndOrdersWorkspace() (+19 more)

### Community 54 - "auth.users"
Cohesion: 0.24
Nodes (9): auth.sessions, auth.users, idx_auth_sessions_expires_at, idx_auth_sessions_user_id, idx_auth_users_email_lower, system.update_updated_at(), trg_auth_users_updated_at, public.get_store_members_with_email() (+1 more)

### Community 55 - "orderMetrics.ts"
Cohesion: 0.15
Nodes (24): ChannelBillingModel, CommissionRule, DEFAULT_GATEWAY_COMMISSIONS, DEFAULT_MARKETPLACE_CHANNELS, estimateGatewayFee(), MarketplaceChannelConfig, normalizeChannelSlug(), resolveGatewayKey() (+16 more)

### Community 56 - "SidebarPeriodSelector.tsx"
Cohesion: 0.08
Nodes (49): DETAIL_TABS, DetailTabId, ProductDetailDialog(), AttributesTab(), DescriptionTab(), GeneralTab(), CommissionEditDialog(), PRIMARY_PRESETS (+41 more)

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

### Community 62 - "eanWaterfall.ts"
Cohesion: 0.26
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
Nodes (23): ActiveReservationsPanel(), ActiveReservationsPanelProps, formatDate(), MarketplaceOrdersWorkspaceProps, OrdersTabId, OrdersConfigTab(), OrdersConfigTabProps, formatDate() (+15 more)

### Community 83 - "IdealoChannelWorkspace.tsx"
Cohesion: 0.28
Nodes (11): CategoryFilterCard(), IdealoChannelWorkspace(), IdealoConditionMapperCard(), IdealoFeedUrlCard(), IdealoFeedUrlCardProps, IdealoRulesTab(), IdealoRulesTabProps, IdealoSummaryTab() (+3 more)

### Community 86 - "kuantokusta/feedBuilder.ts"
Cohesion: 0.19
Nodes (18): buildKuantoKustaXmlFeed(), BuildKuantoKustaXmlParams, BuildKuantoKustaXmlResult, buildLinkWithUtms(), computeOfferPrices(), CONDITION_CATEGORY_WORDS, escapeXml(), extractCategoryPairs() (+10 more)

### Community 87 - "public.marketplace_orders"
Cohesion: 0.60
Nodes (5): idx_marketplace_orders_store_recent, idx_marketplace_orders_store_status, public.marketplace_orders, trg_marketplace_orders_immutable_store, trg_marketplace_orders_updated_at

### Community 90 - "NormalizedMarketplaceOrder"
Cohesion: 0.32
Nodes (4): KuantoKustaOrderAdapter, KuantoKustaOrderAdapterOptions, KuantoKustaRawOrder, NormalizedMarketplaceOrder

### Community 91 - "productOverrides.ts"
Cohesion: 0.14
Nodes (28): RawOverrideRow, ChannelOverrideCard(), handleReset(), handleSubmit(), persistOverride(), ChannelOverrideCardProps, DraftState, PUBLISH_OPTIONS (+20 more)

### Community 93 - "KuantoKustaChannelWorkspace.tsx"
Cohesion: 0.16
Nodes (23): ChannelWorkspaceShell(), KuantoKustaChannelWorkspace(), KuantoKustaConditionMapperCard(), KuantoKustaConditionMapperCardProps, KuantoKustaKmsKeyCard(), KuantoKustaRulesPanel(), KuantoKustaRulesPanelProps, KuantoKustaFeedUrlCard() (+15 more)

### Community 95 - "PlatformAttributionTable.tsx"
Cohesion: 0.12
Nodes (26): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps (+18 more)

### Community 96 - "TableQueryBuilder"
Cohesion: 0.05
Nodes (47): AuthFormState, signInAction(), signInSchema, signOutAction(), POST(), getAuthCookieOptions(), isHttpsRequest(), hashPassword() (+39 more)

### Community 98 - "stores/page.tsx"
Cohesion: 0.11
Nodes (24): AdminPage(), CatalogPage(), CatalogPageProps, LoginPage(), LoginPageProps, MarketplaceOrdersPage(), MarketplaceOrdersPageProps, dynamic (+16 more)

### Community 99 - "configDiff.ts"
Cohesion: 0.35
Nodes (10): ChannelConfigDiff, computeIdealoConfigDiff(), computeKuantoKustaConfigDiff(), computeMiraklConfigDiff(), recordChange(), sameStringSet(), stableStringify(), baseIdealo (+2 more)

### Community 100 - "connectorTemplate.ts"
Cohesion: 0.28
Nodes (4): pg@^8.23.1, pg, loadDatabaseUrl(), main()

### Community 101 - "esFiscalCsv.test.ts"
Cohesion: 0.24
Nodes (7): CATEGORY_TITLES, StoreOption, UiModule, MIRAKL_CHANNELS, MODULE_REGISTRY, ModuleCategory, ModuleDefinition

### Community 102 - "OrderSecurityTab.tsx"
Cohesion: 0.11
Nodes (31): FraudAndOrdersWorkspaceProps, FraudRadarSectionProps, LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload, OrderForensicDialogProps, TabId (+23 more)

### Community 103 - "syncExecutor.ts"
Cohesion: 0.32
Nodes (7): ChannelOverrideItem, ProductCsvError, AdminClient, executeMiraklChannelSync(), fetchAllStoreProducts(), persistProductSyncFeedback(), SyncStatus

### Community 105 - "DateRangeCalendar.tsx"
Cohesion: 0.32
Nodes (7): DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES, startOfDay()

## Knowledge Gaps
- **8 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `RFC-4180`, `RFC-4180` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 488 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `MiraklChannelWorkspace.tsx`, `idealo/types.ts`, `formatEur`, `catalog.ts`, `ingest/orders/route.ts`, `dependencies`, `fraudRadar.ts`, `package.json`, `react`, `requireStoreRole`, `domain.ts`, `kuantokusta/feedServer.ts`, `createInsForgeAdminClient`, `provision/route.ts`, `postcss.config.mjs`, `requestGuards.ts`, `assertSafeExternalUrl`, `kuantokusta/config/route.ts`, `orderEngine.ts`, `sync-catalog/route.ts`, `AdvancedInsightsSection.tsx`, `MarketplaceSection.tsx`, `getStoreMetricsData.ts`, `SidebarPeriodSelector.tsx`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `KuantoKustaChannelWorkspace.tsx`, `TableQueryBuilder`, `stores/page.tsx`, `OrderSecurityTab.tsx`?**
  _High betweenness centrality (0.126) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `RFC-4180` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.08309178743961353 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `domain.ts` to `MiraklChannelWorkspace.tsx`, `cn`, `idealo/types.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `catalog.ts`, `dependencies`, `package.json`, `react`, `StoreGatewayCommissionsCard`, `provision/route.ts`, `mirakl/types.ts`, `AdvancedInsightsSection.tsx`, `MarketplaceSection.tsx`, `SidebarPeriodSelector.tsx`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `productOverrides.ts`, `KuantoKustaChannelWorkspace.tsx`, `PlatformAttributionTable.tsx`, `stores/page.tsx`, `esFiscalCsv.test.ts`, `OrderSecurityTab.tsx`, `DateRangeCalendar.tsx`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `MiraklChannelWorkspace.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `MiraklChannelWorkspace.tsx`, `cn`, `idealo/types.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `catalog.ts`, `dependencies`, `package.json`, `domain.ts`, `StoreGatewayCommissionsCard`, `postcss.config.mjs`, `mirakl/types.ts`, `AdvancedInsightsSection.tsx`, `MarketplaceSection.tsx`, `SidebarPeriodSelector.tsx`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `productOverrides.ts`, `KuantoKustaChannelWorkspace.tsx`, `PlatformAttributionTable.tsx`, `stores/page.tsx`, `esFiscalCsv.test.ts`, `OrderSecurityTab.tsx`, `DateRangeCalendar.tsx`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.11931818181818182 - nodes in this community are weakly interconnected._