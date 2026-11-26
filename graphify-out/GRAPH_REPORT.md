# Graph Report - endtropia-hub  (2026-11-26)

## Corpus Check
- 300 files · ~987,351 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 1774 nodes · 4913 edges · 106 communities (78 shown, 28 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 14 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `aaa204c7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- MiraklChannelWorkspace.tsx
- cn
- idealo/types.ts
- OrderSecurityTab.tsx
- client.ts
- cn
- public.upsert_orders_batch
- public.upsert_orders_batch
- formatEur
- catalog.ts
- 20261118130920_multitenant-core.sql
- ingest/orders/route.ts
- dependencies
- fraudRadar.ts
- package.json
- Badge
- scripts
- @radix-ui/react-separator
- react
- domain.ts
- next.config.mjs
- properties
- stores/page.tsx
- orderEngineCore.ts
- 20261118193320_custom-gateway-commissions.sql
- orderMetrics.ts
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- createInsForgeAdminClient
- provision/route.ts
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- mirakl/types.ts
- public.store_members
- assertSameOriginMutation
- assertSameOriginMutation
- extends
- idealo/feedBuilder.ts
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
- KpiSummaryCards.tsx
- login/page.tsx
- getStoreMetricsData.ts
- SidebarPeriodSelector.tsx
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
- kuantokusta/feedBuilder.ts
- public.marketplace_orders
- next
- mirakl/types.ts
- NormalizedMarketplaceOrder
- productOverrides.ts
- PeriodFilterBar.tsx
- KuantoKustaChannelWorkspace.tsx
- SidebarPeriodSelector
- PlatformAttributionTable.tsx
- auth.ts
- attributionExecutive.ts
- marketplaces/page.tsx
- configDiff.ts
- public.reserve_stock_for_marketplace_order
- StoreModulesManager.tsx
- OrdersTableRow.tsx
- select.tsx
- DateRangeCalendar.tsx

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
- `AttributionDetailedTableProps` --references--> `EnrichedAttributionRow`  [EXTRACTED]
  src/components/attribution/AttributionDetailedTable.tsx → src/lib/metrics/orderMetricsTypes.ts
- `DropdownMenuSubContent` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts
- `DropdownMenuSubTrigger` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts
- `SelectItem` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/select.tsx → src/lib/utils.ts
- `SelectTrigger` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/select.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (106 total, 28 thin omitted)

### Community 0 - "next"
Cohesion: 0.09
Nodes (40): next, GET(), GET(), RouteContext, commissionItemSchema, GET(), PUT(), RouteContext (+32 more)

### Community 1 - "MiraklChannelWorkspace.tsx"
Cohesion: 0.15
Nodes (20): CategoryCommissionsCard(), ConditionMapperCard(), formatLastSyncLabel(), MiraklChannelWorkspace(), MiraklPriceSimulatorCard(), formatMiraklHost(), PcComponentesConfigCard(), PricingMarginCard() (+12 more)

### Community 2 - "cn"
Cohesion: 0.14
Nodes (21): clsx@^2.1.1, clsx, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle (+13 more)

### Community 3 - "idealo/types.ts"
Cohesion: 0.07
Nodes (48): dynamic, GET(), RouteContext, EMPTY_SUMMARY, GET(), RouteContext, dynamic, extractClientIp() (+40 more)

### Community 4 - "OrderSecurityTab.tsx"
Cohesion: 0.18
Nodes (18): LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload, OrderForensicDialogProps, TabId, getGatewayLabel(), getStatusBadgeStyle() (+10 more)

### Community 5 - "client.ts"
Cohesion: 0.13
Nodes (17): MiraklClientOptions, MiraklImportStatusResponse, MiraklMmpClient, MiraklUploadResponse, MiraklEnvironment, MiraklOrderAdapter, MiraklOrderAdapterOptions, KuantoKustaRawAddress (+9 more)

### Community 6 - "cn"
Cohesion: 0.11
Nodes (27): Endtropia Hub Scope and Permanent Exclusions, InsForge SSR Auth and Admin Client Architecture, Mandatory Phase Closure Checklist, Ponytail Engineering Standards and 300-Line Limit, Strict Multi-Tenant RLS Security Rules, Mandatory Session Startup Order, WooCommerce Zero-Overhead Rules, Migration 20261118130920_multitenant-core.sql (+19 more)

### Community 7 - "public.upsert_orders_batch"
Cohesion: 0.12
Nodes (3): public.get_store_kpi_bundle(), public.upsert_orders_batch(), public.upsert_orders_batch()

### Community 8 - "public.upsert_orders_batch"
Cohesion: 0.07
Nodes (28): NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_INSFORGE_ANON_KEY, NEXT_PUBLIC_INSFORGE_URL, args, context, dockerfile, build, container_name (+20 more)

### Community 9 - "formatEur"
Cohesion: 0.07
Nodes (54): GatewayBentoOverview(), GatewayBentoOverviewProps, GatewayKpiHeader(), GatewayKpiHeaderProps, GatewayAnalyticsSection(), GatewayAnalyticsSectionProps, GatewayCardGrid(), GatewayCardGridProps (+46 more)

### Community 10 - "catalog.ts"
Cohesion: 0.09
Nodes (23): CatalogFilterBar(), CatalogFilterBarProps, CatalogMobileCard(), CatalogMobileCardProps, CatalogSection(), CatalogSectionProps, CatalogTable(), CatalogTableProps (+15 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.10
Nodes (25): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+17 more)

### Community 12 - "ingest/orders/route.ts"
Cohesion: 0.19
Nodes (17): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), boundedString(), buildOrderUpsertRow(), cleanSpanishPhone(), emptyToNull() (+9 more)

### Community 13 - "dependencies"
Cohesion: 0.08
Nodes (33): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-dropdown-menu@^2.2.1 (+25 more)

### Community 14 - "fraudRadar.ts"
Cohesion: 0.30
Nodes (17): GET(), RouteContext, auditIdentityCoherence(), analyzeStoreFraudRadar(), FraudIncident, hasIdentityConflict(), isFailedOrCancelled(), areNamesSubstantiallyDifferent() (+9 more)

### Community 15 - "package.json"
Cohesion: 0.09
Nodes (22): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, tailwindcss@3.4.17, @types/node@^22.15.0 (+14 more)

### Community 16 - "Badge"
Cohesion: 0.18
Nodes (11): dynamic, InvitePage(), InvitePageProps, dynamic, SignupPage(), AcceptInviteForm(), AcceptInviteFormProps, PublicSignupForm() (+3 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.11
Nodes (20): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.store_modules, public.system_jobs (+12 more)

### Community 19 - "react"
Cohesion: 0.17
Nodes (14): class-variance-authority, react, ExpenseDialog(), ExpenseForm(), PRESET_CHANNELS, FraudAndOrdersWorkspace(), FraudRadarSection(), KuantoKustaKmsKeyCardProps (+6 more)

### Community 20 - "domain.ts"
Cohesion: 0.15
Nodes (20): AppShellProps, AppSidebar(), AppSidebarProps, buildNavGroups(), NavGroup, NavItem, StoreSwitcher(), StoreSwitcherProps (+12 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "stores/page.tsx"
Cohesion: 0.09
Nodes (20): lucide-react, StoresPage(), StoresPageProps, CommissionEditDialogProps, NewStoreDialog(), handleSubmit(), StoreGatewayCommissionsCard(), handleReset() (+12 more)

### Community 24 - "orderEngineCore.ts"
Cohesion: 0.14
Nodes (24): StoreProductIndex, ChannelRunOptions, formatShortagesError(), notifyShortageOnce(), primaryProductTitle(), processChannelOrdersCore(), processSingleOrder(), summarizeLines() (+16 more)

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.24
Nodes (8): public.get_store_members_with_email(), public.resolve_user_id_by_email(), idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_users(), public.platform_admins, public.store_invitations, trg_store_invitations_immutable_store_id

### Community 26 - "orderMetrics.ts"
Cohesion: 0.15
Nodes (25): ChannelBillingModel, CommissionRule, DEFAULT_GATEWAY_COMMISSIONS, DEFAULT_MARKETPLACE_CHANNELS, estimateGatewayFee(), MarketplaceChannelConfig, normalizeChannelSlug(), resolveGatewayKey() (+17 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "createInsForgeAdminClient"
Cohesion: 0.14
Nodes (21): GET(), handleSyncCron(), POST(), safeEqual(), verifyCronSecret(), GET(), PUT(), RouteContext (+13 more)

### Community 30 - "provision/route.ts"
Cohesion: 0.12
Nodes (23): POST(), provisionSchema, POST(), signupSchema, acceptSchema, POST(), ROLE_RANK, POST() (+15 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 33 - "mirakl/types.ts"
Cohesion: 0.18
Nodes (14): MiraklPriceSimulatorCardProps, CalculatePriceParams, CategoryMarginRule, categoryMarginRuleSchema, MarketplaceConfigInput, miraklEnvironmentSchema, MiraklOfferItem, PriceStrategy (+6 more)

### Community 34 - "public.store_members"
Cohesion: 0.16
Nodes (11): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, public.admin_list_stores() (+3 more)

### Community 35 - "assertSameOriginMutation"
Cohesion: 0.14
Nodes (16): PATCH(), RouteContext, updateProductSchema, POST(), RouteContext, syncBodySchema, POST(), RouteContext (+8 more)

### Community 36 - "assertSameOriginMutation"
Cohesion: 0.11
Nodes (23): zod, DELETE(), deleteQuerySchema, expenseUpsertSchema, POST(), crmUpdateSchema, PATCH(), RouteContext (+15 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "idealo/feedBuilder.ts"
Cohesion: 0.12
Nodes (28): dynamic, GET(), buildDirectLinkWithUtms(), buildIdealoXmlFeed(), BuildIdealoXmlParams, BuildIdealoXmlResult, escapeXml(), formatCategoryPath() (+20 more)

### Community 39 - "orderEngine.ts"
Cohesion: 0.18
Nodes (18): GET(), handleProcessOrdersCron(), POST(), safeEqual(), verifyCronSecret(), AdminClient, checkSafetyBuffer(), loadStoreProductIndex() (+10 more)

### Community 40 - "public.channel_clicks"
Cohesion: 0.18
Nodes (7): idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "csvBuilder.ts"
Cohesion: 0.14
Nodes (26): ConfigRow, SyncStatusCardProps, StoreCategoryNode, BuildMiraklCsvParams, BuildMiraklCsvResult, buildMiraklOfferCsv(), ChannelOverrideItem, ProductCatalogItem (+18 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.19
Nodes (14): extractSecret(), POST(), safeEqual(), POST(), RouteContext, syncCatalogBodySchema, RawWooCatalogItem, sanitizeCatalogItem() (+6 more)

### Community 48 - "AdvancedInsightsSection.tsx"
Cohesion: 0.23
Nodes (10): AdvancedInsightsSection(), InsightTab, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta(), usePersistentState() (+2 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "MarketplaceSection.tsx"
Cohesion: 0.15
Nodes (23): ChannelRequestDialog(), ChannelRequestDialogProps, IdealoChannelWorkspaceProps, formatShortDate(), MarketplaceCatalogView(), MarketplaceCatalogViewProps, StatusFilter, formatRelativeTime() (+15 more)

### Community 52 - "orderNormalizer.ts"
Cohesion: 0.20
Nodes (18): makePendingOrder(), makeShippingOrder(), cleanStr(), extractMiraklNif(), mapKkAddress(), mapMiraklAddress(), mapMiraklLine(), MIRAKL_CHANNEL_META (+10 more)

### Community 53 - "KpiSummaryCards.tsx"
Cohesion: 0.60
Nodes (4): GrowthPill(), KpiSummaryCards(), KpiSummaryCardsProps, PeriodComparison

### Community 54 - "login/page.tsx"
Cohesion: 0.36
Nodes (7): signInAction(), LoginPage(), LoginPageProps, initialState, LoginForm(), LoginFormProps, sanitizeNextPath()

### Community 55 - "getStoreMetricsData.ts"
Cohesion: 0.11
Nodes (29): GET(), ordersQuerySchema, AdvancedInsightsSectionProps, ExpenseDialogProps, ExpenseFormProps, MultichannelPnLSectionProps, computePeriodComparison(), formatDayOfWeek() (+21 more)

### Community 56 - "SidebarPeriodSelector.tsx"
Cohesion: 0.13
Nodes (22): FraudAndOrdersWorkspaceProps, PRIMARY_PRESETS, SidebarPeriodSelectorProps, OrdersTableSectionProps, isSameDay(), PeriodDialogSidebar(), PeriodDialogSidebarProps, PeriodFilterBarProps (+14 more)

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "SuperAdminConsole.tsx"
Cohesion: 0.15
Nodes (13): AdminPage(), ClaimedInvite, MemberWithEmail, AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow, AdminUserRow, MemberItem (+5 more)

### Community 62 - "eanWaterfall.ts"
Cohesion: 0.24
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
Cohesion: 0.14
Nodes (23): ActiveReservationsPanel(), ActiveReservationsPanelProps, formatDate(), MarketplaceOrdersWorkspace(), MarketplaceOrdersWorkspaceProps, OrdersTabId, OrdersConfigTab(), OrdersConfigTabProps (+15 more)

### Community 83 - "IdealoChannelWorkspace.tsx"
Cohesion: 0.31
Nodes (9): CategoryFilterCard(), IdealoChannelWorkspace(), IdealoFeedUrlCard(), IdealoFeedUrlCardProps, IdealoRulesTab(), IdealoRulesTabProps, IdealoSummaryTab(), IdealoSummaryTabProps (+1 more)

### Community 86 - "kuantokusta/feedBuilder.ts"
Cohesion: 0.12
Nodes (28): dynamic, GET(), RouteContext, buildKuantoKustaXmlFeed(), BuildKuantoKustaXmlParams, BuildKuantoKustaXmlResult, buildLinkWithUtms(), computeOfferPrices() (+20 more)

### Community 87 - "public.marketplace_orders"
Cohesion: 0.60
Nodes (5): idx_marketplace_orders_store_recent, idx_marketplace_orders_store_status, public.marketplace_orders, trg_marketplace_orders_immutable_store, trg_marketplace_orders_updated_at

### Community 88 - "next"
Cohesion: 0.27
Nodes (11): GET(), DELETE(), GET(), PATCH(), RouteContext, toggleModuleSchema, POST(), createInsForgeAdminClient() (+3 more)

### Community 89 - "mirakl/types.ts"
Cohesion: 0.21
Nodes (12): KuantoKustaConditionMapperCardProps, KuantoKustaRulesPanel(), computeEffectiveKuantoKustaPct(), KK_CONDITION_PRESETS, KK_REFERENCE_RATES, KuantoKustaConditionRule, kuantoKustaConditionRuleSchema, KuantoKustaExtraSettings (+4 more)

### Community 90 - "NormalizedMarketplaceOrder"
Cohesion: 0.32
Nodes (3): KuantoKustaOrderAdapter, KuantoKustaOrderAdapterOptions, NormalizedMarketplaceOrder

### Community 91 - "productOverrides.ts"
Cohesion: 0.11
Nodes (35): GET(), mapOverrideRow(), PUT(), RawOverrideRow, RouteContext, uuidSchema, ChannelOverrideCard(), handleReset() (+27 more)

### Community 92 - "PeriodFilterBar.tsx"
Cohesion: 0.19
Nodes (14): DETAIL_TABS, DetailTabId, ProductDetailDialog(), AttributesTab(), DescriptionTab(), GeneralTab(), CommissionEditDialog(), PRIMARY_PRESETS (+6 more)

### Community 93 - "KuantoKustaChannelWorkspace.tsx"
Cohesion: 0.21
Nodes (16): ChannelWorkspaceShell(), ChannelWorkspaceShellProps, STATUS_TONE_CLS, KuantoKustaChannelWorkspace(), KuantoKustaChannelWorkspaceProps, KuantoKustaConditionMapperCard(), KuantoKustaKmsKeyCard(), KuantoKustaRulesPanelProps (+8 more)

### Community 94 - "SidebarPeriodSelector"
Cohesion: 0.23
Nodes (15): SidebarPeriodSelector(), applyPresetKey(), applySelection(), buildHref(), getTargetPath(), openDialog(), PeriodFilterBar(), applyPresetKey() (+7 more)

### Community 95 - "PlatformAttributionTable.tsx"
Cohesion: 0.18
Nodes (13): AttributionCrossFlowMatrix(), AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps, AttributionVisualCards() (+5 more)

### Community 96 - "auth.ts"
Cohesion: 0.24
Nodes (10): @insforge/sdk@1.5.2, @insforge/sdk, AuthFormState, signInSchema, signOutAction(), POST(), getAuthCookieOptions(), isHttpsRequest() (+2 more)

### Community 97 - "attributionExecutive.ts"
Cohesion: 0.25
Nodes (12): AttributionCrossFlowMatrixProps, AttributionVisualCardsProps, PlatformAttributionTableProps, classifyAttributionRole(), enrichAttributionRows(), FINANCING_PATTERNS, generateAttributionExecutive(), isFinancingSuspect() (+4 more)

### Community 98 - "marketplaces/page.tsx"
Cohesion: 0.19
Nodes (17): CatalogPage(), CatalogPageProps, MarketplaceOrdersPage(), MarketplaceOrdersPageProps, MarketplacesPage(), MarketplacesPageProps, ModuleRow, OperationsPage() (+9 more)

### Community 99 - "configDiff.ts"
Cohesion: 0.36
Nodes (10): computeIdealoConfigDiff(), computeKuantoKustaConfigDiff(), computeMiraklConfigDiff(), recordChange(), sameStringSet(), stableStringify(), baseIdealo, baseKuantoKusta (+2 more)

### Community 100 - "public.reserve_stock_for_marketplace_order"
Cohesion: 0.20
Nodes (4): public.stock_reservations, public.reserve_stock_for_marketplace_order(), public.commit_marketplace_order_reservations(), public.reserve_stock_for_marketplace_order()

### Community 101 - "StoreModulesManager.tsx"
Cohesion: 0.20
Nodes (7): CATEGORY_TITLES, StoreModulesManager(), StoreOption, UiModule, MODULE_REGISTRY, ModuleCategory, ModuleDefinition

### Community 102 - "OrdersTableRow.tsx"
Cohesion: 0.36
Nodes (7): FraudRadarSectionProps, OrdersTableRowProps, FraudRadarSummary, computeOrderTrust(), OrderTrustInfo, FAILED_ORDER_STATUSES, PAID_ORDER_STATUSES

### Community 103 - "select.tsx"
Cohesion: 0.32
Nodes (7): @radix-ui/react-select@^2.4.1, @radix-ui/react-select, SelectContent, SelectItem, SelectScrollDownButton, SelectScrollUpButton, SelectTrigger

### Community 105 - "DateRangeCalendar.tsx"
Cohesion: 0.32
Nodes (7): DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES, startOfDay()

## Knowledge Gaps
- **8 isolated node(s):** `RFC-4180`, `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `RFC-4180` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 462 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `MiraklChannelWorkspace.tsx`, `idealo/types.ts`, `formatEur`, `catalog.ts`, `ingest/orders/route.ts`, `dependencies`, `fraudRadar.ts`, `Badge`, `react`, `domain.ts`, `stores/page.tsx`, `createInsForgeAdminClient`, `provision/route.ts`, `postcss.config.mjs`, `assertSameOriginMutation`, `assertSameOriginMutation`, `idealo/feedBuilder.ts`, `orderEngine.ts`, `sync-catalog/route.ts`, `AdvancedInsightsSection.tsx`, `MarketplaceSection.tsx`, `login/page.tsx`, `getStoreMetricsData.ts`, `SidebarPeriodSelector.tsx`, `SuperAdminConsole.tsx`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `kuantokusta/feedBuilder.ts`, `next`, `productOverrides.ts`, `PeriodFilterBar.tsx`, `KuantoKustaChannelWorkspace.tsx`, `auth.ts`, `marketplaces/page.tsx`?**
  _High betweenness centrality (0.136) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `next/core-web-vitals`, `next/typescript` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.08735150244584207 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `stores/page.tsx` to `next`, `MiraklChannelWorkspace.tsx`, `idealo/types.ts`, `OrderSecurityTab.tsx`, `formatEur`, `catalog.ts`, `dependencies`, `Badge`, `react`, `domain.ts`, `mirakl/types.ts`, `AdvancedInsightsSection.tsx`, `MarketplaceSection.tsx`, `KpiSummaryCards.tsx`, `login/page.tsx`, `SidebarPeriodSelector.tsx`, `SuperAdminConsole.tsx`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `mirakl/types.ts`, `productOverrides.ts`, `PeriodFilterBar.tsx`, `KuantoKustaChannelWorkspace.tsx`, `PlatformAttributionTable.tsx`, `StoreModulesManager.tsx`, `OrdersTableRow.tsx`, `select.tsx`, `DateRangeCalendar.tsx`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.1396011396011396 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `MiraklChannelWorkspace.tsx`, `cn`, `idealo/types.ts`, `OrderSecurityTab.tsx`, `formatEur`, `catalog.ts`, `dependencies`, `Badge`, `domain.ts`, `stores/page.tsx`, `postcss.config.mjs`, `mirakl/types.ts`, `AdvancedInsightsSection.tsx`, `MarketplaceSection.tsx`, `login/page.tsx`, `SidebarPeriodSelector.tsx`, `SuperAdminConsole.tsx`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `mirakl/types.ts`, `productOverrides.ts`, `PeriodFilterBar.tsx`, `KuantoKustaChannelWorkspace.tsx`, `PlatformAttributionTable.tsx`, `attributionExecutive.ts`, `marketplaces/page.tsx`, `StoreModulesManager.tsx`, `select.tsx`, `DateRangeCalendar.tsx`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `idealo/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06578947368421052 - nodes in this community are weakly interconnected._