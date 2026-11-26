# Graph Report - endtropia-hub  (2026-11-26)

## Corpus Check
- 275 files · ~971,671 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 1614 nodes · 4449 edges · 96 communities (69 shown, 27 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5241fbdc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- idealo/feedBuilder.ts
- MarketplaceSection.tsx
- cn
- idealo/types.ts
- fraudRadar.ts
- syncExecutor.ts
- cn
- public.upsert_orders_batch
- public.upsert_orders_batch
- formatEur
- productOverrides.ts
- 20261118130920_multitenant-core.sql
- ingest/orders/route.ts
- dependencies
- select.tsx
- package.json
- Badge
- scripts
- @radix-ui/react-separator
- [channel]/config/route.ts
- domain.ts
- next.config.mjs
- properties
- stores/page.tsx
- next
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
- lucide-react
- public.channel_clicks
- next.config.mjs
- csvBuilder.ts
- postcss.config.mjs
- sync-catalog/route.ts
- MiraklChannelWorkspace.tsx
- properties
- type
- configDiff.ts
- getStoreMetricsData.ts
- OrderRecord
- react
- MultichannelPnLSection.tsx
- auth.ts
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
- StoreSwitcher.tsx
- merchantId
- merchantName
- packagingUnit
- replica
- size
- sku
- OrderForensicDialog.tsx
- twoManHandlingFee
- mirakl/types.ts
- periods.ts
- StoreModulesManager.tsx
- MarketplaceChannelSnapshot
- SidebarPeriodSelector.tsx
- kuantokusta/config/route.ts
- KpiSummaryCards.tsx
- attributionExecutive.ts
- marketplaces/page.tsx
- kuantokusta/feedBuilder.ts

## God Nodes (most connected - your core abstractions)
1. `lucide-react` - 83 edges
2. `next` - 79 edges
3. `react` - 75 edges
4. `createInsForgeAdminClient()` - 67 edges
5. `createInsForgeServerClient()` - 60 edges
6. `Badge()` - 53 edges
7. `Button` - 53 edges
8. `requireStoreRole()` - 53 edges
9. `formatEur()` - 51 edges
10. `cn()` - 50 edges

## Surprising Connections (you probably didn't know these)
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `public.find_order_forensic_candidates()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118163539_security-hardening.sql → migrations/20261118130920_multitenant-core.sql
- `LoginForm()` --indirect_call--> `signInAction()`  [INFERRED]
  src/components/LoginForm.tsx → src/app/actions/auth.ts
- `ClaimedInvite` --references--> `StoreRole`  [EXTRACTED]
  src/app/api/invitations/accept/route.ts → src/types/domain.ts
- `MemberWithEmail` --references--> `StoreRole`  [EXTRACTED]
  src/app/api/stores/[id]/members/route.ts → src/types/domain.ts

## Import Cycles
- None detected.

## Communities (96 total, 27 thin omitted)

### Community 0 - "idealo/feedBuilder.ts"
Cohesion: 0.12
Nodes (26): dynamic, GET(), buildDirectLinkWithUtms(), buildIdealoXmlFeed(), BuildIdealoXmlParams, BuildIdealoXmlResult, escapeXml(), formatCategoryPath() (+18 more)

### Community 1 - "MarketplaceSection.tsx"
Cohesion: 0.17
Nodes (22): ChannelRequestDialog(), ChannelRequestDialogProps, formatShortDate(), MarketplaceCatalogView(), MarketplaceCatalogViewProps, StatusFilter, formatRelativeTime(), formatShortDate() (+14 more)

### Community 2 - "cn"
Cohesion: 0.14
Nodes (21): clsx@^2.1.1, clsx, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle (+13 more)

### Community 3 - "idealo/types.ts"
Cohesion: 0.07
Nodes (42): dynamic, GET(), RouteContext, dynamic, extractClientIp(), GET(), RouteContext, fmtEur() (+34 more)

### Community 4 - "fraudRadar.ts"
Cohesion: 0.30
Nodes (17): GET(), RouteContext, auditIdentityCoherence(), analyzeStoreFraudRadar(), FraudIncident, hasIdentityConflict(), isFailedOrCancelled(), areNamesSubstantiallyDifferent() (+9 more)

### Community 5 - "syncExecutor.ts"
Cohesion: 0.16
Nodes (14): MiraklClientOptions, MiraklImportStatusResponse, MiraklMmpClient, MiraklUploadResponse, ChannelOverrideItem, ProductCsvError, AdminClient, executeMiraklChannelSync() (+6 more)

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
Nodes (58): DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta(), GatewayBentoOverview(), GatewayBentoOverviewProps, GatewayKpiHeader(), GatewayKpiHeaderProps, GatewayAnalyticsSection() (+50 more)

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
Cohesion: 0.08
Nodes (34): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-dropdown-menu@^2.2.1 (+26 more)

### Community 14 - "select.tsx"
Cohesion: 0.32
Nodes (7): @radix-ui/react-select@^2.4.1, @radix-ui/react-select, SelectContent, SelectItem, SelectScrollDownButton, SelectScrollUpButton, SelectTrigger

### Community 15 - "package.json"
Cohesion: 0.09
Nodes (22): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, tailwindcss@3.4.17, @types/node@^22.15.0 (+14 more)

### Community 16 - "Badge"
Cohesion: 0.10
Nodes (20): LoginPage(), LoginPageProps, dynamic, SignupPage(), AcceptInviteForm(), AcceptInviteFormProps, initialState, LoginForm() (+12 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.12
Nodes (20): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+12 more)

### Community 19 - "[channel]/config/route.ts"
Cohesion: 0.10
Nodes (25): next, GET(), handleSyncCron(), POST(), safeEqual(), verifyCronSecret(), GET(), RouteContext (+17 more)

### Community 20 - "domain.ts"
Cohesion: 0.21
Nodes (14): AppShellProps, CityDistributionSectionProps, AppSidebar(), AppSidebarProps, buildNavGroups(), NavGroup, NavItem, ThemeToggle() (+6 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "stores/page.tsx"
Cohesion: 0.12
Nodes (13): lucide-react, StoresPage(), StoresPageProps, NewStoreDialog(), StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions() (+5 more)

### Community 24 - "next"
Cohesion: 0.29
Nodes (8): GET(), GET(), PATCH(), RouteContext, toggleModuleSchema, isKnownModule(), requireSuperAdmin(), SuperAdminCheck

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.24
Nodes (8): public.get_store_members_with_email(), public.resolve_user_id_by_email(), idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_users(), public.platform_admins, public.store_invitations, trg_store_invitations_immutable_store_id

### Community 26 - "orderMetrics.ts"
Cohesion: 0.16
Nodes (23): getGatewayLabel(), getStatusBadgeStyle(), OrderSecurityTab(), VECTOR_TITLES, vectorStyle(), formatDateTime(), IdentityVectorMatch, ChannelBillingModel (+15 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "requireStoreRole"
Cohesion: 0.11
Nodes (22): GET(), RouteContext, EMPTY_SUMMARY, GET(), RouteContext, GET(), RouteContext, GET() (+14 more)

### Community 30 - "createInsForgeAdminClient"
Cohesion: 0.15
Nodes (24): DELETE(), POST(), provisionSchema, POST(), signupSchema, acceptSchema, ClaimedInvite, POST() (+16 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 33 - "offerHelpers.ts"
Cohesion: 0.19
Nodes (15): MiraklPriceSimulatorCardProps, ConditionResolution, MiraklPricingResolution, resolveMiraklOfferPricing(), RFC-4180, calculateOfferPrice(), CalculatePriceParams, CategoryMarginRule (+7 more)

### Community 34 - "public.store_members"
Cohesion: 0.16
Nodes (11): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, public.admin_list_stores() (+3 more)

### Community 35 - "assertSameOriginMutation"
Cohesion: 0.12
Nodes (21): GET(), maskSecret(), PATCH(), RouteContext, updateIntegrationSchema, POST(), RouteContext, syncCatalogBodySchema (+13 more)

### Community 36 - "createInsForgeServerClient"
Cohesion: 0.11
Nodes (30): zod, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), crmUpdateSchema, PATCH() (+22 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "plugin-download/route.ts"
Cohesion: 0.27
Nodes (6): GET(), RouteContext, getWooConnectorTemplate(), buildConfiguredWooPlugin(), escapePhpSingleQuoted(), WooPluginConfig

### Community 39 - "lucide-react"
Cohesion: 0.21
Nodes (16): ChannelWorkspaceShell(), ChannelWorkspaceShellProps, STATUS_TONE_CLS, IdealoChannelWorkspace(), IdealoConditionMapperCard(), IdealoFeedUrlCard(), IdealoFeedUrlCardProps, IdealoRulesTab() (+8 more)

### Community 40 - "public.channel_clicks"
Cohesion: 0.15
Nodes (8): public.upsert_products_batch(), idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "csvBuilder.ts"
Cohesion: 0.27
Nodes (13): buildCategoryHierarchyIndex(), StoreCategoryNode, BuildMiraklCsvParams, buildMiraklOfferCsv(), ProductCatalogItem, RFC-4180, escapeCsvField(), resolveCategoryMarkupPct() (+5 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.18
Nodes (13): extractSecret(), POST(), safeEqual(), computeProductContentHash(), HashableProductData, RawWooCatalogItem, sanitizeCatalogItem(), SanitizedProductPayload (+5 more)

### Community 48 - "MiraklChannelWorkspace.tsx"
Cohesion: 0.16
Nodes (19): ConditionMapperCard(), formatLastSyncLabel(), MiraklChannelWorkspace(), MiraklPriceSimulatorCard(), formatMiraklHost(), PcComponentesConfigCard(), PricingMarginCard(), SyncStatusCard() (+11 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "configDiff.ts"
Cohesion: 0.36
Nodes (10): computeIdealoConfigDiff(), computeKuantoKustaConfigDiff(), computeMiraklConfigDiff(), recordChange(), sameStringSet(), stableStringify(), baseIdealo, baseKuantoKusta (+2 more)

### Community 52 - "getStoreMetricsData.ts"
Cohesion: 0.15
Nodes (21): computePeriodComparison(), formatDayOfWeek(), getHeatmapIntensity(), normalizeCities(), normalizeDevices(), SPANISH_DAYS, OrdersKpiSummary, computePnLFromAggregates() (+13 more)

### Community 53 - "OrderRecord"
Cohesion: 0.23
Nodes (14): FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, OrdersTableRow(), OrdersTableRowProps, OrdersTableSection(), OrdersTableSectionProps (+6 more)

### Community 54 - "react"
Cohesion: 0.26
Nodes (10): react, AttributionCrossFlowMatrix(), AttributionDetailDrilldown(), AttributionDetailedTable(), AttributionExecutiveCallout(), AttributionVisualCards(), RoleBadge(), OrderForensicDialog() (+2 more)

### Community 55 - "MultichannelPnLSection.tsx"
Cohesion: 0.22
Nodes (11): ExpenseDialog(), ExpenseDialogProps, ExpenseForm(), ExpenseFormProps, PRESET_CHANNELS, MultichannelPnLSectionProps, Button, ButtonProps (+3 more)

### Community 56 - "auth.ts"
Cohesion: 0.22
Nodes (12): @insforge/sdk@1.5.2, @insforge/sdk, AuthFormState, signInAction(), signInSchema, signOutAction(), POST(), getAuthCookieOptions() (+4 more)

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "SuperAdminConsole.tsx"
Cohesion: 0.19
Nodes (10): AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow, AdminUserRow, MemberItem, PendingInvite, StoreMembersSectionProps, SuperAdminConsole() (+2 more)

### Community 62 - "eanWaterfall.ts"
Cohesion: 0.27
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

### Community 76 - "StoreSwitcher.tsx"
Cohesion: 0.27
Nodes (8): StoreSwitcher(), StoreSwitcherProps, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuSubContent, DropdownMenuSubTrigger

### Community 83 - "OrderForensicDialog.tsx"
Cohesion: 0.24
Nodes (10): LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload, OrderForensicDialogProps, TabId, OrderSecurityTabProps, IdentityCoherenceAudit (+2 more)

### Community 86 - "mirakl/types.ts"
Cohesion: 0.13
Nodes (25): CategoryCommissionsCard(), CategoryFilterCard(), KuantoKustaChannelWorkspace(), KuantoKustaConditionMapperCard(), KuantoKustaConditionMapperCardProps, KuantoKustaRulesPanel(), KuantoKustaRulesPanelProps, KuantoKustaFeedUrlCard() (+17 more)

### Community 87 - "periods.ts"
Cohesion: 0.24
Nodes (10): GET(), ordersQuerySchema, DEFAULT_PERIOD, filterExpensesByPeriod(), filterOrdersByPeriod(), getPeriodBounds(), getPreviousPeriodBounds(), VALID_PERIODS (+2 more)

### Community 88 - "StoreModulesManager.tsx"
Cohesion: 0.20
Nodes (7): CATEGORY_TITLES, StoreModulesManager(), StoreOption, UiModule, MODULE_REGISTRY, ModuleCategory, ModuleDefinition

### Community 89 - "MarketplaceChannelSnapshot"
Cohesion: 0.24
Nodes (9): ConfigRow, IdealoChannelWorkspaceProps, ConditionOption, MarketplaceChannelSnapshot, SyncStatusCardProps, UseMiraklChannelStateParams, BuildMiraklCsvResult, SyncExecutionResult (+1 more)

### Community 90 - "SidebarPeriodSelector.tsx"
Cohesion: 0.08
Nodes (51): CommissionEditDialog(), CommissionEditDialogProps, DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES (+43 more)

### Community 91 - "kuantokusta/config/route.ts"
Cohesion: 0.47
Nodes (5): generateFeedHash32(), GET(), PUT(), putBodySchema, RouteContext

### Community 92 - "KpiSummaryCards.tsx"
Cohesion: 0.60
Nodes (4): GrowthPill(), KpiSummaryCards(), KpiSummaryCardsProps, PeriodComparison

### Community 95 - "attributionExecutive.ts"
Cohesion: 0.15
Nodes (18): AttributionCrossFlowMatrixProps, AttributionDetailDrilldownProps, AttributionDetailedTableProps, AttributionExecutiveCalloutProps, AttributionVisualCardsProps, PlatformAttributionTableProps, AttributionExecutiveReport, classifyAttributionRole() (+10 more)

### Community 98 - "marketplaces/page.tsx"
Cohesion: 0.16
Nodes (20): AdminPage(), CatalogPage(), CatalogPageProps, MarketplacesPage(), MarketplacesPageProps, ModuleRow, OperationsPage(), OperationsPageProps (+12 more)

### Community 105 - "kuantokusta/feedBuilder.ts"
Cohesion: 0.12
Nodes (27): dynamic, GET(), RouteContext, buildKuantoKustaXmlFeed(), BuildKuantoKustaXmlParams, BuildKuantoKustaXmlResult, buildLinkWithUtms(), computeOfferPrices() (+19 more)

## Knowledge Gaps
- **8 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `RFC-4180`, `RFC-4180` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 430 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `[channel]/config/route.ts` to `idealo/feedBuilder.ts`, `MarketplaceSection.tsx`, `idealo/types.ts`, `fraudRadar.ts`, `formatEur`, `productOverrides.ts`, `ingest/orders/route.ts`, `dependencies`, `Badge`, `domain.ts`, `stores/page.tsx`, `next`, `requireStoreRole`, `createInsForgeAdminClient`, `postcss.config.mjs`, `assertSameOriginMutation`, `createInsForgeServerClient`, `plugin-download/route.ts`, `lucide-react`, `sync-catalog/route.ts`, `MiraklChannelWorkspace.tsx`, `OrderRecord`, `MultichannelPnLSection.tsx`, `auth.ts`, `StoreSwitcher.tsx`, `mirakl/types.ts`, `periods.ts`, `SidebarPeriodSelector.tsx`, `kuantokusta/config/route.ts`, `marketplaces/page.tsx`, `kuantokusta/feedBuilder.ts`?**
  _High betweenness centrality (0.143) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `RFC-4180` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `idealo/feedBuilder.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `stores/page.tsx` to `MarketplaceSection.tsx`, `idealo/types.ts`, `formatEur`, `productOverrides.ts`, `dependencies`, `select.tsx`, `Badge`, `[channel]/config/route.ts`, `domain.ts`, `orderMetrics.ts`, `createInsForgeAdminClient`, `offerHelpers.ts`, `lucide-react`, `MiraklChannelWorkspace.tsx`, `OrderRecord`, `react`, `MultichannelPnLSection.tsx`, `SuperAdminConsole.tsx`, `StoreSwitcher.tsx`, `OrderForensicDialog.tsx`, `mirakl/types.ts`, `StoreModulesManager.tsx`, `SidebarPeriodSelector.tsx`, `KpiSummaryCards.tsx`, `attributionExecutive.ts`, `marketplaces/page.tsx`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.1396011396011396 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `MarketplaceSection.tsx`, `cn`, `formatEur`, `productOverrides.ts`, `dependencies`, `select.tsx`, `Badge`, `domain.ts`, `stores/page.tsx`, `orderMetrics.ts`, `postcss.config.mjs`, `offerHelpers.ts`, `lucide-react`, `MiraklChannelWorkspace.tsx`, `OrderRecord`, `MultichannelPnLSection.tsx`, `SuperAdminConsole.tsx`, `StoreSwitcher.tsx`, `OrderForensicDialog.tsx`, `mirakl/types.ts`, `StoreModulesManager.tsx`, `MarketplaceChannelSnapshot`, `SidebarPeriodSelector.tsx`, `attributionExecutive.ts`, `marketplaces/page.tsx`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `idealo/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07397959183673469 - nodes in this community are weakly interconnected._