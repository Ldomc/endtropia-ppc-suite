# Graph Report - endtropia-hub  (2026-12-06)

## Corpus Check
- 473 files · ~1,208,419 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 2665 nodes · 7854 edges · 139 communities (98 shown, 41 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `388d907e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- catalogFeeds/feedBuilder.ts
- OrderRecord
- idealo/feedBuilder.ts
- OrdersHeatmapSection.tsx
- mirakl/client.ts
- cn
- public.upsert_orders_batch
- public.upsert_orders_batch
- formatEur
- productOverrides.ts
- 20261118130920_multitenant-core.sql
- orderMetrics.ts
- dependencies
- jobWorker.ts
- package.json
- mfaStore.ts
- scripts
- @radix-ui/react-separator
- Badge
- ChannelWorkspaceShell.tsx
- next.config.mjs
- properties
- MarketplaceHubView.tsx
- orderEngine.ts
- cn
- MarketplaceOrdersWorkspace.tsx
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- storage/types.ts
- lib/marketplaces/orders/types.ts
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- KuantoKustaChannelWorkspace.tsx
- public.stores
- CatalogTable.tsx
- urlSafety.ts
- extends
- fraudRadar.ts
- IncidentCenterWorkspace.tsx
- public.channel_clicks
- next.config.mjs
- mirakl/csvBuilder.ts
- postcss.config.mjs
- sync-catalog/route.ts
- StoreSwitcher.tsx
- properties
- type
- users/route.ts
- lib/marketplaces/orders/types.ts
- kuantoKustaAdapter.ts
- auth.users
- app/page.tsx
- SidebarPeriodSelector.tsx
- eans
- marketplaces/page.tsx
- ProductDetailDialog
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
- StoreGatewayCommissionsCard.tsx
- merchantId
- merchantName
- packagingUnit
- replica
- size
- sku
- IdealoChannelWorkspace.tsx
- twoManHandlingFee
- ref_node_crypto
- public.marketplace_orders
- incidents/types.ts
- semanticAudit.ts
- getPgPool
- catalog.ts
- marketplaces/configDiff.ts
- members/route.ts
- attributionExecutive.ts
- TableQueryBuilder
- moduleRegistry.ts
- backmarket/types.ts
- connectorTemplate.ts
- orderAdapters.ts
- react
- kuantokusta/feedBuilder.ts
- MiraklInboxClient
- routeGuard.ts
- 20261129140000_phase7-incident-center.sql
- public.product_channel_states
- incidentService.ts
- orderNormalizer.ts
- BackMarketSavClient
- marketplace-orders/page.tsx
- 20261129133000_store-daily-kpis.sql
- MarketplaceChannelSnapshot
- resolveOfferEan
- incidentSync.ts
- incidents/route.ts
- getMiraklChannel
- CatalogSection.tsx
- kuantokusta/config/route.ts
- 20261202135000_auth-bruteforce-and-password-resets.sql
- SecurityTotpSection
- MiraklChannelWorkspace.tsx
- channelCatalog.ts
- kuantokusta/preview/route.ts
- mirakl/syncExecutor.ts
- getStoreMetricsData.ts
- operations/page.tsx
- lucide-react
- middleware.ts
- SessionUser
- 20261118163539_security-hardening.sql

## God Nodes (most connected - your core abstractions)
1. `next` - 133 edges
2. `createInsForgeAdminClient()` - 130 edges
3. `lucide-react` - 120 edges
4. `react` - 105 edges
5. `requireStoreRole()` - 96 edges
6. `createInsForgeServerClient()` - 82 edges
7. `assertSameOriginMutation()` - 77 edges
8. `Badge()` - 71 edges
9. `Button` - 71 edges
10. `formatEur()` - 51 edges

## Surprising Connections (you probably didn't know these)
- `MiraklConfigRow` --references--> `MiraklEnvironment`  [EXTRACTED]
  src/lib/incidents/incidentSync.ts → src/lib/marketplaces/mirakl/types.ts
- `ChannelRequestDialogProps` --references--> `ChannelCatalogEntry`  [EXTRACTED]
  src/components/marketplaces/ChannelRequestDialog.tsx → src/lib/marketplaces/channelCatalog.ts
- `UncontractedChannelCardProps` --references--> `ChannelCatalogEntry`  [EXTRACTED]
  src/components/marketplaces/UncontractedChannelCard.tsx → src/lib/marketplaces/channelCatalog.ts
- `LoadedStoreFeedContext` --references--> `StoreCategoryNode`  [EXTRACTED]
  src/lib/marketplaces/shared/feedLoader.ts → src/lib/marketplaces/shared/categoryTree.ts
- `ConfigRow` --references--> `SyncSummary`  [EXTRACTED]
  src/app/marketplaces/page.tsx → src/lib/marketplaces/mirakl/types.ts

## Import Cycles
- 2-file cycle: `src/lib/modules/moduleFilters.ts -> src/lib/modules/moduleRegistry.ts -> src/lib/modules/moduleFilters.ts`

## Communities (139 total, 41 thin omitted)

### Community 0 - "next"
Cohesion: 0.05
Nodes (108): next, zod, DELETE(), POST(), provisionSchema, POST(), signupSchema, DELETE() (+100 more)

### Community 1 - "catalogFeeds/feedBuilder.ts"
Cohesion: 0.06
Nodes (63): dynamic, GET(), RouteContext, GET(), RouteContext, GET(), RouteContext, GET() (+55 more)

### Community 2 - "OrderRecord"
Cohesion: 0.13
Nodes (27): FraudWorkspace(), FraudWorkspaceProps, FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, LEAD_OPTIONS, OrderCommercialTab() (+19 more)

### Community 3 - "idealo/feedBuilder.ts"
Cohesion: 0.05
Nodes (65): dynamic, GET(), RouteContext, dynamic, GET(), dynamic, extractClientIp(), GET() (+57 more)

### Community 4 - "OrdersHeatmapSection.tsx"
Cohesion: 0.08
Nodes (41): AdvancedInsightsSection(), AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta() (+33 more)

### Community 5 - "mirakl/client.ts"
Cohesion: 0.11
Nodes (21): GET(), RouteContext, MiraklInboxClientOptions, getMiraklBaseUrl(), MiraklClientOptions, MiraklImportStatusResponse, MiraklMmpClient, MiraklUploadResponse (+13 more)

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
Cohesion: 0.13
Nodes (28): GatewayBentoOverview(), GatewayBentoOverviewProps, GatewayKpiHeader(), GatewayKpiHeaderProps, GatewayAnalyticsSection(), GatewayAnalyticsSectionProps, GatewayCardGrid(), GatewayCardGridProps (+20 more)

### Community 10 - "productOverrides.ts"
Cohesion: 0.14
Nodes (27): RawOverrideRow, ChannelOverrideCard(), handleReset(), handleSubmit(), persistOverride(), ChannelOverrideCardProps, DraftState, PUBLISH_OPTIONS (+19 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.09
Nodes (30): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+22 more)

### Community 12 - "orderMetrics.ts"
Cohesion: 0.09
Nodes (41): AttributionCrossFlowMatrixProps, AttributionVisualCardsProps, ExpenseDialogProps, ExpenseFormProps, MultichannelPnLSectionProps, PlatformAttributionTableProps, OrderTrustInfo, ChannelBillingModel (+33 more)

### Community 13 - "dependencies"
Cohesion: 0.06
Nodes (32): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, lucide-react@^0.511.0, next@^15.3.3, qrcode@^1.5.4, @radix-ui/react-dialog@^1.3.1 (+24 more)

### Community 14 - "jobWorker.ts"
Cohesion: 0.06
Nodes (51): GET(), handleProcessJobs(), POST(), GET(), handleSyncIncidentsCron(), POST(), extractSecret(), normalizeBodyItems() (+43 more)

### Community 15 - "package.json"
Cohesion: 0.09
Nodes (29): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, tailwindcss@3.4.17, @types/node@^22.15.0 (+21 more)

### Community 16 - "mfaStore.ts"
Cohesion: 0.21
Nodes (24): GET(), mfaActionSchema, POST(), verifyCurrentUserPassword(), beginTotpEnrollment(), confirmTotpEnrollment(), disableUserTotp(), getMfaKey() (+16 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.08
Nodes (26): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+18 more)

### Community 19 - "Badge"
Cohesion: 0.08
Nodes (30): class-variance-authority, dynamic, InvitePage(), InvitePageProps, LoginPage(), LoginPageProps, dynamic, LoginVerifyPage() (+22 more)

### Community 20 - "ChannelWorkspaceShell.tsx"
Cohesion: 0.43
Nodes (5): ChannelWorkspaceShell(), STATUS_TONE_CLS, EnabledChannelsContext, useEnabledChannels(), getImplementedChannels()

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "MarketplaceHubView.tsx"
Cohesion: 0.14
Nodes (28): ChannelFilterControls(), ChannelFilterControlsProps, ExpandChannelCard(), ExpandChannelCardProps, formatShortDate(), buildHubCardPresentation(), formatRelativeTime(), HubCardPresentation (+20 more)

### Community 24 - "orderEngine.ts"
Cohesion: 0.17
Nodes (19): GET(), handleProcessOrdersCron(), POST(), safeEqual(), verifyCronSecret(), AdminClient, checkSafetyBuffer(), loadStoreProductIndex() (+11 more)

### Community 25 - "cn"
Cohesion: 0.12
Nodes (26): clsx@^2.1.1, clsx, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle (+18 more)

### Community 26 - "MarketplaceOrdersWorkspace.tsx"
Cohesion: 0.12
Nodes (26): ActiveReservationsPanel(), ActiveReservationsPanelProps, formatDate(), CancellationReason, KuantoKustaRejectModal(), KuantoKustaRejectModalProps, MarketplaceOrdersWorkspace(), MarketplaceOrdersWorkspaceProps (+18 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "storage/types.ts"
Cohesion: 0.10
Nodes (41): GET(), POST(), PUT(), RouteContext, fetchStorageRow(), getStoreR2ConfigSummary(), getStoreR2Credentials(), maskKey() (+33 more)

### Community 30 - "lib/marketplaces/orders/types.ts"
Cohesion: 0.16
Nodes (15): BackMarketClientOptions, BackMarketRawAddress, BackMarketRawOrder, BackMarketRawOrderLine, mapAddress(), normalizeBackMarketOrder(), MarketplaceOrderSyncStatus, marketplaceOrderSyncStatusSchema (+7 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.22
Nodes (8): next-themes@^0.4.6, next-themes, fontMono, fontSans, metadata, RootLayout(), viewport, ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.22
Nodes (9): scripts, build, check, db:migrate, dev, lint, start, test:core (+1 more)

### Community 33 - "KuantoKustaChannelWorkspace.tsx"
Cohesion: 0.11
Nodes (32): KuantoKustaBackofficeLinksCard(), LOGISTICA_CUENTA_LINKS, OPERATIVA_LINKS, ShortcutGroup(), ShortcutLink, KuantoKustaChannelWorkspace(), KuantoKustaConditionMapperCard(), KuantoKustaConditionMapperCardProps (+24 more)

### Community 34 - "public.stores"
Cohesion: 0.21
Nodes (12): public.stores, trg_stores_updated_at, idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_stores(), public.admin_list_users(), public.platform_admins, public.store_invitations (+4 more)

### Community 35 - "CatalogTable.tsx"
Cohesion: 0.20
Nodes (8): CatalogChannelPills(), CatalogChannelPillsProps, PILL_STYLE, CatalogMobileCard(), CatalogTable(), CatalogTableProps, CatalogTableRow(), ChannelPill

### Community 36 - "urlSafety.ts"
Cohesion: 0.19
Nodes (12): GET(), RouteContext, getTrustedAppOrigin(), getWooConnectorTemplate(), buildConfiguredWooPlugin(), escapePhpSingleQuoted(), WooPluginConfig, BLOCKED_HOST_SUFFIXES (+4 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "fraudRadar.ts"
Cohesion: 0.15
Nodes (30): GET(), RouteContext, ForensicPayload, getGatewayLabel(), getStatusBadgeStyle(), OrderSecurityTab(), OrderSecurityTabProps, VECTOR_TITLES (+22 more)

### Community 39 - "IncidentCenterWorkspace.tsx"
Cohesion: 0.12
Nodes (17): EMPTY_SUMMARY, IncidentCenterWorkspace(), IncidentCenterWorkspaceProps, IncidentThreadDetail(), IncidentThreadDetailProps, STATUS_LABEL, CHANNEL_OPTIONS, IncidentThreadList() (+9 more)

### Community 40 - "public.channel_clicks"
Cohesion: 0.18
Nodes (7): idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "mirakl/csvBuilder.ts"
Cohesion: 0.09
Nodes (36): MiraklPriceSimulatorCardProps, buildMiraklOfferCsv(), ProductCatalogItem, RFC-4180, formatMiraklCsvRow(), getMiraklCsvHeader(), CategoryMarginRule, MarketplaceConfigInput (+28 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.18
Nodes (13): extractSecret(), POST(), safeEqual(), computeProductContentHash(), HashableProductData, RawWooCatalogItem, sanitizeCatalogItem(), SanitizedProductPayload (+5 more)

### Community 48 - "StoreSwitcher.tsx"
Cohesion: 0.24
Nodes (10): @radix-ui/react-dropdown-menu@^2.2.1, @radix-ui/react-dropdown-menu, StoreSwitcher(), ThemeToggle(), DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator (+2 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "users/route.ts"
Cohesion: 0.18
Nodes (13): GET(), GET(), PATCH(), RouteContext, storeIdSchema, StoreModuleDbRow, toggleModuleSchema, PATCH() (+5 more)

### Community 52 - "lib/marketplaces/orders/types.ts"
Cohesion: 0.16
Nodes (18): ChannelRunOptions, formatShortagesError(), notifyShortageOnce(), primaryProductTitle(), processChannelOrdersCore(), processSingleOrder(), summarizeLines(), makePendingOrder() (+10 more)

### Community 53 - "kuantoKustaAdapter.ts"
Cohesion: 0.18
Nodes (11): extractArrayPayload(), KK_KMS_BASE_URLS, KuantoKustaCancellationReason, KuantoKustaKmsEnvironment, KuantoKustaOrderAdapter, KuantoKustaOrderAdapterOptions, parseRetryAfterMs(), resolveKuantoKustaKmsBaseUrl() (+3 more)

### Community 54 - "auth.users"
Cohesion: 0.16
Nodes (13): auth.sessions, auth.users, idx_auth_sessions_expires_at, idx_auth_sessions_user_id, idx_auth_users_email_lower, system.update_updated_at(), trg_auth_users_updated_at, public.get_store_members_with_email() (+5 more)

### Community 55 - "app/page.tsx"
Cohesion: 0.39
Nodes (6): HomePage(), HomePageProps, GrowthPill(), KpiSummaryCards(), KpiSummaryCardsProps, PeriodComparison

### Community 56 - "SidebarPeriodSelector.tsx"
Cohesion: 0.08
Nodes (52): AdminDirectorySection(), AdminDirectorySectionProps, AdminUserRow, DETAIL_TABS, DetailTabId, CommissionEditDialog(), DateRangeCalendar(), renderMonthGrid() (+44 more)

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "marketplaces/page.tsx"
Cohesion: 0.12
Nodes (32): AdminPage(), AdminStoreRow, CatalogPage(), CatalogPageProps, FraudPage(), FraudPageProps, IncidentsPage(), IncidentsPageProps (+24 more)

### Community 62 - "ProductDetailDialog"
Cohesion: 0.32
Nodes (5): ProductDetailDialog(), AttributesTab(), DescriptionTab(), GeneralTab(), GeneralTabProps

### Community 64 - "condition"
Cohesion: 0.67
Nodes (3): enum, type, condition

### Community 65 - "conditionType"
Cohesion: 0.67
Nodes (3): enum, type, conditionType

### Community 67 - "fulfillmentType"
Cohesion: 0.67
Nodes (3): enum, type, fulfillmentType

### Community 76 - "StoreGatewayCommissionsCard.tsx"
Cohesion: 0.27
Nodes (7): CommissionEditDialogProps, StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions(), StoreGatewayCommissionsCardProps, CustomGatewayFee

### Community 83 - "IdealoChannelWorkspace.tsx"
Cohesion: 0.33
Nodes (10): IdealoChannelWorkspace(), IdealoConditionMapperCard(), IdealoFeedUrlCard(), IdealoFeedUrlCardProps, IdealoRulesTab(), IdealoRulesTabProps, IdealoSummaryTab(), IdealoSummaryTabProps (+2 more)

### Community 86 - "ref_node_crypto"
Cohesion: 0.26
Nodes (11): buildInviteUrl(), buildResetUrl(), buildTokenUrl(), generateInvitationToken(), hashInvitationToken(), hashPassword(), verifyPassword(), createPasswordResetRecord() (+3 more)

### Community 87 - "public.marketplace_orders"
Cohesion: 0.60
Nodes (5): idx_marketplace_orders_store_recent, idx_marketplace_orders_store_status, public.marketplace_orders, trg_marketplace_orders_immutable_store, trg_marketplace_orders_updated_at

### Community 89 - "incidents/types.ts"
Cohesion: 0.16
Nodes (18): mapBackMarketSender(), normalizeBackMarketCareFolder(), resolveAttachmentLabel(), computeIncidentSummary(), createManualIncidentSchema, IncidentCenterSummary, MessageAttachment, MiraklRawMessage (+10 more)

### Community 90 - "semanticAudit.ts"
Cohesion: 0.11
Nodes (29): GET(), RouteContext, MarketplaceOpsBridgeBar(), MarketplaceOpsBridgeBarProps, ModuleDisabledBanner(), ModuleDisabledBannerProps, CATEGORY_LABELS, ReconciliationFindingsTable() (+21 more)

### Community 91 - "getPgPool"
Cohesion: 0.14
Nodes (40): signInAction(), signInSchema, signOutAction(), signOutToLoginAction(), DELETE(), POST(), verifySchema, POST() (+32 more)

### Community 92 - "catalog.ts"
Cohesion: 0.17
Nodes (14): CatalogMobileCardProps, ProductDetailDialogProps, ProductMarketplacesTabProps, CatalogFilterParams, Product, ProductChannelOverride, ProductCondition, ProductStatus (+6 more)

### Community 93 - "marketplaces/configDiff.ts"
Cohesion: 0.33
Nodes (12): computeCatalogFeedConfigDiff(), computeIdealoConfigDiff(), computeKuantoKustaConfigDiff(), baseIdealo, baseKuantoKusta, baseMirakl, ChannelConfigDiff, computeMiraklConfigDiff() (+4 more)

### Community 94 - "members/route.ts"
Cohesion: 0.17
Nodes (22): LockedInviteRow, DELETE(), GET(), inviteMemberSchema, MemberWithEmail, PATCH(), patchMemberSchema, PendingInviteRow (+14 more)

### Community 95 - "attributionExecutive.ts"
Cohesion: 0.46
Nodes (6): classifyAttributionRole(), enrichAttributionRows(), FINANCING_PATTERNS, generateAttributionExecutive(), isFinancingSuspect(), AttributionRole

### Community 96 - "TableQueryBuilder"
Cohesion: 0.08
Nodes (26): DbAuthMode, runWithDbMode(), DatabaseClient, DbRow, TableQueryBuilder, DbError, DbResult, executeRpcCall() (+18 more)

### Community 97 - "moduleRegistry.ts"
Cohesion: 0.15
Nodes (23): ModuleCard(), ModuleCardProps, UiModule, STATUS_OPTIONS, StoreModulesManager(), StoreOption, CategoryStats, computeModuleStats() (+15 more)

### Community 98 - "backmarket/types.ts"
Cohesion: 0.09
Nodes (38): BackMarketChannelWorkspace(), BackMarketConnectionCard(), BackMarketSyncCard(), MiraklPriceSimulatorCard(), PricingMarginCard(), useBackMarketChannelState(), BACKMARKET_CSV_HEADERS, BackMarketOverrideItem (+30 more)

### Community 100 - "connectorTemplate.ts"
Cohesion: 0.28
Nodes (4): pg@^8.23.1, pg, loadDatabaseUrl(), main()

### Community 101 - "orderAdapters.ts"
Cohesion: 0.24
Nodes (4): BackMarketClient, buildBackMarketAuthHeader(), BackMarketOrderAdapter, formatBackMarketDateParam()

### Community 102 - "react"
Cohesion: 0.07
Nodes (34): react, AuthFormState, StoresPage(), StoresPageProps, QuickProvisionCard(), QuickProvisionCardProps, AdminStoreRow, ExpenseForm() (+26 more)

### Community 105 - "kuantokusta/feedBuilder.ts"
Cohesion: 0.12
Nodes (27): dynamic, GET(), RouteContext, buildKuantoKustaXmlFeed(), BuildKuantoKustaXmlParams, buildLinkWithUtms(), computeOfferPrices(), CONDITION_CATEGORY_WORDS (+19 more)

### Community 107 - "routeGuard.ts"
Cohesion: 0.18
Nodes (14): attachmentIdSchema, GET(), RouteContext, uuidSchema, POST(), RouteContext, GET(), RouteContext (+6 more)

### Community 108 - "20261129140000_phase7-incident-center.sql"
Cohesion: 0.42
Nodes (7): idx_marketplace_messages_thread_sent, idx_marketplace_threads_store_order, idx_marketplace_threads_store_status_last, public.marketplace_messages, public.marketplace_threads, trg_marketplace_messages_immutable_store, trg_marketplace_threads_immutable_store

### Community 109 - "public.product_channel_states"
Cohesion: 0.60
Nodes (5): idx_product_channel_states_channel, idx_product_channel_states_product, public.product_channel_states, trg_product_channel_states_immutable_store, trg_product_channel_states_updated_at

### Community 111 - "incidentService.ts"
Cohesion: 0.21
Nodes (12): POST(), RouteContext, IncidentReplyComposer(), handlePickFiles(), IncidentReplyComposerProps, replyToStoreThread(), ALLOWED_REPLY_FILE_MIMES, MAX_REPLY_FILE_BYTES (+4 more)

### Community 113 - "orderNormalizer.ts"
Cohesion: 0.26
Nodes (14): MIRAKL_CHANNEL_META, MiraklChannelMeta, cleanStr(), extractMiraklNif(), mapKkAddress(), mapMiraklAddress(), mapMiraklLine(), MIRAKL_READY_ORDER_STATES (+6 more)

### Community 114 - "BackMarketSavClient"
Cohesion: 0.18
Nodes (7): BackMarketSavAttachment, BackMarketSavCareFolder, BackMarketSavClaim, BackMarketSavClient, BackMarketSavClientOptions, BackMarketSavMessage, buildBasicAuth()

### Community 116 - "20261129133000_store-daily-kpis.sql"
Cohesion: 0.60
Nodes (4): idx_store_daily_kpis_store_date, public.refresh_store_daily_kpis(), public.store_daily_kpis, trg_store_daily_kpis_immutable_store

### Community 117 - "MarketplaceChannelSnapshot"
Cohesion: 0.33
Nodes (9): BackMarketWorkspaceProps, CatalogFeedWorkspaceProps, ChannelWorkspaceShellProps, IdealoChannelWorkspaceProps, KuantoKustaChannelWorkspaceProps, MiraklChannelWorkspaceProps, MarketplaceChannelSnapshot, UseMiraklChannelStateParams (+1 more)

### Community 118 - "resolveOfferEan"
Cohesion: 0.36
Nodes (6): EAN_BARCODE_REGEX, EanResolutionResult, isValidBarcode(), ResolveEanParams, resolveOfferEan(), sanitizeBarcode()

### Community 119 - "incidentSync.ts"
Cohesion: 0.37
Nodes (10): formatBackMarketSavDate(), buildBackMarketSavClient(), syncStoreBackMarketSav(), syncStoreAllIncidentChannels(), buildMiraklClientForChannel(), isIncidentCenterEnabled(), MiraklConfigRow, persistNormalizedThread() (+2 more)

### Community 120 - "incidents/route.ts"
Cohesion: 0.47
Nodes (5): GET(), POST(), RouteContext, createManualStoreIncident(), listStoreIncidents()

### Community 121 - "getMiraklChannel"
Cohesion: 0.13
Nodes (27): discoverBodySchema, POST(), RouteContext, MiraklBackofficeLinksCard(), MiraklBackofficeLinksCardProps, buildMiraklBackofficeLinks(), isSafeHttpsOrigin(), MIRAKL_BACKOFFICE_PATHS (+19 more)

### Community 122 - "CatalogSection.tsx"
Cohesion: 0.18
Nodes (10): CatalogFilterBar(), CatalogFilterBarProps, CatalogSection(), CatalogSectionProps, CHANNEL_META, ChannelPillStatus, ChannelStateInput, groupChannelPills() (+2 more)

### Community 123 - "kuantokusta/config/route.ts"
Cohesion: 0.24
Nodes (11): generateFeedHash32(), GET(), PUT(), putBodySchema, RouteContext, cancelBodySchema, GET(), POST() (+3 more)

### Community 124 - "20261202135000_auth-bruteforce-and-password-resets.sql"
Cohesion: 0.60
Nodes (4): auth.password_resets, auth.rate_limits, idx_auth_password_resets_user, idx_auth_rate_limits_locked_until

### Community 125 - "SecurityTotpSection"
Cohesion: 0.70
Nodes (5): SecurityTotpSection(), callMfaApi(), handleConfirmEnroll(), handleManageAction(), handleStartEnroll()

### Community 126 - "MiraklChannelWorkspace.tsx"
Cohesion: 0.09
Nodes (36): CategoryCommissionsCard(), CategoryFilterCard(), CategoryGoogleCategoryCardProps, CategoryMarginsTable(), CategoryMarginsTableProps, ConditionMapperCard(), formatLastSyncLabel(), MiraklChannelWorkspace() (+28 more)

### Community 130 - "channelCatalog.ts"
Cohesion: 0.18
Nodes (14): ChannelRequestDialog(), ChannelRequestDialogProps, EnabledChannelsProvider, MarketplaceSection(), MarketplaceSectionProps, UncontractedChannelCard(), UncontractedChannelCardProps, ChannelFamily (+6 more)

### Community 131 - "kuantokusta/preview/route.ts"
Cohesion: 0.67
Nodes (3): GET(), RouteContext, computeKuantoKustaFeedStatsForStore()

### Community 132 - "mirakl/syncExecutor.ts"
Cohesion: 0.10
Nodes (29): GET(), handleSyncCron(), POST(), enqueueActiveMarketplaceSyncJobs(), executeClaimedJob(), refreshBackMarketTaskStatus(), BackMarketCronExecutors, CronMarketplaceConfigRow (+21 more)

### Community 133 - "getStoreMetricsData.ts"
Cohesion: 0.15
Nodes (23): GET(), ordersQuerySchema, EMPTY_SUMMARY, GET(), RouteContext, computePeriodComparison(), formatDayOfWeek(), getHeatmapIntensity() (+15 more)

### Community 135 - "lucide-react"
Cohesion: 0.17
Nodes (14): lucide-react, AttributionCrossFlowMatrix(), AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps (+6 more)

### Community 142 - "20261118163539_security-hardening.sql"
Cohesion: 0.33
Nodes (3): public.find_order_forensic_candidates(), public.prevent_last_owner_removal(), trg_store_members_protect_last_owner

## Knowledge Gaps
- **10 isolated node(s):** `RFC-4180`, `RFC-4180`, `next/core-web-vitals`, `next/typescript`, `RFC-4180` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 666 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **41 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `catalogFeeds/feedBuilder.ts`, `OrderRecord`, `idealo/feedBuilder.ts`, `mirakl/syncExecutor.ts`, `getStoreMetricsData.ts`, `mirakl/client.ts`, `kuantokusta/preview/route.ts`, `operations/page.tsx`, `formatEur`, `channelCatalog.ts`, `OrdersHeatmapSection.tsx`, `lucide-react`, `dependencies`, `jobWorker.ts`, `package.json`, `mfaStore.ts`, `middleware.ts`, `Badge`, `MarketplaceHubView.tsx`, `orderEngine.ts`, `MarketplaceOrdersWorkspace.tsx`, `storage/types.ts`, `postcss.config.mjs`, `CatalogTable.tsx`, `urlSafety.ts`, `fraudRadar.ts`, `IncidentCenterWorkspace.tsx`, `sync-catalog/route.ts`, `StoreSwitcher.tsx`, `users/route.ts`, `app/page.tsx`, `SidebarPeriodSelector.tsx`, `marketplaces/page.tsx`, `semanticAudit.ts`, `getPgPool`, `catalog.ts`, `members/route.ts`, `backmarket/types.ts`, `react`, `kuantokusta/feedBuilder.ts`, `routeGuard.ts`, `incidentService.ts`, `marketplace-orders/page.tsx`, `incidents/route.ts`, `getMiraklChannel`, `kuantokusta/config/route.ts`?**
  _High betweenness centrality (0.139) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180`, `next/core-web-vitals` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.04731509625126647 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `catalogFeeds/feedBuilder.ts`, `OrderRecord`, `channelCatalog.ts`, `OrdersHeatmapSection.tsx`, `idealo/feedBuilder.ts`, `formatEur`, `productOverrides.ts`, `dependencies`, `package.json`, `Badge`, `ChannelWorkspaceShell.tsx`, `MarketplaceHubView.tsx`, `cn`, `MarketplaceOrdersWorkspace.tsx`, `KuantoKustaChannelWorkspace.tsx`, `CatalogTable.tsx`, `fraudRadar.ts`, `IncidentCenterWorkspace.tsx`, `mirakl/csvBuilder.ts`, `StoreSwitcher.tsx`, `app/page.tsx`, `SidebarPeriodSelector.tsx`, `marketplaces/page.tsx`, `ProductDetailDialog`, `StoreGatewayCommissionsCard.tsx`, `IdealoChannelWorkspace.tsx`, `semanticAudit.ts`, `catalog.ts`, `moduleRegistry.ts`, `backmarket/types.ts`, `react`, `incidentService.ts`, `getMiraklChannel`, `CatalogSection.tsx`, `MiraklChannelWorkspace.tsx`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Should `catalogFeeds/feedBuilder.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06004543979227524 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `catalogFeeds/feedBuilder.ts`, `OrderRecord`, `channelCatalog.ts`, `OrdersHeatmapSection.tsx`, `lucide-react`, `formatEur`, `productOverrides.ts`, `orderMetrics.ts`, `dependencies`, `package.json`, `Badge`, `ChannelWorkspaceShell.tsx`, `MarketplaceHubView.tsx`, `cn`, `MarketplaceOrdersWorkspace.tsx`, `postcss.config.mjs`, `KuantoKustaChannelWorkspace.tsx`, `CatalogTable.tsx`, `fraudRadar.ts`, `IncidentCenterWorkspace.tsx`, `mirakl/csvBuilder.ts`, `StoreSwitcher.tsx`, `app/page.tsx`, `SidebarPeriodSelector.tsx`, `marketplaces/page.tsx`, `StoreGatewayCommissionsCard.tsx`, `IdealoChannelWorkspace.tsx`, `semanticAudit.ts`, `catalog.ts`, `moduleRegistry.ts`, `backmarket/types.ts`, `incidentService.ts`, `CatalogSection.tsx`, `MiraklChannelWorkspace.tsx`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `OrderRecord` be split into smaller, more focused modules?**
  _Cohesion score 0.1337126600284495 - nodes in this community are weakly interconnected._