# Graph Report - endtropia-hub  (2026-11-29)

## Corpus Check
- 408 files · ~1,043,341 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 2326 nodes · 6628 edges · 115 communities (82 shown, 33 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 23 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e245c117`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- createInsForgeServerClient
- catalogFeeds/feedBuilder.ts
- createInsForgeAdminClient
- idealo/types.ts
- OrdersHeatmapSection.tsx
- orderNormalizer.ts
- cn
- public.upsert_orders_batch
- public.upsert_orders_batch
- formatEur
- productOverrides.ts
- 20261118130920_multitenant-core.sql
- shared/offerHelpers.ts
- dependencies
- StoreGatewayCommissionsCard.tsx
- package.json
- MultichannelPnLSection.tsx
- scripts
- @radix-ui/react-separator
- 20261129140000_phase7-incident-center.sql
- CatalogFeedWorkspace.tsx
- next.config.mjs
- properties
- channelCatalog.ts
- orderEngine.ts
- cn
- orderAdapters.ts
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- createInsForgeAdminClient
- assertSameOriginMutation
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- KuantoKustaChannelWorkspace.tsx
- public.store_members
- jobWorker.ts
- assertSafeExternalUrl
- extends
- orderMetrics.ts
- backmarket/csvBuilder.ts
- public.channel_clicks
- next.config.mjs
- csvBuilder.ts
- postcss.config.mjs
- sync-catalog/route.ts
- QuickProvisionCard.tsx
- properties
- type
- userProvisioning.ts
- lib/marketplaces/orders/types.ts
- miraklAdapter.ts
- auth.users
- KpiSummaryCards.tsx
- cn
- eans
- marketplaces/page.tsx
- resolveOfferEan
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
- public
- incidents/types.ts
- semanticAudit.ts
- getStoreMetricsData.ts
- platformDiscovery.ts
- MiraklChannelWorkspace.tsx
- channelStateStore.ts
- PlatformAttributionTable.tsx
- TableQueryBuilder
- moduleRegistry.ts
- ref_node_crypto
- connectorTemplate.ts
- BackMarketClient
- OrderSecurityTab.tsx
- react
- AppShell.tsx
- catalogFeeds/feedBuilder.ts
- public.product_channel_states
- @radix-ui/react-select
- tailwindcss
- 20261129133000_store-daily-kpis.sql
- app/page.tsx

## God Nodes (most connected - your core abstractions)
1. `next` - 111 edges
2. `createInsForgeAdminClient()` - 110 edges
3. `lucide-react` - 105 edges
4. `react` - 94 edges
5. `requireStoreRole()` - 90 edges
6. `createInsForgeServerClient()` - 78 edges
7. `Badge()` - 61 edges
8. `Button` - 59 edges
9. `assertSameOriginMutation()` - 58 edges
10. `formatEur()` - 51 edges

## Surprising Connections (you probably didn't know these)
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `public.find_order_forensic_candidates()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118163539_security-hardening.sql → migrations/20261118130920_multitenant-core.sql
- `public.refresh_store_daily_kpis()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261129133000_store-daily-kpis.sql → migrations/20261118130920_multitenant-core.sql
- `LoginForm()` --indirect_call--> `signInAction()`  [INFERRED]
  src/components/LoginForm.tsx → src/app/actions/auth.ts
- `GET()` --calls--> `createInsForgeServerClient()`  [EXTRACTED]
  src/app/api/expenses/route.ts → src/lib/insforge/server.ts

## Import Cycles
- 2-file cycle: `src/lib/modules/moduleFilters.ts -> src/lib/modules/moduleRegistry.ts -> src/lib/modules/moduleFilters.ts`

## Communities (115 total, 33 thin omitted)

### Community 0 - "createInsForgeServerClient"
Cohesion: 0.07
Nodes (47): next, GET(), RouteContext, commissionItemSchema, GET(), PUT(), RouteContext, updateCommissionsSchema (+39 more)

### Community 1 - "catalogFeeds/feedBuilder.ts"
Cohesion: 0.24
Nodes (16): buildCatalogFeedOutput(), BuildCatalogFeedParams, CatalogFeedOverrideItem, computePrices(), resolveGoogleProductCategory(), buildUrlWithUtms(), escapeXml(), formatCategoriesBreadcrumb() (+8 more)

### Community 2 - "createInsForgeAdminClient"
Cohesion: 0.11
Nodes (27): GET(), DELETE(), POST(), provisionSchema, GET(), PATCH(), RouteContext, storeIdSchema (+19 more)

### Community 3 - "idealo/types.ts"
Cohesion: 0.05
Nodes (65): dynamic, GET(), RouteContext, dynamic, GET(), EMPTY_SUMMARY, GET(), RouteContext (+57 more)

### Community 4 - "OrdersHeatmapSection.tsx"
Cohesion: 0.13
Nodes (26): OrdersDailyCalendar(), OrdersDailyCalendarProps, SHORT_DAYS, OrdersHeatmapSectionProps, TimingBandsView(), TimingBandsViewProps, TimingPatternView(), TimingPatternViewProps (+18 more)

### Community 5 - "orderNormalizer.ts"
Cohesion: 0.13
Nodes (27): MiraklImportStatusResponse, MiraklUploadResponse, MIRAKL_CHANNEL_META, MiraklChannelMeta, KuantoKustaRawAddress, KuantoKustaRawOrder, KuantoKustaRawProduct, MiraklAcceptLine (+19 more)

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
Cohesion: 0.06
Nodes (50): RawOverrideRow, CatalogFilterBar(), CatalogFilterBarProps, CatalogMobileCard(), CatalogMobileCardProps, CatalogSection(), CatalogSectionProps, CatalogTable() (+42 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.10
Nodes (25): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+17 more)

### Community 12 - "shared/offerHelpers.ts"
Cohesion: 0.21
Nodes (10): CategoryHierarchyIndex, ConditionResolution, MiraklPricingResolution, resolveMiraklOfferPricing(), RFC-4180, calculateOfferPrice(), CalculatePriceParams, CategoryMarginRule (+2 more)

### Community 13 - "dependencies"
Cohesion: 0.07
Nodes (28): dependencies, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-dropdown-menu@^2.2.1 (+20 more)

### Community 14 - "StoreGatewayCommissionsCard.tsx"
Cohesion: 0.27
Nodes (7): CommissionEditDialogProps, StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions(), StoreGatewayCommissionsCardProps, CustomGatewayFee

### Community 15 - "package.json"
Cohesion: 0.11
Nodes (24): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/pg@^8.23.1 (+16 more)

### Community 16 - "MultichannelPnLSection.tsx"
Cohesion: 0.27
Nodes (6): ExpenseDialog(), ExpenseDialogProps, ExpenseForm(), ExpenseFormProps, PRESET_CHANNELS, ChannelExpense

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.11
Nodes (21): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.store_modules, public.system_jobs (+13 more)

### Community 19 - "20261129140000_phase7-incident-center.sql"
Cohesion: 0.46
Nodes (7): idx_marketplace_messages_thread_sent, idx_marketplace_threads_store_order, idx_marketplace_threads_store_status_last, public.marketplace_messages, public.marketplace_threads, trg_marketplace_messages_immutable_store, trg_marketplace_threads_immutable_store

### Community 20 - "CatalogFeedWorkspace.tsx"
Cohesion: 0.23
Nodes (13): CatalogFeedConditionMapper(), CatalogFeedDiagnosticCard(), CatalogFeedUrlCard(), ConditionMapperProps, FeedUrlCardProps, CatalogFeedWorkspace(), CategoryGoogleCategoryCard(), CategoryGoogleCategoryCardProps (+5 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "channelCatalog.ts"
Cohesion: 0.09
Nodes (51): BackMarketWorkspaceProps, CatalogFeedWorkspaceProps, ChannelFilterControls(), ChannelFilterControlsProps, ChannelRequestDialog(), ChannelRequestDialogProps, ChannelWorkspaceShellProps, EnabledChannelsContext (+43 more)

### Community 24 - "orderEngine.ts"
Cohesion: 0.16
Nodes (19): GET(), handleProcessOrdersCron(), POST(), safeEqual(), verifyCronSecret(), AdminClient, checkSafetyBuffer(), loadStoreProductIndex() (+11 more)

### Community 25 - "cn"
Cohesion: 0.10
Nodes (31): StoreSwitcher(), Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, DropdownMenuContent (+23 more)

### Community 26 - "orderAdapters.ts"
Cohesion: 0.15
Nodes (9): parseBackMarketExtraSettings(), MiraklMmpClient, KuantoKustaOrderAdapter, KuantoKustaOrderAdapterOptions, MiraklOrderAdapter, buildStoreOrderAdapters(), ConfigRow, CredRow (+1 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "createInsForgeAdminClient"
Cohesion: 0.11
Nodes (21): GET(), RouteContext, POST(), RouteContext, GET(), RouteContext, POST(), RouteContext (+13 more)

### Community 30 - "assertSameOriginMutation"
Cohesion: 0.13
Nodes (18): zod, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), crmUpdateSchema, PATCH() (+10 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.22
Nodes (9): scripts, build, check, db:migrate, dev, lint, start, test:core (+1 more)

### Community 33 - "KuantoKustaChannelWorkspace.tsx"
Cohesion: 0.13
Nodes (25): KuantoKustaChannelWorkspace(), KuantoKustaConditionMapperCard(), KuantoKustaConditionMapperCardProps, KuantoKustaKmsKeyCard(), KuantoKustaKmsKeyCardProps, KuantoKustaRulesPanel(), KuantoKustaRulesPanelProps, KuantoKustaFeedUrlCard() (+17 more)

### Community 34 - "public.store_members"
Cohesion: 0.13
Nodes (17): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, idx_store_invitations_email_lower (+9 more)

### Community 35 - "jobWorker.ts"
Cohesion: 0.05
Nodes (66): GET(), handleProcessJobs(), POST(), GET(), handleSyncCron(), POST(), extractSecret(), normalizeBodyItems() (+58 more)

### Community 36 - "assertSafeExternalUrl"
Cohesion: 0.14
Nodes (17): GET(), maskSecret(), PATCH(), RouteContext, updateIntegrationSchema, POST(), RouteContext, syncBodySchema (+9 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "orderMetrics.ts"
Cohesion: 0.38
Nodes (10): DEFAULT_MARKETPLACE_CHANNELS, estimateGatewayFee(), normalizeChannelSlug(), resolveGatewayKey(), computeGatewayMetrics(), computeMultichannelPnL(), computeOrdersKpis(), computePlatformAttribution() (+2 more)

### Community 39 - "backmarket/csvBuilder.ts"
Cohesion: 0.10
Nodes (31): BACKMARKET_CSV_HEADERS, BackMarketOverrideItem, BackMarketProductError, BackMarketProductItem, buildBackMarketMarketCsvs(), buildDescription(), DEFAULT_ENUM, MARKET_ENUMS (+23 more)

### Community 40 - "public.channel_clicks"
Cohesion: 0.18
Nodes (7): idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "csvBuilder.ts"
Cohesion: 0.09
Nodes (38): ConfigRow, SyncStatusCardProps, UseMiraklChannelStateParams, BuildMiraklCsvParams, BuildMiraklCsvResult, buildMiraklOfferCsv(), ChannelOverrideItem, ProductCatalogItem (+30 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.18
Nodes (14): extractSecret(), POST(), safeEqual(), POST(), RouteContext, syncCatalogBodySchema, RawWooCatalogItem, sanitizeCatalogItem() (+6 more)

### Community 48 - "QuickProvisionCard.tsx"
Cohesion: 0.10
Nodes (25): class-variance-authority, ClaimedInvite, MemberWithEmail, dynamic, SignupPage(), QuickProvisionCard(), QuickProvisionCardProps, AdminDirectorySection() (+17 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "userProvisioning.ts"
Cohesion: 0.23
Nodes (11): acceptSchema, POST(), ROLE_RANK, dynamic, InvitePage(), InvitePageProps, buildInviteUrl(), generateInvitationToken() (+3 more)

### Community 52 - "lib/marketplaces/orders/types.ts"
Cohesion: 0.16
Nodes (21): ChannelRunOptions, formatShortagesError(), notifyShortageOnce(), primaryProductTitle(), processChannelOrdersCore(), processSingleOrder(), summarizeLines(), ExistingMarketplaceOrderState (+13 more)

### Community 53 - "miraklAdapter.ts"
Cohesion: 0.43
Nodes (5): buildMiraklBackofficeLinks(), isSafeHttpsOrigin(), MIRAKL_BACKOFFICE_PATHS, MiraklQuickLink, resolveMiraklBackofficeOrigin()

### Community 54 - "auth.users"
Cohesion: 0.24
Nodes (9): auth.sessions, auth.users, idx_auth_sessions_expires_at, idx_auth_sessions_user_id, idx_auth_users_email_lower, system.update_updated_at(), trg_auth_users_updated_at, public.get_store_members_with_email() (+1 more)

### Community 55 - "KpiSummaryCards.tsx"
Cohesion: 0.60
Nodes (4): GrowthPill(), KpiSummaryCards(), KpiSummaryCardsProps, PeriodComparison

### Community 56 - "cn"
Cohesion: 0.07
Nodes (56): DETAIL_TABS, DetailTabId, ProductDetailDialog(), AttributesTab(), DescriptionTab(), GeneralTab(), CommissionEditDialog(), DateRangeCalendar() (+48 more)

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "marketplaces/page.tsx"
Cohesion: 0.16
Nodes (23): AdminPage(), AdminStoreRow, CatalogPage(), CatalogPageProps, IncidentsPage(), IncidentsPageProps, LoginPage(), LoginPageProps (+15 more)

### Community 62 - "resolveOfferEan"
Cohesion: 0.33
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

### Community 83 - "IdealoChannelWorkspace.tsx"
Cohesion: 0.19
Nodes (20): IdealoChannelWorkspace(), IdealoConditionMapperCard(), IdealoFeedUrlCard(), IdealoFeedUrlCardProps, IdealoRulesTab(), IdealoRulesTabProps, IdealoSummaryTab(), IdealoSummaryTabProps (+12 more)

### Community 86 - "kuantokusta/feedBuilder.ts"
Cohesion: 0.12
Nodes (28): dynamic, GET(), RouteContext, buildKuantoKustaXmlFeed(), BuildKuantoKustaXmlParams, BuildKuantoKustaXmlResult, buildLinkWithUtms(), computeOfferPrices() (+20 more)

### Community 87 - "public"
Cohesion: 0.15
Nodes (10): public.stock_reservations, public.upsert_products_batch(), idx_marketplace_orders_store_recent, idx_marketplace_orders_store_status, public.marketplace_orders, public.reserve_stock_for_marketplace_order(), trg_marketplace_orders_immutable_store, trg_marketplace_orders_updated_at (+2 more)

### Community 89 - "incidents/types.ts"
Cohesion: 0.07
Nodes (41): GET(), POST(), RouteContext, POST(), RouteContext, POST(), RouteContext, GET() (+33 more)

### Community 90 - "semanticAudit.ts"
Cohesion: 0.12
Nodes (27): GET(), RouteContext, MarketplaceOpsBridgeBar(), MarketplaceOpsBridgeBarProps, CATEGORY_LABELS, ReconciliationFindingsTable(), ReconciliationFindingsTableProps, SEVERITY_BADGE (+19 more)

### Community 91 - "getStoreMetricsData.ts"
Cohesion: 0.12
Nodes (30): GET(), ordersQuerySchema, computePeriodComparison(), formatDayOfWeek(), normalizeCities(), normalizeDevices(), SPANISH_DAYS, OrdersKpiSummary (+22 more)

### Community 92 - "platformDiscovery.ts"
Cohesion: 0.21
Nodes (17): GET(), PUT(), RouteContext, updateConfigBodySchema, discoverBodySchema, POST(), RouteContext, GET() (+9 more)

### Community 93 - "MiraklChannelWorkspace.tsx"
Cohesion: 0.09
Nodes (38): BackMarketChannelWorkspace(), BackMarketConnectionCard(), BackMarketSyncCard(), CategoryCommissionsCard(), CategoryFilterCard(), ChannelWorkspaceShell(), STATUS_TONE_CLS, ConditionMapperCard() (+30 more)

### Community 94 - "channelStateStore.ts"
Cohesion: 0.38
Nodes (5): AdminUpsertDb, buildChannelStateRows(), ChannelStateProductError, persistChannelSyncStates(), ProductChannelStateRow

### Community 95 - "PlatformAttributionTable.tsx"
Cohesion: 0.12
Nodes (28): lucide-react, AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout() (+20 more)

### Community 96 - "TableQueryBuilder"
Cohesion: 0.05
Nodes (47): AuthFormState, signInAction(), signInSchema, signOutAction(), POST(), getAuthCookieOptions(), isHttpsRequest(), hashPassword() (+39 more)

### Community 97 - "moduleRegistry.ts"
Cohesion: 0.15
Nodes (23): ModuleCard(), ModuleCardProps, UiModule, STATUS_OPTIONS, StoreModulesManager(), StoreOption, CategoryStats, computeModuleStats() (+15 more)

### Community 98 - "ref_node_crypto"
Cohesion: 0.18
Nodes (10): generateFeedHash32(), GET(), PUT(), putBodySchema, RouteContext, PATCH(), RouteContext, updateProductSchema (+2 more)

### Community 100 - "connectorTemplate.ts"
Cohesion: 0.28
Nodes (4): pg@^8.23.1, pg, loadDatabaseUrl(), main()

### Community 101 - "BackMarketClient"
Cohesion: 0.14
Nodes (13): BackMarketClient, BackMarketClientOptions, BackMarketRawAddress, BackMarketRawOrder, BackMarketRawOrderLine, buildBackMarketAuthHeader(), BackMarketOrderAdapter, formatBackMarketDateParam() (+5 more)

### Community 102 - "OrderSecurityTab.tsx"
Cohesion: 0.08
Nodes (54): GET(), RouteContext, FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, LEAD_OPTIONS, OrderCommercialTab() (+46 more)

### Community 105 - "react"
Cohesion: 0.06
Nodes (38): react, StoresPage(), StoresPageProps, AcceptInviteForm(), AcceptInviteFormProps, EMPTY_SUMMARY, IncidentCenterWorkspace(), IncidentCenterWorkspaceProps (+30 more)

### Community 106 - "AppShell.tsx"
Cohesion: 0.18
Nodes (12): AppShellProps, AppSidebar(), AppSidebarProps, buildNavGroups(), NavGroup, NavItem, StoreSwitcherProps, ThemeToggle() (+4 more)

### Community 108 - "catalogFeeds/feedBuilder.ts"
Cohesion: 0.10
Nodes (29): dynamic, GET(), RouteContext, GET(), RouteContext, CatalogFeedProductItem, buildParsedConfig(), computeCatalogFeedStatsForStore() (+21 more)

### Community 109 - "public.product_channel_states"
Cohesion: 0.60
Nodes (5): idx_product_channel_states_channel, idx_product_channel_states_product, public.product_channel_states, trg_product_channel_states_immutable_store, trg_product_channel_states_updated_at

### Community 111 - "@radix-ui/react-select"
Cohesion: 0.20
Nodes (6): @astryxdesign/core@^0.7.16, @radix-ui/react-select@^2.4.1, @stylexjs/stylex@^0.19.2, @astryxdesign/core, @radix-ui/react-select, @stylexjs/stylex

### Community 114 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

### Community 116 - "20261129133000_store-daily-kpis.sql"
Cohesion: 0.60
Nodes (4): idx_store_daily_kpis_store_date, public.refresh_store_daily_kpis(), public.store_daily_kpis, trg_store_daily_kpis_immutable_store

### Community 119 - "app/page.tsx"
Cohesion: 0.15
Nodes (18): HomePage(), HomePageProps, AdvancedInsightsSection(), AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection() (+10 more)

## Knowledge Gaps
- **8 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `RFC-4180`, `RFC-4180` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 582 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `createInsForgeServerClient` to `createInsForgeAdminClient`, `idealo/types.ts`, `formatEur`, `productOverrides.ts`, `dependencies`, `package.json`, `MultichannelPnLSection.tsx`, `channelCatalog.ts`, `orderEngine.ts`, `cn`, `createInsForgeAdminClient`, `assertSameOriginMutation`, `postcss.config.mjs`, `KuantoKustaChannelWorkspace.tsx`, `jobWorker.ts`, `assertSafeExternalUrl`, `sync-catalog/route.ts`, `QuickProvisionCard.tsx`, `userProvisioning.ts`, `cn`, `marketplaces/page.tsx`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `kuantokusta/feedBuilder.ts`, `incidents/types.ts`, `semanticAudit.ts`, `getStoreMetricsData.ts`, `platformDiscovery.ts`, `MiraklChannelWorkspace.tsx`, `PlatformAttributionTable.tsx`, `TableQueryBuilder`, `ref_node_crypto`, `OrderSecurityTab.tsx`, `react`, `AppShell.tsx`, `catalogFeeds/feedBuilder.ts`, `app/page.tsx`?**
  _High betweenness centrality (0.119) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `RFC-4180` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `createInsForgeServerClient` be split into smaller, more focused modules?**
  _Cohesion score 0.07191961924907457 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `PlatformAttributionTable.tsx` to `idealo/types.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `productOverrides.ts`, `dependencies`, `StoreGatewayCommissionsCard.tsx`, `package.json`, `MultichannelPnLSection.tsx`, `CatalogFeedWorkspace.tsx`, `channelCatalog.ts`, `cn`, `KuantoKustaChannelWorkspace.tsx`, `backmarket/csvBuilder.ts`, `QuickProvisionCard.tsx`, `userProvisioning.ts`, `KpiSummaryCards.tsx`, `cn`, `marketplaces/page.tsx`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `semanticAudit.ts`, `MiraklChannelWorkspace.tsx`, `moduleRegistry.ts`, `OrderSecurityTab.tsx`, `react`, `AppShell.tsx`, `app/page.tsx`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Should `createInsForgeAdminClient` be split into smaller, more focused modules?**
  _Cohesion score 0.10952380952380952 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `OrdersHeatmapSection.tsx`, `formatEur`, `productOverrides.ts`, `dependencies`, `StoreGatewayCommissionsCard.tsx`, `package.json`, `MultichannelPnLSection.tsx`, `CatalogFeedWorkspace.tsx`, `channelCatalog.ts`, `cn`, `postcss.config.mjs`, `KuantoKustaChannelWorkspace.tsx`, `backmarket/csvBuilder.ts`, `csvBuilder.ts`, `QuickProvisionCard.tsx`, `cn`, `marketplaces/page.tsx`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `semanticAudit.ts`, `MiraklChannelWorkspace.tsx`, `PlatformAttributionTable.tsx`, `moduleRegistry.ts`, `OrderSecurityTab.tsx`, `AppShell.tsx`, `app/page.tsx`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `idealo/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05228105228105228 - nodes in this community are weakly interconnected._