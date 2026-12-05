# Graph Report - endtropia-hub  (2026-12-05)

## Corpus Check
- 464 files · ~1,203,186 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 2605 nodes · 7661 edges · 125 communities (88 shown, 37 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2dae9392`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- requireStoreRole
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
- lucide-react
- scripts
- @radix-ui/react-separator
- Badge
- MiraklChannelWorkspace.tsx
- next.config.mjs
- properties
- channelCatalog.ts
- orderEngine.ts
- cn
- MarketplaceOrdersWorkspace.tsx
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- AdminDirectorySection.tsx
- BackMarketSavClient
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- KuantoKustaChannelWorkspace.tsx
- public.stores
- CatalogTable.tsx
- assertSafeExternalUrl
- extends
- fraudRadar.ts
- IncidentCenterWorkspace.tsx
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
- orderNormalizer.ts
- auth.users
- advancedAnalytics.ts
- SidebarPeriodSelector.tsx
- eans
- marketplaces/page.tsx
- ProductDetailDialog.tsx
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
- AdvancedInsightsSection.tsx
- public
- createInsForgeAdminClient
- semanticAudit.ts
- getPgPool
- catalog.ts
- marketplaces/configDiff.ts
- members/route.ts
- formatEur
- TableQueryBuilder
- moduleRegistry.ts
- backmarket/types.ts
- connectorTemplate.ts
- orderAdapters.ts
- react
- marketplaces/page.tsx
- MiraklInboxClient
- qrcode
- 20261129140000_phase7-incident-center.sql
- public.product_channel_states
- ChannelOverrideCard
- tailwindcss
- next
- 20261129133000_store-daily-kpis.sql
- resolveOfferEan
- ref_node_assert
- getMiraklChannel
- CatalogSection.tsx
- kuantokusta/config/route.ts
- 20261202135000_auth-bruteforce-and-password-resets.sql

## God Nodes (most connected - your core abstractions)
1. `next` - 132 edges
2. `createInsForgeAdminClient()` - 126 edges
3. `lucide-react` - 118 edges
4. `react` - 103 edges
5. `requireStoreRole()` - 92 edges
6. `createInsForgeServerClient()` - 82 edges
7. `assertSameOriginMutation()` - 74 edges
8. `Badge()` - 69 edges
9. `Button` - 67 edges
10. `formatEur()` - 51 edges

## Surprising Connections (you probably didn't know these)
- `ProductMarketplacesTabProps` --references--> `Product`  [EXTRACTED]
  src/components/catalog/ProductMarketplacesTab.tsx → src/types/catalog.ts
- `UseMiraklChannelStateParams` --references--> `MarketplaceChannelSnapshot`  [EXTRACTED]
  src/components/marketplaces/useMiraklChannelState.ts → src/components/marketplaces/types.ts
- `PeriodDialogSidebarProps` --references--> `PeriodKey`  [EXTRACTED]
  src/components/PeriodDialogSidebar.tsx → src/types/domain.ts
- `DateShortcutOption` --references--> `PeriodKey`  [EXTRACTED]
  src/lib/metrics/dateRangeUtils.ts → src/types/domain.ts
- `PeriodFilterBarProps` --references--> `PeriodKey`  [EXTRACTED]
  src/components/PeriodFilterBar.tsx → src/types/domain.ts

## Import Cycles
- 2-file cycle: `src/lib/modules/moduleFilters.ts -> src/lib/modules/moduleRegistry.ts -> src/lib/modules/moduleFilters.ts`

## Communities (125 total, 37 thin omitted)

### Community 0 - "requireStoreRole"
Cohesion: 0.06
Nodes (60): zod, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), GET(), RouteContext (+52 more)

### Community 1 - "catalogFeeds/feedBuilder.ts"
Cohesion: 0.06
Nodes (63): dynamic, GET(), RouteContext, GET(), GET(), RouteContext, GET(), RouteContext (+55 more)

### Community 2 - "OrderRecord"
Cohesion: 0.11
Nodes (38): FraudWorkspace(), FraudWorkspaceProps, FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, LEAD_OPTIONS, OrderCommercialTab() (+30 more)

### Community 3 - "idealo/feedBuilder.ts"
Cohesion: 0.06
Nodes (62): dynamic, GET(), RouteContext, dynamic, GET(), dynamic, extractClientIp(), GET() (+54 more)

### Community 4 - "OrdersHeatmapSection.tsx"
Cohesion: 0.15
Nodes (24): OrdersDailyCalendarProps, OrdersHeatmapSection(), OrdersHeatmapSectionProps, TimingBandsView(), TimingBandsViewProps, TimingPatternView(), TimingPatternViewProps, TimingWeeksView() (+16 more)

### Community 5 - "mirakl/client.ts"
Cohesion: 0.10
Nodes (22): MiraklConfigRow, MiraklInboxClientOptions, MiraklRawThread, MiraklCronExecutors, getMiraklBaseUrl(), MiraklClientOptions, MiraklImportStatusResponse, MiraklMmpClient (+14 more)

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
Cohesion: 0.16
Nodes (21): RawOverrideRow, ChannelOverrideCardProps, DraftState, PUBLISH_OPTIONS, ProductMarketplacesTabProps, channelActivationRank(), ChannelOverrideMeta, channelSupportsCustomTitle() (+13 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.10
Nodes (25): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+17 more)

### Community 12 - "orderMetrics.ts"
Cohesion: 0.13
Nodes (28): ExpenseDialogProps, ExpenseFormProps, ChannelBillingModel, CommissionRule, DEFAULT_GATEWAY_COMMISSIONS, DEFAULT_MARKETPLACE_CHANNELS, estimateGatewayFee(), MarketplaceChannelConfig (+20 more)

### Community 13 - "dependencies"
Cohesion: 0.07
Nodes (30): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1 (+22 more)

### Community 14 - "jobWorker.ts"
Cohesion: 0.05
Nodes (66): GET(), handleProcessJobs(), POST(), GET(), handleSyncIncidentsCron(), POST(), GET(), handleSyncCron() (+58 more)

### Community 15 - "package.json"
Cohesion: 0.11
Nodes (26): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/pg@^8.23.1 (+18 more)

### Community 16 - "lucide-react"
Cohesion: 0.10
Nodes (20): LockedInviteRow, MemberWithEmail, PendingInviteRow, QuickProvisionCard(), QuickProvisionCardProps, AdminStoreRow, AdminUserRow, SecurityTotpSection() (+12 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.11
Nodes (21): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.store_modules, public.system_jobs (+13 more)

### Community 19 - "Badge"
Cohesion: 0.09
Nodes (28): class-variance-authority, lucide-react, dynamic, InvitePage(), InvitePageProps, LoginPage(), LoginPageProps, dynamic (+20 more)

### Community 20 - "MiraklChannelWorkspace.tsx"
Cohesion: 0.12
Nodes (30): BackMarketChannelWorkspace(), BackMarketConnectionCard(), BackMarketSyncCard(), CategoryCommissionsCard(), CategoryMarginsTable(), CategoryMarginsTableProps, ConditionMapperCard(), formatLastSyncLabel() (+22 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "channelCatalog.ts"
Cohesion: 0.09
Nodes (51): BackMarketWorkspaceProps, CatalogFeedWorkspaceProps, ChannelFilterControls(), ChannelFilterControlsProps, ChannelRequestDialog(), ChannelRequestDialogProps, ChannelWorkspaceShellProps, EnabledChannelsProvider (+43 more)

### Community 24 - "orderEngine.ts"
Cohesion: 0.16
Nodes (19): GET(), handleProcessOrdersCron(), POST(), safeEqual(), verifyCronSecret(), AdminClient, checkSafetyBuffer(), loadStoreProductIndex() (+11 more)

### Community 25 - "cn"
Cohesion: 0.12
Nodes (26): Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, DropdownMenuSubContent, DropdownMenuSubTrigger (+18 more)

### Community 26 - "MarketplaceOrdersWorkspace.tsx"
Cohesion: 0.12
Nodes (26): ActiveReservationsPanel(), ActiveReservationsPanelProps, formatDate(), CancellationReason, KuantoKustaRejectModal(), KuantoKustaRejectModalProps, MarketplaceOrdersWorkspace(), MarketplaceOrdersWorkspaceProps (+18 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "AdminDirectorySection.tsx"
Cohesion: 0.27
Nodes (12): AdminDirectorySection(), AdminDirectorySectionProps, CommissionEditDialog(), CommissionEditDialogProps, StoreGatewayCommissionsCardProps, DialogContent, DialogDescription, DialogFooter() (+4 more)

### Community 30 - "BackMarketSavClient"
Cohesion: 0.18
Nodes (7): BackMarketSavAttachment, BackMarketSavCareFolder, BackMarketSavClaim, BackMarketSavClient, BackMarketSavClientOptions, BackMarketSavMessage, buildBasicAuth()

### Community 31 - "postcss.config.mjs"
Cohesion: 0.22
Nodes (8): next-themes@^0.4.6, next-themes, fontMono, fontSans, metadata, RootLayout(), viewport, ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.22
Nodes (9): scripts, build, check, db:migrate, dev, lint, start, test:core (+1 more)

### Community 33 - "KuantoKustaChannelWorkspace.tsx"
Cohesion: 0.06
Nodes (61): dynamic, GET(), RouteContext, GET(), RouteContext, KuantoKustaBackofficeLinksCard(), LOGISTICA_CUENTA_LINKS, OPERATIVA_LINKS (+53 more)

### Community 34 - "public.stores"
Cohesion: 0.13
Nodes (17): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, idx_store_invitations_email_lower (+9 more)

### Community 35 - "CatalogTable.tsx"
Cohesion: 0.20
Nodes (8): CatalogChannelPills(), CatalogChannelPillsProps, PILL_STYLE, CatalogMobileCard(), CatalogTable(), CatalogTableProps, CatalogTableRow(), ChannelPill

### Community 36 - "assertSafeExternalUrl"
Cohesion: 0.14
Nodes (16): GET(), maskSecret(), PATCH(), RouteContext, updateIntegrationSchema, POST(), RouteContext, syncBodySchema (+8 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "fraudRadar.ts"
Cohesion: 0.17
Nodes (21): GET(), RouteContext, auditIdentityCoherence(), analyzeStoreFraudRadar(), FraudIncident, hasIdentityConflict(), isFailedOrCancelled(), isMarketplaceOriginOrder() (+13 more)

### Community 39 - "IncidentCenterWorkspace.tsx"
Cohesion: 0.11
Nodes (17): EMPTY_SUMMARY, IncidentCenterWorkspace(), IncidentCenterWorkspaceProps, IncidentThreadDetail(), IncidentThreadDetailProps, STATUS_LABEL, CHANNEL_OPTIONS, IncidentThreadList() (+9 more)

### Community 40 - "public.channel_clicks"
Cohesion: 0.18
Nodes (7): idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "mirakl/csvBuilder.ts"
Cohesion: 0.10
Nodes (40): MiraklPriceSimulatorCardProps, CSV_PROFILE_OPTIONS, formatMiraklHost(), PcComponentesConfigCard(), ChannelCardProps, BuildMiraklCsvParams, buildMiraklOfferCsv(), ChannelOverrideItem (+32 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.13
Nodes (19): extractSecret(), POST(), safeEqual(), PATCH(), RouteContext, updateProductSchema, POST(), RouteContext (+11 more)

### Community 48 - "AppShell.tsx"
Cohesion: 0.18
Nodes (16): AppShellProps, AppSidebar(), AppSidebarProps, buildNavGroups(), NavGroup, NavItem, StoreSwitcher(), StoreSwitcherProps (+8 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "assertSameOriginMutation"
Cohesion: 0.08
Nodes (41): GET(), DELETE(), POST(), provisionSchema, GET(), PATCH(), RouteContext, storeIdSchema (+33 more)

### Community 52 - "lib/marketplaces/orders/types.ts"
Cohesion: 0.16
Nodes (22): ChannelRunOptions, formatShortagesError(), notifyShortageOnce(), primaryProductTitle(), processSingleOrder(), summarizeLines(), ChannelOrdersRunResult, ExistingMarketplaceOrderState (+14 more)

### Community 53 - "orderNormalizer.ts"
Cohesion: 0.11
Nodes (27): extractArrayPayload(), KK_KMS_BASE_URLS, KuantoKustaCancellationReason, KuantoKustaKmsEnvironment, KuantoKustaOrderAdapter, KuantoKustaOrderAdapterOptions, parseRetryAfterMs(), resolveKuantoKustaKmsBaseUrl() (+19 more)

### Community 54 - "auth.users"
Cohesion: 0.16
Nodes (14): auth.sessions, auth.users, idx_auth_sessions_expires_at, idx_auth_sessions_user_id, idx_auth_users_email_lower, system.update_updated_at(), trg_auth_users_updated_at, public.get_store_members_with_email() (+6 more)

### Community 55 - "advancedAnalytics.ts"
Cohesion: 0.18
Nodes (14): GrowthPill(), KpiSummaryCards(), KpiSummaryCardsProps, OrdersDailyCalendar(), SHORT_DAYS, computePeriodComparison(), formatDayOfWeek(), getHeatmapIntensity() (+6 more)

### Community 56 - "SidebarPeriodSelector.tsx"
Cohesion: 0.08
Nodes (43): DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES, startOfDay(), PERIOD_AWARE_PATHS (+35 more)

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "marketplaces/page.tsx"
Cohesion: 0.10
Nodes (39): GET(), ordersQuerySchema, EMPTY_SUMMARY, GET(), RouteContext, CatalogPage(), CatalogPageProps, FraudPage() (+31 more)

### Community 62 - "ProductDetailDialog.tsx"
Cohesion: 0.23
Nodes (12): CatalogMobileCardProps, DETAIL_TABS, DetailTabId, ProductDetailDialog(), ProductDetailDialogProps, AttributesTab(), DescriptionTab(), GeneralTab() (+4 more)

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
Cohesion: 0.12
Nodes (10): StoresPage(), StoresPageProps, StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions(), StoreIntegrationCard(), StoreMembersSection() (+2 more)

### Community 83 - "IdealoChannelWorkspace.tsx"
Cohesion: 0.18
Nodes (16): CategoryFilterCard(), ChannelWorkspaceShell(), STATUS_TONE_CLS, EnabledChannelsContext, useEnabledChannels(), IdealoChannelWorkspace(), IdealoConditionMapperCard(), IdealoFeedUrlCard() (+8 more)

### Community 86 - "AdvancedInsightsSection.tsx"
Cohesion: 0.23
Nodes (10): AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta(), AdvancedInsightsData (+2 more)

### Community 87 - "public"
Cohesion: 0.15
Nodes (10): public.stock_reservations, public.upsert_products_batch(), idx_marketplace_orders_store_recent, idx_marketplace_orders_store_status, public.marketplace_orders, public.reserve_stock_for_marketplace_order(), trg_marketplace_orders_immutable_store, trg_marketplace_orders_updated_at (+2 more)

### Community 89 - "createInsForgeAdminClient"
Cohesion: 0.12
Nodes (38): GET(), POST(), RouteContext, formatBackMarketSavDate(), mapBackMarketSender(), normalizeBackMarketCareFolder(), resolveAttachmentLabel(), buildBackMarketSavClient() (+30 more)

### Community 90 - "semanticAudit.ts"
Cohesion: 0.14
Nodes (25): GET(), RouteContext, CATEGORY_LABELS, ReconciliationFindingsTable(), ReconciliationFindingsTableProps, SEVERITY_BADGE, ReconciliationWorkspace(), ReconciliationWorkspaceProps (+17 more)

### Community 91 - "getPgPool"
Cohesion: 0.08
Nodes (70): AuthFormState, signInAction(), signInSchema, signOutAction(), signOutToLoginAction(), GET(), mfaActionSchema, POST() (+62 more)

### Community 92 - "catalog.ts"
Cohesion: 0.20
Nodes (9): CatalogFilterParams, ProductChannelOverride, ProductCondition, ProductType, StockReservation, StockStatus, StoreModule, SyncStatus (+1 more)

### Community 93 - "marketplaces/configDiff.ts"
Cohesion: 0.33
Nodes (12): computeCatalogFeedConfigDiff(), computeIdealoConfigDiff(), computeKuantoKustaConfigDiff(), baseIdealo, baseKuantoKusta, baseMirakl, ChannelConfigDiff, computeMiraklConfigDiff() (+4 more)

### Community 94 - "members/route.ts"
Cohesion: 0.31
Nodes (13): DELETE(), GET(), inviteMemberSchema, PATCH(), patchMemberSchema, RouteContext, canAssignStoreRole(), canManageStoreMembers() (+5 more)

### Community 95 - "formatEur"
Cohesion: 0.14
Nodes (24): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps (+16 more)

### Community 96 - "TableQueryBuilder"
Cohesion: 0.07
Nodes (29): configurePgTypeParsers(), DbAuthMode, DbQueryable, globalForPg, runWithDbMode(), DatabaseClient, DbRow, TableQueryBuilder (+21 more)

### Community 97 - "moduleRegistry.ts"
Cohesion: 0.14
Nodes (25): AdminPage(), AdminStoreRow, ModuleCard(), ModuleCardProps, UiModule, STATUS_OPTIONS, StoreModulesManager(), StoreOption (+17 more)

### Community 98 - "backmarket/types.ts"
Cohesion: 0.06
Nodes (47): RouteContext, CategoryGoogleCategoryCard(), CategoryGoogleCategoryCardProps, BACKMARKET_CSV_HEADERS, BackMarketOverrideItem, BackMarketProductError, BackMarketProductItem, buildBackMarketMarketCsvs() (+39 more)

### Community 100 - "connectorTemplate.ts"
Cohesion: 0.28
Nodes (4): pg@^8.23.1, pg, loadDatabaseUrl(), main()

### Community 101 - "orderAdapters.ts"
Cohesion: 0.14
Nodes (13): BackMarketClient, BackMarketClientOptions, BackMarketRawAddress, BackMarketRawOrder, BackMarketRawOrderLine, buildBackMarketAuthHeader(), BackMarketOrderAdapter, formatBackMarketDateParam() (+5 more)

### Community 102 - "react"
Cohesion: 0.10
Nodes (26): react, AcceptInviteForm(), AcceptInviteFormProps, ExpenseDialog(), ExpenseForm(), PRESET_CHANNELS, initialState, LoginForm() (+18 more)

### Community 105 - "marketplaces/page.tsx"
Cohesion: 0.29
Nodes (7): ConfigRow, MarketplacesPageProps, ModuleRow, SyncStatusCardProps, BuildMiraklCsvResult, SyncExecutionResult, SyncSummary

### Community 107 - "qrcode"
Cohesion: 0.20
Nodes (6): qrcode@^1.5.4, @radix-ui/react-slot@^1.5.0, react-dom@^19.1.0, qrcode, @radix-ui/react-slot, react-dom

### Community 108 - "20261129140000_phase7-incident-center.sql"
Cohesion: 0.46
Nodes (7): idx_marketplace_messages_thread_sent, idx_marketplace_threads_store_order, idx_marketplace_threads_store_status_last, public.marketplace_messages, public.marketplace_threads, trg_marketplace_messages_immutable_store, trg_marketplace_threads_immutable_store

### Community 109 - "public.product_channel_states"
Cohesion: 0.60
Nodes (5): idx_product_channel_states_channel, idx_product_channel_states_product, public.product_channel_states, trg_product_channel_states_immutable_store, trg_product_channel_states_updated_at

### Community 111 - "ChannelOverrideCard"
Cohesion: 0.60
Nodes (6): ChannelOverrideCard(), handleReset(), handleSubmit(), persistOverride(), recordToDraft(), isDefaultOverride()

### Community 113 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

### Community 115 - "next"
Cohesion: 0.10
Nodes (17): next, attachmentIdSchema, GET(), RouteContext, uuidSchema, POST(), RouteContext, POST() (+9 more)

### Community 116 - "20261129133000_store-daily-kpis.sql"
Cohesion: 0.60
Nodes (4): idx_store_daily_kpis_store_date, public.refresh_store_daily_kpis(), public.store_daily_kpis, trg_store_daily_kpis_immutable_store

### Community 118 - "resolveOfferEan"
Cohesion: 0.36
Nodes (6): EAN_BARCODE_REGEX, EanResolutionResult, isValidBarcode(), ResolveEanParams, resolveOfferEan(), sanitizeBarcode()

### Community 120 - "ref_node_assert"
Cohesion: 0.13
Nodes (12): MiraklBackofficeLinksCard(), MiraklBackofficeLinksCardProps, buildMiraklBackofficeLinks(), isSafeHttpsOrigin(), MIRAKL_BACKOFFICE_PATHS, MiraklQuickLink, resolveMiraklBackofficeOrigin(), AdminUpsertDb (+4 more)

### Community 121 - "getMiraklChannel"
Cohesion: 0.10
Nodes (35): GET(), PUT(), RouteContext, updateConfigBodySchema, discoverBodySchema, POST(), RouteContext, GET() (+27 more)

### Community 122 - "CatalogSection.tsx"
Cohesion: 0.18
Nodes (10): CatalogFilterBar(), CatalogFilterBarProps, CatalogSection(), CatalogSectionProps, CHANNEL_META, ChannelPillStatus, ChannelStateInput, groupChannelPills() (+2 more)

### Community 123 - "kuantokusta/config/route.ts"
Cohesion: 0.18
Nodes (14): generateFeedHash32(), GET(), PUT(), putBodySchema, RouteContext, bodySchema, POST(), RouteContext (+6 more)

### Community 124 - "20261202135000_auth-bruteforce-and-password-resets.sql"
Cohesion: 0.60
Nodes (4): auth.password_resets, auth.rate_limits, idx_auth_password_resets_user, idx_auth_rate_limits_locked_until

## Knowledge Gaps
- **10 isolated node(s):** `RFC-4180`, `RFC-4180`, `next/core-web-vitals`, `next/typescript`, `RFC-4180` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 655 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **37 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `requireStoreRole`, `catalogFeeds/feedBuilder.ts`, `OrderRecord`, `idealo/feedBuilder.ts`, `formatEur`, `dependencies`, `jobWorker.ts`, `package.json`, `lucide-react`, `Badge`, `MiraklChannelWorkspace.tsx`, `channelCatalog.ts`, `orderEngine.ts`, `MarketplaceOrdersWorkspace.tsx`, `postcss.config.mjs`, `KuantoKustaChannelWorkspace.tsx`, `CatalogTable.tsx`, `assertSafeExternalUrl`, `fraudRadar.ts`, `IncidentCenterWorkspace.tsx`, `sync-catalog/route.ts`, `AppShell.tsx`, `assertSameOriginMutation`, `SidebarPeriodSelector.tsx`, `marketplaces/page.tsx`, `ProductDetailDialog.tsx`, `stores/page.tsx`, `createInsForgeAdminClient`, `semanticAudit.ts`, `getPgPool`, `members/route.ts`, `moduleRegistry.ts`, `backmarket/types.ts`, `react`, `marketplaces/page.tsx`, `getMiraklChannel`, `kuantokusta/config/route.ts`?**
  _High betweenness centrality (0.131) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180`, `next/core-web-vitals` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `requireStoreRole` be split into smaller, more focused modules?**
  _Cohesion score 0.06015037593984962 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `Badge` to `catalogFeeds/feedBuilder.ts`, `OrderRecord`, `idealo/feedBuilder.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `productOverrides.ts`, `dependencies`, `package.json`, `lucide-react`, `MiraklChannelWorkspace.tsx`, `channelCatalog.ts`, `cn`, `MarketplaceOrdersWorkspace.tsx`, `AdminDirectorySection.tsx`, `KuantoKustaChannelWorkspace.tsx`, `CatalogTable.tsx`, `IncidentCenterWorkspace.tsx`, `mirakl/csvBuilder.ts`, `AppShell.tsx`, `advancedAnalytics.ts`, `SidebarPeriodSelector.tsx`, `marketplaces/page.tsx`, `ProductDetailDialog.tsx`, `stores/page.tsx`, `IdealoChannelWorkspace.tsx`, `AdvancedInsightsSection.tsx`, `semanticAudit.ts`, `formatEur`, `moduleRegistry.ts`, `backmarket/types.ts`, `react`, `ref_node_assert`, `CatalogSection.tsx`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `catalogFeeds/feedBuilder.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06260406260406261 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `catalogFeeds/feedBuilder.ts`, `OrderRecord`, `OrdersHeatmapSection.tsx`, `formatEur`, `productOverrides.ts`, `dependencies`, `package.json`, `lucide-react`, `Badge`, `MiraklChannelWorkspace.tsx`, `channelCatalog.ts`, `cn`, `MarketplaceOrdersWorkspace.tsx`, `AdminDirectorySection.tsx`, `postcss.config.mjs`, `KuantoKustaChannelWorkspace.tsx`, `CatalogTable.tsx`, `IncidentCenterWorkspace.tsx`, `mirakl/csvBuilder.ts`, `AppShell.tsx`, `advancedAnalytics.ts`, `SidebarPeriodSelector.tsx`, `marketplaces/page.tsx`, `ProductDetailDialog.tsx`, `stores/page.tsx`, `IdealoChannelWorkspace.tsx`, `semanticAudit.ts`, `formatEur`, `moduleRegistry.ts`, `backmarket/types.ts`, `marketplaces/page.tsx`, `CatalogSection.tsx`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Should `OrderRecord` be split into smaller, more focused modules?**
  _Cohesion score 0.10522496371552975 - nodes in this community are weakly interconnected._