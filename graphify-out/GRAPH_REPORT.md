# Graph Report - endtropia-hub  (2026-11-26)

## Corpus Check
- 291 files · ~981,117 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 1731 nodes · 4785 edges · 93 communities (66 shown, 27 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 14 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5815ba9a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- idealo/feedBuilder.ts
- MiraklChannelWorkspace.tsx
- cn
- idealo/types.ts
- fraudRadar.ts
- client.ts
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
- Badge
- scripts
- @radix-ui/react-separator
- [channel]/config/route.ts
- domain.ts
- next.config.mjs
- properties
- stores/page.tsx
- orderEngineCore.ts
- 20261118193320_custom-gateway-commissions.sql
- orderMetrics.ts
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- requireStoreRole
- createInsForgeAdminClient
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- offerHelpers.ts
- public.store_members
- assertSameOriginMutation
- createInsForgeServerClient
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
- format.ts
- orderNormalizer.ts
- OrderRecord
- Badge
- MultichannelPnLSection.tsx
- utils.ts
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
- process-orders/route.ts
- merchantId
- merchantName
- packagingUnit
- replica
- size
- sku
- NormalizedMarketplaceOrder
- twoManHandlingFee
- kuantokusta/types.ts
- public.marketplace_orders
- SidebarPeriodSelector.tsx
- kuantokusta/config/route.ts
- attributionExecutive.ts
- getStoreMetricsData.ts
- kuantokusta/feedBuilder.ts

## God Nodes (most connected - your core abstractions)
1. `lucide-react` - 85 edges
2. `next` - 82 edges
3. `react` - 77 edges
4. `createInsForgeAdminClient()` - 72 edges
5. `createInsForgeServerClient()` - 63 edges
6. `requireStoreRole()` - 57 edges
7. `Badge()` - 55 edges
8. `Button` - 53 edges
9. `formatEur()` - 51 edges
10. `cn()` - 50 edges

## Surprising Connections (you probably didn't know these)
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `public.find_order_forensic_candidates()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118163539_security-hardening.sql → migrations/20261118130920_multitenant-core.sql
- `POST()` --indirect_call--> `sanitizeCatalogItem()`  [INFERRED]
  src/app/api/stores/[id]/sync-catalog/route.ts → src/lib/catalog/productMappers.ts
- `AttributionDetailedTableProps` --references--> `EnrichedAttributionRow`  [EXTRACTED]
  src/components/attribution/AttributionDetailedTable.tsx → src/lib/metrics/orderMetricsTypes.ts
- `Separator` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/separator.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (93 total, 27 thin omitted)

### Community 0 - "idealo/feedBuilder.ts"
Cohesion: 0.18
Nodes (18): buildDirectLinkWithUtms(), buildIdealoXmlFeed(), BuildIdealoXmlParams, BuildIdealoXmlResult, escapeXml(), formatCategoryPath(), formatIdealoTitle(), formatShippingCost() (+10 more)

### Community 1 - "MiraklChannelWorkspace.tsx"
Cohesion: 0.05
Nodes (87): ConfigRow, CategoryCommissionsCard(), CategoryFilterCard(), ChannelRequestDialog(), ChannelRequestDialogProps, ChannelWorkspaceShell(), ChannelWorkspaceShellProps, STATUS_TONE_CLS (+79 more)

### Community 2 - "cn"
Cohesion: 0.13
Nodes (24): Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, DropdownMenuSubContent, DropdownMenuSubTrigger (+16 more)

### Community 3 - "idealo/types.ts"
Cohesion: 0.07
Nodes (47): dynamic, GET(), RouteContext, dynamic, GET(), dynamic, extractClientIp(), GET() (+39 more)

### Community 4 - "fraudRadar.ts"
Cohesion: 0.17
Nodes (28): GET(), RouteContext, ForensicPayload, getGatewayLabel(), getStatusBadgeStyle(), OrderSecurityTab(), OrderSecurityTabProps, VECTOR_TITLES (+20 more)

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

### Community 9 - "OrdersHeatmapSection.tsx"
Cohesion: 0.13
Nodes (26): OrdersDailyCalendar(), OrdersDailyCalendarProps, SHORT_DAYS, OrdersHeatmapSection(), OrdersHeatmapSectionProps, TimingBandsView(), TimingBandsViewProps, TimingPatternView() (+18 more)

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
Nodes (27): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, @insforge/sdk@1.5.2, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1 (+19 more)

### Community 14 - "formatEur"
Cohesion: 0.17
Nodes (22): GatewayBentoOverview(), GatewayBentoOverviewProps, GatewayKpiHeader(), GatewayKpiHeaderProps, GatewayAnalyticsSection(), GatewayAnalyticsSectionProps, GatewayCardGrid(), GatewayCardGridProps (+14 more)

### Community 15 - "package.json"
Cohesion: 0.10
Nodes (25): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, tailwindcss@3.4.17, @types/node@^22.15.0 (+17 more)

### Community 16 - "Badge"
Cohesion: 0.15
Nodes (15): react, AcceptInviteForm(), AcceptInviteFormProps, initialState, LoginFormProps, NewStoreDialog(), PublicSignupForm(), IntegrationSummary (+7 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.09
Nodes (22): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+14 more)

### Community 19 - "[channel]/config/route.ts"
Cohesion: 0.12
Nodes (23): GET(), handleSyncCron(), POST(), safeEqual(), verifyCronSecret(), GET(), RouteContext, GET() (+15 more)

### Community 20 - "domain.ts"
Cohesion: 0.19
Nodes (17): AppShellProps, AppSidebar(), AppSidebarProps, buildNavGroups(), NavGroup, NavItem, StoreSwitcher(), StoreSwitcherProps (+9 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "stores/page.tsx"
Cohesion: 0.12
Nodes (11): lucide-react, StoresPage(), StoresPageProps, NavTabsProps, StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions() (+3 more)

### Community 24 - "orderEngineCore.ts"
Cohesion: 0.17
Nodes (17): formatShortagesError(), notifyShortageOnce(), primaryProductTitle(), processChannelOrdersCore(), processSingleOrder(), summarizeLines(), makePendingOrder(), makeShippingOrder() (+9 more)

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.24
Nodes (8): public.get_store_members_with_email(), public.resolve_user_id_by_email(), idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_users(), public.platform_admins, public.store_invitations, trg_store_invitations_immutable_store_id

### Community 26 - "orderMetrics.ts"
Cohesion: 0.15
Nodes (24): ChannelBillingModel, CommissionRule, DEFAULT_GATEWAY_COMMISSIONS, DEFAULT_MARKETPLACE_CHANNELS, estimateGatewayFee(), MarketplaceChannelConfig, normalizeChannelSlug(), resolveGatewayKey() (+16 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "requireStoreRole"
Cohesion: 0.12
Nodes (17): next, crmUpdateSchema, RouteContext, GET(), RouteContext, RouteContext, EMPTY_SUMMARY, GET() (+9 more)

### Community 30 - "createInsForgeAdminClient"
Cohesion: 0.12
Nodes (31): GET(), DELETE(), POST(), provisionSchema, GET(), PATCH(), RouteContext, toggleModuleSchema (+23 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 33 - "offerHelpers.ts"
Cohesion: 0.23
Nodes (12): ConditionMapperCard(), MiraklPriceSimulatorCardProps, findMiraklConditionMapping(), MiraklPricingResolution, RFC-4180, CalculatePriceParams, CategoryMarginRule, miraklEnvironmentSchema (+4 more)

### Community 34 - "public.store_members"
Cohesion: 0.16
Nodes (11): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, public.admin_list_stores() (+3 more)

### Community 35 - "assertSameOriginMutation"
Cohesion: 0.11
Nodes (24): zod, GET(), maskSecret(), PATCH(), RouteContext, updateIntegrationSchema, RouteContext, updateProductSchema (+16 more)

### Community 36 - "createInsForgeServerClient"
Cohesion: 0.10
Nodes (39): DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), PATCH(), commissionItemSchema, GET() (+31 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "plugin-download/route.ts"
Cohesion: 0.27
Nodes (6): GET(), RouteContext, getWooConnectorTemplate(), buildConfiguredWooPlugin(), escapePhpSingleQuoted(), WooPluginConfig

### Community 39 - "orderEngine.ts"
Cohesion: 0.16
Nodes (18): AdminClient, loadStoreProductIndex(), processStoreMarketplaceOrders(), resolveLineProduct(), StoreProductIndex, ChannelOrdersRunResult, MarketplaceOrderSyncStatus, marketplaceOrderSyncStatusSchema (+10 more)

### Community 40 - "public.channel_clicks"
Cohesion: 0.18
Nodes (7): idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "csvBuilder.ts"
Cohesion: 0.14
Nodes (23): addNodeIdentifiers(), buildCategoryHierarchyIndex(), StoreCategoryNode, BuildMiraklCsvParams, buildMiraklOfferCsv(), ChannelOverrideItem, ProductCatalogItem, ProductCsvError (+15 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.18
Nodes (13): extractSecret(), POST(), safeEqual(), computeProductContentHash(), HashableProductData, RawWooCatalogItem, sanitizeCatalogItem(), SanitizedProductPayload (+5 more)

### Community 48 - "AdvancedInsightsSection.tsx"
Cohesion: 0.21
Nodes (12): AdvancedInsightsSection(), AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta() (+4 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "format.ts"
Cohesion: 0.17
Nodes (11): AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps, WebhookHealthBadge(), WebhookHealthBadgeProps, compactEurFormatter, dateTimeFormatter (+3 more)

### Community 52 - "orderNormalizer.ts"
Cohesion: 0.28
Nodes (14): cleanStr(), extractMiraklNif(), mapKkAddress(), mapMiraklAddress(), mapMiraklLine(), MIRAKL_CHANNEL_META, MIRAKL_READY_ORDER_STATES, MIRAKL_VALID_WOO_LINE_STATES (+6 more)

### Community 53 - "OrderRecord"
Cohesion: 0.14
Nodes (21): FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, OrderForensicDialogProps (+13 more)

### Community 54 - "Badge"
Cohesion: 0.12
Nodes (21): class-variance-authority, dynamic, SignupPage(), AttributionCrossFlowMatrix(), AttributionExecutiveCallout(), AttributionExecutiveCalloutProps, AttributionVisualCards(), RoleBadge() (+13 more)

### Community 55 - "MultichannelPnLSection.tsx"
Cohesion: 0.20
Nodes (10): ExpenseDialog(), ExpenseDialogProps, ExpenseForm(), ExpenseFormProps, PRESET_CHANNELS, MultichannelPnLSection(), MultichannelPnLSectionProps, MultichannelPnLSummary (+2 more)

### Community 56 - "utils.ts"
Cohesion: 0.15
Nodes (10): clsx@^2.1.1, @radix-ui/react-separator@^1.2.0, @radix-ui/react-tooltip@^1.4.1, tailwind-merge@^3.7.0, clsx, @radix-ui/react-separator, @radix-ui/react-tooltip, tailwind-merge (+2 more)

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

### Community 76 - "process-orders/route.ts"
Cohesion: 0.23
Nodes (11): GET(), handleProcessOrdersCron(), POST(), safeEqual(), verifyCronSecret(), formatDate(), MarketplaceOrdersCard(), OrdersApiResponse (+3 more)

### Community 83 - "NormalizedMarketplaceOrder"
Cohesion: 0.32
Nodes (4): KuantoKustaOrderAdapter, KuantoKustaOrderAdapterOptions, KuantoKustaRawOrder, NormalizedMarketplaceOrder

### Community 86 - "kuantokusta/types.ts"
Cohesion: 0.11
Nodes (23): dynamic, GET(), RouteContext, KuantoKustaConditionMapperCardProps, KuantoKustaChannelOverride, KuantoKustaProductItem, fetchStoreProducts(), safeTokenEqual() (+15 more)

### Community 87 - "public.marketplace_orders"
Cohesion: 0.60
Nodes (5): idx_marketplace_orders_store_recent, idx_marketplace_orders_store_status, public.marketplace_orders, trg_marketplace_orders_immutable_store, trg_marketplace_orders_updated_at

### Community 90 - "SidebarPeriodSelector.tsx"
Cohesion: 0.08
Nodes (54): CommissionEditDialog(), CommissionEditDialogProps, DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES (+46 more)

### Community 91 - "kuantokusta/config/route.ts"
Cohesion: 0.47
Nodes (5): generateFeedHash32(), GET(), PUT(), putBodySchema, RouteContext

### Community 95 - "attributionExecutive.ts"
Cohesion: 0.25
Nodes (12): AttributionCrossFlowMatrixProps, AttributionVisualCardsProps, PlatformAttributionTableProps, classifyAttributionRole(), enrichAttributionRows(), FINANCING_PATTERNS, generateAttributionExecutive(), isFinancingSuspect() (+4 more)

### Community 98 - "getStoreMetricsData.ts"
Cohesion: 0.05
Nodes (61): @insforge/sdk, AuthFormState, signInAction(), signInSchema, signOutAction(), AdminPage(), POST(), GET() (+53 more)

### Community 105 - "kuantokusta/feedBuilder.ts"
Cohesion: 0.19
Nodes (18): buildKuantoKustaXmlFeed(), BuildKuantoKustaXmlParams, BuildKuantoKustaXmlResult, buildLinkWithUtms(), computeOfferPrices(), CONDITION_CATEGORY_WORDS, escapeXml(), extractCategoryPairs() (+10 more)

## Knowledge Gaps
- **8 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `RFC-4180`, `RFC-4180` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 448 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `requireStoreRole` to `MiraklChannelWorkspace.tsx`, `idealo/types.ts`, `fraudRadar.ts`, `productOverrides.ts`, `ingest/orders/route.ts`, `dependencies`, `formatEur`, `package.json`, `Badge`, `[channel]/config/route.ts`, `domain.ts`, `stores/page.tsx`, `createInsForgeAdminClient`, `postcss.config.mjs`, `assertSameOriginMutation`, `createInsForgeServerClient`, `plugin-download/route.ts`, `sync-catalog/route.ts`, `format.ts`, `OrderRecord`, `Badge`, `MultichannelPnLSection.tsx`, `process-orders/route.ts`, `kuantokusta/types.ts`, `SidebarPeriodSelector.tsx`, `kuantokusta/config/route.ts`, `getStoreMetricsData.ts`?**
  _High betweenness centrality (0.119) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `RFC-4180` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `MiraklChannelWorkspace.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05215766224940537 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `stores/page.tsx` to `MiraklChannelWorkspace.tsx`, `cn`, `idealo/types.ts`, `fraudRadar.ts`, `OrdersHeatmapSection.tsx`, `productOverrides.ts`, `dependencies`, `formatEur`, `package.json`, `Badge`, `domain.ts`, `createInsForgeAdminClient`, `offerHelpers.ts`, `AdvancedInsightsSection.tsx`, `format.ts`, `OrderRecord`, `Badge`, `MultichannelPnLSection.tsx`, `SuperAdminConsole.tsx`, `process-orders/route.ts`, `kuantokusta/types.ts`, `SidebarPeriodSelector.tsx`, `getStoreMetricsData.ts`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.13227513227513227 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Badge` to `MiraklChannelWorkspace.tsx`, `cn`, `idealo/types.ts`, `fraudRadar.ts`, `OrdersHeatmapSection.tsx`, `productOverrides.ts`, `dependencies`, `formatEur`, `package.json`, `domain.ts`, `stores/page.tsx`, `postcss.config.mjs`, `offerHelpers.ts`, `AdvancedInsightsSection.tsx`, `format.ts`, `OrderRecord`, `Badge`, `MultichannelPnLSection.tsx`, `utils.ts`, `SuperAdminConsole.tsx`, `process-orders/route.ts`, `SidebarPeriodSelector.tsx`, `attributionExecutive.ts`, `getStoreMetricsData.ts`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `idealo/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06883116883116883 - nodes in this community are weakly interconnected._