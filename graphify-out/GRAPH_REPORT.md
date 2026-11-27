# Graph Report - endtropia-hub  (2026-11-27)

## Corpus Check
- 327 files · ~1,001,174 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 1941 nodes · 5407 edges · 104 communities (73 shown, 31 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 14 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `91538120`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- catalogFeeds/feedBuilder.ts
- cn
- idealo/types.ts
- OrdersHeatmapSection.tsx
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
- react
- scripts
- @radix-ui/react-separator
- createInsForgeAdminClient
- marketplaces/page.tsx
- next.config.mjs
- properties
- OrdersTableRow.tsx
- orderEngineCore.ts
- idealo/feedBuilder.ts
- assertSameOriginMutation
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- getMiraklChannel
- provision/route.ts
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- mirakl/types.ts
- public.store_members
- requestGuards.ts
- assertSafeExternalUrl
- extends
- kuantokusta/config/route.ts
- orderEngine.ts
- public.channel_clicks
- next.config.mjs
- csvBuilder.ts
- postcss.config.mjs
- sync-catalog/route.ts
- getStoreMetricsData.ts
- properties
- type
- MiraklChannelWorkspace.tsx
- orderNormalizer.ts
- periods.ts
- auth.users
- orderMetrics.ts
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
- CatalogSection.tsx
- twoManHandlingFee
- kuantokusta/feedBuilder.ts
- public.marketplace_orders
- dateRangeUtils.ts
- NormalizedMarketplaceOrder
- productOverrides.ts
- next
- offerHelpers.ts
- public.stores
- PlatformAttributionTable.tsx
- TableQueryBuilder
- @radix-ui/react-separator
- lucide-react
- connectorTemplate.ts
- OrderSecurityTab.tsx
- DateRangeCalendar.tsx

## God Nodes (most connected - your core abstractions)
1. `next` - 92 edges
2. `lucide-react` - 90 edges
3. `react` - 82 edges
4. `createInsForgeAdminClient()` - 82 edges
5. `createInsForgeServerClient()` - 70 edges
6. `requireStoreRole()` - 64 edges
7. `Badge()` - 55 edges
8. `Button` - 53 edges
9. `formatEur()` - 51 edges
10. `assertSameOriginMutation()` - 50 edges

## Surprising Connections (you probably didn't know these)
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `public.find_order_forensic_candidates()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118163539_security-hardening.sql → migrations/20261118130920_multitenant-core.sql
- `LoginForm()` --indirect_call--> `signInAction()`  [INFERRED]
  src/components/LoginForm.tsx → src/app/actions/auth.ts
- `GET()` --calls--> `createInsForgeServerClient()`  [EXTRACTED]
  src/app/api/expenses/route.ts → src/lib/insforge/server.ts
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts

## Import Cycles
- None detected.

## Communities (104 total, 31 thin omitted)

### Community 0 - "next"
Cohesion: 0.09
Nodes (39): GET(), RouteContext, commissionItemSchema, GET(), PUT(), RouteContext, updateCommissionsSchema, GET() (+31 more)

### Community 1 - "catalogFeeds/feedBuilder.ts"
Cohesion: 0.08
Nodes (48): dynamic, GET(), RouteContext, GET(), RouteContext, ConditionMapperProps, FeedUrlCardProps, buildCatalogFeedOutput() (+40 more)

### Community 2 - "cn"
Cohesion: 0.12
Nodes (26): clsx@^2.1.1, clsx, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle (+18 more)

### Community 3 - "idealo/types.ts"
Cohesion: 0.06
Nodes (49): dynamic, GET(), RouteContext, dynamic, GET(), dynamic, extractClientIp(), GET() (+41 more)

### Community 4 - "OrdersHeatmapSection.tsx"
Cohesion: 0.12
Nodes (33): AdvancedInsightsSection(), InsightTab, CityDistributionSection(), DeviceAnalyticsSection(), getDeviceMeta(), OrdersDailyCalendar(), OrdersDailyCalendarProps, SHORT_DAYS (+25 more)

### Community 5 - "client.ts"
Cohesion: 0.13
Nodes (17): getMiraklBaseUrl(), MiraklClientOptions, MiraklImportStatusResponse, MiraklMmpClient, MiraklUploadResponse, MiraklEnvironment, MiraklOrderAdapter, MiraklOrderAdapterOptions (+9 more)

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
Cohesion: 0.10
Nodes (31): HomePage(), HomePageProps, GatewayBentoOverview(), GatewayBentoOverviewProps, GatewayKpiHeader(), GatewayKpiHeaderProps, GatewayAnalyticsSection(), GatewayAnalyticsSectionProps (+23 more)

### Community 10 - "catalog.ts"
Cohesion: 0.13
Nodes (23): CatalogMobileCardProps, CatalogTableProps, DETAIL_TABS, DetailTabId, ProductDetailDialog(), ProductDetailDialogProps, AttributesTab(), DescriptionTab() (+15 more)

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

### Community 16 - "react"
Cohesion: 0.10
Nodes (20): react, ExpenseDialog(), ExpenseForm(), PRESET_CHANNELS, FraudRadarSection(), initialState, LoginForm(), LoginFormProps (+12 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.08
Nodes (24): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+16 more)

### Community 19 - "createInsForgeAdminClient"
Cohesion: 0.17
Nodes (16): GET(), DELETE(), GET(), PATCH(), RouteContext, toggleModuleSchema, DELETE(), GET() (+8 more)

### Community 20 - "marketplaces/page.tsx"
Cohesion: 0.05
Nodes (53): AdminPage(), CatalogPage(), CatalogPageProps, MarketplaceOrdersPage(), MarketplaceOrdersPageProps, MarketplacesPage(), MarketplacesPageProps, ModuleRow (+45 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "OrdersTableRow.tsx"
Cohesion: 0.18
Nodes (16): FraudAndOrdersWorkspaceProps, FraudRadarSectionProps, OrdersTableRow(), OrdersTableRowProps, OrdersTableSection(), OrdersTableSectionProps, StatusFilter, PeriodFilterBarProps (+8 more)

### Community 24 - "orderEngineCore.ts"
Cohesion: 0.13
Nodes (25): StoreProductIndex, ChannelRunOptions, formatShortagesError(), notifyShortageOnce(), primaryProductTitle(), processSingleOrder(), summarizeLines(), makePendingOrder() (+17 more)

### Community 25 - "idealo/feedBuilder.ts"
Cohesion: 0.20
Nodes (16): buildDirectLinkWithUtms(), buildIdealoXmlFeed(), BuildIdealoXmlParams, BuildIdealoXmlResult, escapeXml(), formatCategoryPath(), formatIdealoTitle(), formatShippingCost() (+8 more)

### Community 26 - "assertSameOriginMutation"
Cohesion: 0.14
Nodes (14): DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), crmUpdateSchema, PATCH(), RouteContext (+6 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "getMiraklChannel"
Cohesion: 0.19
Nodes (16): GET(), handleSyncCron(), POST(), safeEqual(), verifyCronSecret(), GET(), RouteContext, GET() (+8 more)

### Community 30 - "provision/route.ts"
Cohesion: 0.17
Nodes (19): zod, POST(), provisionSchema, POST(), signupSchema, acceptSchema, POST(), ROLE_RANK (+11 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.22
Nodes (9): scripts, build, check, db:migrate, dev, lint, start, test:core (+1 more)

### Community 33 - "mirakl/types.ts"
Cohesion: 0.23
Nodes (12): MiraklPriceSimulatorCardProps, CalculatePriceParams, CategoryMarginRule, MarketplaceConfigInput, miraklEnvironmentSchema, MiraklOfferItem, PriceStrategy, RoundStrategy (+4 more)

### Community 34 - "public.store_members"
Cohesion: 0.18
Nodes (8): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, trg_store_members_updated_at, public.find_order_forensic_candidates(), public.prevent_last_owner_removal(), trg_store_members_protect_last_owner

### Community 35 - "requestGuards.ts"
Cohesion: 0.21
Nodes (12): GET(), maskSecret(), RouteContext, updateIntegrationSchema, POST(), GET(), RouteContext, getTrustedAppOrigin() (+4 more)

### Community 36 - "assertSafeExternalUrl"
Cohesion: 0.13
Nodes (17): PATCH(), PATCH(), RouteContext, updateProductSchema, POST(), RouteContext, syncBodySchema, POST() (+9 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "kuantokusta/config/route.ts"
Cohesion: 0.47
Nodes (5): generateFeedHash32(), GET(), PUT(), putBodySchema, RouteContext

### Community 39 - "orderEngine.ts"
Cohesion: 0.17
Nodes (19): GET(), handleProcessOrdersCron(), POST(), safeEqual(), verifyCronSecret(), AdminClient, checkSafetyBuffer(), loadStoreProductIndex() (+11 more)

### Community 40 - "public.channel_clicks"
Cohesion: 0.18
Nodes (7): idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "csvBuilder.ts"
Cohesion: 0.12
Nodes (28): ConfigRow, SyncStatusCardProps, BuildMiraklCsvParams, BuildMiraklCsvResult, buildMiraklOfferCsv(), ChannelOverrideItem, ProductCatalogItem, ProductCsvError (+20 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.18
Nodes (14): extractSecret(), POST(), safeEqual(), POST(), RouteContext, syncCatalogBodySchema, RawWooCatalogItem, sanitizeCatalogItem() (+6 more)

### Community 48 - "getStoreMetricsData.ts"
Cohesion: 0.09
Nodes (38): AdvancedInsightsSectionProps, AttributionDetailDrilldownProps, CityDistributionSectionProps, DeviceAnalyticsSectionProps, ExpenseDialogProps, ExpenseFormProps, MultichannelPnLSectionProps, PlatformAttributionTableProps (+30 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "MiraklChannelWorkspace.tsx"
Cohesion: 0.05
Nodes (93): CatalogFeedConditionMapper(), CatalogFeedUrlCard(), CatalogFeedWorkspace(), CatalogFeedWorkspaceProps, CategoryCommissionsCard(), CategoryFilterCard(), ChannelRequestDialog(), ChannelRequestDialogProps (+85 more)

### Community 52 - "orderNormalizer.ts"
Cohesion: 0.26
Nodes (15): cleanStr(), extractMiraklNif(), mapKkAddress(), mapMiraklAddress(), mapMiraklLine(), MIRAKL_CHANNEL_META, MIRAKL_READY_ORDER_STATES, MIRAKL_VALID_WOO_LINE_STATES (+7 more)

### Community 53 - "periods.ts"
Cohesion: 0.18
Nodes (16): GET(), ordersQuerySchema, EMPTY_SUMMARY, GET(), RouteContext, buildClickAuditCsv(), escapeCsvCell(), DEFAULT_PERIOD (+8 more)

### Community 54 - "auth.users"
Cohesion: 0.24
Nodes (9): auth.sessions, auth.users, idx_auth_sessions_expires_at, idx_auth_sessions_user_id, idx_auth_users_email_lower, system.update_updated_at(), trg_auth_users_updated_at, public.get_store_members_with_email() (+1 more)

### Community 55 - "orderMetrics.ts"
Cohesion: 0.25
Nodes (15): ChannelBillingModel, CommissionRule, DEFAULT_GATEWAY_COMMISSIONS, DEFAULT_MARKETPLACE_CHANNELS, estimateGatewayFee(), MarketplaceChannelConfig, normalizeChannelSlug(), resolveGatewayKey() (+7 more)

### Community 56 - "SidebarPeriodSelector.tsx"
Cohesion: 0.15
Nodes (27): CommissionEditDialog(), PRIMARY_PRESETS, SidebarPeriodSelector(), applyPresetKey(), applySelection(), buildHref(), getTargetPath(), openDialog() (+19 more)

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "SuperAdminConsole.tsx"
Cohesion: 0.17
Nodes (11): ClaimedInvite, MemberWithEmail, AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow, AdminUserRow, MemberItem, PendingInvite (+3 more)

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
Cohesion: 0.14
Nodes (23): ActiveReservationsPanel(), ActiveReservationsPanelProps, formatDate(), MarketplaceOrdersWorkspace(), MarketplaceOrdersWorkspaceProps, OrdersTabId, OrdersConfigTab(), OrdersConfigTabProps (+15 more)

### Community 83 - "CatalogSection.tsx"
Cohesion: 0.15
Nodes (7): CatalogFilterBar(), CatalogFilterBarProps, CatalogMobileCard(), CatalogSection(), CatalogSectionProps, CatalogTable(), CatalogTableRow()

### Community 86 - "kuantokusta/feedBuilder.ts"
Cohesion: 0.09
Nodes (37): dynamic, GET(), RouteContext, KuantoKustaConditionMapperCardProps, buildKuantoKustaXmlFeed(), BuildKuantoKustaXmlParams, BuildKuantoKustaXmlResult, buildLinkWithUtms() (+29 more)

### Community 87 - "public.marketplace_orders"
Cohesion: 0.60
Nodes (5): idx_marketplace_orders_store_recent, idx_marketplace_orders_store_status, public.marketplace_orders, trg_marketplace_orders_immutable_store, trg_marketplace_orders_updated_at

### Community 89 - "dateRangeUtils.ts"
Cohesion: 0.22
Nodes (12): isSameDay(), PeriodDialogSidebar(), PeriodDialogSidebarProps, CAPITAL_SPANISH_MONTHS, compute12MonthOptions(), computeDateShortcuts(), computeQuarterOptions(), countDays() (+4 more)

### Community 90 - "NormalizedMarketplaceOrder"
Cohesion: 0.24
Nodes (5): KuantoKustaOrderAdapter, KuantoKustaOrderAdapterOptions, KuantoKustaRawOrder, MarketplaceOrderAdapter, NormalizedMarketplaceOrder

### Community 91 - "productOverrides.ts"
Cohesion: 0.14
Nodes (26): RawOverrideRow, ChannelOverrideCard(), handleReset(), handleSubmit(), persistOverride(), ChannelOverrideCardProps, DraftState, PUBLISH_OPTIONS (+18 more)

### Community 92 - "next"
Cohesion: 0.18
Nodes (8): next, generateFeedHash32(), GET(), PUT(), putBodySchema, RouteContext, NavTabsProps, config

### Community 93 - "offerHelpers.ts"
Cohesion: 0.26
Nodes (10): addNodeIdentifiers(), buildCategoryHierarchyIndex(), CategoryHierarchyIndex, getProductCategoryLayers(), StoreCategoryNode, ConditionResolution, isProductInCategoryFilter(), MiraklPricingResolution (+2 more)

### Community 94 - "public.stores"
Cohesion: 0.29
Nodes (9): public.stores, trg_stores_updated_at, idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_stores(), public.admin_list_users(), public.platform_admins, public.store_invitations (+1 more)

### Community 95 - "PlatformAttributionTable.tsx"
Cohesion: 0.16
Nodes (18): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps, AttributionVisualCards() (+10 more)

### Community 96 - "TableQueryBuilder"
Cohesion: 0.05
Nodes (48): AuthFormState, signInAction(), signInSchema, signOutAction(), POST(), getAuthCookieOptions(), isHttpsRequest(), hashPassword() (+40 more)

### Community 98 - "lucide-react"
Cohesion: 0.13
Nodes (19): class-variance-authority, lucide-react, dynamic, InvitePage(), InvitePageProps, LoginPage(), LoginPageProps, dynamic (+11 more)

### Community 100 - "connectorTemplate.ts"
Cohesion: 0.28
Nodes (4): pg@^8.23.1, pg, loadDatabaseUrl(), main()

### Community 102 - "OrderSecurityTab.tsx"
Cohesion: 0.16
Nodes (19): LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload, OrderForensicDialog(), OrderForensicDialogProps, TabId, getGatewayLabel() (+11 more)

### Community 105 - "DateRangeCalendar.tsx"
Cohesion: 0.32
Nodes (7): DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES, startOfDay()

## Knowledge Gaps
- **8 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `RFC-4180`, `RFC-4180` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 504 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `next`, `catalogFeeds/feedBuilder.ts`, `idealo/types.ts`, `formatEur`, `catalog.ts`, `ingest/orders/route.ts`, `dependencies`, `fraudRadar.ts`, `package.json`, `react`, `createInsForgeAdminClient`, `marketplaces/page.tsx`, `OrdersTableRow.tsx`, `assertSameOriginMutation`, `getMiraklChannel`, `provision/route.ts`, `postcss.config.mjs`, `requestGuards.ts`, `assertSafeExternalUrl`, `kuantokusta/config/route.ts`, `orderEngine.ts`, `sync-catalog/route.ts`, `MiraklChannelWorkspace.tsx`, `periods.ts`, `SidebarPeriodSelector.tsx`, `MarketplaceOrdersWorkspace.tsx`, `kuantokusta/feedBuilder.ts`, `TableQueryBuilder`, `lucide-react`?**
  _High betweenness centrality (0.122) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `RFC-4180` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.09176470588235294 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `catalogFeeds/feedBuilder.ts`, `cn`, `idealo/types.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `catalog.ts`, `dependencies`, `package.json`, `react`, `marketplaces/page.tsx`, `OrdersTableRow.tsx`, `mirakl/types.ts`, `MiraklChannelWorkspace.tsx`, `SidebarPeriodSelector.tsx`, `SuperAdminConsole.tsx`, `MarketplaceOrdersWorkspace.tsx`, `CatalogSection.tsx`, `kuantokusta/feedBuilder.ts`, `productOverrides.ts`, `next`, `PlatformAttributionTable.tsx`, `OrderSecurityTab.tsx`, `DateRangeCalendar.tsx`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `catalogFeeds/feedBuilder.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07597895967270601 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `catalogFeeds/feedBuilder.ts`, `cn`, `idealo/types.ts`, `OrdersHeatmapSection.tsx`, `formatEur`, `catalog.ts`, `dependencies`, `package.json`, `marketplaces/page.tsx`, `OrdersTableRow.tsx`, `postcss.config.mjs`, `mirakl/types.ts`, `MiraklChannelWorkspace.tsx`, `SidebarPeriodSelector.tsx`, `SuperAdminConsole.tsx`, `MarketplaceOrdersWorkspace.tsx`, `CatalogSection.tsx`, `dateRangeUtils.ts`, `productOverrides.ts`, `PlatformAttributionTable.tsx`, `lucide-react`, `OrderSecurityTab.tsx`, `DateRangeCalendar.tsx`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.11931818181818182 - nodes in this community are weakly interconnected._