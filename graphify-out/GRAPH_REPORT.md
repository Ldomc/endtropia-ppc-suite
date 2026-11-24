# Graph Report - endtropia-hub  (2026-11-24)

## Corpus Check
- 225 files · ~936,261 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 1318 nodes · 3462 edges · 84 communities (55 shown, 29 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b8053581`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- CatalogSection.tsx
- SidebarPeriodSelector
- cn
- SidebarPeriodSelector.tsx
- fraudRadar.ts
- stores/page.tsx
- cn
- public.upsert_orders_batch
- public.upsert_orders_batch
- formatEur
- dependencies
- 20261118130920_multitenant-core.sql
- ingest/orders/route.ts
- dependencies
- PlatformAttributionTable.tsx
- package.json
- react
- scripts
- @radix-ui/react-separator
- syncExecutor.ts
- dateRangeUtils.ts
- next.config.mjs
- properties
- StoreMembersSection.tsx
- app/page.tsx
- 20261118193320_custom-gateway-commissions.sql
- getStoreMetricsData.ts
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- next
- createInsForgeAdminClient
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- mirakl/types.ts
- public.store_members
- select.tsx
- NavTabs.tsx
- extends
- plugin-download/route.ts
- StoreModulesManager.tsx
- public.get_store_advanced_insights
- next.config.mjs
- csvBuilder.ts
- postcss.config.mjs
- sync-catalog/route.ts
- lucide-react
- properties
- type
- DateRangeCalendar.tsx
- StoreSwitcher.tsx
- client.ts
- login/page.tsx
- PeriodKey
- assertSameOriginMutation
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
- merchantId
- merchantName
- packagingUnit
- replica
- size
- sku
- twoManHandlingFee

## God Nodes (most connected - your core abstractions)
1. `lucide-react` - 66 edges
2. `react` - 62 edges
3. `next` - 61 edges
4. `createInsForgeAdminClient()` - 55 edges
5. `Button` - 53 edges
6. `formatEur()` - 51 edges
7. `cn()` - 50 edges
8. `Badge()` - 43 edges
9. `createInsForgeServerClient()` - 43 edges
10. `requireStoreRole()` - 38 edges

## Surprising Connections (you probably didn't know these)
- `ExpenseFormProps` --references--> `ChannelExpense`  [EXTRACTED]
  src/components/expenses/ExpenseForm.tsx → src/types/domain.ts
- `AttributionDetailedTableProps` --references--> `EnrichedAttributionRow`  [EXTRACTED]
  src/components/attribution/AttributionDetailedTable.tsx → src/lib/metrics/orderMetricsTypes.ts
- `AttributionVisualCardsProps` --references--> `EnrichedAttributionRow`  [EXTRACTED]
  src/components/attribution/AttributionVisualCards.tsx → src/lib/metrics/orderMetricsTypes.ts
- `StoreSwitcherProps` --references--> `StoreAccess`  [EXTRACTED]
  src/components/StoreSwitcher.tsx → src/types/domain.ts
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts

## Import Cycles
- None detected.

## Communities (84 total, 29 thin omitted)

### Community 0 - "CatalogSection.tsx"
Cohesion: 0.15
Nodes (7): CatalogFilterBar(), CatalogFilterBarProps, CatalogMobileCard(), CatalogSection(), CatalogSectionProps, CatalogTable(), CatalogTableRow()

### Community 1 - "SidebarPeriodSelector"
Cohesion: 0.26
Nodes (13): SidebarPeriodSelector(), applyPresetKey(), applySelection(), buildHref(), getTargetPath(), openDialog(), PeriodFilterBar(), applyPresetKey() (+5 more)

### Community 2 - "cn"
Cohesion: 0.14
Nodes (21): clsx@^2.1.1, clsx, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle (+13 more)

### Community 3 - "SidebarPeriodSelector.tsx"
Cohesion: 0.23
Nodes (14): CommissionEditDialog(), CommissionEditDialogProps, PRIMARY_PRESETS, SidebarPeriodSelectorProps, PRIMARY_PRESETS, StoreGatewayCommissionsCardProps, DialogContent, DialogDescription (+6 more)

### Community 4 - "fraudRadar.ts"
Cohesion: 0.08
Nodes (53): GET(), RouteContext, FraudAndOrdersWorkspace(), FraudRadarSection(), FraudRadarSectionProps, LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps (+45 more)

### Community 5 - "stores/page.tsx"
Cohesion: 0.12
Nodes (10): StoresPage(), StoresPageProps, StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions(), StoreIntegrationCard(), StoreMembersSection() (+2 more)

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
Nodes (62): AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps, AttributionVisualCards(), AttributionVisualCardsProps, RoleBadge(), GatewayBentoOverview() (+54 more)

### Community 10 - "dependencies"
Cohesion: 0.16
Nodes (19): CatalogMobileCardProps, CatalogTableProps, ProductDetailDialog(), ProductDetailDialogProps, AttributesTab(), DescriptionTab(), GeneralTab(), GeneralTabProps (+11 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.11
Nodes (24): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+16 more)

### Community 12 - "ingest/orders/route.ts"
Cohesion: 0.17
Nodes (20): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), POST(), RouteContext, syncBodySchema, boundedString() (+12 more)

### Community 13 - "dependencies"
Cohesion: 0.07
Nodes (30): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, @insforge/sdk@1.5.2, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1 (+22 more)

### Community 14 - "PlatformAttributionTable.tsx"
Cohesion: 0.22
Nodes (12): HomePage(), HomePageProps, AdvancedInsightsSection(), InsightTab, AttributionCrossFlowMatrix(), AttributionExecutiveCallout(), AttributionExecutiveCalloutProps, CityDistributionSection() (+4 more)

### Community 15 - "package.json"
Cohesion: 0.10
Nodes (25): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, tailwindcss@3.4.17, @types/node@^22.15.0 (+17 more)

### Community 16 - "react"
Cohesion: 0.11
Nodes (18): react, AcceptInviteForm(), AcceptInviteFormProps, ExpenseDialog(), ExpenseForm(), ExpenseFormProps, PRESET_CHANNELS, NewStoreDialog() (+10 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.12
Nodes (20): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+12 more)

### Community 19 - "syncExecutor.ts"
Cohesion: 0.21
Nodes (11): GET(), handleSyncCron(), POST(), safeEqual(), verifyCronSecret(), MiraklMmpClient, executeMiraklChannelSync(), fetchAllStoreProducts() (+3 more)

### Community 20 - "dateRangeUtils.ts"
Cohesion: 0.23
Nodes (12): isSameDay(), PeriodDialogSidebar(), CAPITAL_SPANISH_MONTHS, compute12MonthOptions(), computeDateShortcuts(), computeQuarterOptions(), countDays(), formatRangeText() (+4 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "StoreMembersSection.tsx"
Cohesion: 0.17
Nodes (16): ClaimedInvite, MemberWithEmail, dynamic, SignupPage(), AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow, AdminUserRow (+8 more)

### Community 24 - "app/page.tsx"
Cohesion: 0.15
Nodes (23): AdminPage(), CatalogPage(), CatalogPageProps, MarketplacesPage(), MarketplacesPageProps, OperationsPage(), OperationsPageProps, AppShell() (+15 more)

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.24
Nodes (8): public.get_store_members_with_email(), public.resolve_user_id_by_email(), idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_users(), public.platform_admins, public.store_invitations, trg_store_invitations_immutable_store_id

### Community 26 - "getStoreMetricsData.ts"
Cohesion: 0.06
Nodes (70): GET(), ordersQuerySchema, AdvancedInsightsSectionProps, AttributionCrossFlowMatrixProps, CityDistributionSectionProps, DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta() (+62 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "next"
Cohesion: 0.09
Nodes (38): RFC-4180, next, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), GET() (+30 more)

### Community 30 - "createInsForgeAdminClient"
Cohesion: 0.16
Nodes (20): acceptSchema, POST(), ROLE_RANK, DELETE(), GET(), inviteMemberSchema, PATCH(), patchMemberSchema (+12 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 33 - "mirakl/types.ts"
Cohesion: 0.20
Nodes (12): CalculatePriceParams, CategoryMarginRule, categoryMarginRuleSchema, MarketplaceConfigInput, miraklEnvironmentSchema, MiraklOfferItem, PriceStrategy, priceStrategySchema (+4 more)

### Community 34 - "public.store_members"
Cohesion: 0.16
Nodes (11): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, public.admin_list_stores() (+3 more)

### Community 35 - "select.tsx"
Cohesion: 0.32
Nodes (7): @radix-ui/react-select@^2.4.1, @radix-ui/react-select, SelectContent, SelectItem, SelectScrollDownButton, SelectScrollUpButton, SelectTrigger

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "plugin-download/route.ts"
Cohesion: 0.27
Nodes (6): GET(), RouteContext, getWooConnectorTemplate(), buildConfiguredWooPlugin(), escapePhpSingleQuoted(), WooPluginConfig

### Community 39 - "StoreModulesManager.tsx"
Cohesion: 0.20
Nodes (7): CATEGORY_TITLES, StoreModulesManager(), StoreOption, UiModule, MODULE_REGISTRY, ModuleCategory, ModuleDefinition

### Community 42 - "csvBuilder.ts"
Cohesion: 0.15
Nodes (24): SyncStatusCardProps, addNodeIdentifiers(), buildCategoryHierarchyIndex(), CategoryHierarchyIndex, getProductCategoryLayers(), StoreCategoryNode, BuildMiraklCsvParams, BuildMiraklCsvResult (+16 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.16
Nodes (13): extractSecret(), POST(), safeEqual(), computeProductContentHash(), HashableProductData, RawWooCatalogItem, sanitizeCatalogItem(), SanitizedProductPayload (+5 more)

### Community 48 - "lucide-react"
Cohesion: 0.17
Nodes (18): lucide-react, CategoryCommissionsCard(), CategoryFilterCard(), ConditionMapperCard(), MarketplaceSection(), PcComponentesConfigCard(), PricingMarginCard(), SyncStatusCard() (+10 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "DateRangeCalendar.tsx"
Cohesion: 0.32
Nodes (7): DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES, startOfDay()

### Community 52 - "StoreSwitcher.tsx"
Cohesion: 0.23
Nodes (10): @radix-ui/react-dropdown-menu@^2.2.1, @radix-ui/react-dropdown-menu, StoreSwitcher(), StoreSwitcherProps, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator (+2 more)

### Community 53 - "client.ts"
Cohesion: 0.47
Nodes (5): MiraklClientOptions, MiraklImportStatusResponse, MiraklUploadResponse, MiraklEnvironment, MiraklChannelKey

### Community 54 - "login/page.tsx"
Cohesion: 0.17
Nodes (16): @insforge/sdk, AuthFormState, signInAction(), signInSchema, signOutAction(), POST(), LoginPage(), LoginPageProps (+8 more)

### Community 55 - "PeriodKey"
Cohesion: 0.25
Nodes (8): FraudAndOrdersWorkspaceProps, PeriodDialogSidebarProps, PeriodFilterBarProps, DateShortcutOption, loadPeriodPreference(), PERIOD_STORAGE_KEY, StoredPeriodConfig, PeriodKey

### Community 56 - "assertSameOriginMutation"
Cohesion: 0.13
Nodes (27): zod, GET(), DELETE(), POST(), provisionSchema, GET(), PATCH(), RouteContext (+19 more)

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "urlSafety.ts"
Cohesion: 0.15
Nodes (15): PATCH(), PATCH(), RouteContext, updateProductSchema, POST(), RouteContext, syncCatalogBodySchema, POST() (+7 more)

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

## Knowledge Gaps
- **7 isolated node(s):** `RFC-4180`, `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `Endtropia Hub Scope and Permanent Exclusions` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 372 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `SidebarPeriodSelector.tsx`, `fraudRadar.ts`, `stores/page.tsx`, `formatEur`, `dependencies`, `ingest/orders/route.ts`, `dependencies`, `PlatformAttributionTable.tsx`, `package.json`, `react`, `syncExecutor.ts`, `StoreMembersSection.tsx`, `app/page.tsx`, `getStoreMetricsData.ts`, `createInsForgeAdminClient`, `postcss.config.mjs`, `NavTabs.tsx`, `plugin-download/route.ts`, `sync-catalog/route.ts`, `StoreSwitcher.tsx`, `login/page.tsx`, `assertSameOriginMutation`, `urlSafety.ts`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `next/core-web-vitals`, `next/typescript` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.1396011396011396 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `CatalogSection.tsx`, `SidebarPeriodSelector.tsx`, `fraudRadar.ts`, `stores/page.tsx`, `formatEur`, `dependencies`, `dependencies`, `PlatformAttributionTable.tsx`, `package.json`, `react`, `StoreMembersSection.tsx`, `app/page.tsx`, `getStoreMetricsData.ts`, `createInsForgeAdminClient`, `select.tsx`, `NavTabs.tsx`, `StoreModulesManager.tsx`, `DateRangeCalendar.tsx`, `StoreSwitcher.tsx`, `login/page.tsx`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `fraudRadar.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08157349896480331 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `CatalogSection.tsx`, `cn`, `SidebarPeriodSelector.tsx`, `fraudRadar.ts`, `stores/page.tsx`, `formatEur`, `dependencies`, `dependencies`, `PlatformAttributionTable.tsx`, `package.json`, `dateRangeUtils.ts`, `StoreMembersSection.tsx`, `app/page.tsx`, `getStoreMetricsData.ts`, `postcss.config.mjs`, `select.tsx`, `StoreModulesManager.tsx`, `lucide-react`, `DateRangeCalendar.tsx`, `StoreSwitcher.tsx`, `login/page.tsx`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Should `stores/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12121212121212122 - nodes in this community are weakly interconnected._