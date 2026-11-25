# Graph Report - endtropia-hub  (2026-11-25)

## Corpus Check
- 239 files · ~944,225 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 1403 nodes · 3703 edges · 85 communities (58 shown, 27 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6de64a66`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- feedBuilder.ts
- idealo/types.ts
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
- login/page.tsx
- package.json
- lucide-react
- scripts
- @radix-ui/react-separator
- syncExecutor.ts
- domain.ts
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
- next
- dateRangeUtils.ts
- extends
- plugin-download/route.ts
- modules/route.ts
- public.channel_clicks
- next.config.mjs
- csvBuilder.ts
- postcss.config.mjs
- sync-catalog/route.ts
- Badge
- properties
- type
- utils.ts
- StoreSwitcher.tsx
- StoreModulesManager.tsx
- login/page.tsx
- DateRangeCalendar.tsx
- idealo/config/route.ts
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
- StoreGatewayCommissionsCard
- merchantId
- merchantName
- packagingUnit
- replica
- size
- sku
- twoManHandlingFee

## God Nodes (most connected - your core abstractions)
1. `lucide-react` - 69 edges
2. `next` - 67 edges
3. `react` - 64 edges
4. `createInsForgeAdminClient()` - 62 edges
5. `Button` - 53 edges
6. `formatEur()` - 51 edges
7. `cn()` - 50 edges
8. `createInsForgeServerClient()` - 50 edges
9. `Badge()` - 47 edges
10. `requireStoreRole()` - 45 edges

## Surprising Connections (you probably didn't know these)
- `BuildMiraklCsvResult` --references--> `SyncSummary`  [EXTRACTED]
  src/lib/marketplaces/mirakl/csvBuilder.ts → src/lib/marketplaces/mirakl/types.ts
- `SyncExecutionResult` --references--> `SyncSummary`  [EXTRACTED]
  src/lib/marketplaces/mirakl/syncExecutor.ts → src/lib/marketplaces/mirakl/types.ts
- `MemberRow` --references--> `StoreRole`  [EXTRACTED]
  src/lib/stores/getAccessibleStores.ts → src/types/domain.ts
- `PeriodDialogSidebarProps` --references--> `PeriodKey`  [EXTRACTED]
  src/components/PeriodDialogSidebar.tsx → src/types/domain.ts
- `DateShortcutOption` --references--> `PeriodKey`  [EXTRACTED]
  src/lib/metrics/dateRangeUtils.ts → src/types/domain.ts

## Import Cycles
- None detected.

## Communities (85 total, 27 thin omitted)

### Community 0 - "feedBuilder.ts"
Cohesion: 0.17
Nodes (20): dynamic, fetchStoreProducts(), GET(), safeTokenEqual(), buildDirectLinkWithUtms(), buildIdealoXmlFeed(), BuildIdealoXmlParams, BuildIdealoXmlResult (+12 more)

### Community 1 - "idealo/types.ts"
Cohesion: 0.09
Nodes (32): dynamic, extractClientIp(), GET(), RouteContext, AuditPeriod, IdealoClickAuditCardProps, PERIOD_LABELS, CONDITION_GRADES (+24 more)

### Community 2 - "cn"
Cohesion: 0.15
Nodes (22): Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, SelectContent, SelectItem (+14 more)

### Community 3 - "SidebarPeriodSelector.tsx"
Cohesion: 0.14
Nodes (30): CommissionEditDialog(), PRIMARY_PRESETS, SidebarPeriodSelector(), applyPresetKey(), applySelection(), buildHref(), getTargetPath(), openDialog() (+22 more)

### Community 4 - "fraudRadar.ts"
Cohesion: 0.09
Nodes (51): GET(), RouteContext, FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, LEAD_OPTIONS, OrderCommercialTab() (+43 more)

### Community 5 - "stores/page.tsx"
Cohesion: 0.13
Nodes (10): StoresPage(), StoresPageProps, NewStoreDialog(), handleSubmit(), StoreIntegrationCard(), StoreMembersSection(), SyncOrdersButton(), WebhookHealthBadge() (+2 more)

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
Nodes (61): AdvancedInsightsSection(), AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection(), getDeviceMeta(), GatewayBentoOverview() (+53 more)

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
Cohesion: 0.08
Nodes (24): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-select@^2.4.1 (+16 more)

### Community 14 - "login/page.tsx"
Cohesion: 0.48
Nodes (4): LoginPage(), LoginPageProps, LoginForm(), sanitizeNextPath()

### Community 15 - "package.json"
Cohesion: 0.10
Nodes (25): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, tailwindcss@3.4.17, @types/node@^22.15.0 (+17 more)

### Community 16 - "lucide-react"
Cohesion: 0.13
Nodes (22): class-variance-authority, lucide-react, react, dynamic, SignupPage(), AcceptInviteFormProps, ExpenseDialog(), ExpenseForm() (+14 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.12
Nodes (20): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+12 more)

### Community 19 - "syncExecutor.ts"
Cohesion: 0.16
Nodes (16): GET(), handleSyncCron(), POST(), safeEqual(), verifyCronSecret(), MiraklMmpClient, ChannelOverrideItem, ProductCsvError (+8 more)

### Community 20 - "domain.ts"
Cohesion: 0.21
Nodes (15): AppShellProps, CommissionEditDialogProps, AppSidebar(), AppSidebarProps, buildNavGroups(), NavGroup, NavItem, StoreGatewayCommissionsCardProps (+7 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "StoreMembersSection.tsx"
Cohesion: 0.19
Nodes (10): ClaimedInvite, MemberWithEmail, AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow, AdminUserRow, MemberItem, PendingInvite (+2 more)

### Community 24 - "app/page.tsx"
Cohesion: 0.16
Nodes (16): AdminPage(), CatalogPage(), CatalogPageProps, MarketplacesPage(), MarketplacesPageProps, OperationsPage(), OperationsPageProps, HomePage() (+8 more)

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.24
Nodes (8): public.get_store_members_with_email(), public.resolve_user_id_by_email(), idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_users(), public.platform_admins, public.store_invitations, trg_store_invitations_immutable_store_id

### Community 26 - "getStoreMetricsData.ts"
Cohesion: 0.07
Nodes (60): GET(), ordersQuerySchema, DeviceAnalyticsSectionProps, ExpenseDialogProps, ExpenseFormProps, GrowthPill(), KpiSummaryCards(), KpiSummaryCardsProps (+52 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "next"
Cohesion: 0.11
Nodes (29): zod, GET(), RouteContext, GET(), PUT(), RouteContext, updateConfigBodySchema, GET() (+21 more)

### Community 30 - "createInsForgeAdminClient"
Cohesion: 0.14
Nodes (26): GET(), DELETE(), POST(), provisionSchema, GET(), POST(), signupSchema, acceptSchema (+18 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 33 - "mirakl/types.ts"
Cohesion: 0.14
Nodes (17): MiraklClientOptions, MiraklImportStatusResponse, MiraklUploadResponse, CalculatePriceParams, CategoryMarginRule, categoryMarginRuleSchema, MarketplaceConfigInput, MiraklEnvironment (+9 more)

### Community 34 - "public.store_members"
Cohesion: 0.16
Nodes (11): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, public.admin_list_stores() (+3 more)

### Community 35 - "next"
Cohesion: 0.09
Nodes (25): next, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), crmUpdateSchema, RouteContext (+17 more)

### Community 36 - "dateRangeUtils.ts"
Cohesion: 0.21
Nodes (12): isSameDay(), PeriodDialogSidebar(), PeriodDialogSidebarProps, CAPITAL_SPANISH_MONTHS, compute12MonthOptions(), computeDateShortcuts(), computeQuarterOptions(), DateShortcutOption (+4 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "plugin-download/route.ts"
Cohesion: 0.25
Nodes (7): GET(), RouteContext, getTrustedAppOrigin(), getWooConnectorTemplate(), buildConfiguredWooPlugin(), escapePhpSingleQuoted(), WooPluginConfig

### Community 39 - "modules/route.ts"
Cohesion: 0.50
Nodes (4): PATCH(), RouteContext, toggleModuleSchema, isKnownModule()

### Community 40 - "public.channel_clicks"
Cohesion: 0.70
Nodes (4): idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store

### Community 42 - "csvBuilder.ts"
Cohesion: 0.21
Nodes (17): addNodeIdentifiers(), buildCategoryHierarchyIndex(), CategoryHierarchyIndex, getProductCategoryLayers(), StoreCategoryNode, BuildMiraklCsvParams, BuildMiraklCsvResult, buildMiraklOfferCsv() (+9 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.17
Nodes (13): extractSecret(), POST(), safeEqual(), computeProductContentHash(), HashableProductData, RawWooCatalogItem, sanitizeCatalogItem(), SanitizedProductPayload (+5 more)

### Community 48 - "Badge"
Cohesion: 0.07
Nodes (48): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps (+40 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "utils.ts"
Cohesion: 0.15
Nodes (10): clsx@^2.1.1, @radix-ui/react-separator@^1.2.0, @radix-ui/react-tooltip@^1.4.1, tailwind-merge@^3.7.0, clsx, @radix-ui/react-separator, @radix-ui/react-tooltip, tailwind-merge (+2 more)

### Community 52 - "StoreSwitcher.tsx"
Cohesion: 0.25
Nodes (9): @radix-ui/react-dropdown-menu@^2.2.1, @radix-ui/react-dropdown-menu, StoreSwitcher(), DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuSubContent (+1 more)

### Community 53 - "StoreModulesManager.tsx"
Cohesion: 0.20
Nodes (7): CATEGORY_TITLES, StoreModulesManager(), StoreOption, UiModule, MODULE_REGISTRY, ModuleCategory, ModuleDefinition

### Community 54 - "login/page.tsx"
Cohesion: 0.23
Nodes (11): @insforge/sdk@1.5.2, @insforge/sdk, AuthFormState, signInAction(), signInSchema, signOutAction(), POST(), getAuthCookieOptions() (+3 more)

### Community 55 - "DateRangeCalendar.tsx"
Cohesion: 0.32
Nodes (7): DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES, startOfDay()

### Community 56 - "idealo/config/route.ts"
Cohesion: 0.40
Nodes (5): generateFeedToken(), GET(), PUT(), putBodySchema, RouteContext

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "urlSafety.ts"
Cohesion: 0.11
Nodes (25): PATCH(), GET(), maskSecret(), PATCH(), RouteContext, updateIntegrationSchema, PATCH(), RouteContext (+17 more)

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

### Community 76 - "StoreGatewayCommissionsCard"
Cohesion: 0.47
Nodes (4): StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions()

## Knowledge Gaps
- **7 isolated node(s):** `RFC-4180`, `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `Endtropia Hub Scope and Permanent Exclusions` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 393 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `feedBuilder.ts`, `idealo/types.ts`, `SidebarPeriodSelector.tsx`, `fraudRadar.ts`, `stores/page.tsx`, `formatEur`, `dependencies`, `ingest/orders/route.ts`, `dependencies`, `login/page.tsx`, `package.json`, `lucide-react`, `syncExecutor.ts`, `domain.ts`, `app/page.tsx`, `getStoreMetricsData.ts`, `next`, `createInsForgeAdminClient`, `postcss.config.mjs`, `plugin-download/route.ts`, `modules/route.ts`, `sync-catalog/route.ts`, `Badge`, `StoreSwitcher.tsx`, `login/page.tsx`, `idealo/config/route.ts`, `urlSafety.ts`?**
  _High betweenness centrality (0.101) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `next/core-web-vitals`, `next/typescript` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `idealo/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08677098150782361 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `idealo/types.ts`, `cn`, `SidebarPeriodSelector.tsx`, `fraudRadar.ts`, `stores/page.tsx`, `formatEur`, `dependencies`, `dependencies`, `login/page.tsx`, `package.json`, `domain.ts`, `StoreMembersSection.tsx`, `getStoreMetricsData.ts`, `createInsForgeAdminClient`, `next`, `Badge`, `StoreSwitcher.tsx`, `StoreModulesManager.tsx`, `DateRangeCalendar.tsx`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.1476923076923077 - nodes in this community are weakly interconnected._
- **Why does `react` connect `lucide-react` to `idealo/types.ts`, `cn`, `SidebarPeriodSelector.tsx`, `fraudRadar.ts`, `dateRangeUtils.ts`, `formatEur`, `dependencies`, `dependencies`, `package.json`, `Badge`, `utils.ts`, `domain.ts`, `StoreModulesManager.tsx`, `StoreMembersSection.tsx`, `DateRangeCalendar.tsx`, `StoreSwitcher.tsx`, `app/page.tsx`, `postcss.config.mjs`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `SidebarPeriodSelector.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13765182186234817 - nodes in this community are weakly interconnected._