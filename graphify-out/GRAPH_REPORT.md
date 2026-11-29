# Graph Report - endtropia-hub  (2026-11-29)

## Corpus Check
- 393 files · ~1,036,803 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 2241 nodes · 6383 edges · 118 communities (85 shown, 33 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 23 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5d48f0c0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- createInsForgeServerClient
- idealo/feedBuilder.ts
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
- MultichannelPnLSection.tsx
- scripts
- @radix-ui/react-separator
- react
- marketplaces/types.ts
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
- MarketplaceChannelSnapshot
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
- IdealoChannelWorkspace.tsx
- twoManHandlingFee
- kuantokusta/feedBuilder.ts
- public
- mirakl/client.ts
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
- stores/page.tsx
- AppShell.tsx
- backmarket/types.ts
- catalogFeeds/feedBuilder.ts
- public.product_channel_states
- @radix-ui/react-tooltip
- Input
- tailwindcss
- createStoreCache
- 20261129133000_store-daily-kpis.sql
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
- `public.refresh_store_daily_kpis()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261129133000_store-daily-kpis.sql → migrations/20261118130920_multitenant-core.sql
- `LoginForm()` --indirect_call--> `signInAction()`  [INFERRED]
  src/components/LoginForm.tsx → src/app/actions/auth.ts
- `GET()` --calls--> `createInsForgeServerClient()`  [EXTRACTED]
  src/app/api/expenses/route.ts → src/lib/insforge/server.ts

## Import Cycles
- 2-file cycle: `src/lib/modules/moduleFilters.ts -> src/lib/modules/moduleRegistry.ts -> src/lib/modules/moduleFilters.ts`

## Communities (118 total, 33 thin omitted)

### Community 0 - "createInsForgeServerClient"
Cohesion: 0.07
Nodes (47): next, GET(), RouteContext, commissionItemSchema, GET(), PUT(), RouteContext, updateCommissionsSchema (+39 more)

### Community 1 - "idealo/feedBuilder.ts"
Cohesion: 0.14
Nodes (24): dynamic, GET(), buildDirectLinkWithUtms(), buildIdealoXmlFeed(), BuildIdealoXmlParams, BuildIdealoXmlResult, escapeXml(), formatCategoryPath() (+16 more)

### Community 2 - "createInsForgeAdminClient"
Cohesion: 0.11
Nodes (27): GET(), DELETE(), POST(), provisionSchema, GET(), PATCH(), RouteContext, storeIdSchema (+19 more)

### Community 3 - "idealo/types.ts"
Cohesion: 0.08
Nodes (41): dynamic, GET(), RouteContext, EMPTY_SUMMARY, GET(), RouteContext, dynamic, extractClientIp() (+33 more)

### Community 4 - "OrdersHeatmapSection.tsx"
Cohesion: 0.13
Nodes (30): OrdersDailyCalendar(), OrdersDailyCalendarProps, SHORT_DAYS, OrdersHeatmapSection(), OrdersHeatmapSectionProps, TimingBandsView(), TimingBandsViewProps, TimingPatternView() (+22 more)

### Community 5 - "orderNormalizer.ts"
Cohesion: 0.16
Nodes (21): MIRAKL_CHANNEL_META, MiraklChannelMeta, KuantoKustaRawAddress, KuantoKustaRawOrder, KuantoKustaRawProduct, MiraklOrderAddress, MiraklOrderLine, makePendingOrder() (+13 more)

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
Cohesion: 0.14
Nodes (22): GatewayBentoOverview(), GatewayBentoOverviewProps, GatewayKpiHeader(), GatewayKpiHeaderProps, GatewayAnalyticsSection(), GatewayAnalyticsSectionProps, GatewayCardGrid(), GatewayCardGridProps (+14 more)

### Community 10 - "productOverrides.ts"
Cohesion: 0.06
Nodes (55): RawOverrideRow, CatalogFilterBar(), CatalogFilterBarProps, CatalogMobileCard(), CatalogMobileCardProps, CatalogSectionProps, CatalogTable(), CatalogTableProps (+47 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.10
Nodes (25): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+17 more)

### Community 12 - "ingest/orders/route.ts"
Cohesion: 0.19
Nodes (18): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), boundedString(), buildOrderUpsertRow(), cleanSpanishPhone(), emptyToNull() (+10 more)

### Community 13 - "dependencies"
Cohesion: 0.07
Nodes (29): dependencies, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-dropdown-menu@^2.2.1 (+21 more)

### Community 14 - "fraudRadar.ts"
Cohesion: 0.28
Nodes (18): GET(), RouteContext, auditIdentityCoherence(), analyzeStoreFraudRadar(), FraudIncident, hasIdentityConflict(), isFailedOrCancelled(), areNamesSubstantiallyDifferent() (+10 more)

### Community 15 - "package.json"
Cohesion: 0.11
Nodes (24): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/pg@^8.23.1 (+16 more)

### Community 16 - "MultichannelPnLSection.tsx"
Cohesion: 0.24
Nodes (8): ExpenseDialog(), ExpenseDialogProps, ExpenseForm(), ExpenseFormProps, PRESET_CHANNELS, MultichannelPnLSectionProps, MultichannelPnLSummary, ChannelExpense

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.10
Nodes (22): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.store_modules, public.system_jobs (+14 more)

### Community 19 - "react"
Cohesion: 0.13
Nodes (20): react, ConfigRow, MarketplacesPageProps, ModuleRow, ChannelRequestDialog(), ChannelRequestDialogProps, STATUS_TONE_CLS, EnabledChannelsContext (+12 more)

### Community 20 - "marketplaces/types.ts"
Cohesion: 0.15
Nodes (19): CatalogFeedConditionMapper(), CatalogFeedDiagnosticCard(), CatalogFeedUrlCard(), CatalogFeedWorkspace(), CategoryCommissionsCard(), CategoryFilterCard(), CategoryGoogleCategoryCard(), CategoryGoogleCategoryCardProps (+11 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "channelCatalog.ts"
Cohesion: 0.13
Nodes (29): ChannelFilterControls(), ChannelFilterControlsProps, ExpandChannelCard(), ExpandChannelCardProps, formatShortDate(), buildHubCardPresentation(), formatRelativeTime(), HubCardPresentation (+21 more)

### Community 24 - "orderEngine.ts"
Cohesion: 0.19
Nodes (17): GET(), handleProcessOrdersCron(), POST(), safeEqual(), verifyCronSecret(), AdminClient, checkSafetyBuffer(), loadStoreProductIndex() (+9 more)

### Community 25 - "cn"
Cohesion: 0.12
Nodes (25): Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, InputProps, SelectContent (+17 more)

### Community 26 - "orderAdapters.ts"
Cohesion: 0.24
Nodes (7): parseBackMarketExtraSettings(), KuantoKustaOrderAdapter, KuantoKustaOrderAdapterOptions, buildStoreOrderAdapters(), ConfigRow, CredRow, NormalizedMarketplaceOrder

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
Cohesion: 0.10
Nodes (32): lucide-react, KuantoKustaChannelWorkspace(), KuantoKustaConditionMapperCard(), KuantoKustaConditionMapperCardProps, KuantoKustaKmsKeyCard(), KuantoKustaKmsKeyCardProps, KuantoKustaRulesPanel(), KuantoKustaRulesPanelProps (+24 more)

### Community 34 - "public.store_members"
Cohesion: 0.13
Nodes (17): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, idx_store_invitations_email_lower (+9 more)

### Community 35 - "jobWorker.ts"
Cohesion: 0.08
Nodes (44): GET(), handleProcessJobs(), POST(), GET(), handleSyncCron(), POST(), buildStoreMetricsPrefix(), CacheEntry (+36 more)

### Community 36 - "assertSafeExternalUrl"
Cohesion: 0.14
Nodes (17): GET(), maskSecret(), PATCH(), RouteContext, updateIntegrationSchema, POST(), RouteContext, syncBodySchema (+9 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "orderMetrics.ts"
Cohesion: 0.20
Nodes (17): CommissionEditDialogProps, StoreGatewayCommissionsCardProps, ChannelBillingModel, CommissionRule, DEFAULT_GATEWAY_COMMISSIONS, DEFAULT_MARKETPLACE_CHANNELS, estimateGatewayFee(), MarketplaceChannelConfig (+9 more)

### Community 39 - "backmarket/csvBuilder.ts"
Cohesion: 0.11
Nodes (28): BACKMARKET_CSV_HEADERS, BackMarketOverrideItem, BackMarketProductError, BackMarketProductItem, buildBackMarketMarketCsvs(), buildDescription(), DEFAULT_ENUM, MARKET_ENUMS (+20 more)

### Community 40 - "public.channel_clicks"
Cohesion: 0.18
Nodes (7): idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "csvBuilder.ts"
Cohesion: 0.11
Nodes (32): BuildMiraklCsvParams, BuildMiraklCsvResult, buildMiraklOfferCsv(), ChannelOverrideItem, ProductCatalogItem, ProductCsvError, RFC-4180, formatMiraklCsvRow() (+24 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.18
Nodes (14): extractSecret(), POST(), safeEqual(), POST(), RouteContext, syncCatalogBodySchema, RawWooCatalogItem, sanitizeCatalogItem() (+6 more)

### Community 48 - "QuickProvisionCard.tsx"
Cohesion: 0.15
Nodes (14): ClaimedInvite, MemberWithEmail, QuickProvisionCard(), QuickProvisionCardProps, AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow, AdminUserRow (+6 more)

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
Cohesion: 0.12
Nodes (29): mapAddress(), normalizeBackMarketOrder(), StoreProductIndex, ChannelRunOptions, formatShortagesError(), notifyShortageOnce(), primaryProductTitle(), processChannelOrdersCore() (+21 more)

### Community 53 - "miraklAdapter.ts"
Cohesion: 0.43
Nodes (5): buildMiraklBackofficeLinks(), isSafeHttpsOrigin(), MIRAKL_BACKOFFICE_PATHS, MiraklQuickLink, resolveMiraklBackofficeOrigin()

### Community 54 - "auth.users"
Cohesion: 0.24
Nodes (9): auth.sessions, auth.users, idx_auth_sessions_expires_at, idx_auth_sessions_user_id, idx_auth_users_email_lower, system.update_updated_at(), trg_auth_users_updated_at, public.get_store_members_with_email() (+1 more)

### Community 55 - "MarketplaceChannelSnapshot"
Cohesion: 0.26
Nodes (10): BackMarketWorkspaceProps, CatalogFeedWorkspaceProps, ChannelWorkspaceShellProps, IdealoChannelWorkspaceProps, IdealoSummaryTabProps, KuantoKustaChannelWorkspaceProps, MiraklChannelWorkspaceProps, MarketplaceChannelSnapshot (+2 more)

### Community 56 - "cn"
Cohesion: 0.08
Nodes (51): CommissionEditDialog(), DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES, startOfDay() (+43 more)

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "AppShell"
Cohesion: 0.19
Nodes (13): CatalogPage(), CatalogPageProps, LoginPage(), LoginPageProps, MarketplaceOrdersPage(), MarketplaceOrdersPageProps, ReconciliationPage(), ReconciliationPageProps (+5 more)

### Community 62 - "resolveOfferEan"
Cohesion: 0.29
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
Nodes (25): MarketplaceOpsBridgeBar(), MarketplaceOpsBridgeBarProps, ActiveReservationsPanel(), ActiveReservationsPanelProps, formatDate(), MarketplaceOrdersWorkspace(), MarketplaceOrdersWorkspaceProps, OrdersTabId (+17 more)

### Community 83 - "IdealoChannelWorkspace.tsx"
Cohesion: 0.14
Nodes (25): IdealoChannelWorkspace(), CONDITION_GRADES, CONDITION_TYPES, IdealoConditionMapperCard(), IdealoConditionMapperCardProps, IdealoFeedUrlCard(), IdealoFeedUrlCardProps, IdealoRulesTab() (+17 more)

### Community 86 - "kuantokusta/feedBuilder.ts"
Cohesion: 0.12
Nodes (28): dynamic, GET(), RouteContext, buildKuantoKustaXmlFeed(), BuildKuantoKustaXmlParams, BuildKuantoKustaXmlResult, buildLinkWithUtms(), computeOfferPrices() (+20 more)

### Community 87 - "public"
Cohesion: 0.17
Nodes (9): public.stock_reservations, idx_marketplace_orders_store_recent, idx_marketplace_orders_store_status, public.marketplace_orders, public.reserve_stock_for_marketplace_order(), trg_marketplace_orders_immutable_store, trg_marketplace_orders_updated_at, public.commit_marketplace_order_reservations() (+1 more)

### Community 89 - "mirakl/client.ts"
Cohesion: 0.14
Nodes (14): MiraklBackofficeLinksCardProps, getMiraklBaseUrl(), MiraklClientOptions, MiraklImportStatusResponse, MiraklMmpClient, MiraklUploadResponse, MiraklEnvironment, MiraklOrderAdapter (+6 more)

### Community 90 - "semanticAudit.ts"
Cohesion: 0.14
Nodes (25): GET(), RouteContext, CATEGORY_LABELS, ReconciliationFindingsTable(), ReconciliationFindingsTableProps, SEVERITY_BADGE, ReconciliationWorkspace(), ReconciliationWorkspaceProps (+17 more)

### Community 91 - "getStoreMetricsData.ts"
Cohesion: 0.09
Nodes (40): GET(), ordersQuerySchema, OperationsPage(), OperationsPageProps, HomePage(), HomePageProps, GrowthPill(), KpiSummaryCards() (+32 more)

### Community 92 - "platformDiscovery.ts"
Cohesion: 0.21
Nodes (17): GET(), PUT(), RouteContext, updateConfigBodySchema, discoverBodySchema, POST(), RouteContext, GET() (+9 more)

### Community 93 - "MiraklChannelWorkspace.tsx"
Cohesion: 0.17
Nodes (21): BackMarketChannelWorkspace(), BackMarketConnectionCard(), BackMarketSyncCard(), ChannelWorkspaceShell(), ConditionMapperCard(), MiraklBackofficeLinksCard(), formatLastSyncLabel(), MiraklChannelWorkspace() (+13 more)

### Community 94 - "channelStateStore.ts"
Cohesion: 0.40
Nodes (5): AdminUpsertDb, buildChannelStateRows(), ChannelStateProductError, persistChannelSyncStates(), ProductChannelStateRow

### Community 95 - "PlatformAttributionTable.tsx"
Cohesion: 0.13
Nodes (26): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps (+18 more)

### Community 96 - "TableQueryBuilder"
Cohesion: 0.05
Nodes (49): AuthFormState, signInAction(), signInSchema, signOutAction(), POST(), initialState, LoginFormProps, getAuthCookieOptions() (+41 more)

### Community 97 - "moduleRegistry.ts"
Cohesion: 0.14
Nodes (25): AdminPage(), AdminStoreRow, ModuleCard(), ModuleCardProps, UiModule, STATUS_OPTIONS, StoreModulesManager(), StoreOption (+17 more)

### Community 98 - "ref_node_crypto"
Cohesion: 0.18
Nodes (10): generateFeedHash32(), GET(), PUT(), putBodySchema, RouteContext, PATCH(), RouteContext, updateProductSchema (+2 more)

### Community 100 - "connectorTemplate.ts"
Cohesion: 0.28
Nodes (4): pg@^8.23.1, pg, loadDatabaseUrl(), main()

### Community 101 - "BackMarketClient"
Cohesion: 0.16
Nodes (8): BackMarketClient, BackMarketClientOptions, BackMarketRawAddress, BackMarketRawOrder, BackMarketRawOrderLine, buildBackMarketAuthHeader(), BackMarketOrderAdapter, formatBackMarketDateParam()

### Community 102 - "OrderSecurityTab.tsx"
Cohesion: 0.10
Nodes (35): FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload (+27 more)

### Community 105 - "stores/page.tsx"
Cohesion: 0.10
Nodes (15): StoresPage(), StoresPageProps, NewStoreDialog(), handleSubmit(), StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions() (+7 more)

### Community 106 - "AppShell.tsx"
Cohesion: 0.15
Nodes (21): AppShell(), AppShellProps, AppSidebar(), AppSidebarProps, buildNavGroups(), NavGroup, NavItem, StoreSwitcher() (+13 more)

### Community 107 - "backmarket/types.ts"
Cohesion: 0.15
Nodes (16): BACKMARKET_CATEGORY_RULES, BACKMARKET_MARKET_CODES, BACKMARKET_MARKETS, BACKMARKET_VALID_STATE_CODES, BackMarketCode, BackMarketConfigInput, BackMarketConfigPublic, BackMarketExtraSettings (+8 more)

### Community 108 - "catalogFeeds/feedBuilder.ts"
Cohesion: 0.08
Nodes (51): dynamic, GET(), RouteContext, GET(), RouteContext, MarketplacesPage(), ConditionMapperProps, FeedUrlCardProps (+43 more)

### Community 109 - "public.product_channel_states"
Cohesion: 0.60
Nodes (5): idx_product_channel_states_channel, idx_product_channel_states_product, public.product_channel_states, trg_product_channel_states_immutable_store, trg_product_channel_states_updated_at

### Community 111 - "@radix-ui/react-tooltip"
Cohesion: 0.20
Nodes (6): @astryxdesign/core@^0.7.16, @radix-ui/react-tooltip@^1.4.1, tailwind-merge@^3.7.0, @astryxdesign/core, @radix-ui/react-tooltip, tailwind-merge

### Community 113 - "Input"
Cohesion: 0.25
Nodes (6): dynamic, SignupPage(), AcceptInviteForm(), AcceptInviteFormProps, PublicSignupForm(), Input

### Community 114 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

### Community 115 - "createStoreCache"
Cohesion: 0.67
Nodes (7): createStoreCache(), getCachedJson(), getRedisConfig(), invalidateCachePrefix(), redisRequest(), setCachedJson(), setLocal()

### Community 116 - "20261129133000_store-daily-kpis.sql"
Cohesion: 0.60
Nodes (4): idx_store_daily_kpis_store_date, public.refresh_store_daily_kpis(), public.store_daily_kpis, trg_store_daily_kpis_immutable_store

### Community 119 - "app/page.tsx"
Cohesion: 0.26
Nodes (11): AdvancedInsightsSection(), AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta() (+3 more)

## Knowledge Gaps
- **8 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `RFC-4180`, `RFC-4180` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 558 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `createInsForgeServerClient` to `idealo/feedBuilder.ts`, `createInsForgeAdminClient`, `idealo/types.ts`, `formatEur`, `productOverrides.ts`, `ingest/orders/route.ts`, `dependencies`, `fraudRadar.ts`, `package.json`, `MultichannelPnLSection.tsx`, `react`, `channelCatalog.ts`, `orderEngine.ts`, `createInsForgeAdminClient`, `assertSameOriginMutation`, `postcss.config.mjs`, `KuantoKustaChannelWorkspace.tsx`, `jobWorker.ts`, `assertSafeExternalUrl`, `sync-catalog/route.ts`, `QuickProvisionCard.tsx`, `userProvisioning.ts`, `cn`, `AppShell`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `kuantokusta/feedBuilder.ts`, `semanticAudit.ts`, `getStoreMetricsData.ts`, `platformDiscovery.ts`, `MiraklChannelWorkspace.tsx`, `TableQueryBuilder`, `moduleRegistry.ts`, `ref_node_crypto`, `OrderSecurityTab.tsx`, `stores/page.tsx`, `AppShell.tsx`, `catalogFeeds/feedBuilder.ts`, `Input`?**
  _High betweenness centrality (0.141) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `RFC-4180` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `createInsForgeServerClient` be split into smaller, more focused modules?**
  _Cohesion score 0.07191961924907457 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `KuantoKustaChannelWorkspace.tsx` to `idealo/types.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `productOverrides.ts`, `dependencies`, `package.json`, `MultichannelPnLSection.tsx`, `react`, `marketplaces/types.ts`, `channelCatalog.ts`, `cn`, `orderMetrics.ts`, `QuickProvisionCard.tsx`, `userProvisioning.ts`, `MarketplaceChannelSnapshot`, `cn`, `AppShell`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `semanticAudit.ts`, `getStoreMetricsData.ts`, `MiraklChannelWorkspace.tsx`, `PlatformAttributionTable.tsx`, `TableQueryBuilder`, `moduleRegistry.ts`, `OrderSecurityTab.tsx`, `stores/page.tsx`, `AppShell.tsx`, `backmarket/types.ts`, `catalogFeeds/feedBuilder.ts`, `Input`, `app/page.tsx`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Should `idealo/feedBuilder.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1354679802955665 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `idealo/types.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `productOverrides.ts`, `dependencies`, `package.json`, `MultichannelPnLSection.tsx`, `marketplaces/types.ts`, `channelCatalog.ts`, `cn`, `postcss.config.mjs`, `KuantoKustaChannelWorkspace.tsx`, `orderMetrics.ts`, `QuickProvisionCard.tsx`, `MarketplaceChannelSnapshot`, `cn`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `semanticAudit.ts`, `MiraklChannelWorkspace.tsx`, `PlatformAttributionTable.tsx`, `TableQueryBuilder`, `moduleRegistry.ts`, `OrderSecurityTab.tsx`, `stores/page.tsx`, `AppShell.tsx`, `backmarket/types.ts`, `catalogFeeds/feedBuilder.ts`, `Input`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `createInsForgeAdminClient` be split into smaller, more focused modules?**
  _Cohesion score 0.10952380952380952 - nodes in this community are weakly interconnected._