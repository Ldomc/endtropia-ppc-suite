# Graph Report - endtropia-hub  (2026-11-24)

## Corpus Check
- 221 files · ~937,237 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 1302 nodes · 3394 edges · 91 communities (59 shown, 32 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6f60c641`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- MultichannelPnLSection.tsx
- getStoreMetricsData.ts
- cn
- SidebarPeriodSelector.tsx
- fraudRadar.ts
- next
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
- Badge
- next.config.mjs
- properties
- StoreMembersSection.tsx
- domain.ts
- 20261118193320_custom-gateway-commissions.sql
- sqlBundleMappers.ts
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- next
- provision/route.ts
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- mirakl/types.ts
- public.store_members
- sqlBundleMappers.ts
- advancedAnalytics.ts
- extends
- plugin-download/route.ts
- idx_orders_custom_fields_gin
- public.get_store_advanced_insights
- next.config.mjs
- csvBuilder.ts
- postcss.config.mjs
- sync-catalog/route.ts
- lucide-react
- properties
- type
- createInsForgeAdminClient
- lucide-react
- @radix-ui/react-separator
- login/page.tsx
- OrdersTableRow.tsx
- server.ts
- StoreMembersSection
- urlSafety.ts
- eanWaterfall.ts
- schema.json
- condition
- conditionType
- eans
- fulfillmentType
- client.ts
- colour
- delivery
- deliveryComment
- deposit
- disposalFee
- download
- gender
- maxOrderProcessingTime
- merchantId
- merchantName
- packagingUnit
- replica
- size
- sku
- title
- twoManHandlingFee
- tailwindcss
- StoreGatewayCommissionsCard.tsx
- SyncSummary
- @radix-ui/react-dropdown-menu
- react-dom@^19.1.0

## God Nodes (most connected - your core abstractions)
1. `lucide-react` - 66 edges
2. `react` - 62 edges
3. `next` - 61 edges
4. `createInsForgeAdminClient()` - 55 edges
5. `Button` - 53 edges
6. `formatEur()` - 51 edges
7. `cn()` - 50 edges
8. `createInsForgeServerClient()` - 43 edges
9. `Badge()` - 43 edges
10. `requireStoreRole()` - 38 edges

## Surprising Connections (you probably didn't know these)
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts
- `POST()` --indirect_call--> `sanitizeCatalogItem()`  [INFERRED]
  src/app/api/stores/[id]/sync-catalog/route.ts → src/lib/catalog/productMappers.ts
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `public.find_order_forensic_candidates()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118163539_security-hardening.sql → migrations/20261118130920_multitenant-core.sql
- `idx_orders_custom_fields_gin` --indexes--> `public.orders`  [EXTRACTED]
  migrations/20261118215619_add-order-custom-fields.sql → migrations/20261118130920_multitenant-core.sql

## Import Cycles
- None detected.

## Communities (91 total, 32 thin omitted)

### Community 0 - "MultichannelPnLSection.tsx"
Cohesion: 0.24
Nodes (8): ExpenseDialog(), ExpenseDialogProps, ExpenseForm(), ExpenseFormProps, PRESET_CHANNELS, MultichannelPnLSectionProps, MultichannelPnLSummary, ChannelExpense

### Community 1 - "getStoreMetricsData.ts"
Cohesion: 0.18
Nodes (17): GET(), ordersQuerySchema, DEFAULT_PERIOD, filterExpensesByPeriod(), filterOrdersByPeriod(), getPeriodBounds(), getPreviousPeriodBounds(), VALID_PERIODS (+9 more)

### Community 2 - "cn"
Cohesion: 0.10
Nodes (32): StoreSwitcher(), ThemeToggle(), Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle (+24 more)

### Community 3 - "SidebarPeriodSelector.tsx"
Cohesion: 0.08
Nodes (50): CommissionEditDialog(), DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES, startOfDay() (+42 more)

### Community 4 - "fraudRadar.ts"
Cohesion: 0.13
Nodes (34): GET(), RouteContext, LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload, OrderForensicDialogProps, TabId (+26 more)

### Community 5 - "next"
Cohesion: 0.14
Nodes (23): next, zod, DELETE(), crmUpdateSchema, PATCH(), RouteContext, PATCH(), RouteContext (+15 more)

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
Nodes (57): DeviceAnalyticsSection(), getDeviceMeta(), GatewayBentoOverview(), GatewayBentoOverviewProps, GatewayKpiHeader(), GatewayKpiHeaderProps, GatewayAnalyticsSection(), GatewayAnalyticsSectionProps (+49 more)

### Community 10 - "dependencies"
Cohesion: 0.09
Nodes (26): CatalogFilterBar(), CatalogFilterBarProps, CatalogMobileCard(), CatalogMobileCardProps, CatalogSection(), CatalogSectionProps, CatalogTable(), CatalogTableProps (+18 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.12
Nodes (23): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+15 more)

### Community 12 - "ingest/orders/route.ts"
Cohesion: 0.19
Nodes (17): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), boundedString(), buildOrderUpsertRow(), cleanSpanishPhone(), emptyToNull() (+9 more)

### Community 13 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, @astryxdesign/core@^0.7.16, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-select@^2.4.1 (+16 more)

### Community 14 - "PlatformAttributionTable.tsx"
Cohesion: 0.16
Nodes (21): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps, AttributionVisualCards() (+13 more)

### Community 15 - "package.json"
Cohesion: 0.12
Nodes (22): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/react@^19.1.0 (+14 more)

### Community 16 - "react"
Cohesion: 0.13
Nodes (13): react, AcceptInviteFormProps, NewStoreDialog(), handleSubmit(), PublicSignupForm(), IntegrationSummary, StoreIntegrationCard(), StoreIntegrationCardProps (+5 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.13
Nodes (19): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+11 more)

### Community 19 - "syncExecutor.ts"
Cohesion: 0.16
Nodes (15): GET(), handleSyncCron(), POST(), safeEqual(), verifyCronSecret(), MiraklMmpClient, ChannelOverrideItem, ProductCsvError (+7 more)

### Community 20 - "Badge"
Cohesion: 0.20
Nodes (11): class-variance-authority, dynamic, InvitePage(), InvitePageProps, dynamic, SignupPage(), AcceptInviteForm(), RoleBadge() (+3 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "StoreMembersSection.tsx"
Cohesion: 0.16
Nodes (13): ClaimedInvite, MemberWithEmail, AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow, AdminUserRow, MemberItem, PendingInvite (+5 more)

### Community 24 - "domain.ts"
Cohesion: 0.07
Nodes (44): AdminPage(), CatalogPage(), CatalogPageProps, MarketplacesPage(), MarketplacesPageProps, OperationsPage(), OperationsPageProps, HomePage() (+36 more)

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.24
Nodes (8): public.get_store_members_with_email(), public.resolve_user_id_by_email(), idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_users(), public.platform_admins, public.store_invitations, trg_store_invitations_immutable_store_id

### Community 26 - "sqlBundleMappers.ts"
Cohesion: 0.24
Nodes (16): ChannelBillingModel, CommissionRule, DEFAULT_GATEWAY_COMMISSIONS, DEFAULT_MARKETPLACE_CHANNELS, estimateGatewayFee(), FAILED_ORDER_STATUSES, MarketplaceChannelConfig, normalizeChannelSlug() (+8 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "next"
Cohesion: 0.11
Nodes (27): DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), GET(), RouteContext, commissionItemSchema (+19 more)

### Community 30 - "provision/route.ts"
Cohesion: 0.21
Nodes (14): POST(), provisionSchema, POST(), signupSchema, acceptSchema, POST(), ROLE_RANK, buildInviteUrl() (+6 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 33 - "mirakl/types.ts"
Cohesion: 0.18
Nodes (13): BuildMiraklCsvParams, CalculatePriceParams, CategoryMarginRule, categoryMarginRuleSchema, MarketplaceConfigInput, miraklEnvironmentSchema, MiraklOfferItem, PriceStrategy (+5 more)

### Community 34 - "public.store_members"
Cohesion: 0.16
Nodes (11): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, public.admin_list_stores() (+3 more)

### Community 35 - "sqlBundleMappers.ts"
Cohesion: 0.17
Nodes (12): AttributionDetailDrilldownProps, AttributionRole, MultichannelPnLRow, OrdersKpiSummary, PlatformDetailItem, EMPTY_KPI_SUMMARY, mapDetailItems(), RawSqlCrossFlowRow (+4 more)

### Community 36 - "advancedAnalytics.ts"
Cohesion: 0.23
Nodes (10): CityDistributionSectionProps, DeviceAnalyticsSectionProps, computePeriodComparison(), formatDayOfWeek(), getHeatmapIntensity(), normalizeCities(), normalizeDevices(), SPANISH_DAYS (+2 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "plugin-download/route.ts"
Cohesion: 0.18
Nodes (11): GET(), maskSecret(), POST(), GET(), RouteContext, getTrustedAppOrigin(), getWooConnectorTemplate(), buildConfiguredWooPlugin() (+3 more)

### Community 42 - "csvBuilder.ts"
Cohesion: 0.35
Nodes (10): buildMiraklOfferCsv(), ConditionResolution, escapeCsvField(), extractCategoryIdentifiers(), isProductInCategoryFilter(), ProductCatalogItem, resolveCategoryMarkupPct(), resolveConditionStateCode() (+2 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.16
Nodes (13): extractSecret(), POST(), safeEqual(), computeProductContentHash(), HashableProductData, RawWooCatalogItem, sanitizeCatalogItem(), SanitizedProductPayload (+5 more)

### Community 48 - "lucide-react"
Cohesion: 0.16
Nodes (17): CategoryCommissionsCard(), CategoryFilterCard(), ConditionMapperCard(), MarketplaceSection(), PcComponentesConfigCard(), PricingMarginCard(), SyncStatusCard(), CategoryCommissionsCardProps (+9 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "createInsForgeAdminClient"
Cohesion: 0.18
Nodes (12): GET(), RouteContext, POST(), RouteContext, RFC-4180, DELETE(), GET(), inviteMemberSchema (+4 more)

### Community 52 - "lucide-react"
Cohesion: 0.27
Nodes (6): lucide-react, AppSidebar(), buildNavGroups(), NavGroup, NavItem, NavTabsProps

### Community 53 - "@radix-ui/react-separator"
Cohesion: 0.20
Nodes (6): @astryxdesign/theme-neutral@^0.7.16, @radix-ui/react-separator@^1.2.0, tailwind-merge@^3.7.0, @astryxdesign/theme-neutral, @radix-ui/react-separator, tailwind-merge

### Community 54 - "login/page.tsx"
Cohesion: 0.16
Nodes (17): @insforge/sdk@1.5.2, @insforge/sdk, AuthFormState, signInAction(), signInSchema, signOutAction(), POST(), LoginPage() (+9 more)

### Community 55 - "OrdersTableRow.tsx"
Cohesion: 0.24
Nodes (15): FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, OrdersTableRow(), OrdersTableRowProps, OrdersTableSection(), OrdersTableSectionProps (+7 more)

### Community 56 - "server.ts"
Cohesion: 0.24
Nodes (10): GET(), GET(), PATCH(), RouteContext, toggleModuleSchema, createStoreSchema, POST(), isKnownModule() (+2 more)

### Community 61 - "urlSafety.ts"
Cohesion: 0.36
Nodes (5): BLOCKED_HOST_SUFFIXES, isBlockedIp(), isBlockedIpv4(), parseIpv4Octets(), validateExternalStoreUrl()

### Community 62 - "eanWaterfall.ts"
Cohesion: 0.43
Nodes (6): EAN_BARCODE_REGEX, EanResolutionResult, isValidBarcode(), ResolveEanParams, resolveOfferEan(), sanitizeBarcode()

### Community 64 - "condition"
Cohesion: 0.67
Nodes (3): enum, type, condition

### Community 65 - "conditionType"
Cohesion: 0.67
Nodes (3): enum, type, conditionType

### Community 66 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 67 - "fulfillmentType"
Cohesion: 0.67
Nodes (3): enum, type, fulfillmentType

### Community 68 - "client.ts"
Cohesion: 0.50
Nodes (4): MiraklClientOptions, MiraklImportStatusResponse, MiraklUploadResponse, MiraklEnvironment

### Community 86 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

### Community 87 - "StoreGatewayCommissionsCard.tsx"
Cohesion: 0.67
Nodes (3): CommissionEditDialogProps, StoreGatewayCommissionsCardProps, CustomGatewayFee

### Community 88 - "SyncSummary"
Cohesion: 0.67
Nodes (3): BuildMiraklCsvResult, SyncExecutionResult, SyncSummary

## Knowledge Gaps
- **7 isolated node(s):** `RFC-4180`, `RFC-4180`, `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 369 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `MultichannelPnLSection.tsx`, `getStoreMetricsData.ts`, `cn`, `SidebarPeriodSelector.tsx`, `fraudRadar.ts`, `formatEur`, `dependencies`, `ingest/orders/route.ts`, `dependencies`, `package.json`, `react`, `syncExecutor.ts`, `Badge`, `domain.ts`, `next`, `provision/route.ts`, `postcss.config.mjs`, `plugin-download/route.ts`, `sync-catalog/route.ts`, `createInsForgeAdminClient`, `lucide-react`, `login/page.tsx`, `OrdersTableRow.tsx`, `server.ts`?**
  _High betweenness centrality (0.116) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180`, `next/core-web-vitals` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.09696969696969697 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `MultichannelPnLSection.tsx`, `cn`, `SidebarPeriodSelector.tsx`, `fraudRadar.ts`, `formatEur`, `dependencies`, `dependencies`, `PlatformAttributionTable.tsx`, `package.json`, `Badge`, `StoreMembersSection.tsx`, `domain.ts`, `postcss.config.mjs`, `sqlBundleMappers.ts`, `lucide-react`, `lucide-react`, `login/page.tsx`, `OrdersTableRow.tsx`, `StoreGatewayCommissionsCard.tsx`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `SidebarPeriodSelector.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08448540706605223 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `MultichannelPnLSection.tsx`, `cn`, `SidebarPeriodSelector.tsx`, `fraudRadar.ts`, `formatEur`, `dependencies`, `dependencies`, `PlatformAttributionTable.tsx`, `package.json`, `react`, `Badge`, `StoreMembersSection.tsx`, `domain.ts`, `sqlBundleMappers.ts`, `advancedAnalytics.ts`, `lucide-react`, `login/page.tsx`, `OrdersTableRow.tsx`, `StoreGatewayCommissionsCard.tsx`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `fraudRadar.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12684989429175475 - nodes in this community are weakly interconnected._