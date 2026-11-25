# Graph Report - endtropia-hub  (2026-11-25)

## Corpus Check
- 244 files · ~948,477 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 1433 nodes · 3784 edges · 92 communities (58 shown, 34 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1638e995`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- feedBuilder.ts
- clickTracker.ts
- cn
- SidebarPeriodSelector.tsx
- OrderSecurityTab.tsx
- StoreMembersSection
- cn
- public.upsert_orders_batch
- public.upsert_orders_batch
- formatEur
- dependencies
- 20261118130920_multitenant-core.sql
- ingest/orders/route.ts
- dependencies
- idealo/types.ts
- package.json
- lucide-react
- scripts
- @radix-ui/react-separator
- syncExecutor.ts
- AppSidebar.tsx
- next.config.mjs
- properties
- StoreMembersSection.tsx
- app/page.tsx
- 20261118193320_custom-gateway-commissions.sql
- orderMetrics.ts
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- next
- createInsForgeAdminClient
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- mirakl/types.ts
- public.store_members
- assertSameOriginMutation
- IdealoChannelPanel.tsx
- extends
- plugin-download/route.ts
- NavTabs.tsx
- public.channel_clicks
- next.config.mjs
- csvBuilder.ts
- postcss.config.mjs
- sync-catalog/route.ts
- lucide-react
- properties
- type
- clsx
- getStoreMetricsData.ts
- StoreModulesManager.tsx
- login/page.tsx
- MultichannelPnLSection.tsx
- getStoreMetricsData
- eans
- urlSafety.ts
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
- stores/page.tsx
- merchantId
- merchantName
- packagingUnit
- replica
- size
- sku
- client.ts
- twoManHandlingFee
- feedServer.ts
- StoreIntegrationCard
- tailwindcss
- CatalogSection
- @radix-ui/react-select
- @stylexjs/stylex@^0.19.2

## God Nodes (most connected - your core abstractions)
1. `next` - 70 edges
2. `lucide-react` - 70 edges
3. `react` - 64 edges
4. `createInsForgeAdminClient()` - 62 edges
5. `Button` - 53 edges
6. `Badge()` - 51 edges
7. `formatEur()` - 51 edges
8. `cn()` - 50 edges
9. `createInsForgeServerClient()` - 50 edges
10. `requireStoreRole()` - 45 edges

## Surprising Connections (you probably didn't know these)
- `LoginForm()` --indirect_call--> `signInAction()`  [INFERRED]
  src/components/LoginForm.tsx → src/app/actions/auth.ts
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts
- `GET()` --calls--> `createInsForgeServerClient()`  [EXTRACTED]
  src/app/api/expenses/route.ts → src/lib/insforge/server.ts
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `public.find_order_forensic_candidates()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118163539_security-hardening.sql → migrations/20261118130920_multitenant-core.sql

## Import Cycles
- None detected.

## Communities (92 total, 34 thin omitted)

### Community 0 - "feedBuilder.ts"
Cohesion: 0.21
Nodes (16): buildDirectLinkWithUtms(), buildIdealoXmlFeed(), BuildIdealoXmlResult, escapeXml(), formatCategoryPath(), formatIdealoTitle(), formatShippingCost(), IdealoProductItem (+8 more)

### Community 1 - "clickTracker.ts"
Cohesion: 0.19
Nodes (18): dynamic, extractClientIp(), GET(), RouteContext, aggregateClickAudit(), BLEEDER_MIN_CLICKS, BLEEDER_MIN_COST_EUR, buildClickAuditCsv() (+10 more)

### Community 2 - "cn"
Cohesion: 0.12
Nodes (26): Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, DropdownMenuSubContent, DropdownMenuSubTrigger (+18 more)

### Community 3 - "SidebarPeriodSelector.tsx"
Cohesion: 0.08
Nodes (53): CommissionEditDialog(), CommissionEditDialogProps, DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES (+45 more)

### Community 4 - "OrderSecurityTab.tsx"
Cohesion: 0.08
Nodes (54): GET(), RouteContext, FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, LEAD_OPTIONS, OrderCommercialTab() (+46 more)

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
Cohesion: 0.06
Nodes (63): AdvancedInsightsSection(), AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta() (+55 more)

### Community 10 - "dependencies"
Cohesion: 0.10
Nodes (25): CatalogFilterBar(), CatalogFilterBarProps, CatalogMobileCard(), CatalogMobileCardProps, CatalogSectionProps, CatalogTable(), CatalogTableProps, CatalogTableRow() (+17 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.10
Nodes (25): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+17 more)

### Community 12 - "ingest/orders/route.ts"
Cohesion: 0.19
Nodes (17): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), boundedString(), buildOrderUpsertRow(), cleanSpanishPhone(), emptyToNull() (+9 more)

### Community 13 - "dependencies"
Cohesion: 0.07
Nodes (29): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-dropdown-menu@^2.2.1 (+21 more)

### Community 14 - "idealo/types.ts"
Cohesion: 0.15
Nodes (15): CONDITION_GRADES, CONDITION_TYPES, IdealoConditionMapperCardProps, BuildIdealoXmlParams, IdealoClickRow, IdealoConditionGrade, idealoConditionGradeSchema, IdealoConditionRule (+7 more)

### Community 15 - "package.json"
Cohesion: 0.12
Nodes (22): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/react@^19.1.0 (+14 more)

### Community 16 - "lucide-react"
Cohesion: 0.14
Nodes (20): lucide-react, react, AcceptInviteForm(), AcceptInviteFormProps, ExpenseForm(), PRESET_CHANNELS, initialState, LoginForm() (+12 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.12
Nodes (20): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+12 more)

### Community 19 - "syncExecutor.ts"
Cohesion: 0.21
Nodes (11): GET(), handleSyncCron(), POST(), safeEqual(), verifyCronSecret(), MiraklMmpClient, executeMiraklChannelSync(), fetchAllStoreProducts() (+3 more)

### Community 20 - "AppSidebar.tsx"
Cohesion: 0.18
Nodes (16): AppShellProps, AppSidebar(), AppSidebarProps, buildNavGroups(), NavGroup, NavItem, StoreSwitcher(), StoreSwitcherProps (+8 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "StoreMembersSection.tsx"
Cohesion: 0.16
Nodes (12): ClaimedInvite, MemberWithEmail, AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow, AdminUserRow, MemberItem, PendingInvite (+4 more)

### Community 24 - "app/page.tsx"
Cohesion: 0.24
Nodes (13): AdminPage(), CatalogPage(), CatalogPageProps, MarketplacesPage(), MarketplacesPageProps, OperationsPage(), OperationsPageProps, HomePage() (+5 more)

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.24
Nodes (8): public.get_store_members_with_email(), public.resolve_user_id_by_email(), idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_users(), public.platform_admins, public.store_invitations, trg_store_invitations_immutable_store_id

### Community 26 - "orderMetrics.ts"
Cohesion: 0.08
Nodes (46): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps (+38 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "next"
Cohesion: 0.10
Nodes (39): next, GET(), RouteContext, commissionItemSchema, GET(), PUT(), RouteContext, updateCommissionsSchema (+31 more)

### Community 30 - "createInsForgeAdminClient"
Cohesion: 0.10
Nodes (35): GET(), DELETE(), POST(), provisionSchema, GET(), PATCH(), RouteContext, toggleModuleSchema (+27 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 33 - "mirakl/types.ts"
Cohesion: 0.16
Nodes (14): calculateOfferPrice(), CalculatePriceParams, CategoryMarginRule, categoryMarginRuleSchema, MarketplaceConfigInput, miraklEnvironmentSchema, MiraklOfferItem, PriceStrategy (+6 more)

### Community 34 - "public.store_members"
Cohesion: 0.16
Nodes (11): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, public.admin_list_stores() (+3 more)

### Community 35 - "assertSameOriginMutation"
Cohesion: 0.12
Nodes (23): zod, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), crmUpdateSchema, PATCH() (+15 more)

### Community 36 - "IdealoChannelPanel.tsx"
Cohesion: 0.22
Nodes (12): fmtEur(), IdealoAuditTables(), IdealoAuditTablesProps, IdealoChannelPanel(), IdealoChannelPanelProps, IdealoClickAuditCard(), IdealoClickAuditCardProps, PERIOD_NAMES (+4 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "plugin-download/route.ts"
Cohesion: 0.27
Nodes (6): GET(), RouteContext, getWooConnectorTemplate(), buildConfiguredWooPlugin(), escapePhpSingleQuoted(), WooPluginConfig

### Community 40 - "public.channel_clicks"
Cohesion: 0.17
Nodes (7): idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "csvBuilder.ts"
Cohesion: 0.17
Nodes (21): SyncStatusCardProps, addNodeIdentifiers(), CategoryHierarchyIndex, getProductCategoryLayers(), StoreCategoryNode, BuildMiraklCsvParams, BuildMiraklCsvResult, buildMiraklOfferCsv() (+13 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.14
Nodes (19): extractSecret(), POST(), safeEqual(), PATCH(), RouteContext, updateProductSchema, POST(), RouteContext (+11 more)

### Community 48 - "lucide-react"
Cohesion: 0.15
Nodes (20): CategoryCommissionsCard(), CategoryFilterCard(), ConditionMapperCard(), MarketplaceSection(), PcComponentesConfigCard(), PricingMarginCard(), SyncStatusCard(), CategoryCommissionsCardProps (+12 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 52 - "getStoreMetricsData.ts"
Cohesion: 0.18
Nodes (16): GET(), ordersQuerySchema, EMPTY_SUMMARY, GET(), RouteContext, DEFAULT_PERIOD, filterExpensesByPeriod(), filterOrdersByPeriod() (+8 more)

### Community 53 - "StoreModulesManager.tsx"
Cohesion: 0.20
Nodes (7): CATEGORY_TITLES, StoreModulesManager(), StoreOption, UiModule, MODULE_REGISTRY, ModuleCategory, ModuleDefinition

### Community 54 - "login/page.tsx"
Cohesion: 0.22
Nodes (12): @insforge/sdk@1.5.2, @insforge/sdk, AuthFormState, signInAction(), signInSchema, signOutAction(), POST(), getAuthCookieOptions() (+4 more)

### Community 55 - "MultichannelPnLSection.tsx"
Cohesion: 0.24
Nodes (7): ExpenseDialog(), ExpenseDialogProps, ExpenseFormProps, MultichannelPnLSection(), MultichannelPnLSectionProps, MultichannelPnLSummary, ChannelExpense

### Community 56 - "getStoreMetricsData"
Cohesion: 0.22
Nodes (13): GrowthPill(), KpiSummaryCards(), KpiSummaryCardsProps, computePeriodComparison(), formatDayOfWeek(), getHeatmapIntensity(), normalizeCities(), normalizeDevices() (+5 more)

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "urlSafety.ts"
Cohesion: 0.18
Nodes (12): PATCH(), POST(), RouteContext, syncBodySchema, POST(), RouteContext, assertSafeExternalUrl(), BLOCKED_HOST_SUFFIXES (+4 more)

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

### Community 76 - "stores/page.tsx"
Cohesion: 0.20
Nodes (10): StoresPage(), StoresPageProps, StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions(), SyncOrdersButton(), WebhookHealthBadge() (+2 more)

### Community 83 - "client.ts"
Cohesion: 0.47
Nodes (5): MiraklClientOptions, MiraklImportStatusResponse, MiraklUploadResponse, MiraklEnvironment, MiraklChannelKey

### Community 86 - "feedServer.ts"
Cohesion: 0.21
Nodes (12): dynamic, GET(), RouteContext, dynamic, GET(), parseIdealoFeedFilename(), IdealoChannelOverride, fetchStoreProducts() (+4 more)

### Community 88 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

## Knowledge Gaps
- **7 isolated node(s):** `RFC-4180`, `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `Endtropia Hub Scope and Permanent Exclusions` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 402 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **34 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `clickTracker.ts`, `SidebarPeriodSelector.tsx`, `OrderSecurityTab.tsx`, `formatEur`, `dependencies`, `ingest/orders/route.ts`, `dependencies`, `package.json`, `lucide-react`, `syncExecutor.ts`, `AppSidebar.tsx`, `app/page.tsx`, `createInsForgeAdminClient`, `postcss.config.mjs`, `assertSameOriginMutation`, `IdealoChannelPanel.tsx`, `plugin-download/route.ts`, `NavTabs.tsx`, `sync-catalog/route.ts`, `getStoreMetricsData.ts`, `login/page.tsx`, `MultichannelPnLSection.tsx`, `urlSafety.ts`, `stores/page.tsx`, `feedServer.ts`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `next/core-web-vitals`, `next/typescript` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.11931818181818182 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `cn`, `SidebarPeriodSelector.tsx`, `OrderSecurityTab.tsx`, `formatEur`, `dependencies`, `dependencies`, `idealo/types.ts`, `package.json`, `AppSidebar.tsx`, `StoreMembersSection.tsx`, `app/page.tsx`, `orderMetrics.ts`, `createInsForgeAdminClient`, `IdealoChannelPanel.tsx`, `NavTabs.tsx`, `lucide-react`, `StoreModulesManager.tsx`, `MultichannelPnLSection.tsx`, `getStoreMetricsData`, `stores/page.tsx`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `SidebarPeriodSelector.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07878787878787878 - nodes in this community are weakly interconnected._
- **Why does `react` connect `lucide-react` to `cn`, `SidebarPeriodSelector.tsx`, `OrderSecurityTab.tsx`, `IdealoChannelPanel.tsx`, `formatEur`, `dependencies`, `dependencies`, `package.json`, `lucide-react`, `AppSidebar.tsx`, `StoreModulesManager.tsx`, `StoreMembersSection.tsx`, `MultichannelPnLSection.tsx`, `app/page.tsx`, `orderMetrics.ts`, `postcss.config.mjs`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `OrderSecurityTab.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08048289738430583 - nodes in this community are weakly interconnected._