# Graph Report - endtropia-hub  (2026-11-27)

## Corpus Check
- 343 files · ~1,008,247 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 2004 nodes · 5616 edges · 111 communities (79 shown, 32 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 14 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1bd6495d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- catalogFeeds/feedBuilder.ts
- cn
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
- stores/page.tsx
- package.json
- Button
- scripts
- @radix-ui/react-separator
- MiraklChannelWorkspace.tsx
- lucide-react
- next.config.mjs
- properties
- CatalogFeedWorkspace.tsx
- orderEngine.ts
- requireStoreRole
- productOverrides.ts
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- getMiraklChannel
- provision/route.ts
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- mirakl/types.ts
- public.store_members
- plugin-download/route.ts
- next
- extends
- zod
- Badge
- public.channel_clicks
- next.config.mjs
- csvBuilder.ts
- postcss.config.mjs
- sync-catalog/route.ts
- getStoreMetricsData.ts
- properties
- type
- channelCatalog.ts
- lib/marketplaces/orders/types.ts
- AdvancedInsightsSection.tsx
- auth.users
- IdealoChannelWorkspace.tsx
- SidebarPeriodSelector.tsx
- eans
- app/page.tsx
- eanWaterfall.ts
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
- configDiff.ts
- twoManHandlingFee
- kuantokusta/feedBuilder.ts
- public.marketplace_orders
- syncExecutor.ts
- semanticAudit.ts
- dateRangeUtils.ts
- feeds/[channel]/config/route.ts
- idealo/feedBuilder.ts
- public.stores
- PlatformAttributionTable.tsx
- TableQueryBuilder
- StoreModulesManager.tsx
- orderMetrics.ts
- connectorTemplate.ts
- catalogFeeds/feedBuilder.ts
- OrderSecurityTab.tsx
- OrdersTableRow.tsx
- offerHelpers.ts
- login/page.tsx
- DateRangeCalendar.tsx
- separator.tsx

## God Nodes (most connected - your core abstractions)
1. `next` - 96 edges
2. `lucide-react` - 92 edges
3. `createInsForgeAdminClient()` - 86 edges
4. `react` - 84 edges
5. `createInsForgeServerClient()` - 75 edges
6. `requireStoreRole()` - 70 edges
7. `Badge()` - 55 edges
8. `assertSameOriginMutation()` - 54 edges
9. `Button` - 53 edges
10. `formatEur()` - 51 edges

## Surprising Connections (you probably didn't know these)
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `public.find_order_forensic_candidates()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118163539_security-hardening.sql → migrations/20261118130920_multitenant-core.sql
- `LoginForm()` --indirect_call--> `signInAction()`  [INFERRED]
  src/components/LoginForm.tsx → src/app/actions/auth.ts
- `POST()` --indirect_call--> `sanitizeCatalogItem()`  [INFERRED]
  src/app/api/stores/[id]/sync-catalog/route.ts → src/lib/catalog/productMappers.ts
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts

## Import Cycles
- None detected.

## Communities (111 total, 32 thin omitted)

### Community 0 - "next"
Cohesion: 0.08
Nodes (33): DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), GET(), RouteContext, GET() (+25 more)

### Community 1 - "catalogFeeds/feedBuilder.ts"
Cohesion: 0.11
Nodes (27): dynamic, GET(), RouteContext, ConditionMapperProps, FeedUrlCardProps, BuildCatalogFeedParams, CatalogFeedProductItem, serveCatalogFeed() (+19 more)

### Community 2 - "cn"
Cohesion: 0.12
Nodes (27): clsx@^2.1.1, clsx, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle (+19 more)

### Community 3 - "idealo/types.ts"
Cohesion: 0.06
Nodes (51): dynamic, GET(), RouteContext, dynamic, GET(), dynamic, extractClientIp(), GET() (+43 more)

### Community 4 - "OrdersHeatmapSection.tsx"
Cohesion: 0.14
Nodes (26): OrdersDailyCalendar(), OrdersDailyCalendarProps, SHORT_DAYS, OrdersHeatmapSection(), OrdersHeatmapSectionProps, TimingBandsView(), TimingBandsViewProps, TimingPatternView() (+18 more)

### Community 5 - "orderNormalizer.ts"
Cohesion: 0.11
Nodes (32): MiraklClientOptions, MiraklImportStatusResponse, MiraklUploadResponse, MiraklEnvironment, MiraklOrderAdapterOptions, MIRAKL_CHANNEL_META, MiraklChannelMeta, KuantoKustaRawAddress (+24 more)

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
Cohesion: 0.08
Nodes (30): lucide-react, react, CatalogFilterBar(), CatalogFilterBarProps, CatalogMobileCard(), CatalogMobileCardProps, CatalogSectionProps, CatalogTable() (+22 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.10
Nodes (25): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+17 more)

### Community 12 - "ingest/orders/route.ts"
Cohesion: 0.17
Nodes (20): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), POST(), RouteContext, syncBodySchema, boundedString() (+12 more)

### Community 13 - "dependencies"
Cohesion: 0.07
Nodes (30): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-dropdown-menu@^2.2.1 (+22 more)

### Community 14 - "stores/page.tsx"
Cohesion: 0.09
Nodes (16): StoresPage(), StoresPageProps, CommissionEditDialogProps, StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions(), StoreGatewayCommissionsCardProps (+8 more)

### Community 15 - "package.json"
Cohesion: 0.10
Nodes (27): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, tailwindcss@3.4.17, @types/node@^22.15.0 (+19 more)

### Community 16 - "Button"
Cohesion: 0.12
Nodes (18): dynamic, SignupPage(), AcceptInviteForm(), AcceptInviteFormProps, ExpenseDialog(), ExpenseForm(), PRESET_CHANNELS, MultichannelPnLSection() (+10 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.08
Nodes (24): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+16 more)

### Community 19 - "MiraklChannelWorkspace.tsx"
Cohesion: 0.13
Nodes (26): ConfigRow, ConditionMapperCard(), formatLastSyncLabel(), MiraklChannelWorkspace(), MiraklDiscoveryPanel(), MiraklDiscoveryPanelProps, MiraklPriceSimulatorCard(), formatMiraklHost() (+18 more)

### Community 20 - "lucide-react"
Cohesion: 0.17
Nodes (18): AppShellProps, AppSidebar(), AppSidebarProps, buildNavGroups(), NavGroup, NavItem, StoreSwitcher(), StoreSwitcherProps (+10 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "CatalogFeedWorkspace.tsx"
Cohesion: 0.25
Nodes (9): CatalogFeedConditionMapper(), CatalogFeedUrlCard(), CatalogFeedWorkspace(), CategoryCommissionsCard(), CategoryFilterCard(), CategoryCommissionsCardProps, CategoryFilterCardProps, StoreCategoryItem (+1 more)

### Community 24 - "orderEngine.ts"
Cohesion: 0.17
Nodes (18): GET(), handleProcessOrdersCron(), POST(), safeEqual(), verifyCronSecret(), AdminClient, checkSafetyBuffer(), loadStoreProductIndex() (+10 more)

### Community 25 - "requireStoreRole"
Cohesion: 0.09
Nodes (33): commissionItemSchema, GET(), PUT(), RouteContext, updateCommissionsSchema, POST(), RouteContext, RFC-4180 (+25 more)

### Community 26 - "productOverrides.ts"
Cohesion: 0.14
Nodes (28): RawOverrideRow, ChannelOverrideCard(), handleReset(), handleSubmit(), persistOverride(), ChannelOverrideCardProps, DraftState, PUBLISH_OPTIONS (+20 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "getMiraklChannel"
Cohesion: 0.18
Nodes (19): GET(), PUT(), RouteContext, updateConfigBodySchema, discoverBodySchema, POST(), RouteContext, GET() (+11 more)

### Community 30 - "provision/route.ts"
Cohesion: 0.12
Nodes (30): GET(), DELETE(), POST(), provisionSchema, GET(), PATCH(), RouteContext, toggleModuleSchema (+22 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.22
Nodes (9): scripts, build, check, db:migrate, dev, lint, start, test:core (+1 more)

### Community 33 - "mirakl/types.ts"
Cohesion: 0.10
Nodes (31): KuantoKustaChannelWorkspace(), KuantoKustaConditionMapperCard(), KuantoKustaConditionMapperCardProps, KuantoKustaKmsKeyCard(), KuantoKustaKmsKeyCardProps, KuantoKustaRulesPanel(), KuantoKustaRulesPanelProps, KuantoKustaFeedUrlCard() (+23 more)

### Community 34 - "public.store_members"
Cohesion: 0.18
Nodes (8): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, trg_store_members_updated_at, public.find_order_forensic_candidates(), public.prevent_last_owner_removal(), trg_store_members_protect_last_owner

### Community 35 - "plugin-download/route.ts"
Cohesion: 0.42
Nodes (6): GET(), RouteContext, getWooConnectorTemplate(), buildConfiguredWooPlugin(), escapePhpSingleQuoted(), WooPluginConfig

### Community 36 - "next"
Cohesion: 0.12
Nodes (21): GET(), maskSecret(), PATCH(), RouteContext, updateIntegrationSchema, PATCH(), RouteContext, updateProductSchema (+13 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "zod"
Cohesion: 0.22
Nodes (9): zod, crmUpdateSchema, PATCH(), RouteContext, generateFeedHash32(), GET(), PUT(), putBodySchema (+1 more)

### Community 39 - "Badge"
Cohesion: 0.12
Nodes (18): class-variance-authority, AdminPage(), ClaimedInvite, MemberWithEmail, StoreModulesManager(), AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow (+10 more)

### Community 40 - "public.channel_clicks"
Cohesion: 0.18
Nodes (7): idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "csvBuilder.ts"
Cohesion: 0.16
Nodes (19): BuildMiraklCsvParams, buildMiraklOfferCsv(), ProductCatalogItem, RFC-4180, formatMiraklCsvRow(), FormatMiraklCsvRowParams, getMiraklCsvHeader(), escapeCsvField() (+11 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.18
Nodes (13): extractSecret(), POST(), safeEqual(), computeProductContentHash(), HashableProductData, RawWooCatalogItem, sanitizeCatalogItem(), SanitizedProductPayload (+5 more)

### Community 48 - "getStoreMetricsData.ts"
Cohesion: 0.09
Nodes (39): GET(), ordersQuerySchema, ExpenseDialogProps, ExpenseFormProps, KpiSummaryCardsProps, MultichannelPnLSectionProps, computePeriodComparison(), formatDayOfWeek() (+31 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "channelCatalog.ts"
Cohesion: 0.12
Nodes (33): MarketplacesPage(), MarketplacesPageProps, ModuleRow, CatalogFeedWorkspaceProps, ChannelRequestDialog(), ChannelRequestDialogProps, ChannelWorkspaceShellProps, buildHubCardPresentation() (+25 more)

### Community 52 - "lib/marketplaces/orders/types.ts"
Cohesion: 0.12
Nodes (26): KuantoKustaOrderAdapter, KuantoKustaOrderAdapterOptions, ChannelRunOptions, formatShortagesError(), notifyShortageOnce(), primaryProductTitle(), processSingleOrder(), summarizeLines() (+18 more)

### Community 53 - "AdvancedInsightsSection.tsx"
Cohesion: 0.23
Nodes (11): AdvancedInsightsSection(), AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta() (+3 more)

### Community 54 - "auth.users"
Cohesion: 0.24
Nodes (9): auth.sessions, auth.users, idx_auth_sessions_expires_at, idx_auth_sessions_user_id, idx_auth_users_email_lower, system.update_updated_at(), trg_auth_users_updated_at, public.get_store_members_with_email() (+1 more)

### Community 55 - "IdealoChannelWorkspace.tsx"
Cohesion: 0.24
Nodes (13): ChannelWorkspaceShell(), STATUS_TONE_CLS, IdealoChannelWorkspace(), IdealoConditionMapperCard(), IdealoFeedUrlCard(), IdealoFeedUrlCardProps, IdealoRulesTab(), IdealoRulesTabProps (+5 more)

### Community 56 - "SidebarPeriodSelector.tsx"
Cohesion: 0.15
Nodes (28): CommissionEditDialog(), PRIMARY_PRESETS, SidebarPeriodSelector(), applyPresetKey(), applySelection(), buildHref(), getTargetPath(), openDialog() (+20 more)

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "app/page.tsx"
Cohesion: 0.16
Nodes (19): CatalogPage(), CatalogPageProps, MarketplaceOrdersPage(), MarketplaceOrdersPageProps, OperationsPage(), OperationsPageProps, HomePage(), HomePageProps (+11 more)

### Community 62 - "eanWaterfall.ts"
Cohesion: 0.43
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

### Community 83 - "configDiff.ts"
Cohesion: 0.35
Nodes (11): ChannelConfigDiff, computeCatalogFeedConfigDiff(), computeIdealoConfigDiff(), computeKuantoKustaConfigDiff(), computeMiraklConfigDiff(), recordChange(), sameStringSet(), stableStringify() (+3 more)

### Community 86 - "kuantokusta/feedBuilder.ts"
Cohesion: 0.11
Nodes (29): dynamic, GET(), RouteContext, buildKuantoKustaXmlFeed(), BuildKuantoKustaXmlParams, BuildKuantoKustaXmlResult, buildLinkWithUtms(), computeOfferPrices() (+21 more)

### Community 87 - "public.marketplace_orders"
Cohesion: 0.60
Nodes (5): idx_marketplace_orders_store_recent, idx_marketplace_orders_store_status, public.marketplace_orders, trg_marketplace_orders_immutable_store, trg_marketplace_orders_updated_at

### Community 89 - "syncExecutor.ts"
Cohesion: 0.13
Nodes (16): GET(), handleSyncCron(), POST(), safeEqual(), verifyCronSecret(), getMiraklBaseUrl(), MiraklMmpClient, ChannelOverrideItem (+8 more)

### Community 90 - "semanticAudit.ts"
Cohesion: 0.18
Nodes (20): CATEGORY_LABELS, ReconciliationFindingsTable(), ReconciliationFindingsTableProps, SEVERITY_BADGE, ReconciliationWorkspaceProps, analyzeStoreReconciliation(), detectConditionAttrIntent(), detectTitleConditionIntent() (+12 more)

### Community 91 - "dateRangeUtils.ts"
Cohesion: 0.16
Nodes (17): FraudAndOrdersWorkspaceProps, OrdersTableSectionProps, isSameDay(), PeriodDialogSidebar(), PeriodDialogSidebarProps, PeriodFilterBarProps, CAPITAL_SPANISH_MONTHS, compute12MonthOptions() (+9 more)

### Community 92 - "feeds/[channel]/config/route.ts"
Cohesion: 0.17
Nodes (13): next, GET(), RouteContext, generateFeedHash32(), GET(), PUT(), putBodySchema, RouteContext (+5 more)

### Community 93 - "idealo/feedBuilder.ts"
Cohesion: 0.15
Nodes (22): buildDirectLinkWithUtms(), buildIdealoXmlFeed(), BuildIdealoXmlParams, BuildIdealoXmlResult, escapeXml(), formatCategoryPath(), formatIdealoTitle(), formatShippingCost() (+14 more)

### Community 94 - "public.stores"
Cohesion: 0.29
Nodes (9): public.stores, trg_stores_updated_at, idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_stores(), public.admin_list_users(), public.platform_admins, public.store_invitations (+1 more)

### Community 95 - "PlatformAttributionTable.tsx"
Cohesion: 0.13
Nodes (26): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps (+18 more)

### Community 96 - "TableQueryBuilder"
Cohesion: 0.05
Nodes (46): signInAction(), signInSchema, signOutAction(), POST(), getAuthCookieOptions(), isHttpsRequest(), hashPassword(), verifyPassword() (+38 more)

### Community 97 - "StoreModulesManager.tsx"
Cohesion: 0.28
Nodes (6): CATEGORY_TITLES, StoreOption, UiModule, MODULE_REGISTRY, ModuleCategory, ModuleDefinition

### Community 98 - "orderMetrics.ts"
Cohesion: 0.27
Nodes (14): ChannelBillingModel, CommissionRule, DEFAULT_GATEWAY_COMMISSIONS, DEFAULT_MARKETPLACE_CHANNELS, estimateGatewayFee(), MarketplaceChannelConfig, normalizeChannelSlug(), resolveGatewayKey() (+6 more)

### Community 100 - "connectorTemplate.ts"
Cohesion: 0.28
Nodes (4): pg@^8.23.1, pg, loadDatabaseUrl(), main()

### Community 101 - "catalogFeeds/feedBuilder.ts"
Cohesion: 0.27
Nodes (14): buildCatalogFeedOutput(), BuildCatalogFeedResult, CatalogFeedOverrideItem, computePrices(), buildUrlWithUtms(), escapeXml(), formatCategoriesBreadcrumb(), NormalizedFeedItem (+6 more)

### Community 102 - "OrderSecurityTab.tsx"
Cohesion: 0.12
Nodes (38): GET(), RouteContext, LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload, OrderForensicDialogProps, TabId (+30 more)

### Community 105 - "OrdersTableRow.tsx"
Cohesion: 0.26
Nodes (10): FraudAndOrdersWorkspace(), FraudRadarSection(), FraudRadarSectionProps, OrderForensicDialog(), OrdersTableRow(), OrdersTableRowProps, OrdersTableSection(), StatusFilter (+2 more)

### Community 106 - "offerHelpers.ts"
Cohesion: 0.33
Nodes (8): MiraklPriceSimulatorCardProps, ConditionResolution, MiraklPricingResolution, RFC-4180, CalculatePriceParams, CategoryMarginRule, PriceStrategy, RoundStrategy

### Community 107 - "login/page.tsx"
Cohesion: 0.31
Nodes (7): AuthFormState, LoginPage(), LoginPageProps, initialState, LoginForm(), LoginFormProps, sanitizeNextPath()

### Community 108 - "DateRangeCalendar.tsx"
Cohesion: 0.32
Nodes (7): DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES, startOfDay()

### Community 109 - "separator.tsx"
Cohesion: 0.50
Nodes (3): @radix-ui/react-separator@^1.2.0, @radix-ui/react-separator, Separator

## Knowledge Gaps
- **8 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `RFC-4180`, `RFC-4180` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 515 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `feeds/[channel]/config/route.ts` to `next`, `catalogFeeds/feedBuilder.ts`, `idealo/types.ts`, `formatEur`, `productOverrides.ts`, `ingest/orders/route.ts`, `dependencies`, `stores/page.tsx`, `package.json`, `Button`, `MiraklChannelWorkspace.tsx`, `lucide-react`, `orderEngine.ts`, `requireStoreRole`, `getMiraklChannel`, `provision/route.ts`, `postcss.config.mjs`, `mirakl/types.ts`, `plugin-download/route.ts`, `next`, `zod`, `Badge`, `sync-catalog/route.ts`, `getStoreMetricsData.ts`, `channelCatalog.ts`, `IdealoChannelWorkspace.tsx`, `SidebarPeriodSelector.tsx`, `app/page.tsx`, `MarketplaceOrdersWorkspace.tsx`, `kuantokusta/feedBuilder.ts`, `syncExecutor.ts`, `TableQueryBuilder`, `OrderSecurityTab.tsx`, `OrdersTableRow.tsx`, `login/page.tsx`?**
  _High betweenness centrality (0.120) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `RFC-4180` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.08139534883720931 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `productOverrides.ts` to `catalogFeeds/feedBuilder.ts`, `cn`, `idealo/types.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `dependencies`, `stores/page.tsx`, `package.json`, `Button`, `MiraklChannelWorkspace.tsx`, `lucide-react`, `CatalogFeedWorkspace.tsx`, `productOverrides.ts`, `provision/route.ts`, `mirakl/types.ts`, `Badge`, `channelCatalog.ts`, `AdvancedInsightsSection.tsx`, `IdealoChannelWorkspace.tsx`, `SidebarPeriodSelector.tsx`, `app/page.tsx`, `MarketplaceOrdersWorkspace.tsx`, `semanticAudit.ts`, `PlatformAttributionTable.tsx`, `StoreModulesManager.tsx`, `OrderSecurityTab.tsx`, `OrdersTableRow.tsx`, `offerHelpers.ts`, `login/page.tsx`, `DateRangeCalendar.tsx`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Should `catalogFeeds/feedBuilder.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1051693404634581 - nodes in this community are weakly interconnected._
- **Why does `react` connect `productOverrides.ts` to `catalogFeeds/feedBuilder.ts`, `cn`, `idealo/types.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `dependencies`, `stores/page.tsx`, `package.json`, `Button`, `MiraklChannelWorkspace.tsx`, `lucide-react`, `CatalogFeedWorkspace.tsx`, `productOverrides.ts`, `postcss.config.mjs`, `mirakl/types.ts`, `Badge`, `channelCatalog.ts`, `IdealoChannelWorkspace.tsx`, `SidebarPeriodSelector.tsx`, `MarketplaceOrdersWorkspace.tsx`, `semanticAudit.ts`, `dateRangeUtils.ts`, `PlatformAttributionTable.tsx`, `StoreModulesManager.tsx`, `OrderSecurityTab.tsx`, `OrdersTableRow.tsx`, `offerHelpers.ts`, `login/page.tsx`, `DateRangeCalendar.tsx`, `separator.tsx`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.11553030303030302 - nodes in this community are weakly interconnected._