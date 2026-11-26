# Graph Report - endtropia-hub  (2026-11-26)

## Corpus Check
- 310 files · ~992,249 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 1860 nodes · 5119 edges · 109 communities (80 shown, 29 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 14 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bcf2b21d`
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
- lucide-react
- scripts
- @radix-ui/react-separator
- react
- domain.ts
- next.config.mjs
- properties
- StoreGatewayCommissionsCard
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
- requestGuards.ts
- idealo/config/route.ts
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
- periods.ts
- auth.users
- getStoreMetricsData.ts
- SidebarPeriodSelector.tsx
- eans
- StoreMembersSection.tsx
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
- OrderForensicDialog.tsx
- NormalizedMarketplaceOrder
- productOverrides.ts
- PeriodFilterBar.tsx
- KuantoKustaChannelWorkspace.tsx
- SidebarPeriodSelector
- PlatformAttributionTable.tsx
- TableQueryBuilder
- attributionExecutive.ts
- stores/page.tsx
- configDiff.ts
- connectorTemplate.ts
- StoreModulesManager.tsx
- OrderRecord
- syncExecutor.ts
- DateRangeCalendar.tsx
- MiraklPriceSimulatorCard.tsx
- SyncSummary
- @radix-ui/react-separator

## God Nodes (most connected - your core abstractions)
1. `lucide-react` - 88 edges
2. `next` - 87 edges
3. `react` - 80 edges
4. `createInsForgeAdminClient()` - 77 edges
5. `createInsForgeServerClient()` - 65 edges
6. `requireStoreRole()` - 59 edges
7. `Badge()` - 55 edges
8. `Button` - 53 edges
9. `formatEur()` - 51 edges
10. `cn()` - 50 edges

## Surprising Connections (you probably didn't know these)
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `public.find_order_forensic_candidates()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118163539_security-hardening.sql → migrations/20261118130920_multitenant-core.sql
- `LoginForm()` --indirect_call--> `signInAction()`  [INFERRED]
  src/components/LoginForm.tsx → src/app/actions/auth.ts
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts
- `DropdownMenuSubTrigger` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (109 total, 29 thin omitted)

### Community 0 - "next"
Cohesion: 0.07
Nodes (39): next, zod, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), crmUpdateSchema (+31 more)

### Community 1 - "MiraklChannelWorkspace.tsx"
Cohesion: 0.14
Nodes (22): CategoryCommissionsCard(), CategoryFilterCard(), ConditionMapperCard(), formatLastSyncLabel(), MiraklChannelWorkspace(), MiraklPriceSimulatorCard(), formatMiraklHost(), PcComponentesConfigCard() (+14 more)

### Community 2 - "cn"
Cohesion: 0.12
Nodes (26): clsx@^2.1.1, clsx, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle (+18 more)

### Community 3 - "idealo/types.ts"
Cohesion: 0.07
Nodes (46): dynamic, GET(), RouteContext, dynamic, GET(), dynamic, extractClientIp(), GET() (+38 more)

### Community 4 - "OrderSecurityTab.tsx"
Cohesion: 0.27
Nodes (11): ForensicPayload, getGatewayLabel(), getStatusBadgeStyle(), OrderSecurityTab(), OrderSecurityTabProps, VECTOR_TITLES, vectorStyle(), formatDateTime() (+3 more)

### Community 5 - "client.ts"
Cohesion: 0.13
Nodes (16): MiraklClientOptions, MiraklImportStatusResponse, MiraklMmpClient, MiraklUploadResponse, MiraklEnvironment, MiraklOrderAdapter, MiraklOrderAdapterOptions, KuantoKustaRawAddress (+8 more)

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
Cohesion: 0.07
Nodes (30): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-dropdown-menu@^2.2.1 (+22 more)

### Community 14 - "fraudRadar.ts"
Cohesion: 0.30
Nodes (17): GET(), RouteContext, auditIdentityCoherence(), analyzeStoreFraudRadar(), FraudIncident, hasIdentityConflict(), isFailedOrCancelled(), areNamesSubstantiallyDifferent() (+9 more)

### Community 15 - "package.json"
Cohesion: 0.10
Nodes (27): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, tailwindcss@3.4.17, @types/node@^22.15.0 (+19 more)

### Community 16 - "lucide-react"
Cohesion: 0.10
Nodes (24): lucide-react, dynamic, InvitePage(), InvitePageProps, dynamic, SignupPage(), AcceptInviteForm(), AcceptInviteFormProps (+16 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.08
Nodes (24): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+16 more)

### Community 19 - "react"
Cohesion: 0.13
Nodes (20): class-variance-authority, react, CommissionEditDialogProps, ExpenseDialog(), ExpenseForm(), PRESET_CHANNELS, initialState, LoginFormProps (+12 more)

### Community 20 - "domain.ts"
Cohesion: 0.16
Nodes (19): AppShellProps, AppSidebar(), AppSidebarProps, buildNavGroups(), NavGroup, NavItem, StoreSwitcher(), StoreSwitcherProps (+11 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "StoreGatewayCommissionsCard"
Cohesion: 0.47
Nodes (4): StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions()

### Community 24 - "orderEngineCore.ts"
Cohesion: 0.15
Nodes (22): ChannelRunOptions, formatShortagesError(), notifyShortageOnce(), primaryProductTitle(), processChannelOrdersCore(), processSingleOrder(), summarizeLines(), ChannelOrdersRunResult (+14 more)

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.29
Nodes (9): public.stores, trg_stores_updated_at, idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_stores(), public.admin_list_users(), public.platform_admins, public.store_invitations (+1 more)

### Community 26 - "orderMetrics.ts"
Cohesion: 0.44
Nodes (9): estimateGatewayFee(), normalizeChannelSlug(), resolveGatewayKey(), computeGatewayMetrics(), computeMultichannelPnL(), computeOrdersKpis(), computePlatformAttribution(), r1() (+1 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "createInsForgeAdminClient"
Cohesion: 0.10
Nodes (34): GET(), handleSyncCron(), POST(), safeEqual(), verifyCronSecret(), GET(), RouteContext, GET() (+26 more)

### Community 30 - "provision/route.ts"
Cohesion: 0.15
Nodes (25): DELETE(), POST(), provisionSchema, POST(), signupSchema, acceptSchema, POST(), ROLE_RANK (+17 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.22
Nodes (9): scripts, build, check, db:migrate, dev, lint, start, test:core (+1 more)

### Community 33 - "mirakl/types.ts"
Cohesion: 0.13
Nodes (18): KuantoKustaConditionMapperCardProps, KK_CONDITION_PRESETS, KuantoKustaConditionRule, kuantoKustaConditionRuleSchema, KuantoKustaExtraSettings, kuantoKustaExtraSettingsSchema, kuantoKustaTariffPlanSchema, BuildMiraklCsvParams (+10 more)

### Community 34 - "public.store_members"
Cohesion: 0.18
Nodes (8): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, trg_store_members_updated_at, public.find_order_forensic_candidates(), public.prevent_last_owner_removal(), trg_store_members_protect_last_owner

### Community 35 - "requestGuards.ts"
Cohesion: 0.10
Nodes (27): GET(), maskSecret(), PATCH(), RouteContext, updateIntegrationSchema, GET(), RouteContext, POST() (+19 more)

### Community 36 - "idealo/config/route.ts"
Cohesion: 0.18
Nodes (10): generateFeedHash32(), GET(), PUT(), putBodySchema, RouteContext, PATCH(), RouteContext, updateProductSchema (+2 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "idealo/feedBuilder.ts"
Cohesion: 0.19
Nodes (17): buildDirectLinkWithUtms(), buildIdealoXmlFeed(), BuildIdealoXmlParams, BuildIdealoXmlResult, escapeXml(), formatCategoryPath(), formatIdealoTitle(), formatShippingCost() (+9 more)

### Community 39 - "orderEngine.ts"
Cohesion: 0.16
Nodes (20): GET(), handleProcessOrdersCron(), POST(), safeEqual(), verifyCronSecret(), AdminClient, checkSafetyBuffer(), loadStoreProductIndex() (+12 more)

### Community 40 - "public.channel_clicks"
Cohesion: 0.18
Nodes (7): idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "csvBuilder.ts"
Cohesion: 0.19
Nodes (18): addNodeIdentifiers(), buildCategoryHierarchyIndex(), CategoryHierarchyIndex, getProductCategoryLayers(), buildMiraklOfferCsv(), ProductCatalogItem, RFC-4180, ConditionResolution (+10 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.18
Nodes (14): extractSecret(), POST(), safeEqual(), POST(), RouteContext, syncCatalogBodySchema, RawWooCatalogItem, sanitizeCatalogItem() (+6 more)

### Community 48 - "AdvancedInsightsSection.tsx"
Cohesion: 0.18
Nodes (15): AdvancedInsightsSection(), AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta() (+7 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "MarketplaceSection.tsx"
Cohesion: 0.12
Nodes (33): MarketplacesPage(), MarketplacesPageProps, ModuleRow, ChannelRequestDialog(), ChannelRequestDialogProps, ChannelWorkspaceShellProps, IdealoChannelWorkspaceProps, KuantoKustaChannelWorkspaceProps (+25 more)

### Community 52 - "orderNormalizer.ts"
Cohesion: 0.20
Nodes (18): makePendingOrder(), makeShippingOrder(), cleanStr(), extractMiraklNif(), mapKkAddress(), mapMiraklAddress(), mapMiraklLine(), MIRAKL_CHANNEL_META (+10 more)

### Community 53 - "periods.ts"
Cohesion: 0.22
Nodes (12): GET(), ordersQuerySchema, OperationsPage(), OperationsPageProps, DEFAULT_PERIOD, filterExpensesByPeriod(), filterOrdersByPeriod(), getPeriodBounds() (+4 more)

### Community 54 - "auth.users"
Cohesion: 0.24
Nodes (9): auth.sessions, auth.users, idx_auth_sessions_expires_at, idx_auth_sessions_user_id, idx_auth_users_email_lower, system.update_updated_at(), trg_auth_users_updated_at, public.get_store_members_with_email() (+1 more)

### Community 55 - "getStoreMetricsData.ts"
Cohesion: 0.12
Nodes (28): ExpenseDialogProps, ExpenseFormProps, MultichannelPnLSectionProps, computePeriodComparison(), formatDayOfWeek(), getHeatmapIntensity(), normalizeCities(), normalizeDevices() (+20 more)

### Community 56 - "SidebarPeriodSelector.tsx"
Cohesion: 0.13
Nodes (24): PRIMARY_PRESETS, SidebarPeriodSelectorProps, isSameDay(), PeriodDialogSidebar(), PeriodDialogSidebarProps, PeriodFilterBarProps, PRIMARY_PRESETS, CAPITAL_SPANISH_MONTHS (+16 more)

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "StoreMembersSection.tsx"
Cohesion: 0.18
Nodes (8): ClaimedInvite, MemberWithEmail, MemberItem, PendingInvite, StoreMembersSection(), StoreMembersSectionProps, MemberRow, StoreRole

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
Nodes (25): MarketplaceOrdersPage(), MarketplaceOrdersPageProps, ActiveReservationsPanel(), ActiveReservationsPanelProps, formatDate(), MarketplaceOrdersWorkspace(), MarketplaceOrdersWorkspaceProps, OrdersTabId (+17 more)

### Community 83 - "IdealoChannelWorkspace.tsx"
Cohesion: 0.24
Nodes (13): ChannelWorkspaceShell(), STATUS_TONE_CLS, IdealoChannelWorkspace(), IdealoConditionMapperCard(), IdealoFeedUrlCard(), IdealoFeedUrlCardProps, IdealoRulesTab(), IdealoRulesTabProps (+5 more)

### Community 86 - "kuantokusta/feedBuilder.ts"
Cohesion: 0.12
Nodes (27): dynamic, GET(), RouteContext, buildKuantoKustaXmlFeed(), BuildKuantoKustaXmlParams, BuildKuantoKustaXmlResult, buildLinkWithUtms(), computeOfferPrices() (+19 more)

### Community 87 - "public.marketplace_orders"
Cohesion: 0.60
Nodes (5): idx_marketplace_orders_store_recent, idx_marketplace_orders_store_status, public.marketplace_orders, trg_marketplace_orders_immutable_store, trg_marketplace_orders_updated_at

### Community 88 - "next"
Cohesion: 0.21
Nodes (10): GET(), GET(), PATCH(), RouteContext, toggleModuleSchema, isKnownModule(), MODULE_REGISTRY, ModuleDefinition (+2 more)

### Community 89 - "OrderForensicDialog.tsx"
Cohesion: 0.27
Nodes (7): LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, OrderForensicDialog(), OrderForensicDialogProps, TabId, LeadStatus

### Community 90 - "NormalizedMarketplaceOrder"
Cohesion: 0.32
Nodes (4): KuantoKustaOrderAdapter, KuantoKustaOrderAdapterOptions, KuantoKustaRawOrder, NormalizedMarketplaceOrder

### Community 91 - "productOverrides.ts"
Cohesion: 0.13
Nodes (29): RawOverrideRow, RouteContext, uuidSchema, ChannelOverrideCard(), handleReset(), handleSubmit(), persistOverride(), ChannelOverrideCardProps (+21 more)

### Community 92 - "PeriodFilterBar.tsx"
Cohesion: 0.20
Nodes (13): DETAIL_TABS, DetailTabId, ProductDetailDialog(), AttributesTab(), DescriptionTab(), GeneralTab(), CommissionEditDialog(), DialogContent (+5 more)

### Community 93 - "KuantoKustaChannelWorkspace.tsx"
Cohesion: 0.25
Nodes (14): KuantoKustaChannelWorkspace(), KuantoKustaConditionMapperCard(), KuantoKustaKmsKeyCard(), KuantoKustaRulesPanel(), KuantoKustaRulesPanelProps, KuantoKustaFeedUrlCard(), KuantoKustaFeedUrlCardProps, KuantoKustaSummaryTab() (+6 more)

### Community 94 - "SidebarPeriodSelector"
Cohesion: 0.26
Nodes (13): SidebarPeriodSelector(), applyPresetKey(), applySelection(), buildHref(), getTargetPath(), openDialog(), PeriodFilterBar(), applyPresetKey() (+5 more)

### Community 95 - "PlatformAttributionTable.tsx"
Cohesion: 0.19
Nodes (15): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps, AttributionVisualCards() (+7 more)

### Community 96 - "TableQueryBuilder"
Cohesion: 0.05
Nodes (47): AuthFormState, signInAction(), signInSchema, signOutAction(), POST(), getAuthCookieOptions(), isHttpsRequest(), hashPassword() (+39 more)

### Community 97 - "attributionExecutive.ts"
Cohesion: 0.26
Nodes (10): AttributionDetailDrilldownProps, classifyAttributionRole(), enrichAttributionRows(), FINANCING_PATTERNS, generateAttributionExecutive(), isFinancingSuspect(), AttributionRole, MultichannelPnLRow (+2 more)

### Community 98 - "stores/page.tsx"
Cohesion: 0.12
Nodes (20): AdminPage(), CatalogPage(), CatalogPageProps, LoginPage(), LoginPageProps, HomePage(), HomePageProps, StoresPage() (+12 more)

### Community 99 - "configDiff.ts"
Cohesion: 0.40
Nodes (9): computeIdealoConfigDiff(), computeKuantoKustaConfigDiff(), computeMiraklConfigDiff(), recordChange(), sameStringSet(), stableStringify(), baseIdealo, baseKuantoKusta (+1 more)

### Community 100 - "connectorTemplate.ts"
Cohesion: 0.28
Nodes (4): pg@^8.23.1, pg, loadDatabaseUrl(), main()

### Community 101 - "StoreModulesManager.tsx"
Cohesion: 0.50
Nodes (4): CATEGORY_TITLES, StoreOption, UiModule, ModuleCategory

### Community 102 - "OrderRecord"
Cohesion: 0.17
Nodes (19): FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, OrdersTableRow(), OrdersTableRowProps, OrdersTableSection(), OrdersTableSectionProps (+11 more)

### Community 103 - "syncExecutor.ts"
Cohesion: 0.32
Nodes (7): ChannelOverrideItem, ProductCsvError, AdminClient, executeMiraklChannelSync(), fetchAllStoreProducts(), persistProductSyncFeedback(), SyncStatus

### Community 105 - "DateRangeCalendar.tsx"
Cohesion: 0.32
Nodes (7): DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES, startOfDay()

### Community 106 - "MiraklPriceSimulatorCard.tsx"
Cohesion: 0.67
Nodes (4): MiraklPriceSimulatorCardProps, CalculatePriceParams, PriceStrategy, RoundStrategy

### Community 107 - "SyncSummary"
Cohesion: 0.40
Nodes (5): ConfigRow, SyncStatusCardProps, BuildMiraklCsvResult, SyncExecutionResult, SyncSummary

## Knowledge Gaps
- **8 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `RFC-4180`, `RFC-4180` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 488 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `MiraklChannelWorkspace.tsx`, `idealo/types.ts`, `formatEur`, `catalog.ts`, `ingest/orders/route.ts`, `dependencies`, `fraudRadar.ts`, `package.json`, `lucide-react`, `react`, `domain.ts`, `createInsForgeAdminClient`, `provision/route.ts`, `postcss.config.mjs`, `requestGuards.ts`, `idealo/config/route.ts`, `orderEngine.ts`, `sync-catalog/route.ts`, `MarketplaceSection.tsx`, `periods.ts`, `SidebarPeriodSelector.tsx`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `kuantokusta/feedBuilder.ts`, `next`, `productOverrides.ts`, `PeriodFilterBar.tsx`, `KuantoKustaChannelWorkspace.tsx`, `TableQueryBuilder`, `stores/page.tsx`, `OrderRecord`?**
  _High betweenness centrality (0.120) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `RFC-4180` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.06918238993710692 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `next`, `MiraklChannelWorkspace.tsx`, `cn`, `idealo/types.ts`, `OrderSecurityTab.tsx`, `formatEur`, `catalog.ts`, `dependencies`, `package.json`, `react`, `domain.ts`, `mirakl/types.ts`, `AdvancedInsightsSection.tsx`, `MarketplaceSection.tsx`, `SidebarPeriodSelector.tsx`, `StoreMembersSection.tsx`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `OrderForensicDialog.tsx`, `productOverrides.ts`, `PeriodFilterBar.tsx`, `KuantoKustaChannelWorkspace.tsx`, `PlatformAttributionTable.tsx`, `stores/page.tsx`, `StoreModulesManager.tsx`, `OrderRecord`, `DateRangeCalendar.tsx`, `MiraklPriceSimulatorCard.tsx`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `MiraklChannelWorkspace.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1431451612903226 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `MiraklChannelWorkspace.tsx`, `cn`, `OrderSecurityTab.tsx`, `formatEur`, `catalog.ts`, `dependencies`, `package.json`, `lucide-react`, `domain.ts`, `postcss.config.mjs`, `MarketplaceSection.tsx`, `SidebarPeriodSelector.tsx`, `StoreMembersSection.tsx`, `MarketplaceOrdersWorkspace.tsx`, `IdealoChannelWorkspace.tsx`, `OrderForensicDialog.tsx`, `productOverrides.ts`, `PeriodFilterBar.tsx`, `KuantoKustaChannelWorkspace.tsx`, `PlatformAttributionTable.tsx`, `stores/page.tsx`, `StoreModulesManager.tsx`, `OrderRecord`, `DateRangeCalendar.tsx`, `MiraklPriceSimulatorCard.tsx`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.11931818181818182 - nodes in this community are weakly interconnected._