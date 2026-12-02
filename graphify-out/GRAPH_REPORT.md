# Graph Report - endtropia-hub  (2026-12-02)

## Corpus Check
- 446 files · ~1,080,553 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 2511 nodes · 7351 edges · 127 communities (94 shown, 33 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `674b33d8`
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
- stores/page.tsx
- package.json
- react
- scripts
- @radix-ui/react-separator
- Badge
- CatalogFeedWorkspace.tsx
- next.config.mjs
- properties
- channelCatalog.ts
- orderEngine.ts
- cn
- mirakl/client.ts
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- kuantokusta/config/route.ts
- ProductDetailDialog.tsx
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- KuantoKustaChannelWorkspace.tsx
- public.stores
- jobWorker.ts
- assertSafeExternalUrl
- extends
- KpiSummaryCards.tsx
- IncidentCenterWorkspace.tsx
- public.channel_clicks
- next.config.mjs
- mirakl/csvBuilder.ts
- postcss.config.mjs
- sync-catalog/route.ts
- AppSidebar.tsx
- properties
- type
- assertSameOriginMutation
- lib/marketplaces/orders/types.ts
- kuantoKustaAdapter.ts
- auth.users
- sync-marketplaces/route.ts
- SidebarPeriodSelector.tsx
- eans
- getStoreMetricsData.ts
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
- MarketplaceOrdersWorkspace.tsx
- merchantId
- merchantName
- packagingUnit
- replica
- size
- sku
- IdealoChannelWorkspace.tsx
- twoManHandlingFee
- CatalogSection.tsx
- public
- incidents/types.ts
- semanticAudit.ts
- getPgPool
- platformDiscovery.ts
- MiraklChannelWorkspace.tsx
- members/route.ts
- attributionExecutive.ts
- TableQueryBuilder
- moduleRegistry.ts
- backmarket/types.ts
- connectorTemplate.ts
- orderAdapters.ts
- domain.ts
- marketplaces/page.tsx
- AdminDirectorySection.tsx
- AttributionVisualCards.tsx
- 20261129140000_phase7-incident-center.sql
- public.product_channel_states
- kuantokusta/feedServer.ts
- configDiff.ts
- mirakl/types.ts
- SecurityTotpSection
- 20261129133000_store-daily-kpis.sql
- backmarket/types.ts
- resolveOfferEan
- catalog.ts
- channelStateStore.ts
- @radix-ui/react-slot
- format.ts
- tailwindcss
- 20261202135000_auth-bruteforce-and-password-resets.sql
- ChannelOverrideCard
- kuantokusta/preview/route.ts

## God Nodes (most connected - your core abstractions)
1. `next` - 124 edges
2. `createInsForgeAdminClient()` - 118 edges
3. `lucide-react` - 115 edges
4. `requireStoreRole()` - 99 edges
5. `react` - 99 edges
6. `createInsForgeServerClient()` - 80 edges
7. `assertSameOriginMutation()` - 72 edges
8. `Badge()` - 67 edges
9. `Button` - 67 edges
10. `formatEur()` - 51 edges

## Surprising Connections (you probably didn't know these)
- `BuildCatalogFeedResult` --references--> `CatalogFeedStats`  [EXTRACTED]
  src/lib/marketplaces/catalogFeeds/feedBuilder.ts → src/lib/marketplaces/catalogFeeds/types.ts
- `ProductMarketplacesTabProps` --references--> `Product`  [EXTRACTED]
  src/components/catalog/ProductMarketplacesTab.tsx → src/types/catalog.ts
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts
- `LoginForm()` --indirect_call--> `signInAction()`  [INFERRED]
  src/components/LoginForm.tsx → src/app/actions/auth.ts
- `DropdownMenuSubContent` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts

## Import Cycles
- 2-file cycle: `src/lib/modules/moduleFilters.ts -> src/lib/modules/moduleRegistry.ts -> src/lib/modules/moduleFilters.ts`

## Communities (127 total, 33 thin omitted)

### Community 0 - "createInsForgeServerClient"
Cohesion: 0.05
Nodes (74): next, zod, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), crmUpdateSchema (+66 more)

### Community 1 - "catalogFeeds/feedBuilder.ts"
Cohesion: 0.07
Nodes (53): dynamic, GET(), RouteContext, GET(), RouteContext, GET(), RouteContext, GET() (+45 more)

### Community 2 - "fraudRadar.ts"
Cohesion: 0.13
Nodes (32): GET(), RouteContext, ForensicPayload, getGatewayLabel(), getStatusBadgeStyle(), OrderSecurityTab(), OrderSecurityTabProps, VECTOR_TITLES (+24 more)

### Community 3 - "idealo/feedBuilder.ts"
Cohesion: 0.05
Nodes (65): dynamic, GET(), RouteContext, dynamic, GET(), dynamic, extractClientIp(), GET() (+57 more)

### Community 4 - "OrdersHeatmapSection.tsx"
Cohesion: 0.13
Nodes (27): OrdersDailyCalendar(), OrdersDailyCalendarProps, SHORT_DAYS, OrdersHeatmapSection(), OrdersHeatmapSectionProps, TimingBandsView(), TimingBandsViewProps, TimingPatternView() (+19 more)

### Community 5 - "orderNormalizer.ts"
Cohesion: 0.24
Nodes (15): MIRAKL_CHANNEL_META, MiraklChannelMeta, makePendingOrder(), cleanStr(), extractMiraklNif(), mapKkAddress(), mapMiraklAddress(), mapMiraklLine() (+7 more)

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
Cohesion: 0.17
Nodes (22): GatewayBentoOverview(), GatewayBentoOverviewProps, GatewayKpiHeader(), GatewayKpiHeaderProps, GatewayAnalyticsSection(), GatewayAnalyticsSectionProps, GatewayCardGrid(), GatewayCardGridProps (+14 more)

### Community 10 - "productOverrides.ts"
Cohesion: 0.16
Nodes (21): RawOverrideRow, ChannelOverrideCardProps, DraftState, PUBLISH_OPTIONS, ProductMarketplacesTabProps, channelActivationRank(), ChannelOverrideMeta, channelSupportsCustomTitle() (+13 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.10
Nodes (25): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+17 more)

### Community 12 - "orderMetrics.ts"
Cohesion: 0.16
Nodes (23): ChannelBillingModel, CommissionRule, DEFAULT_GATEWAY_COMMISSIONS, DEFAULT_MARKETPLACE_CHANNELS, estimateGatewayFee(), MarketplaceChannelConfig, normalizeChannelSlug(), resolveGatewayKey() (+15 more)

### Community 13 - "dependencies"
Cohesion: 0.07
Nodes (30): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.511.0, next@^15.3.3, qrcode@^1.5.4 (+22 more)

### Community 14 - "stores/page.tsx"
Cohesion: 0.09
Nodes (15): StoresPage(), StoresPageProps, CommissionEditDialogProps, NewStoreDialog(), handleSubmit(), StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission() (+7 more)

### Community 15 - "package.json"
Cohesion: 0.11
Nodes (26): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/pg@^8.23.1 (+18 more)

### Community 16 - "react"
Cohesion: 0.11
Nodes (24): react, AcceptInviteFormProps, ExpenseDialog(), ExpenseDialogProps, ExpenseForm(), ExpenseFormProps, PRESET_CHANNELS, initialState (+16 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.11
Nodes (21): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.store_modules, public.system_jobs (+13 more)

### Community 19 - "Badge"
Cohesion: 0.06
Nodes (36): class-variance-authority, dynamic, InvitePage(), InvitePageProps, LoginPage(), LoginPageProps, dynamic, LoginVerifyPage() (+28 more)

### Community 20 - "CatalogFeedWorkspace.tsx"
Cohesion: 0.23
Nodes (13): CatalogFeedConditionMapper(), CatalogFeedDiagnosticCard(), CatalogFeedUrlCard(), ConditionMapperProps, EXTERNAL_PORTAL_BY_CHANNEL, FeedUrlCardProps, CatalogFeedWorkspace(), CategoryGoogleCategoryCard() (+5 more)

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
Cohesion: 0.18
Nodes (18): GET(), handleProcessOrdersCron(), POST(), safeEqual(), verifyCronSecret(), AdminClient, checkSafetyBuffer(), loadStoreProductIndex() (+10 more)

### Community 25 - "cn"
Cohesion: 0.13
Nodes (24): Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, SelectContent, SelectItem (+16 more)

### Community 26 - "mirakl/client.ts"
Cohesion: 0.11
Nodes (22): MiraklBackofficeLinksCardProps, MiraklConfigRow, buildMiraklBackofficeLinks(), isSafeHttpsOrigin(), MIRAKL_BACKOFFICE_PATHS, MiraklQuickLink, resolveMiraklBackofficeOrigin(), MiraklClientOptions (+14 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "kuantokusta/config/route.ts"
Cohesion: 0.24
Nodes (11): generateFeedHash32(), GET(), PUT(), putBodySchema, RouteContext, cancelBodySchema, GET(), POST() (+3 more)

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
Cohesion: 0.10
Nodes (33): KuantoKustaBackofficeLinksCard(), LOGISTICA_CUENTA_LINKS, OPERATIVA_LINKS, ShortcutGroup(), ShortcutLink, KuantoKustaChannelWorkspace(), KuantoKustaConditionMapperCard(), KuantoKustaConditionMapperCardProps (+25 more)

### Community 34 - "public.stores"
Cohesion: 0.13
Nodes (17): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, idx_store_invitations_email_lower (+9 more)

### Community 35 - "jobWorker.ts"
Cohesion: 0.09
Nodes (34): GET(), handleProcessJobs(), POST(), extractSecret(), normalizeBodyItems(), POST(), safeEqual(), boundedString() (+26 more)

### Community 36 - "assertSafeExternalUrl"
Cohesion: 0.14
Nodes (17): PATCH(), RouteContext, updateProductSchema, POST(), RouteContext, syncCatalogBodySchema, POST(), RouteContext (+9 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "KpiSummaryCards.tsx"
Cohesion: 0.43
Nodes (6): GrowthPill(), KpiSummaryCards(), KpiSummaryCardsProps, OrdersKpiSummary, RawSqlKpiBundle, PeriodComparison

### Community 39 - "IncidentCenterWorkspace.tsx"
Cohesion: 0.11
Nodes (15): lucide-react, EMPTY_SUMMARY, IncidentCenterWorkspace(), IncidentCenterWorkspaceProps, IncidentThreadDetail(), IncidentThreadDetailProps, STATUS_LABEL, IncidentThreadList() (+7 more)

### Community 40 - "public.channel_clicks"
Cohesion: 0.18
Nodes (7): idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "mirakl/csvBuilder.ts"
Cohesion: 0.12
Nodes (29): BuildMiraklCsvParams, buildMiraklOfferCsv(), ChannelOverrideItem, ProductCatalogItem, ProductCsvError, RFC-4180, formatMiraklCsvRow(), FormatMiraklCsvRowParams (+21 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.15
Nodes (13): extractSecret(), POST(), safeEqual(), computeProductContentHash(), HashableProductData, RawWooCatalogItem, sanitizeCatalogItem(), SanitizedProductPayload (+5 more)

### Community 48 - "AppSidebar.tsx"
Cohesion: 0.11
Nodes (30): AdvancedInsightsSection(), AdvancedInsightsSectionProps, InsightTab, AppShellProps, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection(), DeviceAnalyticsSectionProps (+22 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "assertSameOriginMutation"
Cohesion: 0.11
Nodes (34): GET(), DELETE(), POST(), provisionSchema, GET(), PATCH(), RouteContext, storeIdSchema (+26 more)

### Community 52 - "lib/marketplaces/orders/types.ts"
Cohesion: 0.15
Nodes (23): ChannelRunOptions, formatShortagesError(), notifyShortageOnce(), primaryProductTitle(), processChannelOrdersCore(), processSingleOrder(), summarizeLines(), makeShippingOrder() (+15 more)

### Community 53 - "kuantoKustaAdapter.ts"
Cohesion: 0.20
Nodes (10): extractArrayPayload(), KK_KMS_BASE_URLS, KuantoKustaCancellationReason, KuantoKustaKmsEnvironment, KuantoKustaOrderAdapter, KuantoKustaOrderAdapterOptions, parseRetryAfterMs(), resolveKuantoKustaKmsBaseUrl() (+2 more)

### Community 54 - "auth.users"
Cohesion: 0.16
Nodes (14): auth.sessions, auth.users, idx_auth_sessions_expires_at, idx_auth_sessions_user_id, idx_auth_users_email_lower, system.update_updated_at(), trg_auth_users_updated_at, public.get_store_members_with_email() (+6 more)

### Community 55 - "sync-marketplaces/route.ts"
Cohesion: 0.23
Nodes (12): GET(), handleSyncCron(), POST(), enqueueActiveMarketplaceSyncJobs(), BackMarketCronExecutors, CronMarketplaceConfigRow, CronSyncItemResult, isRunningTaskStale() (+4 more)

### Community 56 - "SidebarPeriodSelector.tsx"
Cohesion: 0.08
Nodes (51): AdminDirectorySection(), CommissionEditDialog(), DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES (+43 more)

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "getStoreMetricsData.ts"
Cohesion: 0.06
Nodes (58): AdminPage(), AdminStoreRow, GET(), ordersQuerySchema, EMPTY_SUMMARY, GET(), RouteContext, CatalogPage() (+50 more)

### Community 62 - "CatalogTable.tsx"
Cohesion: 0.20
Nodes (8): CatalogChannelPills(), CatalogChannelPillsProps, PILL_STYLE, CatalogMobileCard(), CatalogTable(), CatalogTableProps, CatalogTableRow(), ChannelPill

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
Cohesion: 0.15
Nodes (21): BackMarketWorkspaceProps, CategoryFilterCard(), ChannelWorkspaceShell(), ChannelWorkspaceShellProps, STATUS_TONE_CLS, EnabledChannelsContext, useEnabledChannels(), IdealoChannelWorkspace() (+13 more)

### Community 86 - "CatalogSection.tsx"
Cohesion: 0.18
Nodes (10): CatalogFilterBar(), CatalogFilterBarProps, CatalogSection(), CatalogSectionProps, CHANNEL_META, ChannelPillStatus, ChannelStateInput, groupChannelPills() (+2 more)

### Community 87 - "public"
Cohesion: 0.15
Nodes (10): public.stock_reservations, public.upsert_products_batch(), idx_marketplace_orders_store_recent, idx_marketplace_orders_store_status, public.marketplace_orders, public.reserve_stock_for_marketplace_order(), trg_marketplace_orders_immutable_store, trg_marketplace_orders_updated_at (+2 more)

### Community 89 - "incidents/types.ts"
Cohesion: 0.07
Nodes (39): GET(), POST(), RouteContext, POST(), RouteContext, POST(), RouteContext, GET() (+31 more)

### Community 90 - "semanticAudit.ts"
Cohesion: 0.11
Nodes (29): GET(), RouteContext, MarketplaceOpsBridgeBar(), MarketplaceOpsBridgeBarProps, ModuleDisabledBanner(), ModuleDisabledBannerProps, CATEGORY_LABELS, ReconciliationFindingsTable() (+21 more)

### Community 91 - "getPgPool"
Cohesion: 0.07
Nodes (79): AuthFormState, signInAction(), signInSchema, signOutAction(), signOutToLoginAction(), DELETE(), PATCH(), POST() (+71 more)

### Community 92 - "platformDiscovery.ts"
Cohesion: 0.10
Nodes (33): GET(), PUT(), RouteContext, updateConfigBodySchema, discoverBodySchema, POST(), RouteContext, GET() (+25 more)

### Community 93 - "MiraklChannelWorkspace.tsx"
Cohesion: 0.13
Nodes (29): BackMarketChannelWorkspace(), BackMarketConnectionCard(), BackMarketSyncCard(), CategoryCommissionsCard(), ConditionMapperCard(), MiraklBackofficeLinksCard(), formatLastSyncLabel(), MiraklChannelWorkspace() (+21 more)

### Community 94 - "members/route.ts"
Cohesion: 0.31
Nodes (13): DELETE(), GET(), inviteMemberSchema, PATCH(), patchMemberSchema, RouteContext, canAssignStoreRole(), canManageStoreMembers() (+5 more)

### Community 95 - "attributionExecutive.ts"
Cohesion: 0.20
Nodes (14): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, PlatformAttributionTableProps, classifyAttributionRole(), enrichAttributionRows(), FINANCING_PATTERNS, generateAttributionExecutive(), isFinancingSuspect() (+6 more)

### Community 96 - "TableQueryBuilder"
Cohesion: 0.08
Nodes (26): DbAuthMode, runWithDbMode(), DatabaseClient, DbRow, TableQueryBuilder, DbError, DbResult, executeRpcCall() (+18 more)

### Community 97 - "moduleRegistry.ts"
Cohesion: 0.17
Nodes (22): ModuleCard(), ModuleCardProps, UiModule, STATUS_OPTIONS, StoreOption, CategoryStats, computeModuleStats(), emptyCategoryStats() (+14 more)

### Community 98 - "backmarket/types.ts"
Cohesion: 0.08
Nodes (31): executeClaimedJob(), BackMarketClient, BackMarketClientOptions, BackMarketRawAddress, BackMarketRawOrder, BackMarketRawOrderLine, buildBackMarketAuthHeader(), BACKMARKET_CSV_HEADERS (+23 more)

### Community 100 - "connectorTemplate.ts"
Cohesion: 0.28
Nodes (4): pg@^8.23.1, pg, loadDatabaseUrl(), main()

### Community 101 - "orderAdapters.ts"
Cohesion: 0.15
Nodes (12): BackMarketOrderAdapter, formatBackMarketDateParam(), mapAddress(), normalizeBackMarketOrder(), parseBackMarketExtraSettings(), MiraklOrderAdapter, buildStoreOrderAdapters(), ConfigRow (+4 more)

### Community 102 - "domain.ts"
Cohesion: 0.30
Nodes (11): FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, OrdersTableRow(), OrdersTableRowProps, OrdersTableSection(), OrdersTableSectionProps (+3 more)

### Community 105 - "marketplaces/page.tsx"
Cohesion: 0.19
Nodes (12): ConfigRow, MarketplacesPageProps, ModuleRow, CatalogFeedWorkspaceProps, KuantoKustaChannelWorkspaceProps, MiraklChannelWorkspaceProps, MarketplaceChannelSnapshot, SyncStatusCardProps (+4 more)

### Community 106 - "AdminDirectorySection.tsx"
Cohesion: 0.12
Nodes (16): LockedInviteRow, MemberWithEmail, PendingInviteRow, QuickProvisionCard(), QuickProvisionCardProps, AdminDirectorySectionProps, AdminStoreRow, AdminUserRow (+8 more)

### Community 107 - "AttributionVisualCards.tsx"
Cohesion: 0.27
Nodes (9): AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps, AttributionVisualCards(), AttributionVisualCardsProps, RoleBadge(), EnrichedAttributionRow (+1 more)

### Community 108 - "20261129140000_phase7-incident-center.sql"
Cohesion: 0.46
Nodes (7): idx_marketplace_messages_thread_sent, idx_marketplace_threads_store_order, idx_marketplace_threads_store_status_last, public.marketplace_messages, public.marketplace_threads, trg_marketplace_messages_immutable_store, trg_marketplace_threads_immutable_store

### Community 109 - "public.product_channel_states"
Cohesion: 0.60
Nodes (5): idx_product_channel_states_channel, idx_product_channel_states_product, public.product_channel_states, trg_product_channel_states_immutable_store, trg_product_channel_states_updated_at

### Community 111 - "kuantokusta/feedServer.ts"
Cohesion: 0.14
Nodes (23): dynamic, GET(), RouteContext, buildKuantoKustaXmlFeed(), buildLinkWithUtms(), computeOfferPrices(), CONDITION_CATEGORY_WORDS, escapeXml() (+15 more)

### Community 113 - "configDiff.ts"
Cohesion: 0.39
Nodes (10): computeCatalogFeedConfigDiff(), computeIdealoConfigDiff(), computeKuantoKustaConfigDiff(), computeMiraklConfigDiff(), recordChange(), sameStringSet(), stableStringify(), baseIdealo (+2 more)

### Community 114 - "mirakl/types.ts"
Cohesion: 0.22
Nodes (11): MiraklPriceSimulatorCardProps, CategoryMarginRule, categoryMarginRuleSchema, MarketplaceConfigInput, miraklEnvironmentSchema, MiraklOfferItem, PriceStrategy, RoundStrategy (+3 more)

### Community 115 - "SecurityTotpSection"
Cohesion: 0.70
Nodes (5): SecurityTotpSection(), callMfaApi(), handleConfirmEnroll(), handleManageAction(), handleStartEnroll()

### Community 116 - "20261129133000_store-daily-kpis.sql"
Cohesion: 0.60
Nodes (4): idx_store_daily_kpis_store_date, public.refresh_store_daily_kpis(), public.store_daily_kpis, trg_store_daily_kpis_immutable_store

### Community 117 - "backmarket/types.ts"
Cohesion: 0.26
Nodes (9): BACKMARKET_MARKET_CODES, BACKMARKET_MARKETS, BackMarketConfigPublic, BackMarketExtraSettings, backMarketExtraSettingsSchema, BackMarketSyncSummary, BackMarketTaskResult, computeBackMarketConfigDiff() (+1 more)

### Community 118 - "resolveOfferEan"
Cohesion: 0.36
Nodes (6): EAN_BARCODE_REGEX, EanResolutionResult, isValidBarcode(), ResolveEanParams, resolveOfferEan(), sanitizeBarcode()

### Community 119 - "catalog.ts"
Cohesion: 0.20
Nodes (9): CatalogFilterParams, ProductChannelOverride, ProductCondition, ProductType, StockReservation, StockStatus, StoreModule, SyncStatus (+1 more)

### Community 120 - "channelStateStore.ts"
Cohesion: 0.40
Nodes (5): AdminUpsertDb, buildChannelStateRows(), ChannelStateProductError, persistChannelSyncStates(), ProductChannelStateRow

### Community 121 - "@radix-ui/react-slot"
Cohesion: 0.20
Nodes (6): @radix-ui/react-slot@^1.5.0, @radix-ui/react-tabs@^1.2.1, @radix-ui/react-tooltip@^1.4.1, @radix-ui/react-slot, @radix-ui/react-tabs, @radix-ui/react-tooltip

### Community 122 - "format.ts"
Cohesion: 0.32
Nodes (6): WebhookHealthBadge(), WebhookHealthBadgeProps, compactEurFormatter, dateTimeFormatter, eurFormatter, formatTimeAgo()

### Community 123 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

### Community 124 - "20261202135000_auth-bruteforce-and-password-resets.sql"
Cohesion: 0.60
Nodes (4): auth.password_resets, auth.rate_limits, idx_auth_password_resets_user, idx_auth_rate_limits_locked_until

### Community 125 - "ChannelOverrideCard"
Cohesion: 0.60
Nodes (6): ChannelOverrideCard(), handleReset(), handleSubmit(), persistOverride(), recordToDraft(), isDefaultOverride()

### Community 126 - "kuantokusta/preview/route.ts"
Cohesion: 0.67
Nodes (3): GET(), RouteContext, computeKuantoKustaFeedStatsForStore()

## Knowledge Gaps
- **10 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `RFC-4180`, `RFC-6238` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 623 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `createInsForgeServerClient` to `catalogFeeds/feedBuilder.ts`, `fraudRadar.ts`, `idealo/feedBuilder.ts`, `formatEur`, `dependencies`, `stores/page.tsx`, `package.json`, `react`, `Badge`, `channelCatalog.ts`, `orderEngine.ts`, `kuantokusta/config/route.ts`, `ProductDetailDialog.tsx`, `postcss.config.mjs`, `jobWorker.ts`, `assertSafeExternalUrl`, `IncidentCenterWorkspace.tsx`, `sync-catalog/route.ts`, `AppSidebar.tsx`, `assertSameOriginMutation`, `sync-marketplaces/route.ts`, `SidebarPeriodSelector.tsx`, `getStoreMetricsData.ts`, `CatalogTable.tsx`, `MarketplaceOrdersWorkspace.tsx`, `incidents/types.ts`, `semanticAudit.ts`, `getPgPool`, `platformDiscovery.ts`, `MiraklChannelWorkspace.tsx`, `members/route.ts`, `domain.ts`, `marketplaces/page.tsx`, `AdminDirectorySection.tsx`, `kuantokusta/feedServer.ts`, `format.ts`, `kuantokusta/preview/route.ts`?**
  _High betweenness centrality (0.115) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `RFC-4180` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `createInsForgeServerClient` be split into smaller, more focused modules?**
  _Cohesion score 0.054553264604811 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `IncidentCenterWorkspace.tsx` to `fraudRadar.ts`, `idealo/feedBuilder.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `productOverrides.ts`, `dependencies`, `stores/page.tsx`, `package.json`, `react`, `Badge`, `CatalogFeedWorkspace.tsx`, `channelCatalog.ts`, `cn`, `mirakl/client.ts`, `ProductDetailDialog.tsx`, `KuantoKustaChannelWorkspace.tsx`, `KpiSummaryCards.tsx`, `AppSidebar.tsx`, `SidebarPeriodSelector.tsx`, `CatalogTable.tsx`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `CatalogSection.tsx`, `semanticAudit.ts`, `MiraklChannelWorkspace.tsx`, `moduleRegistry.ts`, `domain.ts`, `AdminDirectorySection.tsx`, `AttributionVisualCards.tsx`, `mirakl/types.ts`, `backmarket/types.ts`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **Should `catalogFeeds/feedBuilder.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06874717322478517 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `fraudRadar.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `productOverrides.ts`, `dependencies`, `stores/page.tsx`, `package.json`, `Badge`, `CatalogFeedWorkspace.tsx`, `channelCatalog.ts`, `cn`, `ProductDetailDialog.tsx`, `postcss.config.mjs`, `KuantoKustaChannelWorkspace.tsx`, `IncidentCenterWorkspace.tsx`, `AppSidebar.tsx`, `SidebarPeriodSelector.tsx`, `getStoreMetricsData.ts`, `CatalogTable.tsx`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `CatalogSection.tsx`, `semanticAudit.ts`, `MiraklChannelWorkspace.tsx`, `attributionExecutive.ts`, `moduleRegistry.ts`, `domain.ts`, `marketplaces/page.tsx`, `AdminDirectorySection.tsx`, `AttributionVisualCards.tsx`, `mirakl/types.ts`, `backmarket/types.ts`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `fraudRadar.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13414634146341464 - nodes in this community are weakly interconnected._