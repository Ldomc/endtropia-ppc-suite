# Graph Report - endtropia-hub  (2026-11-26)

## Corpus Check
- 269 files · ~966,708 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 1570 nodes · 4306 edges · 91 communities (64 shown, 27 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `32b2ebfa`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- idealo/types.ts
- CatalogSection.tsx
- cn
- SidebarPeriodSelector.tsx
- OrderSecurityTab.tsx
- AppSidebar.tsx
- cn
- public.upsert_orders_batch
- public.upsert_orders_batch
- OrdersHeatmapSection.tsx
- dependencies
- 20261118130920_multitenant-core.sql
- ingest/orders/route.ts
- dependencies
- select.tsx
- package.json
- react
- scripts
- @radix-ui/react-separator
- [channel]/config/route.ts
- StoreSwitcher.tsx
- next.config.mjs
- properties
- stores/page.tsx
- app/page.tsx
- 20261118193320_custom-gateway-commissions.sql
- orderMetrics.ts
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- next
- createInsForgeAdminClient
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- offerHelpers.ts
- public.store_members
- assertSameOriginMutation
- client.ts
- extends
- plugin-download/route.ts
- StoreCategoryNode
- public.channel_clicks
- next.config.mjs
- csvBuilder.ts
- postcss.config.mjs
- sync-catalog/route.ts
- lucide-react
- properties
- type
- domain.ts
- StoreModulesManager.tsx
- Button
- eans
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
- formatEur
- merchantId
- merchantName
- packagingUnit
- replica
- size
- sku
- twoManHandlingFee
- mirakl/types.ts
- ProductDetailDialog.tsx
- attributionExecutive.ts
- SidebarPeriodSelector
- login/page.tsx
- DateRangeCalendar.tsx
- kuantokusta/feedBuilder.ts
- OrderRecord
- kuantokusta/feedServer.ts
- MultichannelPnLSection.tsx

## God Nodes (most connected - your core abstractions)
1. `lucide-react` - 81 edges
2. `next` - 77 edges
3. `react` - 73 edges
4. `createInsForgeAdminClient()` - 67 edges
5. `createInsForgeServerClient()` - 57 edges
6. `Badge()` - 53 edges
7. `Button` - 53 edges
8. `formatEur()` - 51 edges
9. `requireStoreRole()` - 50 edges
10. `cn()` - 50 edges

## Surprising Connections (you probably didn't know these)
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `public.find_order_forensic_candidates()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118163539_security-hardening.sql → migrations/20261118130920_multitenant-core.sql
- `POST()` --indirect_call--> `sanitizeCatalogItem()`  [INFERRED]
  src/app/api/stores/[id]/sync-catalog/route.ts → src/lib/catalog/productMappers.ts
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts
- `PeriodDialogSidebarProps` --references--> `PeriodKey`  [EXTRACTED]
  src/components/PeriodDialogSidebar.tsx → src/types/domain.ts

## Import Cycles
- None detected.

## Communities (91 total, 27 thin omitted)

### Community 0 - "idealo/types.ts"
Cohesion: 0.05
Nodes (67): dynamic, GET(), RouteContext, dynamic, GET(), dynamic, extractClientIp(), GET() (+59 more)

### Community 1 - "CatalogSection.tsx"
Cohesion: 0.15
Nodes (7): CatalogFilterBar(), CatalogFilterBarProps, CatalogMobileCard(), CatalogSection(), CatalogSectionProps, CatalogTable(), CatalogTableRow()

### Community 2 - "cn"
Cohesion: 0.13
Nodes (22): clsx@^2.1.1, clsx, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle (+14 more)

### Community 3 - "SidebarPeriodSelector.tsx"
Cohesion: 0.21
Nodes (13): isSameDay(), PeriodDialogSidebar(), PeriodDialogSidebarProps, CAPITAL_SPANISH_MONTHS, compute12MonthOptions(), computeDateShortcuts(), computeQuarterOptions(), countDays() (+5 more)

### Community 4 - "OrderSecurityTab.tsx"
Cohesion: 0.13
Nodes (34): GET(), RouteContext, LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload, OrderForensicDialogProps, TabId (+26 more)

### Community 5 - "AppSidebar.tsx"
Cohesion: 0.33
Nodes (9): AppShellProps, AppSidebar(), AppSidebarProps, buildNavGroups(), NavGroup, NavItem, SessionContext, AuthUserSummary (+1 more)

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
Cohesion: 0.11
Nodes (35): AdvancedInsightsSection(), InsightTab, CityDistributionSection(), DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta(), OrdersDailyCalendar(), OrdersDailyCalendarProps (+27 more)

### Community 10 - "dependencies"
Cohesion: 0.16
Nodes (19): CatalogMobileCardProps, CatalogTableProps, ProductDetailDialog(), ProductDetailDialogProps, AttributesTab(), DescriptionTab(), GeneralTab(), GeneralTabProps (+11 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.10
Nodes (25): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+17 more)

### Community 12 - "ingest/orders/route.ts"
Cohesion: 0.19
Nodes (17): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), boundedString(), buildOrderUpsertRow(), cleanSpanishPhone(), emptyToNull() (+9 more)

### Community 13 - "dependencies"
Cohesion: 0.08
Nodes (35): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, @insforge/sdk@1.5.2, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1 (+27 more)

### Community 14 - "select.tsx"
Cohesion: 0.32
Nodes (7): @radix-ui/react-select@^2.4.1, @radix-ui/react-select, SelectContent, SelectItem, SelectScrollDownButton, SelectScrollUpButton, SelectTrigger

### Community 15 - "package.json"
Cohesion: 0.09
Nodes (22): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, tailwindcss@3.4.17, @types/node@^22.15.0 (+14 more)

### Community 16 - "react"
Cohesion: 0.13
Nodes (18): ClaimedInvite, MemberWithEmail, dynamic, SignupPage(), AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow, AdminUserRow (+10 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.13
Nodes (19): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+11 more)

### Community 19 - "[channel]/config/route.ts"
Cohesion: 0.11
Nodes (23): GET(), handleSyncCron(), POST(), safeEqual(), verifyCronSecret(), GET(), PUT(), RouteContext (+15 more)

### Community 20 - "StoreSwitcher.tsx"
Cohesion: 0.30
Nodes (8): StoreSwitcher(), StoreSwitcherProps, ThemeToggle(), DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuSubContent

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "stores/page.tsx"
Cohesion: 0.13
Nodes (12): StoresPage(), StoresPageProps, StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions(), StoreMembersSection(), SyncOrdersButton() (+4 more)

### Community 24 - "app/page.tsx"
Cohesion: 0.16
Nodes (17): AdminPage(), CatalogPage(), CatalogPageProps, MarketplacesPage(), OperationsPage(), OperationsPageProps, HomePage(), HomePageProps (+9 more)

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.24
Nodes (8): public.get_store_members_with_email(), public.resolve_user_id_by_email(), idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_users(), public.platform_admins, public.store_invitations, trg_store_invitations_immutable_store_id

### Community 26 - "orderMetrics.ts"
Cohesion: 0.15
Nodes (25): ChannelBillingModel, CommissionRule, DEFAULT_GATEWAY_COMMISSIONS, DEFAULT_MARKETPLACE_CHANNELS, estimateGatewayFee(), FAILED_ORDER_STATUSES, MarketplaceChannelConfig, normalizeChannelSlug() (+17 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "next"
Cohesion: 0.08
Nodes (38): DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), GET(), RouteContext, commissionItemSchema (+30 more)

### Community 30 - "createInsForgeAdminClient"
Cohesion: 0.13
Nodes (32): next, GET(), DELETE(), POST(), provisionSchema, GET(), PATCH(), RouteContext (+24 more)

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
Cohesion: 0.09
Nodes (35): zod, crmUpdateSchema, PATCH(), RouteContext, GET(), maskSecret(), PATCH(), RouteContext (+27 more)

### Community 36 - "client.ts"
Cohesion: 0.47
Nodes (5): MiraklClientOptions, MiraklImportStatusResponse, MiraklUploadResponse, MiraklEnvironment, MiraklChannelKey

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "plugin-download/route.ts"
Cohesion: 0.27
Nodes (6): GET(), RouteContext, getWooConnectorTemplate(), buildConfiguredWooPlugin(), escapePhpSingleQuoted(), WooPluginConfig

### Community 39 - "StoreCategoryNode"
Cohesion: 0.40
Nodes (5): BuildKuantoKustaXmlParams, KuantoKustaConfigInput, StoreCategoryNode, BuildMiraklCsvParams, MiraklCsvProfile

### Community 40 - "public.channel_clicks"
Cohesion: 0.15
Nodes (8): public.upsert_products_batch(), idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "csvBuilder.ts"
Cohesion: 0.18
Nodes (18): BuildMiraklCsvResult, buildMiraklOfferCsv(), ChannelOverrideItem, ProductCatalogItem, ProductCsvError, RFC-4180, escapeCsvField(), resolveConditionStateCode() (+10 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.18
Nodes (13): extractSecret(), POST(), safeEqual(), computeProductContentHash(), HashableProductData, RawWooCatalogItem, sanitizeCatalogItem(), SanitizedProductPayload (+5 more)

### Community 48 - "lucide-react"
Cohesion: 0.05
Nodes (92): lucide-react, react, ConfigRow, MarketplacesPageProps, ModuleRow, CategoryCommissionsCard(), CategoryFilterCard(), ChannelRequestDialog() (+84 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 52 - "domain.ts"
Cohesion: 0.12
Nodes (26): GET(), ordersQuerySchema, CityDistributionSectionProps, KpiSummaryCardsProps, computePeriodComparison(), formatDayOfWeek(), getHeatmapIntensity(), normalizeCities() (+18 more)

### Community 53 - "StoreModulesManager.tsx"
Cohesion: 0.28
Nodes (6): CATEGORY_TITLES, StoreOption, UiModule, MODULE_REGISTRY, ModuleCategory, ModuleDefinition

### Community 55 - "Button"
Cohesion: 0.12
Nodes (16): AcceptInviteForm(), AcceptInviteFormProps, ExpenseDialog(), ExpenseForm(), ExpenseFormProps, PRESET_CHANNELS, NewStoreDialog(), handleSubmit() (+8 more)

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 62 - "eanWaterfall.ts"
Cohesion: 0.26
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

### Community 76 - "formatEur"
Cohesion: 0.13
Nodes (24): GatewayBentoOverview(), GatewayBentoOverviewProps, GatewayKpiHeader(), GatewayKpiHeaderProps, GatewayAnalyticsSection(), GatewayAnalyticsSectionProps, GatewayCardGrid(), GatewayCardGridProps (+16 more)

### Community 86 - "mirakl/types.ts"
Cohesion: 0.14
Nodes (17): KuantoKustaConditionMapperCardProps, KK_CONDITION_PRESETS, KK_REFERENCE_RATES, KuantoKustaConditionRule, kuantoKustaConditionRuleSchema, KuantoKustaExtraSettings, kuantoKustaExtraSettingsSchema, KuantoKustaTariffPlan (+9 more)

### Community 90 - "ProductDetailDialog.tsx"
Cohesion: 0.19
Nodes (16): CommissionEditDialog(), CommissionEditDialogProps, PRIMARY_PRESETS, SidebarPeriodSelectorProps, PRIMARY_PRESETS, StoreGatewayCommissionsCardProps, DialogContent, DialogDescription (+8 more)

### Community 95 - "attributionExecutive.ts"
Cohesion: 0.13
Nodes (25): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps (+17 more)

### Community 96 - "SidebarPeriodSelector"
Cohesion: 0.26
Nodes (13): SidebarPeriodSelector(), applyPresetKey(), applySelection(), buildHref(), getTargetPath(), openDialog(), PeriodFilterBar(), applyPresetKey() (+5 more)

### Community 98 - "login/page.tsx"
Cohesion: 0.17
Nodes (16): @insforge/sdk, AuthFormState, signInAction(), signInSchema, signOutAction(), POST(), LoginPage(), LoginPageProps (+8 more)

### Community 102 - "DateRangeCalendar.tsx"
Cohesion: 0.32
Nodes (7): DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES, startOfDay()

### Community 105 - "kuantokusta/feedBuilder.ts"
Cohesion: 0.20
Nodes (17): buildKuantoKustaXmlFeed(), BuildKuantoKustaXmlResult, buildLinkWithUtms(), computeOfferPrices(), CONDITION_CATEGORY_WORDS, escapeXml(), extractCategoryPairs(), formatKuantoKustaFamily() (+9 more)

### Community 106 - "OrderRecord"
Cohesion: 0.17
Nodes (18): FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, OrderForensicDialog(), OrdersTableRow(), OrdersTableRowProps, OrdersTableSection() (+10 more)

### Community 107 - "kuantokusta/feedServer.ts"
Cohesion: 0.21
Nodes (11): dynamic, GET(), RouteContext, KuantoKustaChannelOverride, KuantoKustaProductItem, fetchStoreProducts(), safeTokenEqual(), serveKuantoKustaXmlFeed() (+3 more)

### Community 110 - "MultichannelPnLSection.tsx"
Cohesion: 0.36
Nodes (7): AdvancedInsightsSectionProps, ExpenseDialogProps, MultichannelPnLSectionProps, MultichannelPnLSummary, StoreDashboardData, AdvancedInsightsData, ChannelExpense

## Knowledge Gaps
- **8 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `RFC-4180`, `RFC-4180` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 418 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `createInsForgeAdminClient` to `idealo/types.ts`, `OrderSecurityTab.tsx`, `AppSidebar.tsx`, `dependencies`, `ingest/orders/route.ts`, `dependencies`, `react`, `[channel]/config/route.ts`, `StoreSwitcher.tsx`, `stores/page.tsx`, `app/page.tsx`, `next`, `postcss.config.mjs`, `assertSameOriginMutation`, `plugin-download/route.ts`, `sync-catalog/route.ts`, `lucide-react`, `domain.ts`, `Button`, `formatEur`, `ProductDetailDialog.tsx`, `login/page.tsx`, `OrderRecord`, `kuantokusta/feedServer.ts`, `MultichannelPnLSection.tsx`?**
  _High betweenness centrality (0.128) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `RFC-4180` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `idealo/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.050949367088607596 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `idealo/types.ts`, `CatalogSection.tsx`, `OrderSecurityTab.tsx`, `AppSidebar.tsx`, `OrdersHeatmapSection.tsx`, `dependencies`, `dependencies`, `select.tsx`, `react`, `StoreSwitcher.tsx`, `stores/page.tsx`, `createInsForgeAdminClient`, `offerHelpers.ts`, `domain.ts`, `StoreModulesManager.tsx`, `Button`, `formatEur`, `mirakl/types.ts`, `ProductDetailDialog.tsx`, `attributionExecutive.ts`, `login/page.tsx`, `DateRangeCalendar.tsx`, `OrderRecord`, `MultichannelPnLSection.tsx`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.13227513227513227 - nodes in this community are weakly interconnected._
- **Why does `react` connect `lucide-react` to `idealo/types.ts`, `CatalogSection.tsx`, `cn`, `SidebarPeriodSelector.tsx`, `OrderSecurityTab.tsx`, `AppSidebar.tsx`, `OrdersHeatmapSection.tsx`, `dependencies`, `dependencies`, `select.tsx`, `react`, `StoreSwitcher.tsx`, `stores/page.tsx`, `app/page.tsx`, `postcss.config.mjs`, `offerHelpers.ts`, `StoreModulesManager.tsx`, `Button`, `formatEur`, `ProductDetailDialog.tsx`, `attributionExecutive.ts`, `login/page.tsx`, `DateRangeCalendar.tsx`, `OrderRecord`, `MultichannelPnLSection.tsx`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `OrderSecurityTab.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12684989429175475 - nodes in this community are weakly interconnected._