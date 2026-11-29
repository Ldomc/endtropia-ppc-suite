# Graph Report - endtropia-hub  (2026-11-29)

## Corpus Check
- 390 files · ~1,035,066 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 2222 nodes · 6333 edges · 117 communities (83 shown, 34 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0bd015b5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- createInsForgeServerClient
- catalogFeeds/feedServer.ts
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
- ingest/orders/route.ts
- dependencies
- fraudRadar.ts
- package.json
- Button
- scripts
- @radix-ui/react-separator
- marketplaces/page.tsx
- marketplaces/types.ts
- next.config.mjs
- properties
- channelCatalog.ts
- orderEngine.ts
- cn
- orderAdapters.ts
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- requireStoreRole
- next
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- KuantoKustaChannelWorkspace.tsx
- public.store_members
- jobWorker.ts
- assertSafeExternalUrl
- extends
- requestGuards.ts
- backmarket/csvBuilder.ts
- public.channel_clicks
- next.config.mjs
- csvBuilder.ts
- postcss.config.mjs
- sync-catalog/route.ts
- QuickProvisionCard.tsx
- properties
- type
- Badge
- lib/marketplaces/orders/types.ts
- miraklAdapter.ts
- auth.users
- IdealoChannelWorkspace.tsx
- cn
- eans
- AppShell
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
- mirakl/types.ts
- twoManHandlingFee
- kuantokusta/feedBuilder.ts
- public
- MiraklMmpClient
- semanticAudit.ts
- orderMetrics.ts
- platformDiscovery.ts
- MiraklChannelWorkspace.tsx
- mirakl/syncExecutor.ts
- PlatformAttributionTable.tsx
- TableQueryBuilder
- moduleRegistry.ts
- kuantokusta/config/route.ts
- connectorTemplate.ts
- shared/offerHelpers.ts
- OrderSecurityTab.tsx
- stores/page.tsx
- AppShell.tsx
- backmarket/types.ts
- catalogFeeds/feedBuilder.ts
- public.product_channel_states
- @radix-ui/react-select
- public.system_jobs
- tailwindcss
- NavTabs.tsx
- app/page.tsx

## God Nodes (most connected - your core abstractions)
1. `next` - 106 edges
2. `lucide-react` - 101 edges
3. `createInsForgeAdminClient()` - 101 edges
4. `react` - 91 edges
5. `requireStoreRole()` - 81 edges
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
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts
- `buildBackMarketMarketCsvs()` --indirect_call--> `escapeCsvField()`  [INFERRED]
  src/lib/marketplaces/backmarket/csvBuilder.ts → src/lib/marketplaces/shared/offerHelpers.ts

## Import Cycles
- 2-file cycle: `src/lib/modules/moduleFilters.ts -> src/lib/modules/moduleRegistry.ts -> src/lib/modules/moduleFilters.ts`

## Communities (117 total, 34 thin omitted)

### Community 0 - "createInsForgeServerClient"
Cohesion: 0.08
Nodes (37): zod, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), crmUpdateSchema, PATCH() (+29 more)

### Community 1 - "catalogFeeds/feedServer.ts"
Cohesion: 0.18
Nodes (16): dynamic, GET(), RouteContext, CatalogFeedProductItem, buildParsedConfig(), serveCatalogFeed(), catalogFeedConfigInputSchema, parseCatalogFeedExtraSettings() (+8 more)

### Community 2 - "createInsForgeAdminClient"
Cohesion: 0.10
Nodes (36): GET(), DELETE(), POST(), provisionSchema, GET(), PATCH(), RouteContext, storeIdSchema (+28 more)

### Community 3 - "idealo/types.ts"
Cohesion: 0.05
Nodes (67): dynamic, GET(), RouteContext, dynamic, GET(), dynamic, extractClientIp(), GET() (+59 more)

### Community 4 - "OrdersHeatmapSection.tsx"
Cohesion: 0.14
Nodes (26): OrdersDailyCalendar(), OrdersDailyCalendarProps, SHORT_DAYS, OrdersHeatmapSection(), OrdersHeatmapSectionProps, TimingBandsView(), TimingBandsViewProps, TimingPatternView() (+18 more)

### Community 5 - "orderNormalizer.ts"
Cohesion: 0.11
Nodes (33): MiraklBackofficeLinksCardProps, MiraklCronExecutors, MiraklClientOptions, MiraklImportStatusResponse, MiraklUploadResponse, MiraklEnvironment, MiraklOrderAdapterOptions, MIRAKL_CHANNEL_META (+25 more)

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

### Community 14 - "fraudRadar.ts"
Cohesion: 0.30
Nodes (17): GET(), RouteContext, auditIdentityCoherence(), analyzeStoreFraudRadar(), FraudIncident, hasIdentityConflict(), isFailedOrCancelled(), areNamesSubstantiallyDifferent() (+9 more)

### Community 15 - "package.json"
Cohesion: 0.11
Nodes (24): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/pg@^8.23.1 (+16 more)

### Community 16 - "Button"
Cohesion: 0.12
Nodes (18): AcceptInviteFormProps, ExpenseDialog(), ExpenseForm(), PRESET_CHANNELS, initialState, LoginForm(), LoginFormProps, NewStoreDialog() (+10 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.12
Nodes (18): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.store_modules, public.upsert_products_batch() (+10 more)

### Community 19 - "marketplaces/page.tsx"
Cohesion: 0.40
Nodes (5): ConfigRow, MarketplacesPageProps, ModuleRow, SyncStatusCardProps, SyncSummary

### Community 20 - "marketplaces/types.ts"
Cohesion: 0.29
Nodes (10): CatalogFeedConditionMapper(), CatalogFeedDiagnosticCard(), CatalogFeedUrlCard(), FeedUrlCardProps, CatalogFeedWorkspace(), CategoryFilterCard(), CategoryGoogleCategoryCard(), CategoryGoogleCategoryCardProps (+2 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "channelCatalog.ts"
Cohesion: 0.10
Nodes (43): lucide-react, ChannelFilterControls(), ChannelFilterControlsProps, ChannelRequestDialog(), ChannelRequestDialogProps, EnabledChannelsContext, EnabledChannelsProvider, ExpandChannelCard() (+35 more)

### Community 24 - "orderEngine.ts"
Cohesion: 0.15
Nodes (20): GET(), handleProcessOrdersCron(), POST(), safeEqual(), verifyCronSecret(), AdminClient, checkSafetyBuffer(), loadStoreProductIndex() (+12 more)

### Community 25 - "cn"
Cohesion: 0.12
Nodes (26): Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, DropdownMenuSubContent, DropdownMenuSubTrigger (+18 more)

### Community 26 - "orderAdapters.ts"
Cohesion: 0.11
Nodes (19): BackMarketClientOptions, BackMarketRawAddress, BackMarketRawOrder, BackMarketRawOrderLine, BackMarketOrderAdapter, formatBackMarketDateParam(), mapAddress(), normalizeBackMarketOrder() (+11 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "requireStoreRole"
Cohesion: 0.13
Nodes (21): GET(), RouteContext, GET(), RouteContext, GET(), PUT(), RouteContext, updateConfigBodySchema (+13 more)

### Community 30 - "next"
Cohesion: 0.10
Nodes (21): next, GET(), RouteContext, GET(), RouteContext, generateFeedHash32(), GET(), PUT() (+13 more)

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
Cohesion: 0.08
Nodes (37): GET(), handleProcessJobs(), POST(), GET(), handleSyncCron(), POST(), AdminClient, enqueueActiveMarketplaceSyncJobs() (+29 more)

### Community 36 - "assertSafeExternalUrl"
Cohesion: 0.13
Nodes (17): PATCH(), PATCH(), RouteContext, updateProductSchema, POST(), RouteContext, syncBodySchema, POST() (+9 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "requestGuards.ts"
Cohesion: 0.15
Nodes (17): GET(), maskSecret(), RouteContext, updateIntegrationSchema, generateFeedHash32(), GET(), PUT(), putBodySchema (+9 more)

### Community 39 - "backmarket/csvBuilder.ts"
Cohesion: 0.13
Nodes (21): BACKMARKET_CSV_HEADERS, BackMarketOverrideItem, BackMarketProductError, BackMarketProductItem, buildBackMarketMarketCsvs(), buildDescription(), DEFAULT_ENUM, MARKET_ENUMS (+13 more)

### Community 40 - "public.channel_clicks"
Cohesion: 0.18
Nodes (7): idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "csvBuilder.ts"
Cohesion: 0.14
Nodes (22): BuildMiraklCsvParams, BuildMiraklCsvResult, buildMiraklOfferCsv(), ProductCatalogItem, RFC-4180, formatMiraklCsvRow(), FormatMiraklCsvRowParams, getMiraklCsvHeader() (+14 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.18
Nodes (14): extractSecret(), POST(), safeEqual(), POST(), RouteContext, syncCatalogBodySchema, RawWooCatalogItem, sanitizeCatalogItem() (+6 more)

### Community 48 - "QuickProvisionCard.tsx"
Cohesion: 0.13
Nodes (16): AdminPage(), AdminStoreRow, ClaimedInvite, MemberWithEmail, QuickProvisionCard(), QuickProvisionCardProps, AdminDirectorySection(), AdminDirectorySectionProps (+8 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "Badge"
Cohesion: 0.17
Nodes (16): class-variance-authority, dynamic, InvitePage(), InvitePageProps, LoginPage(), LoginPageProps, dynamic, SignupPage() (+8 more)

### Community 52 - "lib/marketplaces/orders/types.ts"
Cohesion: 0.19
Nodes (18): ChannelRunOptions, formatShortagesError(), notifyShortageOnce(), primaryProductTitle(), processChannelOrdersCore(), processSingleOrder(), summarizeLines(), ExistingMarketplaceOrderState (+10 more)

### Community 53 - "miraklAdapter.ts"
Cohesion: 0.39
Nodes (6): MiraklBackofficeLinksCard(), buildMiraklBackofficeLinks(), isSafeHttpsOrigin(), MIRAKL_BACKOFFICE_PATHS, MiraklQuickLink, resolveMiraklBackofficeOrigin()

### Community 54 - "auth.users"
Cohesion: 0.24
Nodes (9): auth.sessions, auth.users, idx_auth_sessions_expires_at, idx_auth_sessions_user_id, idx_auth_users_email_lower, system.update_updated_at(), trg_auth_users_updated_at, public.get_store_members_with_email() (+1 more)

### Community 55 - "IdealoChannelWorkspace.tsx"
Cohesion: 0.15
Nodes (23): BackMarketWorkspaceProps, CatalogFeedWorkspaceProps, ChannelWorkspaceShell(), ChannelWorkspaceShellProps, STATUS_TONE_CLS, useEnabledChannels(), IdealoChannelWorkspace(), IdealoChannelWorkspaceProps (+15 more)

### Community 56 - "cn"
Cohesion: 0.06
Nodes (67): GET(), ordersQuerySchema, EMPTY_SUMMARY, GET(), RouteContext, CommissionEditDialog(), CommissionEditDialogProps, DateRangeCalendar() (+59 more)

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "AppShell"
Cohesion: 0.26
Nodes (13): CatalogPage(), CatalogPageProps, MarketplaceOrdersPage(), MarketplaceOrdersPageProps, MarketplacesPage(), OperationsPage(), OperationsPageProps, ReconciliationPage() (+5 more)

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
Cohesion: 0.13
Nodes (24): ActiveReservationsPanel(), ActiveReservationsPanelProps, formatDate(), MarketplaceOrdersWorkspaceProps, OrdersTabId, OrdersConfigTab(), OrdersConfigTabProps, formatDate() (+16 more)

### Community 83 - "mirakl/types.ts"
Cohesion: 0.17
Nodes (20): MiraklPriceSimulatorCardProps, computeCatalogFeedConfigDiff(), computeIdealoConfigDiff(), computeKuantoKustaConfigDiff(), computeMiraklConfigDiff(), recordChange(), sameStringSet(), stableStringify() (+12 more)

### Community 86 - "kuantokusta/feedBuilder.ts"
Cohesion: 0.12
Nodes (27): dynamic, GET(), RouteContext, buildKuantoKustaXmlFeed(), BuildKuantoKustaXmlParams, BuildKuantoKustaXmlResult, buildLinkWithUtms(), computeOfferPrices() (+19 more)

### Community 87 - "public"
Cohesion: 0.17
Nodes (9): public.stock_reservations, idx_marketplace_orders_store_recent, idx_marketplace_orders_store_status, public.marketplace_orders, public.reserve_stock_for_marketplace_order(), trg_marketplace_orders_immutable_store, trg_marketplace_orders_updated_at, public.commit_marketplace_order_reservations() (+1 more)

### Community 89 - "MiraklMmpClient"
Cohesion: 0.26
Nodes (3): getMiraklBaseUrl(), MiraklMmpClient, MiraklOrderAdapter

### Community 90 - "semanticAudit.ts"
Cohesion: 0.12
Nodes (27): GET(), RouteContext, MarketplaceOpsBridgeBar(), MarketplaceOpsBridgeBarProps, CATEGORY_LABELS, ReconciliationFindingsTable(), ReconciliationFindingsTableProps, SEVERITY_BADGE (+19 more)

### Community 91 - "orderMetrics.ts"
Cohesion: 0.09
Nodes (45): ExpenseDialogProps, ExpenseFormProps, MultichannelPnLSectionProps, PlatformAttributionTableProps, computePeriodComparison(), formatDayOfWeek(), getHeatmapIntensity(), normalizeCities() (+37 more)

### Community 92 - "platformDiscovery.ts"
Cohesion: 0.25
Nodes (12): discoverBodySchema, POST(), RouteContext, GET(), RouteContext, discoverMiraklPlatformMetadata(), isBlockedPrivateIp(), parseAf01OfferFieldsResponse() (+4 more)

### Community 93 - "MiraklChannelWorkspace.tsx"
Cohesion: 0.13
Nodes (28): react, BackMarketChannelWorkspace(), BackMarketConnectionCard(), BackMarketSyncCard(), CategoryCommissionsCard(), ConditionMapperCard(), formatLastSyncLabel(), MiraklChannelWorkspace() (+20 more)

### Community 94 - "mirakl/syncExecutor.ts"
Cohesion: 0.17
Nodes (13): ChannelOverrideItem, ProductCsvError, AdminClient, executeMiraklChannelSync(), fetchAllStoreProducts(), persistProductSyncFeedback(), SyncExecutionResult, SyncStatus (+5 more)

### Community 95 - "PlatformAttributionTable.tsx"
Cohesion: 0.16
Nodes (22): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps (+14 more)

### Community 96 - "TableQueryBuilder"
Cohesion: 0.05
Nodes (48): AuthFormState, signInAction(), signInSchema, signOutAction(), POST(), getAuthCookieOptions(), isHttpsRequest(), hashPassword() (+40 more)

### Community 97 - "moduleRegistry.ts"
Cohesion: 0.15
Nodes (23): ModuleCard(), ModuleCardProps, UiModule, STATUS_OPTIONS, StoreModulesManager(), StoreOption, CategoryStats, computeModuleStats() (+15 more)

### Community 98 - "kuantokusta/config/route.ts"
Cohesion: 0.47
Nodes (5): generateFeedHash32(), GET(), PUT(), putBodySchema, RouteContext

### Community 100 - "connectorTemplate.ts"
Cohesion: 0.28
Nodes (4): pg@^8.23.1, pg, loadDatabaseUrl(), main()

### Community 101 - "shared/offerHelpers.ts"
Cohesion: 0.20
Nodes (11): addNodeIdentifiers(), CategoryHierarchyIndex, getProductCategoryLayers(), ConditionResolution, isProductInCategoryFilter(), MiraklPricingResolution, RFC-4180, CalculatePriceParams (+3 more)

### Community 102 - "OrderSecurityTab.tsx"
Cohesion: 0.10
Nodes (33): FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload (+25 more)

### Community 105 - "stores/page.tsx"
Cohesion: 0.11
Nodes (12): StoresPage(), StoresPageProps, StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions(), StoreIntegrationCard(), StoreMembersSection() (+4 more)

### Community 106 - "AppShell.tsx"
Cohesion: 0.17
Nodes (18): AppShellProps, AppSidebar(), AppSidebarProps, buildNavGroups(), NavGroup, NavItem, StoreSwitcher(), StoreSwitcherProps (+10 more)

### Community 107 - "backmarket/types.ts"
Cohesion: 0.26
Nodes (9): BACKMARKET_MARKET_CODES, BACKMARKET_MARKETS, BackMarketConfigPublic, BackMarketExtraSettings, backMarketExtraSettingsSchema, BackMarketSyncSummary, computeBackMarketConfigDiff(), stableJson() (+1 more)

### Community 108 - "catalogFeeds/feedBuilder.ts"
Cohesion: 0.13
Nodes (28): ConditionMapperProps, buildCatalogFeedOutput(), BuildCatalogFeedParams, BuildCatalogFeedResult, CatalogFeedOverrideItem, computePrices(), resolveGoogleProductCategory(), buildUrlWithUtms() (+20 more)

### Community 109 - "public.product_channel_states"
Cohesion: 0.60
Nodes (5): idx_product_channel_states_channel, idx_product_channel_states_product, public.product_channel_states, trg_product_channel_states_immutable_store, trg_product_channel_states_updated_at

### Community 111 - "@radix-ui/react-select"
Cohesion: 0.20
Nodes (6): @astryxdesign/core@^0.7.16, @radix-ui/react-select@^2.4.1, @stylexjs/stylex@^0.19.2, @astryxdesign/core, @radix-ui/react-select, @stylexjs/stylex

### Community 113 - "public.system_jobs"
Cohesion: 0.50
Nodes (4): public.system_jobs, trg_system_jobs_updated_at, idx_system_jobs_processing_stale, public.claim_system_jobs()

### Community 114 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

### Community 119 - "app/page.tsx"
Cohesion: 0.14
Nodes (18): HomePage(), HomePageProps, AdvancedInsightsSection(), AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection() (+10 more)

## Knowledge Gaps
- **8 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `RFC-4180`, `RFC-4180` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 557 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **34 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `createInsForgeServerClient`, `catalogFeeds/feedServer.ts`, `createInsForgeAdminClient`, `idealo/types.ts`, `formatEur`, `productOverrides.ts`, `ingest/orders/route.ts`, `dependencies`, `fraudRadar.ts`, `package.json`, `Button`, `marketplaces/page.tsx`, `channelCatalog.ts`, `orderEngine.ts`, `requireStoreRole`, `postcss.config.mjs`, `KuantoKustaChannelWorkspace.tsx`, `jobWorker.ts`, `assertSafeExternalUrl`, `requestGuards.ts`, `sync-catalog/route.ts`, `QuickProvisionCard.tsx`, `Badge`, `IdealoChannelWorkspace.tsx`, `cn`, `AppShell`, `MarketplaceOrdersWorkspace.tsx`, `kuantokusta/feedBuilder.ts`, `semanticAudit.ts`, `platformDiscovery.ts`, `MiraklChannelWorkspace.tsx`, `TableQueryBuilder`, `kuantokusta/config/route.ts`, `OrderSecurityTab.tsx`, `stores/page.tsx`, `AppShell.tsx`, `NavTabs.tsx`, `app/page.tsx`?**
  _High betweenness centrality (0.136) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `RFC-4180` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `createInsForgeServerClient` be split into smaller, more focused modules?**
  _Cohesion score 0.07712765957446809 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `channelCatalog.ts` to `idealo/types.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `productOverrides.ts`, `dependencies`, `package.json`, `Button`, `marketplaces/types.ts`, `cn`, `KuantoKustaChannelWorkspace.tsx`, `QuickProvisionCard.tsx`, `Badge`, `miraklAdapter.ts`, `IdealoChannelWorkspace.tsx`, `cn`, `MarketplaceOrdersWorkspace.tsx`, `mirakl/types.ts`, `semanticAudit.ts`, `MiraklChannelWorkspace.tsx`, `PlatformAttributionTable.tsx`, `moduleRegistry.ts`, `OrderSecurityTab.tsx`, `stores/page.tsx`, `AppShell.tsx`, `backmarket/types.ts`, `NavTabs.tsx`, `app/page.tsx`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **Should `createInsForgeAdminClient` be split into smaller, more focused modules?**
  _Cohesion score 0.10106382978723404 - nodes in this community are weakly interconnected._
- **Why does `react` connect `MiraklChannelWorkspace.tsx` to `idealo/types.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `productOverrides.ts`, `dependencies`, `package.json`, `Button`, `marketplaces/page.tsx`, `marketplaces/types.ts`, `channelCatalog.ts`, `cn`, `postcss.config.mjs`, `KuantoKustaChannelWorkspace.tsx`, `QuickProvisionCard.tsx`, `Badge`, `IdealoChannelWorkspace.tsx`, `cn`, `MarketplaceOrdersWorkspace.tsx`, `mirakl/types.ts`, `semanticAudit.ts`, `PlatformAttributionTable.tsx`, `moduleRegistry.ts`, `OrderSecurityTab.tsx`, `stores/page.tsx`, `AppShell.tsx`, `backmarket/types.ts`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Should `idealo/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.050949367088607596 - nodes in this community are weakly interconnected._