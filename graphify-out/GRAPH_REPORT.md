# Graph Report - endtropia-hub  (2026-12-04)

## Corpus Check
- 455 files · ~1,085,089 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 2555 nodes · 7500 edges · 130 communities (94 shown, 36 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d9a2ae15`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- requireStoreRole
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
- orderMetrics.ts
- dependencies
- ingest/orders/route.ts
- package.json
- lucide-react
- scripts
- @radix-ui/react-separator
- Badge
- marketplaces/types.ts
- next.config.mjs
- properties
- channelCatalog.ts
- orderEngine.ts
- cn
- backofficeLinks.ts
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- shared/offerHelpers.ts
- ProductDetailDialog.tsx
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- KuantoKustaChannelWorkspace.tsx
- public.stores
- jobWorker.ts
- assertSafeExternalUrl
- extends
- KpiSummaryCards.tsx
- react
- public.channel_clicks
- next.config.mjs
- mirakl/csvBuilder.ts
- postcss.config.mjs
- sync-catalog/route.ts
- AppShell.tsx
- properties
- type
- assertSameOriginMutation
- lib/marketplaces/orders/types.ts
- kuantoKustaAdapter.ts
- auth.users
- getStoreMetricsData.ts
- SidebarPeriodSelector.tsx
- eans
- marketplaces/page.tsx
- catalog.ts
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
- stores/page.tsx
- merchantId
- merchantName
- packagingUnit
- replica
- size
- sku
- IdealoChannelWorkspace.tsx
- twoManHandlingFee
- overrides/route.ts
- public
- incidents/types.ts
- semanticAudit.ts
- getPgPool
- idealo/config/route.ts
- MiraklChannelWorkspace.tsx
- members/route.ts
- formatEur
- TableQueryBuilder
- moduleRegistry.ts
- backmarket/types.ts
- connectorTemplate.ts
- orderAdapters.ts
- verify/page.tsx
- marketplaces/page.tsx
- ChannelWorkspaceShell.tsx
- createStoreCache
- 20261129140000_phase7-incident-center.sql
- public.product_channel_states
- kuantokusta/feedBuilder.ts
- configDiff.ts
- feeds/[channel]/config/route.ts
- next
- 20261129133000_store-daily-kpis.sql
- mirakl/types.ts
- resolveOfferEan
- orderAdapters.ts
- mirakl/syncExecutor.ts
- CatalogTable.tsx
- CatalogSection.tsx
- tailwindcss
- 20261202135000_auth-bruteforce-and-password-resets.sql
- qrcode
- SecurityTotpSection

## God Nodes (most connected - your core abstractions)
1. `next` - 128 edges
2. `createInsForgeAdminClient()` - 118 edges
3. `lucide-react` - 118 edges
4. `react` - 103 edges
5. `requireStoreRole()` - 99 edges
6. `createInsForgeServerClient()` - 80 edges
7. `assertSameOriginMutation()` - 72 edges
8. `Badge()` - 69 edges
9. `Button` - 67 edges
10. `formatEur()` - 51 edges

## Surprising Connections (you probably didn't know these)
- `LoadedStoreFeedContext` --references--> `StoreCategoryNode`  [EXTRACTED]
  src/lib/marketplaces/shared/feedLoader.ts → src/lib/marketplaces/shared/categoryTree.ts
- `ChannelRequestDialogProps` --references--> `ChannelCatalogEntry`  [EXTRACTED]
  src/components/marketplaces/ChannelRequestDialog.tsx → src/lib/marketplaces/channelCatalog.ts
- `UncontractedChannelCardProps` --references--> `ChannelCatalogEntry`  [EXTRACTED]
  src/components/marketplaces/UncontractedChannelCard.tsx → src/lib/marketplaces/channelCatalog.ts
- `PartitionedHubChannels` --references--> `ChannelCatalogEntry`  [EXTRACTED]
  src/lib/marketplaces/hubCatalog.ts → src/lib/marketplaces/channelCatalog.ts
- `StoreProductIndex` --references--> `PimProductMatch`  [EXTRACTED]
  src/lib/marketplaces/orders/orderEngine.ts → src/lib/marketplaces/orders/types.ts

## Import Cycles
- 2-file cycle: `src/lib/modules/moduleFilters.ts -> src/lib/modules/moduleRegistry.ts -> src/lib/modules/moduleFilters.ts`

## Communities (130 total, 36 thin omitted)

### Community 0 - "requireStoreRole"
Cohesion: 0.07
Nodes (53): GET(), RouteContext, commissionItemSchema, GET(), PUT(), RouteContext, updateCommissionsSchema, GET() (+45 more)

### Community 1 - "catalogFeeds/feedBuilder.ts"
Cohesion: 0.06
Nodes (57): dynamic, GET(), RouteContext, GET(), RouteContext, GET(), RouteContext, GET() (+49 more)

### Community 2 - "fraudRadar.ts"
Cohesion: 0.05
Nodes (79): GET(), RouteContext, FraudWorkspace(), FraudWorkspaceProps, FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps (+71 more)

### Community 3 - "idealo/feedBuilder.ts"
Cohesion: 0.05
Nodes (61): dynamic, GET(), RouteContext, dynamic, GET(), dynamic, extractClientIp(), GET() (+53 more)

### Community 4 - "OrdersHeatmapSection.tsx"
Cohesion: 0.08
Nodes (46): AdvancedInsightsSection(), AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection(), getDeviceMeta(), MultichannelPnLSection() (+38 more)

### Community 5 - "orderNormalizer.ts"
Cohesion: 0.12
Nodes (26): MiraklImportStatusResponse, MiraklUploadResponse, MIRAKL_CHANNEL_META, MiraklChannelMeta, KuantoKustaRawAddress, KuantoKustaRawOrder, KuantoKustaRawProduct, KuantoKustaServicePoint (+18 more)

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
Nodes (21): GatewayBentoOverview(), GatewayBentoOverviewProps, GatewayKpiHeader(), GatewayKpiHeaderProps, GatewayAnalyticsSection(), GatewayAnalyticsSectionProps, GatewayCardGrid(), GatewayCardGridProps (+13 more)

### Community 10 - "productOverrides.ts"
Cohesion: 0.18
Nodes (18): ChannelOverrideCardProps, PUBLISH_OPTIONS, ProductMarketplacesTabProps, channelActivationRank(), ChannelOverrideMeta, channelSupportsCustomTitle(), computeEffectiveChannelStock(), DEFAULT_OVERRIDE_VALUES (+10 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.10
Nodes (25): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+17 more)

### Community 12 - "orderMetrics.ts"
Cohesion: 0.11
Nodes (32): AttributionDetailDrilldownProps, MultichannelPnLSectionProps, ChannelBillingModel, CommissionRule, DEFAULT_GATEWAY_COMMISSIONS, DEFAULT_MARKETPLACE_CHANNELS, estimateGatewayFee(), MarketplaceChannelConfig (+24 more)

### Community 13 - "dependencies"
Cohesion: 0.07
Nodes (30): dependencies, @astryxdesign/core@^0.7.16, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dropdown-menu@^2.2.1, @radix-ui/react-select@^2.4.1 (+22 more)

### Community 14 - "ingest/orders/route.ts"
Cohesion: 0.15
Nodes (22): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), POST(), RouteContext, syncBodySchema, boundedString() (+14 more)

### Community 15 - "package.json"
Cohesion: 0.11
Nodes (26): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/pg@^8.23.1 (+18 more)

### Community 16 - "lucide-react"
Cohesion: 0.14
Nodes (9): lucide-react, QuickProvisionCard(), QuickProvisionCardProps, AdminStoreRow, NavTabsProps, SecurityTotpSectionProps, ROLE_LABELS, SuperAdminConsole() (+1 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.11
Nodes (21): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.store_modules, public.system_jobs (+13 more)

### Community 19 - "Badge"
Cohesion: 0.12
Nodes (19): class-variance-authority, dynamic, InvitePage(), InvitePageProps, dynamic, ResetPasswordPage(), ResetPasswordPageProps, AcceptInviteForm() (+11 more)

### Community 20 - "marketplaces/types.ts"
Cohesion: 0.15
Nodes (18): CatalogFeedConditionMapper(), CatalogFeedDiagnosticCard(), CatalogFeedUrlCard(), CatalogFeedWorkspace(), CategoryFilterCard(), CategoryGoogleCategoryCard(), CategoryGoogleCategoryCardProps, CategoryMarginsTable() (+10 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "channelCatalog.ts"
Cohesion: 0.10
Nodes (37): ChannelFilterControls(), ChannelFilterControlsProps, ChannelRequestDialog(), ChannelRequestDialogProps, EnabledChannelsProvider, ExpandChannelCard(), formatShortDate(), buildHubCardPresentation() (+29 more)

### Community 24 - "orderEngine.ts"
Cohesion: 0.18
Nodes (18): GET(), handleProcessOrdersCron(), POST(), safeEqual(), verifyCronSecret(), AdminClient, checkSafetyBuffer(), loadStoreProductIndex() (+10 more)

### Community 25 - "cn"
Cohesion: 0.12
Nodes (26): Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, DropdownMenuSubContent, DropdownMenuSubTrigger (+18 more)

### Community 26 - "backofficeLinks.ts"
Cohesion: 0.39
Nodes (6): MiraklBackofficeLinksCard(), buildMiraklBackofficeLinks(), isSafeHttpsOrigin(), MIRAKL_BACKOFFICE_PATHS, MiraklQuickLink, resolveMiraklBackofficeOrigin()

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "shared/offerHelpers.ts"
Cohesion: 0.20
Nodes (13): addNodeIdentifiers(), CategoryHierarchyIndex, getProductCategoryLayers(), ConditionResolution, MiraklPricingResolution, resolveMiraklCanon(), resolveMiraklOfferPricing(), RFC-4180 (+5 more)

### Community 30 - "ProductDetailDialog.tsx"
Cohesion: 0.31
Nodes (7): DETAIL_TABS, DetailTabId, ProductDetailDialog(), AttributesTab(), DescriptionTab(), GeneralTab(), ProductMarketplacesTab()

### Community 31 - "postcss.config.mjs"
Cohesion: 0.22
Nodes (8): next-themes@^0.4.6, next-themes, fontMono, fontSans, metadata, RootLayout(), viewport, ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.22
Nodes (9): scripts, build, check, db:migrate, dev, lint, start, test:core (+1 more)

### Community 33 - "KuantoKustaChannelWorkspace.tsx"
Cohesion: 0.10
Nodes (32): KuantoKustaBackofficeLinksCard(), LOGISTICA_CUENTA_LINKS, OPERATIVA_LINKS, ShortcutGroup(), ShortcutLink, KuantoKustaChannelWorkspace(), KuantoKustaConditionMapperCard(), KuantoKustaConditionMapperCardProps (+24 more)

### Community 34 - "public.stores"
Cohesion: 0.13
Nodes (17): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, idx_store_invitations_email_lower (+9 more)

### Community 35 - "jobWorker.ts"
Cohesion: 0.09
Nodes (35): GET(), handleProcessJobs(), POST(), GET(), handleSyncCron(), POST(), GET(), RouteContext (+27 more)

### Community 36 - "assertSafeExternalUrl"
Cohesion: 0.15
Nodes (15): PATCH(), PATCH(), RouteContext, updateProductSchema, POST(), RouteContext, syncCatalogBodySchema, POST() (+7 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "KpiSummaryCards.tsx"
Cohesion: 0.60
Nodes (4): GrowthPill(), KpiSummaryCards(), KpiSummaryCardsProps, PeriodComparison

### Community 39 - "react"
Cohesion: 0.09
Nodes (25): react, ExpenseDialog(), ExpenseDialogProps, ExpenseForm(), ExpenseFormProps, PRESET_CHANNELS, EMPTY_SUMMARY, IncidentCenterWorkspace() (+17 more)

### Community 40 - "public.channel_clicks"
Cohesion: 0.18
Nodes (7): idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "mirakl/csvBuilder.ts"
Cohesion: 0.17
Nodes (20): BuildMiraklCsvParams, buildMiraklOfferCsv(), ProductCatalogItem, RFC-4180, formatMiraklCsvRow(), FormatMiraklCsvRowParams, getMiraklCsvHeader(), MiraklDiscoveryResult (+12 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.18
Nodes (13): extractSecret(), POST(), safeEqual(), computeProductContentHash(), HashableProductData, RawWooCatalogItem, sanitizeCatalogItem(), SanitizedProductPayload (+5 more)

### Community 48 - "AppShell.tsx"
Cohesion: 0.25
Nodes (10): AppSidebar(), buildNavGroups(), NavGroup, NavItem, StoreSwitcher(), ThemeToggle(), DropdownMenuContent, DropdownMenuItem (+2 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "assertSameOriginMutation"
Cohesion: 0.10
Nodes (27): GET(), DELETE(), provisionSchema, GET(), PATCH(), RouteContext, storeIdSchema, StoreModuleDbRow (+19 more)

### Community 52 - "lib/marketplaces/orders/types.ts"
Cohesion: 0.16
Nodes (22): ChannelRunOptions, formatShortagesError(), notifyShortageOnce(), primaryProductTitle(), processSingleOrder(), summarizeLines(), ChannelOrdersRunResult, ExistingMarketplaceOrderState (+14 more)

### Community 53 - "kuantoKustaAdapter.ts"
Cohesion: 0.18
Nodes (11): extractArrayPayload(), KK_KMS_BASE_URLS, KuantoKustaCancellationReason, KuantoKustaKmsEnvironment, KuantoKustaOrderAdapter, KuantoKustaOrderAdapterOptions, parseRetryAfterMs(), resolveKuantoKustaKmsBaseUrl() (+3 more)

### Community 54 - "auth.users"
Cohesion: 0.16
Nodes (14): auth.sessions, auth.users, idx_auth_sessions_expires_at, idx_auth_sessions_user_id, idx_auth_users_email_lower, system.update_updated_at(), trg_auth_users_updated_at, public.get_store_members_with_email() (+6 more)

### Community 55 - "getStoreMetricsData.ts"
Cohesion: 0.10
Nodes (25): GET(), ordersQuerySchema, DeviceAnalyticsSectionProps, buildMetricsCacheKey(), buildStoreMetricsPrefix(), CacheEntry, MetricsCacheKeyInput, storeCache (+17 more)

### Community 56 - "SidebarPeriodSelector.tsx"
Cohesion: 0.07
Nodes (57): AdminDirectorySection(), AdminDirectorySectionProps, CommissionEditDialog(), CommissionEditDialogProps, DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS (+49 more)

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "marketplaces/page.tsx"
Cohesion: 0.12
Nodes (34): AdminPage(), AdminStoreRow, CatalogPage(), CatalogPageProps, FraudPage(), FraudPageProps, IncidentsPage(), IncidentsPageProps (+26 more)

### Community 62 - "catalog.ts"
Cohesion: 0.17
Nodes (14): CatalogMobileCardProps, ProductDetailDialogProps, GeneralTabProps, CatalogFilterParams, Product, ProductChannelOverride, ProductCondition, ProductStatus (+6 more)

### Community 64 - "condition"
Cohesion: 0.67
Nodes (3): enum, type, condition

### Community 65 - "conditionType"
Cohesion: 0.67
Nodes (3): enum, type, conditionType

### Community 67 - "fulfillmentType"
Cohesion: 0.67
Nodes (3): enum, type, fulfillmentType

### Community 76 - "stores/page.tsx"
Cohesion: 0.07
Nodes (26): LoginPage(), LoginPageProps, dynamic, SignupPage(), StoresPage(), StoresPageProps, initialState, LoginForm() (+18 more)

### Community 83 - "IdealoChannelWorkspace.tsx"
Cohesion: 0.26
Nodes (12): IdealoChannelWorkspace(), IdealoConditionMapperCard(), IdealoFeedUrlCard(), IdealoFeedUrlCardProps, IdealoRulesTab(), IdealoRulesTabProps, IdealoSummaryTab(), IdealoSummaryTabProps (+4 more)

### Community 86 - "overrides/route.ts"
Cohesion: 0.21
Nodes (14): GET(), mapOverrideRow(), PUT(), RawOverrideRow, RouteContext, uuidSchema, ChannelOverrideCard(), handleReset() (+6 more)

### Community 87 - "public"
Cohesion: 0.15
Nodes (10): public.stock_reservations, public.upsert_products_batch(), idx_marketplace_orders_store_recent, idx_marketplace_orders_store_status, public.marketplace_orders, public.reserve_stock_for_marketplace_order(), trg_marketplace_orders_immutable_store, trg_marketplace_orders_updated_at (+2 more)

### Community 89 - "incidents/types.ts"
Cohesion: 0.07
Nodes (43): GET(), POST(), RouteContext, POST(), RouteContext, POST(), RouteContext, GET() (+35 more)

### Community 90 - "semanticAudit.ts"
Cohesion: 0.12
Nodes (27): GET(), RouteContext, MarketplaceOpsBridgeBar(), MarketplaceOpsBridgeBarProps, CATEGORY_LABELS, ReconciliationFindingsTable(), ReconciliationFindingsTableProps, SEVERITY_BADGE (+19 more)

### Community 91 - "getPgPool"
Cohesion: 0.07
Nodes (79): AuthFormState, signInAction(), signInSchema, signOutAction(), signOutToLoginAction(), DELETE(), PATCH(), POST() (+71 more)

### Community 92 - "idealo/config/route.ts"
Cohesion: 0.43
Nodes (6): generateFeedHash32(), GET(), PUT(), putBodySchema, RouteContext, parseIdealoExtraSettings()

### Community 93 - "MiraklChannelWorkspace.tsx"
Cohesion: 0.19
Nodes (18): BackMarketChannelWorkspace(), BackMarketConnectionCard(), BackMarketSyncCard(), CategoryCommissionsCard(), ConditionMapperCard(), formatLastSyncLabel(), MiraklChannelWorkspace(), MiraklDiscoveryPanel() (+10 more)

### Community 94 - "members/route.ts"
Cohesion: 0.16
Nodes (26): POST(), LockedInviteRow, DELETE(), GET(), inviteMemberSchema, MemberWithEmail, PATCH(), patchMemberSchema (+18 more)

### Community 95 - "formatEur"
Cohesion: 0.16
Nodes (21): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps, AttributionVisualCards() (+13 more)

### Community 96 - "TableQueryBuilder"
Cohesion: 0.07
Nodes (27): DbAuthMode, runWithDbMode(), createDatabaseClient(), DatabaseClient, DbRow, TableQueryBuilder, DbError, DbResult (+19 more)

### Community 97 - "moduleRegistry.ts"
Cohesion: 0.15
Nodes (23): ModuleCard(), ModuleCardProps, UiModule, STATUS_OPTIONS, StoreModulesManager(), StoreOption, CategoryStats, computeModuleStats() (+15 more)

### Community 98 - "backmarket/types.ts"
Cohesion: 0.10
Nodes (33): BACKMARKET_CSV_HEADERS, BackMarketOverrideItem, BackMarketProductError, BackMarketProductItem, buildBackMarketMarketCsvs(), buildDescription(), DEFAULT_ENUM, MARKET_ENUMS (+25 more)

### Community 100 - "connectorTemplate.ts"
Cohesion: 0.33
Nodes (4): pg@^8.23.1, pg, loadDatabaseUrl(), main()

### Community 101 - "orderAdapters.ts"
Cohesion: 0.14
Nodes (13): BackMarketClient, BackMarketClientOptions, BackMarketRawAddress, BackMarketRawOrder, BackMarketRawOrderLine, buildBackMarketAuthHeader(), BackMarketOrderAdapter, formatBackMarketDateParam() (+5 more)

### Community 102 - "verify/page.tsx"
Cohesion: 0.38
Nodes (4): dynamic, LoginVerifyPage(), MfaVerifyForm(), MfaVerifyFormProps

### Community 105 - "marketplaces/page.tsx"
Cohesion: 0.27
Nodes (14): BackMarketWorkspaceProps, CatalogFeedWorkspaceProps, ChannelWorkspaceShellProps, ExpandChannelCardProps, IdealoChannelWorkspaceProps, KuantoKustaChannelWorkspaceProps, MarketplaceCatalogViewProps, MarketplaceHubViewProps (+6 more)

### Community 106 - "ChannelWorkspaceShell.tsx"
Cohesion: 0.43
Nodes (5): ChannelWorkspaceShell(), STATUS_TONE_CLS, EnabledChannelsContext, useEnabledChannels(), getImplementedChannels()

### Community 107 - "createStoreCache"
Cohesion: 0.67
Nodes (7): createStoreCache(), getCachedJson(), getRedisConfig(), invalidateCachePrefix(), redisRequest(), setCachedJson(), setLocal()

### Community 108 - "20261129140000_phase7-incident-center.sql"
Cohesion: 0.46
Nodes (7): idx_marketplace_messages_thread_sent, idx_marketplace_threads_store_order, idx_marketplace_threads_store_status_last, public.marketplace_messages, public.marketplace_threads, trg_marketplace_messages_immutable_store, trg_marketplace_threads_immutable_store

### Community 109 - "public.product_channel_states"
Cohesion: 0.60
Nodes (5): idx_product_channel_states_channel, idx_product_channel_states_product, public.product_channel_states, trg_product_channel_states_immutable_store, trg_product_channel_states_updated_at

### Community 111 - "kuantokusta/feedBuilder.ts"
Cohesion: 0.10
Nodes (31): dynamic, GET(), RouteContext, GET(), RouteContext, buildKuantoKustaXmlFeed(), BuildKuantoKustaXmlParams, BuildKuantoKustaXmlResult (+23 more)

### Community 113 - "configDiff.ts"
Cohesion: 0.39
Nodes (10): computeCatalogFeedConfigDiff(), computeIdealoConfigDiff(), computeKuantoKustaConfigDiff(), baseIdealo, baseKuantoKusta, baseMirakl, computeMiraklConfigDiff(), recordConfigChange() (+2 more)

### Community 114 - "feeds/[channel]/config/route.ts"
Cohesion: 0.43
Nodes (6): generateFeedHash32(), GET(), PUT(), putBodySchema, RouteContext, parseCatalogFeedExtraSettings()

### Community 115 - "next"
Cohesion: 0.06
Nodes (44): next, zod, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), crmUpdateSchema (+36 more)

### Community 116 - "20261129133000_store-daily-kpis.sql"
Cohesion: 0.60
Nodes (4): idx_store_daily_kpis_store_date, public.refresh_store_daily_kpis(), public.store_daily_kpis, trg_store_daily_kpis_immutable_store

### Community 117 - "mirakl/types.ts"
Cohesion: 0.15
Nodes (18): MiraklPriceSimulatorCardProps, CSV_PROFILE_OPTIONS, formatMiraklHost(), PcComponentesConfigCard(), ChannelCardProps, ChannelConfigDiff, CategoryMarginRule, MarketplaceConfigInput (+10 more)

### Community 118 - "resolveOfferEan"
Cohesion: 0.19
Nodes (6): EAN_BARCODE_REGEX, EanResolutionResult, isValidBarcode(), ResolveEanParams, resolveOfferEan(), sanitizeBarcode()

### Community 119 - "orderAdapters.ts"
Cohesion: 0.21
Nodes (6): MiraklMmpClient, MiraklOrderAdapter, buildStoreOrderAdapters(), ConfigRow, CredRow, MarketplaceOrderAdapter

### Community 120 - "mirakl/syncExecutor.ts"
Cohesion: 0.16
Nodes (15): BuildMiraklCsvResult, ChannelOverrideItem, ProductCsvError, AdminClient, executeMiraklChannelSync(), fetchAllStoreProducts(), persistProductSyncFeedback(), SyncExecutionResult (+7 more)

### Community 121 - "CatalogTable.tsx"
Cohesion: 0.20
Nodes (8): CatalogChannelPills(), CatalogChannelPillsProps, PILL_STYLE, CatalogMobileCard(), CatalogTable(), CatalogTableProps, CatalogTableRow(), ChannelPill

### Community 122 - "CatalogSection.tsx"
Cohesion: 0.18
Nodes (10): CatalogFilterBar(), CatalogFilterBarProps, CatalogSection(), CatalogSectionProps, CHANNEL_META, ChannelPillStatus, ChannelStateInput, groupChannelPills() (+2 more)

### Community 123 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

### Community 124 - "20261202135000_auth-bruteforce-and-password-resets.sql"
Cohesion: 0.60
Nodes (4): auth.password_resets, auth.rate_limits, idx_auth_password_resets_user, idx_auth_rate_limits_locked_until

### Community 125 - "qrcode"
Cohesion: 0.20
Nodes (6): @astryxdesign/theme-neutral@^0.7.16, qrcode@^1.5.4, @radix-ui/react-dialog@^1.3.1, @astryxdesign/theme-neutral, qrcode, @radix-ui/react-dialog

### Community 126 - "SecurityTotpSection"
Cohesion: 0.70
Nodes (5): SecurityTotpSection(), callMfaApi(), handleConfirmEnroll(), handleManageAction(), handleStartEnroll()

## Knowledge Gaps
- **10 isolated node(s):** `RFC-4180`, `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `RFC-6238` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 646 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **36 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `requireStoreRole`, `catalogFeeds/feedBuilder.ts`, `fraudRadar.ts`, `idealo/feedBuilder.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `dependencies`, `ingest/orders/route.ts`, `package.json`, `lucide-react`, `Badge`, `channelCatalog.ts`, `orderEngine.ts`, `ProductDetailDialog.tsx`, `postcss.config.mjs`, `jobWorker.ts`, `assertSafeExternalUrl`, `react`, `sync-catalog/route.ts`, `AppShell.tsx`, `assertSameOriginMutation`, `getStoreMetricsData.ts`, `SidebarPeriodSelector.tsx`, `marketplaces/page.tsx`, `catalog.ts`, `stores/page.tsx`, `IdealoChannelWorkspace.tsx`, `overrides/route.ts`, `incidents/types.ts`, `semanticAudit.ts`, `getPgPool`, `idealo/config/route.ts`, `MiraklChannelWorkspace.tsx`, `members/route.ts`, `verify/page.tsx`, `kuantokusta/feedBuilder.ts`, `feeds/[channel]/config/route.ts`, `CatalogTable.tsx`?**
  _High betweenness centrality (0.158) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `next/core-web-vitals`, `next/typescript` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `requireStoreRole` be split into smaller, more focused modules?**
  _Cohesion score 0.0711849957374254 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `catalogFeeds/feedBuilder.ts`, `fraudRadar.ts`, `idealo/feedBuilder.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `productOverrides.ts`, `dependencies`, `package.json`, `Badge`, `marketplaces/types.ts`, `channelCatalog.ts`, `cn`, `backofficeLinks.ts`, `ProductDetailDialog.tsx`, `KuantoKustaChannelWorkspace.tsx`, `KpiSummaryCards.tsx`, `react`, `AppShell.tsx`, `SidebarPeriodSelector.tsx`, `marketplaces/page.tsx`, `catalog.ts`, `stores/page.tsx`, `IdealoChannelWorkspace.tsx`, `semanticAudit.ts`, `MiraklChannelWorkspace.tsx`, `formatEur`, `moduleRegistry.ts`, `backmarket/types.ts`, `verify/page.tsx`, `ChannelWorkspaceShell.tsx`, `mirakl/types.ts`, `CatalogTable.tsx`, `CatalogSection.tsx`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Should `catalogFeeds/feedBuilder.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06377151799687011 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `catalogFeeds/feedBuilder.ts`, `fraudRadar.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `productOverrides.ts`, `dependencies`, `package.json`, `lucide-react`, `Badge`, `marketplaces/types.ts`, `channelCatalog.ts`, `cn`, `ProductDetailDialog.tsx`, `postcss.config.mjs`, `KuantoKustaChannelWorkspace.tsx`, `AppShell.tsx`, `SidebarPeriodSelector.tsx`, `marketplaces/page.tsx`, `catalog.ts`, `stores/page.tsx`, `IdealoChannelWorkspace.tsx`, `semanticAudit.ts`, `MiraklChannelWorkspace.tsx`, `formatEur`, `moduleRegistry.ts`, `verify/page.tsx`, `marketplaces/page.tsx`, `ChannelWorkspaceShell.tsx`, `mirakl/types.ts`, `CatalogTable.tsx`, `CatalogSection.tsx`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Should `fraudRadar.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.052028732284993204 - nodes in this community are weakly interconnected._