# Graph Report - endtropia-hub  (2026-12-02)

## Corpus Check
- 431 files · ~1,074,045 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 2429 nodes · 7012 edges · 127 communities (92 shown, 35 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `39d9a428`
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
- lucide-react
- scripts
- @radix-ui/react-separator
- 20261129140000_phase7-incident-center.sql
- CatalogFeedWorkspace.tsx
- next.config.mjs
- properties
- channelCatalog.ts
- orderEngine.ts
- cn
- MiraklMmpClient
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- createInsForgeAdminClient
- ProductDetailDialog.tsx
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- KuantoKustaChannelWorkspace.tsx
- public.stores
- jobWorker.ts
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
- Badge
- domain.ts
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
- auth.ts
- platformDiscovery.ts
- MiraklChannelWorkspace.tsx
- CatalogSection.tsx
- PlatformAttributionTable.tsx
- queryExecutor.ts
- moduleRegistry.ts
- mirakl/types.ts
- connectorTemplate.ts
- orderAdapter.ts
- OrderSecurityTab.tsx
- TableQueryBuilder
- StoreSwitcher.tsx
- kuantokusta/config/route.ts
- QuickProvisionCard.tsx
- public.product_channel_states
- kuantokusta/feedServer.ts
- configDiff.ts
- passwordReset.ts
- session.ts
- 20261129133000_store-daily-kpis.sql
- plugin-download/route.ts
- MarketplaceChannelSnapshot
- next
- createStoreCache
- @radix-ui/react-dialog
- 20261202135000_auth-bruteforce-and-password-resets.sql
- tailwindcss
- pool.ts
- NavTabs.tsx
- backofficeLinks.ts

## God Nodes (most connected - your core abstractions)
1. `next` - 119 edges
2. `createInsForgeAdminClient()` - 114 edges
3. `lucide-react` - 111 edges
4. `requireStoreRole()` - 99 edges
5. `react` - 97 edges
6. `createInsForgeServerClient()` - 80 edges
7. `assertSameOriginMutation()` - 67 edges
8. `Badge()` - 63 edges
9. `Button` - 63 edges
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

## Communities (127 total, 35 thin omitted)

### Community 0 - "createInsForgeServerClient"
Cohesion: 0.07
Nodes (40): DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), GET(), RouteContext, commissionItemSchema (+32 more)

### Community 1 - "catalogFeeds/feedBuilder.ts"
Cohesion: 0.10
Nodes (34): ConditionMapperProps, EXTERNAL_PORTAL_BY_CHANNEL, FeedUrlCardProps, buildCatalogFeedOutput(), BuildCatalogFeedParams, BuildCatalogFeedResult, CatalogFeedOverrideItem, CatalogFeedProductItem (+26 more)

### Community 2 - "fraudRadar.ts"
Cohesion: 0.30
Nodes (17): GET(), RouteContext, auditIdentityCoherence(), analyzeStoreFraudRadar(), FraudIncident, hasIdentityConflict(), isFailedOrCancelled(), areNamesSubstantiallyDifferent() (+9 more)

### Community 3 - "idealo/feedBuilder.ts"
Cohesion: 0.06
Nodes (61): dynamic, GET(), RouteContext, dynamic, GET(), dynamic, extractClientIp(), GET() (+53 more)

### Community 4 - "OrdersHeatmapSection.tsx"
Cohesion: 0.13
Nodes (27): OrdersDailyCalendar(), OrdersDailyCalendarProps, SHORT_DAYS, OrdersHeatmapSection(), OrdersHeatmapSectionProps, TimingBandsView(), TimingBandsViewProps, TimingPatternView() (+19 more)

### Community 5 - "orderNormalizer.ts"
Cohesion: 0.15
Nodes (23): MiraklImportStatusResponse, MiraklUploadResponse, MIRAKL_CHANNEL_META, MiraklChannelMeta, KuantoKustaRawAddress, KuantoKustaRawOrder, KuantoKustaRawProduct, KuantoKustaServicePoint (+15 more)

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
Cohesion: 0.13
Nodes (29): RawOverrideRow, ChannelOverrideCard(), handleReset(), handleSubmit(), persistOverride(), ChannelOverrideCardProps, DraftState, PUBLISH_OPTIONS (+21 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.10
Nodes (25): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+17 more)

### Community 12 - "orderMetrics.ts"
Cohesion: 0.12
Nodes (32): AttributionDetailDrilldownProps, ExpenseDialogProps, ExpenseFormProps, MultichannelPnLSectionProps, PlatformAttributionTableProps, ChannelBillingModel, CommissionRule, DEFAULT_GATEWAY_COMMISSIONS (+24 more)

### Community 13 - "dependencies"
Cohesion: 0.07
Nodes (28): dependencies, @astryxdesign/core@^0.7.16, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dropdown-menu@^2.2.1, @radix-ui/react-select@^2.4.1 (+20 more)

### Community 14 - "stores/page.tsx"
Cohesion: 0.10
Nodes (15): StoresPage(), StoresPageProps, NewStoreDialog(), handleSubmit(), StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions() (+7 more)

### Community 15 - "package.json"
Cohesion: 0.11
Nodes (24): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/pg@^8.23.1 (+16 more)

### Community 16 - "lucide-react"
Cohesion: 0.11
Nodes (27): lucide-react, react, LoginPage(), LoginPageProps, AcceptInviteForm(), AcceptInviteFormProps, ExpenseForm(), PRESET_CHANNELS (+19 more)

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
Cohesion: 0.29
Nodes (9): CatalogFeedConditionMapper(), CatalogFeedDiagnosticCard(), CatalogFeedUrlCard(), CatalogFeedWorkspace(), CategoryFilterCard(), CategoryGoogleCategoryCard(), CategoryGoogleCategoryCardProps, StoreCategoryItem (+1 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "channelCatalog.ts"
Cohesion: 0.11
Nodes (40): ChannelFilterControls(), ChannelFilterControlsProps, ChannelRequestDialog(), ChannelRequestDialogProps, EnabledChannelsProvider, ExpandChannelCard(), ExpandChannelCardProps, formatShortDate() (+32 more)

### Community 24 - "orderEngine.ts"
Cohesion: 0.18
Nodes (18): GET(), handleProcessOrdersCron(), POST(), safeEqual(), verifyCronSecret(), buildStoreOrderAdapters(), AdminClient, checkSafetyBuffer() (+10 more)

### Community 25 - "cn"
Cohesion: 0.13
Nodes (24): Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, SelectContent, SelectItem (+16 more)

### Community 26 - "MiraklMmpClient"
Cohesion: 0.18
Nodes (6): getMiraklBaseUrl(), MiraklMmpClient, MiraklOrderAdapter, MiraklAcceptLine, MiraklGetOrdersParams, MiraklOrdersResponse

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "createInsForgeAdminClient"
Cohesion: 0.10
Nodes (30): GET(), RouteContext, GET(), PUT(), RouteContext, updateBodySchema, GET(), RouteContext (+22 more)

### Community 30 - "ProductDetailDialog.tsx"
Cohesion: 0.13
Nodes (20): CatalogMobileCardProps, DETAIL_TABS, DetailTabId, ProductDetailDialog(), ProductDetailDialogProps, AttributesTab(), DescriptionTab(), GeneralTab() (+12 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.22
Nodes (9): scripts, build, check, db:migrate, dev, lint, start, test:core (+1 more)

### Community 33 - "KuantoKustaChannelWorkspace.tsx"
Cohesion: 0.10
Nodes (32): CategoryCommissionsCard(), KuantoKustaBackofficeLinksCard(), LOGISTICA_CUENTA_LINKS, OPERATIVA_LINKS, ShortcutGroup(), ShortcutLink, KuantoKustaChannelWorkspace(), KuantoKustaConditionMapperCard() (+24 more)

### Community 34 - "public.stores"
Cohesion: 0.13
Nodes (17): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, idx_store_invitations_email_lower (+9 more)

### Community 35 - "jobWorker.ts"
Cohesion: 0.06
Nodes (57): GET(), handleProcessJobs(), POST(), GET(), handleSyncCron(), POST(), extractSecret(), normalizeBodyItems() (+49 more)

### Community 36 - "requestGuards.ts"
Cohesion: 0.10
Nodes (22): GET(), maskSecret(), PATCH(), RouteContext, updateIntegrationSchema, PATCH(), RouteContext, updateProductSchema (+14 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "getStoreMetricsData.ts"
Cohesion: 0.08
Nodes (40): HomePage(), HomePageProps, AdvancedInsightsSection(), AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection() (+32 more)

### Community 39 - "backmarket/csvBuilder.ts"
Cohesion: 0.12
Nodes (22): BACKMARKET_CSV_HEADERS, BackMarketOverrideItem, BackMarketProductError, BackMarketProductItem, buildBackMarketMarketCsvs(), buildDescription(), DEFAULT_ENUM, MARKET_ENUMS (+14 more)

### Community 40 - "public.channel_clicks"
Cohesion: 0.18
Nodes (7): idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "csvBuilder.ts"
Cohesion: 0.14
Nodes (21): BuildMiraklCsvParams, BuildMiraklCsvResult, buildMiraklOfferCsv(), ChannelOverrideItem, ProductCatalogItem, ProductCsvError, RFC-4180, formatMiraklCsvRow() (+13 more)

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
Cohesion: 0.10
Nodes (36): zod, GET(), DELETE(), POST(), provisionSchema, GET(), PATCH(), RouteContext (+28 more)

### Community 52 - "lib/marketplaces/orders/types.ts"
Cohesion: 0.13
Nodes (26): StoreProductIndex, ChannelRunOptions, formatShortagesError(), notifyShortageOnce(), primaryProductTitle(), processChannelOrdersCore(), processSingleOrder(), summarizeLines() (+18 more)

### Community 53 - "kuantoKustaAdapter.ts"
Cohesion: 0.20
Nodes (10): extractArrayPayload(), KK_KMS_BASE_URLS, KuantoKustaCancellationReason, KuantoKustaKmsEnvironment, KuantoKustaOrderAdapter, KuantoKustaOrderAdapterOptions, parseRetryAfterMs(), resolveKuantoKustaKmsBaseUrl() (+2 more)

### Community 54 - "auth.users"
Cohesion: 0.24
Nodes (9): auth.sessions, auth.users, idx_auth_sessions_expires_at, idx_auth_sessions_user_id, idx_auth_users_email_lower, system.update_updated_at(), trg_auth_users_updated_at, public.get_store_members_with_email() (+1 more)

### Community 55 - "Badge"
Cohesion: 0.13
Nodes (20): class-variance-authority, dynamic, ResetPasswordPage(), ResetPasswordPageProps, dynamic, SignupPage(), fmtEur(), IdealoAuditTables() (+12 more)

### Community 56 - "domain.ts"
Cohesion: 0.07
Nodes (63): GET(), ordersQuerySchema, AdminDirectorySection(), AdminDirectorySectionProps, CommissionEditDialog(), CommissionEditDialogProps, DateRangeCalendar(), renderMonthGrid() (+55 more)

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "marketplaces/page.tsx"
Cohesion: 0.12
Nodes (30): AdminPage(), AdminStoreRow, CatalogPage(), CatalogPageProps, IncidentsPage(), IncidentsPageProps, MarketplaceOrdersPage(), MarketplaceOrdersPageProps (+22 more)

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
Nodes (26): ActiveReservationsPanel(), ActiveReservationsPanelProps, formatDate(), CancellationReason, KuantoKustaRejectModal(), KuantoKustaRejectModalProps, MarketplaceOrdersWorkspace(), MarketplaceOrdersWorkspaceProps (+18 more)

### Community 83 - "IdealoChannelWorkspace.tsx"
Cohesion: 0.22
Nodes (13): ChannelWorkspaceShell(), STATUS_TONE_CLS, EnabledChannelsContext, useEnabledChannels(), IdealoChannelWorkspace(), IdealoFeedUrlCard(), IdealoFeedUrlCardProps, IdealoRulesTab() (+5 more)

### Community 86 - "kuantokusta/feedBuilder.ts"
Cohesion: 0.12
Nodes (28): buildKuantoKustaXmlFeed(), BuildKuantoKustaXmlParams, buildLinkWithUtms(), computeOfferPrices(), CONDITION_CATEGORY_WORDS, escapeXml(), extractCategoryPairs(), formatKuantoKustaFamily() (+20 more)

### Community 87 - "public"
Cohesion: 0.15
Nodes (10): public.stock_reservations, public.upsert_products_batch(), idx_marketplace_orders_store_recent, idx_marketplace_orders_store_status, public.marketplace_orders, public.reserve_stock_for_marketplace_order(), trg_marketplace_orders_immutable_store, trg_marketplace_orders_updated_at (+2 more)

### Community 89 - "incidents/types.ts"
Cohesion: 0.06
Nodes (44): GET(), POST(), RouteContext, POST(), RouteContext, POST(), RouteContext, EMPTY_SUMMARY (+36 more)

### Community 90 - "semanticAudit.ts"
Cohesion: 0.12
Nodes (27): GET(), RouteContext, MarketplaceOpsBridgeBar(), MarketplaceOpsBridgeBarProps, CATEGORY_LABELS, ReconciliationFindingsTable(), ReconciliationFindingsTableProps, SEVERITY_BADGE (+19 more)

### Community 91 - "auth.ts"
Cohesion: 0.27
Nodes (19): AuthFormState, signInAction(), signInSchema, POST(), resetSchema, acceptSchema, POST(), ROLE_RANK (+11 more)

### Community 92 - "platformDiscovery.ts"
Cohesion: 0.14
Nodes (25): GET(), PUT(), RouteContext, updateConfigBodySchema, discoverBodySchema, POST(), RouteContext, GET() (+17 more)

### Community 93 - "MiraklChannelWorkspace.tsx"
Cohesion: 0.14
Nodes (25): BackMarketChannelWorkspace(), BackMarketConnectionCard(), BackMarketSyncCard(), ConditionMapperCard(), formatLastSyncLabel(), MiraklChannelWorkspace(), MiraklDiscoveryPanel(), MiraklDiscoveryPanelProps (+17 more)

### Community 94 - "CatalogSection.tsx"
Cohesion: 0.17
Nodes (10): CatalogFilterBar(), CatalogFilterBarProps, CatalogSection(), CatalogSectionProps, CHANNEL_META, ChannelPillStatus, ChannelStateInput, groupChannelPills() (+2 more)

### Community 95 - "PlatformAttributionTable.tsx"
Cohesion: 0.12
Nodes (22): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps, AttributionVisualCards() (+14 more)

### Community 96 - "queryExecutor.ts"
Cohesion: 0.18
Nodes (24): runWithDbMode(), DatabaseClient, DbRow, DbError, DbResult, executeRpcCall(), executeTableQuery(), MutationMode (+16 more)

### Community 97 - "moduleRegistry.ts"
Cohesion: 0.15
Nodes (23): ModuleCard(), ModuleCardProps, UiModule, STATUS_OPTIONS, StoreModulesManager(), StoreOption, CategoryStats, computeModuleStats() (+15 more)

### Community 98 - "mirakl/types.ts"
Cohesion: 0.10
Nodes (25): MiraklPriceSimulatorCardProps, BACKMARKET_CATEGORY_RULES, BACKMARKET_MARKET_CODES, BACKMARKET_MARKETS, BACKMARKET_OFFICIAL_STATES, BACKMARKET_VALID_STATE_CODES, BackMarketCode, BackMarketConfigInput (+17 more)

### Community 100 - "connectorTemplate.ts"
Cohesion: 0.33
Nodes (4): pg@^8.23.1, pg, loadDatabaseUrl(), main()

### Community 101 - "orderAdapter.ts"
Cohesion: 0.14
Nodes (13): BackMarketClientOptions, BackMarketRawAddress, BackMarketRawOrder, BackMarketRawOrderLine, BackMarketOrderAdapter, formatBackMarketDateParam(), mapAddress(), normalizeBackMarketOrder() (+5 more)

### Community 102 - "OrderSecurityTab.tsx"
Cohesion: 0.12
Nodes (27): FraudAndOrdersWorkspaceProps, FraudRadarSectionProps, LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload, OrderForensicDialogProps, TabId (+19 more)

### Community 106 - "StoreSwitcher.tsx"
Cohesion: 0.27
Nodes (9): StoreSwitcher(), StoreSwitcherProps, ThemeToggle(), DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuSubContent (+1 more)

### Community 107 - "kuantokusta/config/route.ts"
Cohesion: 0.18
Nodes (14): generateFeedHash32(), GET(), PUT(), putBodySchema, RouteContext, bodySchema, POST(), RouteContext (+6 more)

### Community 108 - "QuickProvisionCard.tsx"
Cohesion: 0.14
Nodes (13): LockedInviteRow, MemberWithEmail, QuickProvisionCard(), QuickProvisionCardProps, AdminStoreRow, AdminUserRow, MemberItem, PendingInvite (+5 more)

### Community 109 - "public.product_channel_states"
Cohesion: 0.60
Nodes (5): idx_product_channel_states_channel, idx_product_channel_states_product, public.product_channel_states, trg_product_channel_states_immutable_store, trg_product_channel_states_updated_at

### Community 111 - "kuantokusta/feedServer.ts"
Cohesion: 0.16
Nodes (15): dynamic, GET(), RouteContext, GET(), RouteContext, BuildKuantoKustaXmlResult, KuantoKustaChannelOverride, KuantoKustaProductItem (+7 more)

### Community 113 - "configDiff.ts"
Cohesion: 0.36
Nodes (11): computeCatalogFeedConfigDiff(), computeIdealoConfigDiff(), computeKuantoKustaConfigDiff(), computeMiraklConfigDiff(), recordChange(), sameStringSet(), stableStringify(), baseIdealo (+3 more)

### Community 114 - "passwordReset.ts"
Cohesion: 0.27
Nodes (11): buildInviteUrl(), buildResetUrl(), buildTokenUrl(), generateInvitationToken(), hashInvitationToken(), hashPassword(), verifyPassword(), createPasswordResetRecord() (+3 more)

### Community 115 - "session.ts"
Cohesion: 0.29
Nodes (11): signOutAction(), signOutToLoginAction(), POST(), getAuthCookieOptions(), isHttpsRequest(), buildCookieConfig(), getCurrentSessionUser(), hashSessionToken() (+3 more)

### Community 116 - "20261129133000_store-daily-kpis.sql"
Cohesion: 0.60
Nodes (4): idx_store_daily_kpis_store_date, public.refresh_store_daily_kpis(), public.store_daily_kpis, trg_store_daily_kpis_immutable_store

### Community 117 - "plugin-download/route.ts"
Cohesion: 0.35
Nodes (6): GET(), RouteContext, getWooConnectorTemplate(), buildConfiguredWooPlugin(), escapePhpSingleQuoted(), WooPluginConfig

### Community 118 - "MarketplaceChannelSnapshot"
Cohesion: 0.27
Nodes (10): BackMarketWorkspaceProps, CatalogFeedWorkspaceProps, ChannelWorkspaceShellProps, IdealoChannelWorkspaceProps, KuantoKustaChannelWorkspaceProps, MiraklChannelWorkspaceProps, MarketplaceChannelSnapshot, UseMiraklChannelStateParams (+2 more)

### Community 119 - "next"
Cohesion: 0.10
Nodes (30): next, dynamic, GET(), RouteContext, GET(), RouteContext, GET(), RouteContext (+22 more)

### Community 120 - "createStoreCache"
Cohesion: 0.67
Nodes (7): createStoreCache(), getCachedJson(), getRedisConfig(), invalidateCachePrefix(), redisRequest(), setCachedJson(), setLocal()

### Community 121 - "@radix-ui/react-dialog"
Cohesion: 0.20
Nodes (6): @astryxdesign/theme-neutral@^0.7.16, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-tooltip@^1.4.1, @astryxdesign/theme-neutral, @radix-ui/react-dialog, @radix-ui/react-tooltip

### Community 122 - "20261202135000_auth-bruteforce-and-password-resets.sql"
Cohesion: 0.60
Nodes (4): auth.password_resets, auth.rate_limits, idx_auth_password_resets_user, idx_auth_rate_limits_locked_until

### Community 123 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

### Community 124 - "pool.ts"
Cohesion: 0.50
Nodes (3): configurePgTypeParsers(), DbQueryable, globalForPg

### Community 126 - "backofficeLinks.ts"
Cohesion: 0.18
Nodes (14): MiraklBackofficeLinksCard(), MiraklBackofficeLinksCardProps, MiraklConfigRow, MiraklInboxClientOptions, MiraklCronExecutors, buildMiraklBackofficeLinks(), isSafeHttpsOrigin(), MIRAKL_BACKOFFICE_PATHS (+6 more)

## Knowledge Gaps
- **8 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `RFC-4180`, `RFC-4180` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 611 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **35 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `createInsForgeServerClient`, `fraudRadar.ts`, `idealo/feedBuilder.ts`, `formatEur`, `dependencies`, `stores/page.tsx`, `package.json`, `lucide-react`, `channelCatalog.ts`, `orderEngine.ts`, `createInsForgeAdminClient`, `ProductDetailDialog.tsx`, `postcss.config.mjs`, `KuantoKustaChannelWorkspace.tsx`, `jobWorker.ts`, `requestGuards.ts`, `getStoreMetricsData.ts`, `sync-catalog/route.ts`, `CatalogTable.tsx`, `createInsForgeAdminClient`, `Badge`, `domain.ts`, `marketplaces/page.tsx`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `incidents/types.ts`, `semanticAudit.ts`, `auth.ts`, `platformDiscovery.ts`, `MiraklChannelWorkspace.tsx`, `PlatformAttributionTable.tsx`, `StoreSwitcher.tsx`, `kuantokusta/config/route.ts`, `QuickProvisionCard.tsx`, `kuantokusta/feedServer.ts`, `session.ts`, `plugin-download/route.ts`, `NavTabs.tsx`?**
  _High betweenness centrality (0.141) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `RFC-4180` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `createInsForgeServerClient` be split into smaller, more focused modules?**
  _Cohesion score 0.06676342525399129 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `createInsForgeServerClient`, `catalogFeeds/feedBuilder.ts`, `idealo/feedBuilder.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `productOverrides.ts`, `dependencies`, `stores/page.tsx`, `package.json`, `CatalogFeedWorkspace.tsx`, `channelCatalog.ts`, `cn`, `ProductDetailDialog.tsx`, `KuantoKustaChannelWorkspace.tsx`, `getStoreMetricsData.ts`, `CatalogTable.tsx`, `Badge`, `domain.ts`, `marketplaces/page.tsx`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `incidents/types.ts`, `semanticAudit.ts`, `MiraklChannelWorkspace.tsx`, `CatalogSection.tsx`, `PlatformAttributionTable.tsx`, `moduleRegistry.ts`, `mirakl/types.ts`, `OrderSecurityTab.tsx`, `StoreSwitcher.tsx`, `QuickProvisionCard.tsx`, `NavTabs.tsx`, `backofficeLinks.ts`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Should `catalogFeeds/feedBuilder.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10336817653890824 - nodes in this community are weakly interconnected._
- **Why does `react` connect `lucide-react` to `catalogFeeds/feedBuilder.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `productOverrides.ts`, `dependencies`, `stores/page.tsx`, `package.json`, `CatalogFeedWorkspace.tsx`, `channelCatalog.ts`, `cn`, `ProductDetailDialog.tsx`, `postcss.config.mjs`, `KuantoKustaChannelWorkspace.tsx`, `CatalogTable.tsx`, `Badge`, `domain.ts`, `marketplaces/page.tsx`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `incidents/types.ts`, `semanticAudit.ts`, `MiraklChannelWorkspace.tsx`, `CatalogSection.tsx`, `PlatformAttributionTable.tsx`, `moduleRegistry.ts`, `mirakl/types.ts`, `OrderSecurityTab.tsx`, `StoreSwitcher.tsx`, `QuickProvisionCard.tsx`, `MarketplaceChannelSnapshot`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Should `idealo/feedBuilder.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05712050078247261 - nodes in this community are weakly interconnected._