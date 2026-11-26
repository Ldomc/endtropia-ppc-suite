# Graph Report - endtropia-hub  (2026-11-26)

## Corpus Check
- 299 files · ~985,562 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 1767 nodes · 4901 edges · 106 communities (77 shown, 29 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 14 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ebfc7296`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- productOverrides.ts
- MiraklChannelWorkspace.tsx
- cn
- idealo/types.ts
- fraudRadar.ts
- MiraklMmpClient
- cn
- public.upsert_orders_batch
- public.upsert_orders_batch
- OrdersHeatmapSection.tsx
- productOverrides.ts
- 20261118130920_multitenant-core.sql
- ingest/orders/route.ts
- dependencies
- formatEur
- package.json
- react
- scripts
- @radix-ui/react-separator
- registry.ts
- domain.ts
- next.config.mjs
- properties
- stores/page.tsx
- orderEngineCore.ts
- 20261118193320_custom-gateway-commissions.sql
- orderMetrics.ts
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- createInsForgeServerClient
- createInsForgeAdminClient
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- offerHelpers.ts
- public.store_members
- assertSameOriginMutation
- assertSameOriginMutation
- extends
- plugin-download/route.ts
- orderEngine.ts
- public.channel_clicks
- next.config.mjs
- csvBuilder.ts
- postcss.config.mjs
- sync-catalog/route.ts
- AdvancedInsightsSection.tsx
- properties
- type
- MarketplaceSection.tsx
- orderNormalizer.ts
- OrderCommercialTab.tsx
- Badge
- getStoreMetricsData.ts
- clsx
- eans
- SuperAdminConsole.tsx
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
- IdealoChannelWorkspace.tsx
- twoManHandlingFee
- kuantokusta/types.ts
- public.marketplace_orders
- next
- mirakl/types.ts
- SidebarPeriodSelector.tsx
- requestGuards.ts
- dateRangeUtils.ts
- KuantoKustaChannelWorkspace.tsx
- SidebarPeriodSelector
- PlatformAttributionTable.tsx
- auth.ts
- periods.ts
- AppShell
- configDiff.ts
- marketplaces/page.tsx
- StoreModulesManager.tsx
- DateRangeCalendar.tsx
- tailwindcss
- kuantokusta/feedBuilder.ts

## God Nodes (most connected - your core abstractions)
1. `lucide-react` - 88 edges
2. `next` - 86 edges
3. `react` - 80 edges
4. `createInsForgeAdminClient()` - 76 edges
5. `createInsForgeServerClient()` - 63 edges
6. `requireStoreRole()` - 59 edges
7. `Badge()` - 55 edges
8. `Button` - 53 edges
9. `formatEur()` - 51 edges
10. `cn()` - 50 edges

## Surprising Connections (you probably didn't know these)
- `UseMiraklChannelStateParams` --references--> `MarketplaceChannelSnapshot`  [EXTRACTED]
  src/components/marketplaces/useMiraklChannelState.ts → src/components/marketplaces/types.ts
- `makePendingOrder()` --calls--> `normalizeMiraklOrder()`  [EXTRACTED]
  src/lib/marketplaces/orders/orderEngineCore.test.ts → src/lib/marketplaces/orders/orderNormalizer.ts
- `makeShippingOrder()` --calls--> `normalizeMiraklOrder()`  [EXTRACTED]
  src/lib/marketplaces/orders/orderEngineCore.test.ts → src/lib/marketplaces/orders/orderNormalizer.ts
- `ProductMarketplacesTabProps` --references--> `Product`  [EXTRACTED]
  src/components/catalog/ProductMarketplacesTab.tsx → src/types/catalog.ts
- `StoredPeriodConfig` --references--> `PeriodKey`  [EXTRACTED]
  src/lib/metrics/periodStorage.ts → src/types/domain.ts

## Import Cycles
- None detected.

## Communities (106 total, 29 thin omitted)

### Community 0 - "productOverrides.ts"
Cohesion: 0.14
Nodes (28): RawOverrideRow, ChannelOverrideCard(), handleReset(), handleSubmit(), persistOverride(), ChannelOverrideCardProps, DraftState, PUBLISH_OPTIONS (+20 more)

### Community 1 - "MiraklChannelWorkspace.tsx"
Cohesion: 0.14
Nodes (23): CategoryCommissionsCard(), CategoryFilterCard(), ConditionMapperCard(), formatLastSyncLabel(), MiraklChannelWorkspace(), MiraklPriceSimulatorCard(), formatMiraklHost(), PcComponentesConfigCard() (+15 more)

### Community 2 - "cn"
Cohesion: 0.12
Nodes (26): Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, DropdownMenuSubContent, DropdownMenuSubTrigger (+18 more)

### Community 3 - "idealo/types.ts"
Cohesion: 0.05
Nodes (61): dynamic, GET(), RouteContext, dynamic, GET(), dynamic, extractClientIp(), GET() (+53 more)

### Community 4 - "fraudRadar.ts"
Cohesion: 0.09
Nodes (46): GET(), RouteContext, FraudAndOrdersWorkspaceProps, FraudRadarSectionProps, OrderCommercialTabProps, ForensicPayload, OrderForensicDialogProps, TabId (+38 more)

### Community 5 - "MiraklMmpClient"
Cohesion: 0.16
Nodes (12): GET(), handleSyncCron(), POST(), safeEqual(), verifyCronSecret(), MiraklMmpClient, executeMiraklChannelSync(), fetchAllStoreProducts() (+4 more)

### Community 6 - "cn"
Cohesion: 0.11
Nodes (27): Endtropia Hub Scope and Permanent Exclusions, InsForge SSR Auth and Admin Client Architecture, Mandatory Phase Closure Checklist, Ponytail Engineering Standards and 300-Line Limit, Strict Multi-Tenant RLS Security Rules, Mandatory Session Startup Order, WooCommerce Zero-Overhead Rules, Migration 20261118130920_multitenant-core.sql (+19 more)

### Community 7 - "public.upsert_orders_batch"
Cohesion: 0.12
Nodes (3): public.get_store_kpi_bundle(), public.upsert_orders_batch(), public.upsert_orders_batch()

### Community 8 - "public.upsert_orders_batch"
Cohesion: 0.07
Nodes (28): NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_INSFORGE_ANON_KEY, NEXT_PUBLIC_INSFORGE_URL, args, context, dockerfile, build, container_name (+20 more)

### Community 9 - "OrdersHeatmapSection.tsx"
Cohesion: 0.15
Nodes (27): OrdersDailyCalendar(), OrdersDailyCalendarProps, SHORT_DAYS, OrdersHeatmapSection(), OrdersHeatmapSectionProps, TimingBandsView(), TimingBandsViewProps, TimingPatternView() (+19 more)

### Community 10 - "productOverrides.ts"
Cohesion: 0.09
Nodes (27): CatalogFilterBar(), CatalogFilterBarProps, CatalogMobileCard(), CatalogMobileCardProps, CatalogSectionProps, CatalogTable(), CatalogTableProps, CatalogTableRow() (+19 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.10
Nodes (25): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+17 more)

### Community 12 - "ingest/orders/route.ts"
Cohesion: 0.17
Nodes (20): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), POST(), RouteContext, syncBodySchema, boundedString() (+12 more)

### Community 13 - "dependencies"
Cohesion: 0.07
Nodes (30): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-select@^2.4.1 (+22 more)

### Community 14 - "formatEur"
Cohesion: 0.13
Nodes (24): GatewayBentoOverview(), GatewayBentoOverviewProps, GatewayKpiHeader(), GatewayKpiHeaderProps, GatewayAnalyticsSection(), GatewayAnalyticsSectionProps, GatewayCardGrid(), GatewayCardGridProps (+16 more)

### Community 15 - "package.json"
Cohesion: 0.12
Nodes (22): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/react@^19.1.0 (+14 more)

### Community 16 - "react"
Cohesion: 0.10
Nodes (24): class-variance-authority, react, dynamic, SignupPage(), AcceptInviteForm(), AcceptInviteFormProps, ExpenseDialog(), ExpenseForm() (+16 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.09
Nodes (22): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+14 more)

### Community 19 - "registry.ts"
Cohesion: 0.29
Nodes (8): MiraklClientOptions, MiraklEnvironment, MiraklOrderAdapterOptions, MIRAKL_CHANNELS, MiraklChannelDefinition, MiraklChannelKey, miraklChannelKeySchema, MiraklStateOption

### Community 20 - "domain.ts"
Cohesion: 0.14
Nodes (20): lucide-react, AppShellProps, AppSidebar(), AppSidebarProps, buildNavGroups(), NavGroup, NavItem, NavTabsProps (+12 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "stores/page.tsx"
Cohesion: 0.11
Nodes (13): StoresPage(), StoresPageProps, StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions(), StoreIntegrationCard(), StoreMembersSection() (+5 more)

### Community 24 - "orderEngineCore.ts"
Cohesion: 0.11
Nodes (28): KuantoKustaOrderAdapter, KuantoKustaOrderAdapterOptions, ChannelRunOptions, formatShortagesError(), notifyShortageOnce(), primaryProductTitle(), processChannelOrdersCore(), processSingleOrder() (+20 more)

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.24
Nodes (8): public.get_store_members_with_email(), public.resolve_user_id_by_email(), idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_users(), public.platform_admins, public.store_invitations, trg_store_invitations_immutable_store_id

### Community 26 - "orderMetrics.ts"
Cohesion: 0.34
Nodes (11): DEFAULT_MARKETPLACE_CHANNELS, estimateGatewayFee(), normalizeChannelSlug(), resolveGatewayKey(), computeGatewayMetrics(), computeMultichannelPnL(), computeOrdersKpis(), computePlatformAttribution() (+3 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "createInsForgeServerClient"
Cohesion: 0.08
Nodes (40): GET(), RouteContext, commissionItemSchema, GET(), PUT(), RouteContext, updateCommissionsSchema, GET() (+32 more)

### Community 30 - "createInsForgeAdminClient"
Cohesion: 0.13
Nodes (26): POST(), provisionSchema, POST(), signupSchema, POST(), DELETE(), GET(), inviteMemberSchema (+18 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 33 - "offerHelpers.ts"
Cohesion: 0.24
Nodes (11): MiraklPriceSimulatorCardProps, addNodeIdentifiers(), CategoryHierarchyIndex, getProductCategoryLayers(), ConditionResolution, MiraklPricingResolution, RFC-4180, CalculatePriceParams (+3 more)

### Community 34 - "public.store_members"
Cohesion: 0.16
Nodes (11): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, public.admin_list_stores() (+3 more)

### Community 35 - "assertSameOriginMutation"
Cohesion: 0.16
Nodes (14): PATCH(), PATCH(), RouteContext, updateProductSchema, POST(), RouteContext, syncCatalogBodySchema, POST() (+6 more)

### Community 36 - "assertSameOriginMutation"
Cohesion: 0.12
Nodes (21): zod, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), crmUpdateSchema, PATCH() (+13 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "plugin-download/route.ts"
Cohesion: 0.25
Nodes (7): GET(), RouteContext, getWooConnectorTemplate(), buildConfiguredWooPlugin(), escapePhpSingleQuoted(), slugifyStoreName(), WooPluginConfig

### Community 39 - "orderEngine.ts"
Cohesion: 0.17
Nodes (18): GET(), handleProcessOrdersCron(), POST(), safeEqual(), verifyCronSecret(), AdminClient, checkSafetyBuffer(), loadStoreProductIndex() (+10 more)

### Community 40 - "public.channel_clicks"
Cohesion: 0.18
Nodes (7): idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "csvBuilder.ts"
Cohesion: 0.21
Nodes (15): StoreCategoryNode, BuildMiraklCsvParams, buildMiraklOfferCsv(), ChannelOverrideItem, ProductCatalogItem, ProductCsvError, RFC-4180, escapeCsvField() (+7 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.18
Nodes (13): extractSecret(), POST(), safeEqual(), computeProductContentHash(), HashableProductData, RawWooCatalogItem, sanitizeCatalogItem(), SanitizedProductPayload (+5 more)

### Community 48 - "AdvancedInsightsSection.tsx"
Cohesion: 0.17
Nodes (16): HomePage(), HomePageProps, AdvancedInsightsSection(), InsightTab, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection(), DeviceAnalyticsSectionProps (+8 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "MarketplaceSection.tsx"
Cohesion: 0.17
Nodes (22): ChannelRequestDialog(), ChannelRequestDialogProps, formatShortDate(), MarketplaceCatalogView(), MarketplaceCatalogViewProps, StatusFilter, formatRelativeTime(), formatShortDate() (+14 more)

### Community 52 - "orderNormalizer.ts"
Cohesion: 0.15
Nodes (25): MiraklImportStatusResponse, MiraklUploadResponse, KuantoKustaRawAddress, KuantoKustaRawOrder, KuantoKustaRawProduct, MiraklAcceptLine, MiraklGetOrdersParams, MiraklOrder (+17 more)

### Community 54 - "Badge"
Cohesion: 0.21
Nodes (10): fmtEur(), IdealoAuditTables(), IdealoClickAuditCard(), IdealoClickAuditCardProps, PERIOD_NAMES, KuantoKustaKmsKeyCardProps, OrderForensicDialog(), Badge() (+2 more)

### Community 55 - "getStoreMetricsData.ts"
Cohesion: 0.11
Nodes (31): AdvancedInsightsSectionProps, ExpenseDialogProps, ExpenseFormProps, MultichannelPnLSectionProps, computePeriodComparison(), formatDayOfWeek(), getHeatmapIntensity(), normalizeCities() (+23 more)

### Community 56 - "clsx"
Cohesion: 0.33
Nodes (4): clsx@^2.1.1, @radix-ui/react-dropdown-menu@^2.2.1, clsx, @radix-ui/react-dropdown-menu

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "SuperAdminConsole.tsx"
Cohesion: 0.16
Nodes (12): ClaimedInvite, MemberWithEmail, AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow, AdminUserRow, MemberItem, PendingInvite (+4 more)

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
Cohesion: 0.12
Nodes (26): ActiveReservationsPanel(), ActiveReservationsPanelProps, formatDate(), MarketplaceOrdersWorkspace(), MarketplaceOrdersWorkspaceProps, OrdersTabId, OrdersConfigTab(), OrdersConfigTabProps (+18 more)

### Community 83 - "IdealoChannelWorkspace.tsx"
Cohesion: 0.17
Nodes (20): ChannelWorkspaceShell(), ChannelWorkspaceShellProps, STATUS_TONE_CLS, IdealoChannelWorkspace(), IdealoChannelWorkspaceProps, IdealoConditionMapperCard(), IdealoFeedUrlCard(), IdealoFeedUrlCardProps (+12 more)

### Community 86 - "kuantokusta/types.ts"
Cohesion: 0.21
Nodes (11): dynamic, GET(), RouteContext, KuantoKustaChannelOverride, KuantoKustaProductItem, fetchStoreProducts(), safeTokenEqual(), serveKuantoKustaXmlFeed() (+3 more)

### Community 87 - "public.marketplace_orders"
Cohesion: 0.60
Nodes (5): idx_marketplace_orders_store_recent, idx_marketplace_orders_store_status, public.marketplace_orders, trg_marketplace_orders_immutable_store, trg_marketplace_orders_updated_at

### Community 88 - "next"
Cohesion: 0.16
Nodes (14): next, GET(), DELETE(), GET(), PATCH(), RouteContext, toggleModuleSchema, acceptSchema (+6 more)

### Community 89 - "mirakl/types.ts"
Cohesion: 0.15
Nodes (16): KuantoKustaConditionMapperCardProps, KK_CONDITION_PRESETS, KuantoKustaConditionRule, kuantoKustaConditionRuleSchema, KuantoKustaExtraSettings, kuantoKustaExtraSettingsSchema, kuantoKustaTariffPlanSchema, categoryMarginRuleSchema (+8 more)

### Community 90 - "SidebarPeriodSelector.tsx"
Cohesion: 0.23
Nodes (14): CommissionEditDialog(), CommissionEditDialogProps, PRIMARY_PRESETS, SidebarPeriodSelectorProps, PRIMARY_PRESETS, StoreGatewayCommissionsCardProps, DialogContent, DialogDescription (+6 more)

### Community 91 - "requestGuards.ts"
Cohesion: 0.21
Nodes (10): GET(), maskSecret(), RouteContext, updateIntegrationSchema, generateFeedHash32(), GET(), PUT(), putBodySchema (+2 more)

### Community 92 - "dateRangeUtils.ts"
Cohesion: 0.18
Nodes (16): isSameDay(), PeriodDialogSidebar(), PeriodDialogSidebarProps, PeriodFilterBarProps, CAPITAL_SPANISH_MONTHS, compute12MonthOptions(), computeDateShortcuts(), computeQuarterOptions() (+8 more)

### Community 93 - "KuantoKustaChannelWorkspace.tsx"
Cohesion: 0.25
Nodes (14): KuantoKustaChannelWorkspace(), KuantoKustaConditionMapperCard(), KuantoKustaKmsKeyCard(), KuantoKustaRulesPanel(), KuantoKustaRulesPanelProps, KuantoKustaFeedUrlCard(), KuantoKustaFeedUrlCardProps, KuantoKustaSummaryTab() (+6 more)

### Community 94 - "SidebarPeriodSelector"
Cohesion: 0.26
Nodes (13): SidebarPeriodSelector(), applyPresetKey(), applySelection(), buildHref(), getTargetPath(), openDialog(), PeriodFilterBar(), applyPresetKey() (+5 more)

### Community 95 - "PlatformAttributionTable.tsx"
Cohesion: 0.13
Nodes (25): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps (+17 more)

### Community 96 - "auth.ts"
Cohesion: 0.24
Nodes (10): @insforge/sdk@1.5.2, @insforge/sdk, AuthFormState, signInSchema, signOutAction(), POST(), getAuthCookieOptions(), isHttpsRequest() (+2 more)

### Community 97 - "periods.ts"
Cohesion: 0.20
Nodes (11): GET(), ordersQuerySchema, DEFAULT_PERIOD, getPeriodBounds(), parsePeriodKey(), VALID_PERIODS, loadPeriodPreference(), PERIOD_STORAGE_KEY (+3 more)

### Community 98 - "AppShell"
Cohesion: 0.13
Nodes (20): signInAction(), AdminPage(), CatalogPage(), CatalogPageProps, LoginPage(), LoginPageProps, MarketplaceOrdersPage(), MarketplaceOrdersPageProps (+12 more)

### Community 99 - "configDiff.ts"
Cohesion: 0.40
Nodes (9): computeIdealoConfigDiff(), computeKuantoKustaConfigDiff(), computeMiraklConfigDiff(), recordChange(), sameStringSet(), stableStringify(), baseIdealo, baseKuantoKusta (+1 more)

### Community 100 - "marketplaces/page.tsx"
Cohesion: 0.24
Nodes (9): ConfigRow, MarketplacesPage(), MarketplacesPageProps, ModuleRow, SyncStatusCardProps, parseIdealoExtraSettings(), BuildMiraklCsvResult, SyncExecutionResult (+1 more)

### Community 101 - "StoreModulesManager.tsx"
Cohesion: 0.28
Nodes (6): CATEGORY_TITLES, StoreOption, UiModule, MODULE_REGISTRY, ModuleCategory, ModuleDefinition

### Community 102 - "DateRangeCalendar.tsx"
Cohesion: 0.32
Nodes (7): DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES, startOfDay()

### Community 103 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

### Community 105 - "kuantokusta/feedBuilder.ts"
Cohesion: 0.19
Nodes (18): buildKuantoKustaXmlFeed(), BuildKuantoKustaXmlParams, BuildKuantoKustaXmlResult, buildLinkWithUtms(), computeOfferPrices(), CONDITION_CATEGORY_WORDS, escapeXml(), extractCategoryPairs() (+10 more)

## Knowledge Gaps
- **8 isolated node(s):** `RFC-4180`, `RFC-4180`, `next/core-web-vitals`, `next/typescript`, `RFC-4180` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 459 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `MiraklChannelWorkspace.tsx`, `idealo/types.ts`, `fraudRadar.ts`, `MiraklMmpClient`, `productOverrides.ts`, `ingest/orders/route.ts`, `dependencies`, `formatEur`, `package.json`, `react`, `domain.ts`, `stores/page.tsx`, `createInsForgeServerClient`, `createInsForgeAdminClient`, `postcss.config.mjs`, `assertSameOriginMutation`, `assertSameOriginMutation`, `plugin-download/route.ts`, `orderEngine.ts`, `sync-catalog/route.ts`, `AdvancedInsightsSection.tsx`, `MarketplaceSection.tsx`, `Badge`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `kuantokusta/types.ts`, `SidebarPeriodSelector.tsx`, `requestGuards.ts`, `KuantoKustaChannelWorkspace.tsx`, `auth.ts`, `periods.ts`, `AppShell`, `marketplaces/page.tsx`?**
  _High betweenness centrality (0.126) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180`, `next/core-web-vitals` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `productOverrides.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1350806451612903 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `domain.ts` to `productOverrides.ts`, `MiraklChannelWorkspace.tsx`, `cn`, `idealo/types.ts`, `fraudRadar.ts`, `OrdersHeatmapSection.tsx`, `productOverrides.ts`, `dependencies`, `formatEur`, `package.json`, `react`, `stores/page.tsx`, `createInsForgeAdminClient`, `offerHelpers.ts`, `AdvancedInsightsSection.tsx`, `MarketplaceSection.tsx`, `OrderCommercialTab.tsx`, `Badge`, `SuperAdminConsole.tsx`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `mirakl/types.ts`, `SidebarPeriodSelector.tsx`, `KuantoKustaChannelWorkspace.tsx`, `PlatformAttributionTable.tsx`, `AppShell`, `StoreModulesManager.tsx`, `DateRangeCalendar.tsx`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Should `MiraklChannelWorkspace.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1350806451612903 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `productOverrides.ts`, `MiraklChannelWorkspace.tsx`, `cn`, `fraudRadar.ts`, `OrdersHeatmapSection.tsx`, `productOverrides.ts`, `dependencies`, `formatEur`, `package.json`, `domain.ts`, `stores/page.tsx`, `postcss.config.mjs`, `offerHelpers.ts`, `AdvancedInsightsSection.tsx`, `MarketplaceSection.tsx`, `OrderCommercialTab.tsx`, `Badge`, `SuperAdminConsole.tsx`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `SidebarPeriodSelector.tsx`, `dateRangeUtils.ts`, `KuantoKustaChannelWorkspace.tsx`, `PlatformAttributionTable.tsx`, `AppShell`, `marketplaces/page.tsx`, `StoreModulesManager.tsx`, `DateRangeCalendar.tsx`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.11931818181818182 - nodes in this community are weakly interconnected._