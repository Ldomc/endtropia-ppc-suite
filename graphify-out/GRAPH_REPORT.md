# Graph Report - endtropia-hub  (2026-12-04)

## Corpus Check
- 448 files · ~1,083,004 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 2524 nodes · 7423 edges · 125 communities (90 shown, 35 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e3ec3f57`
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
- orderMetrics.ts
- dependencies
- idealo/feedBuilder.ts
- package.json
- lucide-react
- scripts
- @radix-ui/react-separator
- Badge
- CatalogFeedWorkspace.tsx
- next.config.mjs
- properties
- channelCatalog.ts
- orderEngine.ts
- cn
- backofficeLinks.ts
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- next
- PeriodFilterBar.tsx
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- KuantoKustaChannelWorkspace.tsx
- public.stores
- jobWorker.ts
- assertSafeExternalUrl
- extends
- KpiSummaryCards.tsx
- IncidentCenterWorkspace
- public.channel_clicks
- next.config.mjs
- mirakl/types.ts
- postcss.config.mjs
- sync-catalog/route.ts
- StoreSwitcher.tsx
- properties
- type
- assertSameOriginMutation
- lib/marketplaces/orders/types.ts
- kuantoKustaAdapter.ts
- auth.users
- getStoreMetricsData.ts
- domain.ts
- eans
- stores/page.tsx
- CatalogTable.tsx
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
- OrderSecurityTab.tsx
- merchantId
- merchantName
- packagingUnit
- replica
- size
- sku
- IdealoChannelWorkspace.tsx
- twoManHandlingFee
- miraklAdapter.ts
- public
- incidents/types.ts
- MarketplaceOrdersWorkspace.tsx
- getPgPool
- platformDiscovery.ts
- MiraklChannelWorkspace.tsx
- members/route.ts
- formatEur
- TableQueryBuilder
- moduleRegistry.ts
- backmarket/types.ts
- connectorTemplate.ts
- orderAdapters.ts
- domain.ts
- marketplaces/page.tsx
- MultichannelPnLSection.tsx
- storeCache.ts
- 20261129140000_phase7-incident-center.sql
- public.product_channel_states
- kuantokusta/feedBuilder.ts
- configDiff.ts
- SidebarPeriodSelector
- SecurityTotpSection
- 20261129133000_store-daily-kpis.sql
- periods.ts
- resolveOfferEan
- MiraklMmpClient
- mirakl/syncExecutor.ts
- DateRangeCalendar.tsx
- NavTabs.tsx
- tailwindcss
- 20261202135000_auth-bruteforce-and-password-resets.sql

## God Nodes (most connected - your core abstractions)
1. `next` - 124 edges
2. `createInsForgeAdminClient()` - 118 edges
3. `lucide-react` - 116 edges
4. `react` - 100 edges
5. `requireStoreRole()` - 99 edges
6. `createInsForgeServerClient()` - 80 edges
7. `assertSameOriginMutation()` - 72 edges
8. `Badge()` - 67 edges
9. `Button` - 67 edges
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
- `POST()` --indirect_call--> `sanitizeCatalogItem()`  [INFERRED]
  src/app/api/stores/[id]/sync-catalog/route.ts → src/lib/catalog/productMappers.ts

## Import Cycles
- 2-file cycle: `src/lib/modules/moduleFilters.ts -> src/lib/modules/moduleRegistry.ts -> src/lib/modules/moduleFilters.ts`

## Communities (125 total, 35 thin omitted)

### Community 0 - "createInsForgeServerClient"
Cohesion: 0.06
Nodes (64): zod, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), GET(), RouteContext (+56 more)

### Community 1 - "catalogFeeds/feedBuilder.ts"
Cohesion: 0.07
Nodes (51): dynamic, GET(), RouteContext, GET(), RouteContext, GET(), RouteContext, GET() (+43 more)

### Community 2 - "fraudRadar.ts"
Cohesion: 0.30
Nodes (17): GET(), RouteContext, auditIdentityCoherence(), analyzeStoreFraudRadar(), FraudIncident, hasIdentityConflict(), isFailedOrCancelled(), areNamesSubstantiallyDifferent() (+9 more)

### Community 3 - "idealo/feedBuilder.ts"
Cohesion: 0.07
Nodes (43): dynamic, GET(), RouteContext, dynamic, extractClientIp(), GET(), RouteContext, fmtEur() (+35 more)

### Community 4 - "OrdersHeatmapSection.tsx"
Cohesion: 0.08
Nodes (42): AdvancedInsightsSection(), AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta() (+34 more)

### Community 5 - "orderNormalizer.ts"
Cohesion: 0.14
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
Cohesion: 0.12
Nodes (25): HomePage(), HomePageProps, GatewayBentoOverview(), GatewayBentoOverviewProps, GatewayKpiHeader(), GatewayKpiHeaderProps, GatewayAnalyticsSection(), GatewayAnalyticsSectionProps (+17 more)

### Community 10 - "productOverrides.ts"
Cohesion: 0.14
Nodes (28): RawOverrideRow, ChannelOverrideCard(), handleReset(), handleSubmit(), persistOverride(), ChannelOverrideCardProps, DraftState, PUBLISH_OPTIONS (+20 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.10
Nodes (25): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+17 more)

### Community 12 - "orderMetrics.ts"
Cohesion: 0.25
Nodes (15): ChannelBillingModel, CommissionRule, DEFAULT_GATEWAY_COMMISSIONS, DEFAULT_MARKETPLACE_CHANNELS, estimateGatewayFee(), MarketplaceChannelConfig, normalizeChannelSlug(), PAID_ORDER_STATUSES (+7 more)

### Community 13 - "dependencies"
Cohesion: 0.07
Nodes (37): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, lucide-react@^0.511.0, next@^15.3.3, qrcode@^1.5.4, @radix-ui/react-dialog@^1.3.1 (+29 more)

### Community 14 - "idealo/feedBuilder.ts"
Cohesion: 0.13
Nodes (26): dynamic, GET(), buildDirectLinkWithUtms(), buildIdealoXmlFeed(), BuildIdealoXmlParams, BuildIdealoXmlResult, escapeXml(), formatCategoryPath() (+18 more)

### Community 15 - "package.json"
Cohesion: 0.09
Nodes (23): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/pg@^8.23.1 (+15 more)

### Community 16 - "lucide-react"
Cohesion: 0.07
Nodes (36): lucide-react, react, AcceptInviteFormProps, QuickProvisionCard(), QuickProvisionCardProps, AdminDirectorySectionProps, AdminStoreRow, AdminUserRow (+28 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.11
Nodes (21): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.store_modules, public.system_jobs (+13 more)

### Community 19 - "Badge"
Cohesion: 0.08
Nodes (28): class-variance-authority, dynamic, InvitePage(), InvitePageProps, LoginPage(), LoginPageProps, dynamic, LoginVerifyPage() (+20 more)

### Community 20 - "CatalogFeedWorkspace.tsx"
Cohesion: 0.18
Nodes (16): CatalogFeedConditionMapper(), CatalogFeedDiagnosticCard(), CatalogFeedUrlCard(), ConditionMapperProps, EXTERNAL_PORTAL_BY_CHANNEL, FeedUrlCardProps, CatalogFeedWorkspace(), ChannelWorkspaceShell() (+8 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "channelCatalog.ts"
Cohesion: 0.10
Nodes (41): ChannelFilterControls(), ChannelFilterControlsProps, ChannelRequestDialog(), ChannelRequestDialogProps, EnabledChannelsProvider, ExpandChannelCard(), ExpandChannelCardProps, formatShortDate() (+33 more)

### Community 24 - "orderEngine.ts"
Cohesion: 0.19
Nodes (17): GET(), handleProcessOrdersCron(), POST(), safeEqual(), verifyCronSecret(), AdminClient, checkSafetyBuffer(), loadStoreProductIndex() (+9 more)

### Community 25 - "cn"
Cohesion: 0.12
Nodes (26): clsx@^2.1.1, clsx, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle (+18 more)

### Community 26 - "backofficeLinks.ts"
Cohesion: 0.29
Nodes (8): MiraklBackofficeLinksCard(), MiraklBackofficeLinksCardProps, buildMiraklBackofficeLinks(), isSafeHttpsOrigin(), MIRAKL_BACKOFFICE_PATHS, MiraklQuickLink, resolveMiraklBackofficeOrigin(), pickMiraklCustomUrlForEnv()

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "next"
Cohesion: 0.09
Nodes (28): next, dynamic, GET(), RouteContext, generateFeedHash32(), GET(), PUT(), putBodySchema (+20 more)

### Community 30 - "PeriodFilterBar.tsx"
Cohesion: 0.16
Nodes (19): AdminDirectorySection(), DETAIL_TABS, DetailTabId, ProductDetailDialog(), AttributesTab(), DescriptionTab(), GeneralTab(), CommissionEditDialog() (+11 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.22
Nodes (9): scripts, build, check, db:migrate, dev, lint, start, test:core (+1 more)

### Community 33 - "KuantoKustaChannelWorkspace.tsx"
Cohesion: 0.11
Nodes (31): CategoryFilterCard(), KuantoKustaBackofficeLinksCard(), LOGISTICA_CUENTA_LINKS, OPERATIVA_LINKS, ShortcutGroup(), ShortcutLink, KuantoKustaChannelWorkspace(), KuantoKustaConditionMapperCard() (+23 more)

### Community 34 - "public.stores"
Cohesion: 0.13
Nodes (17): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, idx_store_invitations_email_lower (+9 more)

### Community 35 - "jobWorker.ts"
Cohesion: 0.06
Nodes (54): GET(), handleProcessJobs(), POST(), GET(), handleSyncCron(), POST(), extractSecret(), normalizeBodyItems() (+46 more)

### Community 36 - "assertSafeExternalUrl"
Cohesion: 0.10
Nodes (22): GET(), maskSecret(), PATCH(), RouteContext, updateIntegrationSchema, PATCH(), RouteContext, updateProductSchema (+14 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "KpiSummaryCards.tsx"
Cohesion: 0.60
Nodes (4): GrowthPill(), KpiSummaryCards(), KpiSummaryCardsProps, PeriodComparison

### Community 40 - "public.channel_clicks"
Cohesion: 0.18
Nodes (7): idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "mirakl/types.ts"
Cohesion: 0.11
Nodes (31): MiraklPriceSimulatorCardProps, BuildMiraklCsvParams, buildMiraklOfferCsv(), ProductCatalogItem, RFC-4180, formatMiraklCsvRow(), FormatMiraklCsvRowParams, getMiraklCsvHeader() (+23 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.18
Nodes (13): extractSecret(), POST(), safeEqual(), computeProductContentHash(), HashableProductData, RawWooCatalogItem, sanitizeCatalogItem(), SanitizedProductPayload (+5 more)

### Community 48 - "StoreSwitcher.tsx"
Cohesion: 0.31
Nodes (7): StoreSwitcher(), DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuSubContent, DropdownMenuSubTrigger

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "assertSameOriginMutation"
Cohesion: 0.08
Nodes (38): GET(), DELETE(), POST(), provisionSchema, GET(), PATCH(), RouteContext, storeIdSchema (+30 more)

### Community 52 - "lib/marketplaces/orders/types.ts"
Cohesion: 0.13
Nodes (26): StoreProductIndex, ChannelRunOptions, formatShortagesError(), notifyShortageOnce(), primaryProductTitle(), processChannelOrdersCore(), processSingleOrder(), summarizeLines() (+18 more)

### Community 53 - "kuantoKustaAdapter.ts"
Cohesion: 0.20
Nodes (9): extractArrayPayload(), KK_KMS_BASE_URLS, KuantoKustaCancellationReason, KuantoKustaKmsEnvironment, KuantoKustaOrderAdapter, KuantoKustaOrderAdapterOptions, parseRetryAfterMs(), resolveKuantoKustaKmsBaseUrl() (+1 more)

### Community 54 - "auth.users"
Cohesion: 0.16
Nodes (14): auth.sessions, auth.users, idx_auth_sessions_expires_at, idx_auth_sessions_user_id, idx_auth_users_email_lower, system.update_updated_at(), trg_auth_users_updated_at, public.get_store_members_with_email() (+6 more)

### Community 55 - "getStoreMetricsData.ts"
Cohesion: 0.17
Nodes (20): buildMetricsCacheKey(), computePeriodComparison(), formatDayOfWeek(), normalizeCities(), normalizeDevices(), SPANISH_DAYS, OrdersKpiSummary, computePnLFromAggregates() (+12 more)

### Community 56 - "domain.ts"
Cohesion: 0.13
Nodes (23): PRIMARY_PRESETS, SidebarPeriodSelectorProps, isSameDay(), PeriodDialogSidebar(), PeriodDialogSidebarProps, PeriodFilterBarProps, CAPITAL_SPANISH_MONTHS, compute12MonthOptions() (+15 more)

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "stores/page.tsx"
Cohesion: 0.09
Nodes (34): CatalogPage(), CatalogPageProps, IncidentsPage(), IncidentsPageProps, OperationsPage(), OperationsPageProps, ReconciliationPage(), ReconciliationPageProps (+26 more)

### Community 62 - "CatalogTable.tsx"
Cohesion: 0.08
Nodes (31): CatalogChannelPills(), CatalogChannelPillsProps, PILL_STYLE, CatalogFilterBar(), CatalogFilterBarProps, CatalogMobileCard(), CatalogMobileCardProps, CatalogSectionProps (+23 more)

### Community 64 - "condition"
Cohesion: 0.67
Nodes (3): enum, type, condition

### Community 65 - "conditionType"
Cohesion: 0.67
Nodes (3): enum, type, conditionType

### Community 67 - "fulfillmentType"
Cohesion: 0.67
Nodes (3): enum, type, fulfillmentType

### Community 76 - "OrderSecurityTab.tsx"
Cohesion: 0.17
Nodes (17): LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload, OrderForensicDialogProps, TabId, getGatewayLabel(), getStatusBadgeStyle() (+9 more)

### Community 83 - "IdealoChannelWorkspace.tsx"
Cohesion: 0.26
Nodes (12): IdealoChannelWorkspace(), IdealoConditionMapperCard(), IdealoFeedUrlCard(), IdealoFeedUrlCardProps, IdealoRulesTab(), IdealoRulesTabProps, IdealoSummaryTab(), IdealoSummaryTabProps (+4 more)

### Community 86 - "miraklAdapter.ts"
Cohesion: 0.18
Nodes (10): MiraklConfigRow, MiraklInboxClient, MiraklInboxClientOptions, MiraklRawThread, MiraklCronExecutors, getMiraklBaseUrl(), MiraklClientOptions, MiraklEnvironment (+2 more)

### Community 87 - "public"
Cohesion: 0.15
Nodes (10): public.stock_reservations, public.upsert_products_batch(), idx_marketplace_orders_store_recent, idx_marketplace_orders_store_status, public.marketplace_orders, public.reserve_stock_for_marketplace_order(), trg_marketplace_orders_immutable_store, trg_marketplace_orders_updated_at (+2 more)

### Community 89 - "incidents/types.ts"
Cohesion: 0.10
Nodes (33): GET(), POST(), RouteContext, POST(), RouteContext, POST(), RouteContext, GET() (+25 more)

### Community 90 - "MarketplaceOrdersWorkspace.tsx"
Cohesion: 0.06
Nodes (54): GET(), RouteContext, MarketplaceOrdersPage(), MarketplaceOrdersPageProps, MarketplaceOpsBridgeBar(), MarketplaceOpsBridgeBarProps, ActiveReservationsPanel(), ActiveReservationsPanelProps (+46 more)

### Community 91 - "getPgPool"
Cohesion: 0.07
Nodes (84): AuthFormState, signInAction(), signInSchema, signOutAction(), signOutToLoginAction(), GET(), mfaActionSchema, POST() (+76 more)

### Community 92 - "platformDiscovery.ts"
Cohesion: 0.11
Nodes (28): GET(), PUT(), RouteContext, updateConfigBodySchema, POST(), GET(), RouteContext, GET() (+20 more)

### Community 93 - "MiraklChannelWorkspace.tsx"
Cohesion: 0.10
Nodes (35): BackMarketChannelWorkspace(), BackMarketConnectionCard(), BackMarketSyncCard(), CategoryCommissionsCard(), CategoryGoogleCategoryCard(), CategoryGoogleCategoryCardProps, CategoryMarginsTable(), CategoryMarginsTableProps (+27 more)

### Community 94 - "members/route.ts"
Cohesion: 0.22
Nodes (19): DELETE(), GET(), inviteMemberSchema, PATCH(), patchMemberSchema, POST(), RouteContext, POST() (+11 more)

### Community 95 - "formatEur"
Cohesion: 0.13
Nodes (27): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps (+19 more)

### Community 96 - "TableQueryBuilder"
Cohesion: 0.08
Nodes (26): DbAuthMode, runWithDbMode(), DatabaseClient, DbRow, TableQueryBuilder, DbError, DbResult, executeRpcCall() (+18 more)

### Community 97 - "moduleRegistry.ts"
Cohesion: 0.14
Nodes (25): AdminPage(), AdminStoreRow, ModuleCard(), ModuleCardProps, UiModule, STATUS_OPTIONS, StoreModulesManager(), StoreOption (+17 more)

### Community 98 - "backmarket/types.ts"
Cohesion: 0.11
Nodes (29): BACKMARKET_CSV_HEADERS, BackMarketOverrideItem, BackMarketProductError, BackMarketProductItem, buildBackMarketMarketCsvs(), buildDescription(), DEFAULT_ENUM, MARKET_ENUMS (+21 more)

### Community 100 - "connectorTemplate.ts"
Cohesion: 0.28
Nodes (4): pg@^8.23.1, pg, loadDatabaseUrl(), main()

### Community 101 - "orderAdapters.ts"
Cohesion: 0.17
Nodes (11): BackMarketClientOptions, BackMarketRawAddress, BackMarketRawOrder, BackMarketRawOrderLine, BackMarketOrderAdapter, formatBackMarketDateParam(), mapAddress(), normalizeBackMarketOrder() (+3 more)

### Community 102 - "domain.ts"
Cohesion: 0.22
Nodes (15): FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, OrdersTableRow(), OrdersTableRowProps, OrdersTableSection(), OrdersTableSectionProps (+7 more)

### Community 105 - "marketplaces/page.tsx"
Cohesion: 0.15
Nodes (17): ConfigRow, MarketplacesPage(), MarketplacesPageProps, ModuleRow, BackMarketWorkspaceProps, CatalogFeedWorkspaceProps, ChannelWorkspaceShellProps, IdealoChannelWorkspaceProps (+9 more)

### Community 106 - "MultichannelPnLSection.tsx"
Cohesion: 0.24
Nodes (8): ExpenseDialog(), ExpenseDialogProps, ExpenseForm(), ExpenseFormProps, PRESET_CHANNELS, MultichannelPnLSectionProps, MultichannelPnLSummary, ChannelExpense

### Community 107 - "storeCache.ts"
Cohesion: 0.25
Nodes (12): buildStoreMetricsPrefix(), CacheEntry, createStoreCache(), getCachedJson(), getRedisConfig(), invalidateCachePrefix(), redisRequest(), setCachedJson() (+4 more)

### Community 108 - "20261129140000_phase7-incident-center.sql"
Cohesion: 0.46
Nodes (7): idx_marketplace_messages_thread_sent, idx_marketplace_threads_store_order, idx_marketplace_threads_store_status_last, public.marketplace_messages, public.marketplace_threads, trg_marketplace_messages_immutable_store, trg_marketplace_threads_immutable_store

### Community 109 - "public.product_channel_states"
Cohesion: 0.60
Nodes (5): idx_product_channel_states_channel, idx_product_channel_states_product, public.product_channel_states, trg_product_channel_states_immutable_store, trg_product_channel_states_updated_at

### Community 111 - "kuantokusta/feedBuilder.ts"
Cohesion: 0.11
Nodes (29): buildKuantoKustaXmlFeed(), BuildKuantoKustaXmlParams, BuildKuantoKustaXmlResult, buildLinkWithUtms(), computeOfferPrices(), CONDITION_CATEGORY_WORDS, escapeXml(), extractCategoryPairs() (+21 more)

### Community 113 - "configDiff.ts"
Cohesion: 0.33
Nodes (12): computeCatalogFeedConfigDiff(), computeIdealoConfigDiff(), computeKuantoKustaConfigDiff(), baseIdealo, baseKuantoKusta, baseMirakl, ChannelConfigDiff, computeMiraklConfigDiff() (+4 more)

### Community 114 - "SidebarPeriodSelector"
Cohesion: 0.26
Nodes (12): SidebarPeriodSelector(), applyPresetKey(), applySelection(), buildHref(), getTargetPath(), openDialog(), applyPresetKey(), applySelection() (+4 more)

### Community 115 - "SecurityTotpSection"
Cohesion: 0.70
Nodes (5): SecurityTotpSection(), callMfaApi(), handleConfirmEnroll(), handleManageAction(), handleStartEnroll()

### Community 116 - "20261129133000_store-daily-kpis.sql"
Cohesion: 0.60
Nodes (4): idx_store_daily_kpis_store_date, public.refresh_store_daily_kpis(), public.store_daily_kpis, trg_store_daily_kpis_immutable_store

### Community 117 - "periods.ts"
Cohesion: 0.24
Nodes (10): GET(), ordersQuerySchema, DEFAULT_PERIOD, filterExpensesByPeriod(), filterOrdersByPeriod(), getPeriodBounds(), getPreviousPeriodBounds(), VALID_PERIODS (+2 more)

### Community 118 - "resolveOfferEan"
Cohesion: 0.29
Nodes (6): EAN_BARCODE_REGEX, EanResolutionResult, isValidBarcode(), ResolveEanParams, resolveOfferEan(), sanitizeBarcode()

### Community 119 - "MiraklMmpClient"
Cohesion: 0.30
Nodes (3): MiraklMmpClient, MiraklOrderAdapter, NormalizedMarketplaceOrder

### Community 120 - "mirakl/syncExecutor.ts"
Cohesion: 0.18
Nodes (12): ChannelOverrideItem, ProductCsvError, AdminClient, executeMiraklChannelSync(), fetchAllStoreProducts(), persistProductSyncFeedback(), SyncStatus, AdminUpsertDb (+4 more)

### Community 121 - "DateRangeCalendar.tsx"
Cohesion: 0.32
Nodes (7): DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES, startOfDay()

### Community 123 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

### Community 124 - "20261202135000_auth-bruteforce-and-password-resets.sql"
Cohesion: 0.60
Nodes (4): auth.password_resets, auth.rate_limits, idx_auth_password_resets_user, idx_auth_rate_limits_locked_until

## Knowledge Gaps
- **10 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `RFC-6238`, `RFC-6238` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 626 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **35 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `createInsForgeServerClient`, `catalogFeeds/feedBuilder.ts`, `fraudRadar.ts`, `idealo/feedBuilder.ts`, `formatEur`, `dependencies`, `idealo/feedBuilder.ts`, `lucide-react`, `Badge`, `channelCatalog.ts`, `orderEngine.ts`, `PeriodFilterBar.tsx`, `postcss.config.mjs`, `jobWorker.ts`, `assertSafeExternalUrl`, `sync-catalog/route.ts`, `StoreSwitcher.tsx`, `assertSameOriginMutation`, `domain.ts`, `stores/page.tsx`, `CatalogTable.tsx`, `IdealoChannelWorkspace.tsx`, `incidents/types.ts`, `MarketplaceOrdersWorkspace.tsx`, `getPgPool`, `platformDiscovery.ts`, `MiraklChannelWorkspace.tsx`, `members/route.ts`, `moduleRegistry.ts`, `domain.ts`, `marketplaces/page.tsx`, `MultichannelPnLSection.tsx`, `periods.ts`, `NavTabs.tsx`?**
  _High betweenness centrality (0.120) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `RFC-4180` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `createInsForgeServerClient` be split into smaller, more focused modules?**
  _Cohesion score 0.056910569105691054 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `idealo/feedBuilder.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `productOverrides.ts`, `dependencies`, `Badge`, `CatalogFeedWorkspace.tsx`, `channelCatalog.ts`, `cn`, `backofficeLinks.ts`, `PeriodFilterBar.tsx`, `KuantoKustaChannelWorkspace.tsx`, `KpiSummaryCards.tsx`, `mirakl/types.ts`, `StoreSwitcher.tsx`, `domain.ts`, `stores/page.tsx`, `CatalogTable.tsx`, `OrderSecurityTab.tsx`, `IdealoChannelWorkspace.tsx`, `MarketplaceOrdersWorkspace.tsx`, `MiraklChannelWorkspace.tsx`, `formatEur`, `moduleRegistry.ts`, `backmarket/types.ts`, `domain.ts`, `MultichannelPnLSection.tsx`, `DateRangeCalendar.tsx`, `NavTabs.tsx`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Should `catalogFeeds/feedBuilder.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07019230769230769 - nodes in this community are weakly interconnected._
- **Why does `react` connect `lucide-react` to `idealo/feedBuilder.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `productOverrides.ts`, `dependencies`, `Badge`, `CatalogFeedWorkspace.tsx`, `channelCatalog.ts`, `cn`, `PeriodFilterBar.tsx`, `postcss.config.mjs`, `KuantoKustaChannelWorkspace.tsx`, `mirakl/types.ts`, `StoreSwitcher.tsx`, `domain.ts`, `stores/page.tsx`, `CatalogTable.tsx`, `OrderSecurityTab.tsx`, `IdealoChannelWorkspace.tsx`, `MarketplaceOrdersWorkspace.tsx`, `getPgPool`, `MiraklChannelWorkspace.tsx`, `formatEur`, `moduleRegistry.ts`, `backmarket/types.ts`, `domain.ts`, `marketplaces/page.tsx`, `MultichannelPnLSection.tsx`, `DateRangeCalendar.tsx`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `idealo/feedBuilder.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07294117647058823 - nodes in this community are weakly interconnected._