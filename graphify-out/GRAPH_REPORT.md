# Graph Report - endtropia-hub  (2026-12-01)

## Corpus Check
- 421 files · ~1,072,174 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 2393 nodes · 6802 edges · 126 communities (93 shown, 33 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `acc63343`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- createInsForgeServerClient
- catalogFeeds/feedBuilder.ts
- fraudRadar.ts
- idealo/feedBuilder.ts
- OrdersHeatmapSection.tsx
- orderNormalizer.ts
- cn
- public.upsert_orders_batch
- public.upsert_orders_batch
- formatEur
- productOverrides.ts
- 20261118130920_multitenant-core.sql
- sync-marketplaces/route.ts
- dependencies
- stores/page.tsx
- package.json
- Button
- scripts
- @radix-ui/react-separator
- 20261129140000_phase7-incident-center.sql
- lucide-react
- next.config.mjs
- properties
- channelCatalog.ts
- orderEngine.ts
- cn
- MiraklMmpClient
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- next
- ProductDetailDialog.tsx
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- KuantoKustaChannelWorkspace.tsx
- public.stores
- ingest/orders/route.ts
- requestGuards.ts
- extends
- getStoreMetricsData.ts
- backmarket/csvBuilder.ts
- public.channel_clicks
- next.config.mjs
- csvBuilder.ts
- postcss.config.mjs
- sync-catalog/route.ts
- CatalogTable.tsx
- properties
- type
- createInsForgeAdminClient
- lib/marketplaces/orders/types.ts
- kuantoKustaAdapter.ts
- auth.users
- mirakl/client.ts
- SidebarPeriodSelector.tsx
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
- SidebarPeriodSelector
- platformDiscovery.ts
- MiraklChannelWorkspace.tsx
- CatalogSection.tsx
- PlatformAttributionTable.tsx
- TableQueryBuilder
- moduleRegistry.ts
- mirakl/types.ts
- connectorTemplate.ts
- orderAdapter.ts
- OrderSecurityTab.tsx
- Button
- AppShell.tsx
- kuantokusta/config/route.ts
- BackMarketClient
- public.product_channel_states
- shared/offerHelpers.ts
- configDiff.ts
- catalog.ts
- jobWorker.ts
- 20261129133000_store-daily-kpis.sql
- MiraklInboxClient
- mirakl/syncExecutor.ts
- ref_node_crypto
- @radix-ui/react-select
- ChannelOverrideCard
- PeriodFilterBar.tsx
- tailwindcss
- backofficeLinks.ts
- DateRangeCalendar.tsx

## God Nodes (most connected - your core abstractions)
1. `createInsForgeAdminClient()` - 116 edges
2. `next` - 115 edges
3. `lucide-react` - 108 edges
4. `requireStoreRole()` - 99 edges
5. `react` - 95 edges
6. `createInsForgeServerClient()` - 80 edges
7. `assertSameOriginMutation()` - 62 edges
8. `Badge()` - 61 edges
9. `Button` - 59 edges
10. `formatEur()` - 51 edges

## Surprising Connections (you probably didn't know these)
- `BuildCatalogFeedResult` --references--> `CatalogFeedStats`  [EXTRACTED]
  src/lib/marketplaces/catalogFeeds/feedBuilder.ts → src/lib/marketplaces/catalogFeeds/types.ts
- `ProductMarketplacesTabProps` --references--> `Product`  [EXTRACTED]
  src/components/catalog/ProductMarketplacesTab.tsx → src/types/catalog.ts
- `MiraklCronExecutors` --references--> `MiraklChannelKey`  [EXTRACTED]
  src/lib/marketplaces/cronSync.ts → src/lib/marketplaces/registry.ts
- `UseMiraklChannelStateParams` --references--> `MarketplaceChannelSnapshot`  [EXTRACTED]
  src/components/marketplaces/useMiraklChannelState.ts → src/components/marketplaces/types.ts
- `LoadedStoreFeedContext` --references--> `StoreCategoryNode`  [EXTRACTED]
  src/lib/marketplaces/shared/feedLoader.ts → src/lib/marketplaces/shared/categoryTree.ts

## Import Cycles
- 2-file cycle: `src/lib/modules/moduleFilters.ts -> src/lib/modules/moduleRegistry.ts -> src/lib/modules/moduleFilters.ts`

## Communities (126 total, 33 thin omitted)

### Community 0 - "createInsForgeServerClient"
Cohesion: 0.07
Nodes (48): zod, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), crmUpdateSchema, PATCH() (+40 more)

### Community 1 - "catalogFeeds/feedBuilder.ts"
Cohesion: 0.07
Nodes (54): dynamic, GET(), RouteContext, GET(), RouteContext, GET(), RouteContext, GET() (+46 more)

### Community 2 - "fraudRadar.ts"
Cohesion: 0.30
Nodes (17): GET(), RouteContext, auditIdentityCoherence(), analyzeStoreFraudRadar(), FraudIncident, hasIdentityConflict(), isFailedOrCancelled(), areNamesSubstantiallyDifferent() (+9 more)

### Community 3 - "idealo/feedBuilder.ts"
Cohesion: 0.06
Nodes (62): dynamic, GET(), RouteContext, dynamic, GET(), dynamic, extractClientIp(), GET() (+54 more)

### Community 4 - "OrdersHeatmapSection.tsx"
Cohesion: 0.13
Nodes (27): OrdersDailyCalendar(), OrdersDailyCalendarProps, SHORT_DAYS, OrdersHeatmapSection(), OrdersHeatmapSectionProps, TimingBandsView(), TimingBandsViewProps, TimingPatternView() (+19 more)

### Community 5 - "orderNormalizer.ts"
Cohesion: 0.16
Nodes (16): MIRAKL_CHANNEL_META, MiraklChannelMeta, makePendingOrder(), makeShippingOrder(), cleanStr(), extractMiraklNif(), mapKkAddress(), mapMiraklAddress() (+8 more)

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
Cohesion: 0.11
Nodes (32): AdvancedInsightsSection(), InsightTab, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection(), getDeviceMeta(), GatewayBentoOverview(), GatewayBentoOverviewProps (+24 more)

### Community 10 - "productOverrides.ts"
Cohesion: 0.16
Nodes (21): RawOverrideRow, ChannelOverrideCardProps, DraftState, PUBLISH_OPTIONS, ProductMarketplacesTabProps, channelActivationRank(), ChannelOverrideMeta, channelSupportsCustomTitle() (+13 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.10
Nodes (25): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+17 more)

### Community 12 - "sync-marketplaces/route.ts"
Cohesion: 0.21
Nodes (13): GET(), handleSyncCron(), POST(), enqueueActiveMarketplaceSyncJobs(), BackMarketCronExecutors, CronMarketplaceConfigRow, CronSyncItemResult, isRunningTaskStale() (+5 more)

### Community 13 - "dependencies"
Cohesion: 0.07
Nodes (28): dependencies, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-dropdown-menu@^2.2.1 (+20 more)

### Community 14 - "stores/page.tsx"
Cohesion: 0.10
Nodes (15): StoresPage(), StoresPageProps, NewStoreDialog(), handleSubmit(), StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions() (+7 more)

### Community 15 - "package.json"
Cohesion: 0.11
Nodes (24): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/pg@^8.23.1 (+16 more)

### Community 16 - "Button"
Cohesion: 0.07
Nodes (50): class-variance-authority, lucide-react, react, ClaimedInvite, MemberWithEmail, LoginPage(), LoginPageProps, dynamic (+42 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.11
Nodes (21): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.store_modules, public.system_jobs (+13 more)

### Community 19 - "20261129140000_phase7-incident-center.sql"
Cohesion: 0.46
Nodes (7): idx_marketplace_messages_thread_sent, idx_marketplace_threads_store_order, idx_marketplace_threads_store_status_last, public.marketplace_messages, public.marketplace_threads, trg_marketplace_messages_immutable_store, trg_marketplace_threads_immutable_store

### Community 20 - "lucide-react"
Cohesion: 0.22
Nodes (13): CatalogFeedConditionMapper(), CatalogFeedDiagnosticCard(), CatalogFeedUrlCard(), EXTERNAL_PORTAL_BY_CHANNEL, FeedUrlCardProps, CatalogFeedWorkspace(), ChannelWorkspaceShell(), STATUS_TONE_CLS (+5 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "channelCatalog.ts"
Cohesion: 0.09
Nodes (49): BackMarketWorkspaceProps, CatalogFeedWorkspaceProps, ChannelFilterControls(), ChannelFilterControlsProps, ChannelRequestDialog(), ChannelRequestDialogProps, ChannelWorkspaceShellProps, EnabledChannelsProvider (+41 more)

### Community 24 - "orderEngine.ts"
Cohesion: 0.15
Nodes (21): GET(), handleProcessOrdersCron(), POST(), safeEqual(), verifyCronSecret(), buildStoreOrderAdapters(), AdminClient, checkSafetyBuffer() (+13 more)

### Community 25 - "cn"
Cohesion: 0.12
Nodes (26): Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, DropdownMenuSubContent, DropdownMenuSubTrigger (+18 more)

### Community 26 - "MiraklMmpClient"
Cohesion: 0.31
Nodes (6): executeClaimedJob(), MiraklMmpClient, executeMiraklChannelSync(), fetchAllStoreProducts(), persistProductSyncFeedback(), refreshMiraklImportStatus()

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "next"
Cohesion: 0.06
Nodes (39): next, GET(), RouteContext, GET(), RouteContext, GET(), RouteContext, POST() (+31 more)

### Community 30 - "ProductDetailDialog.tsx"
Cohesion: 0.23
Nodes (12): CatalogMobileCardProps, DETAIL_TABS, DetailTabId, ProductDetailDialog(), ProductDetailDialogProps, AttributesTab(), DescriptionTab(), GeneralTab() (+4 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.22
Nodes (9): scripts, build, check, db:migrate, dev, lint, start, test:core (+1 more)

### Community 33 - "KuantoKustaChannelWorkspace.tsx"
Cohesion: 0.11
Nodes (30): CategoryCommissionsCard(), KuantoKustaBackofficeLinksCard(), LOGISTICA_CUENTA_LINKS, OPERATIVA_LINKS, ShortcutGroup(), ShortcutLink, KuantoKustaChannelWorkspace(), KuantoKustaConditionMapperCard() (+22 more)

### Community 34 - "public.stores"
Cohesion: 0.13
Nodes (17): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, idx_store_invitations_email_lower (+9 more)

### Community 35 - "ingest/orders/route.ts"
Cohesion: 0.15
Nodes (22): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), POST(), RouteContext, syncBodySchema, boundedString() (+14 more)

### Community 36 - "requestGuards.ts"
Cohesion: 0.10
Nodes (27): GET(), maskSecret(), PATCH(), RouteContext, updateIntegrationSchema, GET(), RouteContext, PATCH() (+19 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "getStoreMetricsData.ts"
Cohesion: 0.06
Nodes (71): GET(), ordersQuerySchema, AdvancedInsightsSectionProps, DeviceAnalyticsSectionProps, ExpenseDialogProps, ExpenseFormProps, GrowthPill(), KpiSummaryCards() (+63 more)

### Community 39 - "backmarket/csvBuilder.ts"
Cohesion: 0.11
Nodes (30): BACKMARKET_CSV_HEADERS, BackMarketOverrideItem, BackMarketProductError, BackMarketProductItem, buildBackMarketMarketCsvs(), buildDescription(), DEFAULT_ENUM, MARKET_ENUMS (+22 more)

### Community 40 - "public.channel_clicks"
Cohesion: 0.18
Nodes (7): idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "csvBuilder.ts"
Cohesion: 0.15
Nodes (19): buildMiraklOfferCsv(), ProductCatalogItem, RFC-4180, formatMiraklCsvRow(), FormatMiraklCsvRowParams, getMiraklCsvHeader(), MiraklDiscoveryResult, marketplaceConfigSchema (+11 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.18
Nodes (13): extractSecret(), POST(), safeEqual(), computeProductContentHash(), HashableProductData, RawWooCatalogItem, sanitizeCatalogItem(), SanitizedProductPayload (+5 more)

### Community 48 - "CatalogTable.tsx"
Cohesion: 0.20
Nodes (8): CatalogChannelPills(), CatalogChannelPillsProps, PILL_STYLE, CatalogMobileCard(), CatalogTable(), CatalogTableProps, CatalogTableRow(), ChannelPill

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "createInsForgeAdminClient"
Cohesion: 0.12
Nodes (30): GET(), DELETE(), POST(), provisionSchema, GET(), PATCH(), RouteContext, storeIdSchema (+22 more)

### Community 52 - "lib/marketplaces/orders/types.ts"
Cohesion: 0.16
Nodes (17): ChannelRunOptions, formatShortagesError(), notifyShortageOnce(), primaryProductTitle(), processChannelOrdersCore(), processSingleOrder(), summarizeLines(), ChannelOrdersRunResult (+9 more)

### Community 53 - "kuantoKustaAdapter.ts"
Cohesion: 0.18
Nodes (10): extractArrayPayload(), KK_KMS_BASE_URLS, KuantoKustaCancellationReason, KuantoKustaKmsEnvironment, KuantoKustaOrderAdapter, KuantoKustaOrderAdapterOptions, parseRetryAfterMs(), resolveKuantoKustaKmsBaseUrl() (+2 more)

### Community 54 - "auth.users"
Cohesion: 0.24
Nodes (9): auth.sessions, auth.users, idx_auth_sessions_expires_at, idx_auth_sessions_user_id, idx_auth_users_email_lower, system.update_updated_at(), trg_auth_users_updated_at, public.get_store_members_with_email() (+1 more)

### Community 55 - "mirakl/client.ts"
Cohesion: 0.17
Nodes (17): MiraklConfigRow, MiraklInboxClientOptions, MiraklClientOptions, MiraklImportStatusResponse, MiraklUploadResponse, MiraklEnvironment, MiraklOrderAdapterOptions, KuantoKustaRawAddress (+9 more)

### Community 56 - "SidebarPeriodSelector.tsx"
Cohesion: 0.14
Nodes (22): PRIMARY_PRESETS, SidebarPeriodSelectorProps, isSameDay(), PeriodDialogSidebar(), PeriodDialogSidebarProps, PeriodFilterBarProps, CAPITAL_SPANISH_MONTHS, compute12MonthOptions() (+14 more)

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "marketplaces/page.tsx"
Cohesion: 0.14
Nodes (24): AdminPage(), AdminStoreRow, CatalogPage(), CatalogPageProps, IncidentsPage(), IncidentsPageProps, MarketplaceOrdersPage(), MarketplaceOrdersPageProps (+16 more)

### Community 62 - "resolveOfferEan"
Cohesion: 0.39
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
Cohesion: 0.12
Nodes (27): ActiveReservationsPanel(), ActiveReservationsPanelProps, formatDate(), CancellationReason, KuantoKustaRejectModal(), KuantoKustaRejectModalProps, MarketplaceOrdersWorkspace(), MarketplaceOrdersWorkspaceProps (+19 more)

### Community 83 - "IdealoChannelWorkspace.tsx"
Cohesion: 0.33
Nodes (10): IdealoChannelWorkspace(), IdealoConditionMapperCard(), IdealoFeedUrlCard(), IdealoFeedUrlCardProps, IdealoRulesTab(), IdealoRulesTabProps, IdealoSummaryTab(), IdealoSummaryTabProps (+2 more)

### Community 86 - "kuantokusta/feedBuilder.ts"
Cohesion: 0.12
Nodes (27): dynamic, GET(), RouteContext, buildKuantoKustaXmlFeed(), BuildKuantoKustaXmlParams, BuildKuantoKustaXmlResult, buildLinkWithUtms(), computeOfferPrices() (+19 more)

### Community 87 - "public"
Cohesion: 0.15
Nodes (10): public.stock_reservations, public.upsert_products_batch(), idx_marketplace_orders_store_recent, idx_marketplace_orders_store_status, public.marketplace_orders, public.reserve_stock_for_marketplace_order(), trg_marketplace_orders_immutable_store, trg_marketplace_orders_updated_at (+2 more)

### Community 89 - "incidents/types.ts"
Cohesion: 0.11
Nodes (31): GET(), POST(), RouteContext, POST(), RouteContext, POST(), RouteContext, createManualStoreIncident() (+23 more)

### Community 90 - "semanticAudit.ts"
Cohesion: 0.12
Nodes (27): GET(), RouteContext, MarketplaceOpsBridgeBar(), MarketplaceOpsBridgeBarProps, CATEGORY_LABELS, ReconciliationFindingsTable(), ReconciliationFindingsTableProps, SEVERITY_BADGE (+19 more)

### Community 91 - "SidebarPeriodSelector"
Cohesion: 0.26
Nodes (12): SidebarPeriodSelector(), applyPresetKey(), applySelection(), buildHref(), getTargetPath(), openDialog(), applyPresetKey(), applySelection() (+4 more)

### Community 92 - "platformDiscovery.ts"
Cohesion: 0.21
Nodes (17): GET(), PUT(), RouteContext, updateConfigBodySchema, discoverBodySchema, POST(), RouteContext, GET() (+9 more)

### Community 93 - "MiraklChannelWorkspace.tsx"
Cohesion: 0.11
Nodes (32): BackMarketChannelWorkspace(), BackMarketConnectionCard(), BackMarketSyncCard(), CategoryFilterCard(), CategoryGoogleCategoryCard(), CategoryGoogleCategoryCardProps, ConditionMapperCard(), formatLastSyncLabel() (+24 more)

### Community 94 - "CatalogSection.tsx"
Cohesion: 0.18
Nodes (10): CatalogFilterBar(), CatalogFilterBarProps, CatalogSection(), CatalogSectionProps, CHANNEL_META, ChannelPillStatus, ChannelStateInput, groupChannelPills() (+2 more)

### Community 95 - "PlatformAttributionTable.tsx"
Cohesion: 0.12
Nodes (26): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps (+18 more)

### Community 96 - "TableQueryBuilder"
Cohesion: 0.05
Nodes (47): AuthFormState, signInAction(), signInSchema, signOutAction(), POST(), getAuthCookieOptions(), isHttpsRequest(), hashPassword() (+39 more)

### Community 97 - "moduleRegistry.ts"
Cohesion: 0.15
Nodes (23): ModuleCard(), ModuleCardProps, UiModule, STATUS_OPTIONS, StoreModulesManager(), StoreOption, CategoryStats, computeModuleStats() (+15 more)

### Community 98 - "mirakl/types.ts"
Cohesion: 0.20
Nodes (12): MiraklPriceSimulatorCardProps, BuildMiraklCsvParams, CategoryMarginRule, MarketplaceConfigInput, miraklEnvironmentSchema, MiraklOfferItem, PriceStrategy, priceStrategySchema (+4 more)

### Community 100 - "connectorTemplate.ts"
Cohesion: 0.28
Nodes (4): pg@^8.23.1, pg, loadDatabaseUrl(), main()

### Community 101 - "orderAdapter.ts"
Cohesion: 0.12
Nodes (18): BackMarketClientOptions, BackMarketRawAddress, BackMarketRawOrder, BackMarketRawOrderLine, BackMarketOrderAdapter, formatBackMarketDateParam(), mapAddress(), normalizeBackMarketOrder() (+10 more)

### Community 102 - "OrderSecurityTab.tsx"
Cohesion: 0.11
Nodes (32): FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload (+24 more)

### Community 105 - "Button"
Cohesion: 0.15
Nodes (11): EMPTY_SUMMARY, IncidentCenterWorkspace(), IncidentCenterWorkspaceProps, IncidentThreadDetail(), IncidentThreadDetailProps, STATUS_LABEL, IncidentThreadList(), IncidentThreadListProps (+3 more)

### Community 106 - "AppShell.tsx"
Cohesion: 0.18
Nodes (18): AppShellProps, AppSidebar(), AppSidebarProps, buildNavGroups(), NavGroup, NavItem, StoreSwitcher(), StoreSwitcherProps (+10 more)

### Community 107 - "kuantokusta/config/route.ts"
Cohesion: 0.18
Nodes (14): generateFeedHash32(), GET(), PUT(), putBodySchema, RouteContext, bodySchema, POST(), RouteContext (+6 more)

### Community 108 - "BackMarketClient"
Cohesion: 0.26
Nodes (6): BackMarketClient, buildBackMarketAuthHeader(), executeBackMarketSync(), fetchStoreProducts(), persistBackMarketProductErrors(), refreshBackMarketTaskStatus()

### Community 109 - "public.product_channel_states"
Cohesion: 0.60
Nodes (5): idx_product_channel_states_channel, idx_product_channel_states_product, public.product_channel_states, trg_product_channel_states_immutable_store, trg_product_channel_states_updated_at

### Community 111 - "shared/offerHelpers.ts"
Cohesion: 0.18
Nodes (12): addNodeIdentifiers(), CategoryHierarchyIndex, getProductCategoryLayers(), ConditionResolution, MiraklPricingResolution, resolveMiraklOfferPricing(), RFC-4180, calculateOfferPrice() (+4 more)

### Community 113 - "configDiff.ts"
Cohesion: 0.36
Nodes (11): computeCatalogFeedConfigDiff(), computeIdealoConfigDiff(), computeKuantoKustaConfigDiff(), computeMiraklConfigDiff(), recordChange(), sameStringSet(), stableStringify(), baseIdealo (+3 more)

### Community 114 - "catalog.ts"
Cohesion: 0.20
Nodes (9): CatalogFilterParams, ProductChannelOverride, ProductCondition, ProductType, StockReservation, StockStatus, StoreModule, SyncStatus (+1 more)

### Community 115 - "jobWorker.ts"
Cohesion: 0.20
Nodes (15): GET(), handleProcessJobs(), POST(), AdminClient, runSystemJobsWorker(), JobBatchDeps, JobBatchSummary, JobItemOutcome (+7 more)

### Community 116 - "20261129133000_store-daily-kpis.sql"
Cohesion: 0.60
Nodes (4): idx_store_daily_kpis_store_date, public.refresh_store_daily_kpis(), public.store_daily_kpis, trg_store_daily_kpis_immutable_store

### Community 117 - "MiraklInboxClient"
Cohesion: 0.31
Nodes (3): MiraklInboxClient, MiraklRawThread, getMiraklBaseUrl()

### Community 118 - "mirakl/syncExecutor.ts"
Cohesion: 0.16
Nodes (13): ConfigRow, BuildMiraklCsvResult, ChannelOverrideItem, ProductCsvError, AdminClient, SyncExecutionResult, SyncStatus, SyncSummary (+5 more)

### Community 119 - "ref_node_crypto"
Cohesion: 0.38
Nodes (5): generateFeedHash32(), GET(), PUT(), putBodySchema, RouteContext

### Community 120 - "@radix-ui/react-select"
Cohesion: 0.20
Nodes (6): @astryxdesign/core@^0.7.16, @radix-ui/react-select@^2.4.1, @stylexjs/stylex@^0.19.2, @astryxdesign/core, @radix-ui/react-select, @stylexjs/stylex

### Community 121 - "ChannelOverrideCard"
Cohesion: 0.60
Nodes (6): ChannelOverrideCard(), handleReset(), handleSubmit(), persistOverride(), recordToDraft(), isDefaultOverride()

### Community 122 - "PeriodFilterBar.tsx"
Cohesion: 0.26
Nodes (12): CommissionEditDialog(), CommissionEditDialogProps, PeriodFilterBar(), PRIMARY_PRESETS, StoreGatewayCommissionsCardProps, DialogContent, DialogDescription, DialogFooter() (+4 more)

### Community 123 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

### Community 126 - "backofficeLinks.ts"
Cohesion: 0.31
Nodes (7): MiraklBackofficeLinksCard(), MiraklBackofficeLinksCardProps, buildMiraklBackofficeLinks(), isSafeHttpsOrigin(), MIRAKL_BACKOFFICE_PATHS, MiraklQuickLink, resolveMiraklBackofficeOrigin()

### Community 128 - "DateRangeCalendar.tsx"
Cohesion: 0.32
Nodes (7): DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES, startOfDay()

## Knowledge Gaps
- **8 isolated node(s):** `RFC-4180`, `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `RFC-4180` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 608 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `createInsForgeServerClient`, `catalogFeeds/feedBuilder.ts`, `fraudRadar.ts`, `idealo/feedBuilder.ts`, `formatEur`, `sync-marketplaces/route.ts`, `dependencies`, `stores/page.tsx`, `package.json`, `Button`, `channelCatalog.ts`, `orderEngine.ts`, `ProductDetailDialog.tsx`, `postcss.config.mjs`, `KuantoKustaChannelWorkspace.tsx`, `ingest/orders/route.ts`, `requestGuards.ts`, `getStoreMetricsData.ts`, `sync-catalog/route.ts`, `CatalogTable.tsx`, `createInsForgeAdminClient`, `SidebarPeriodSelector.tsx`, `marketplaces/page.tsx`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `kuantokusta/feedBuilder.ts`, `incidents/types.ts`, `semanticAudit.ts`, `platformDiscovery.ts`, `MiraklChannelWorkspace.tsx`, `TableQueryBuilder`, `OrderSecurityTab.tsx`, `AppShell.tsx`, `kuantokusta/config/route.ts`, `jobWorker.ts`, `ref_node_crypto`, `PeriodFilterBar.tsx`?**
  _High betweenness centrality (0.146) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `next/core-web-vitals`, `next/typescript` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `createInsForgeServerClient` be split into smaller, more focused modules?**
  _Cohesion score 0.06662770309760374 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `Button` to `DateRangeCalendar.tsx`, `idealo/feedBuilder.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `productOverrides.ts`, `dependencies`, `stores/page.tsx`, `package.json`, `lucide-react`, `channelCatalog.ts`, `cn`, `next`, `ProductDetailDialog.tsx`, `KuantoKustaChannelWorkspace.tsx`, `getStoreMetricsData.ts`, `backmarket/csvBuilder.ts`, `CatalogTable.tsx`, `createInsForgeAdminClient`, `SidebarPeriodSelector.tsx`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `semanticAudit.ts`, `MiraklChannelWorkspace.tsx`, `CatalogSection.tsx`, `PlatformAttributionTable.tsx`, `moduleRegistry.ts`, `mirakl/types.ts`, `OrderSecurityTab.tsx`, `Button`, `AppShell.tsx`, `PeriodFilterBar.tsx`, `backofficeLinks.ts`?**
  _High betweenness centrality (0.105) - this node is a cross-community bridge._
- **Should `catalogFeeds/feedBuilder.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06628621597892889 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Button` to `DateRangeCalendar.tsx`, `OrdersHeatmapSection.tsx`, `formatEur`, `productOverrides.ts`, `dependencies`, `stores/page.tsx`, `package.json`, `lucide-react`, `channelCatalog.ts`, `cn`, `ProductDetailDialog.tsx`, `postcss.config.mjs`, `KuantoKustaChannelWorkspace.tsx`, `CatalogTable.tsx`, `SidebarPeriodSelector.tsx`, `marketplaces/page.tsx`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `semanticAudit.ts`, `MiraklChannelWorkspace.tsx`, `CatalogSection.tsx`, `PlatformAttributionTable.tsx`, `moduleRegistry.ts`, `mirakl/types.ts`, `OrderSecurityTab.tsx`, `Button`, `AppShell.tsx`, `PeriodFilterBar.tsx`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `idealo/feedBuilder.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05517503805175038 - nodes in this community are weakly interconnected._