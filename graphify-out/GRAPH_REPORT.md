# Graph Report - endtropia-hub  (2026-11-26)

## Corpus Check
- 270 files · ~968,034 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 1573 nodes · 4322 edges · 93 communities (63 shown, 30 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `67a44f31`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- idealo/feedBuilder.ts
- MarketplaceSection.tsx
- cn
- idealo/types.ts
- OrderSecurityTab.tsx
- clickTracker.ts
- cn
- public.upsert_orders_batch
- public.upsert_orders_batch
- OrdersHeatmapSection.tsx
- dependencies
- 20261118130920_multitenant-core.sql
- ingest/orders/route.ts
- dependencies
- @radix-ui/react-select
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
- next
- createInsForgeAdminClient
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- offerHelpers.ts
- public.store_members
- assertSameOriginMutation
- KuantoKustaChannelWorkspace.tsx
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
- domain.ts
- requestGuards.ts
- categoryTree.ts
- MultichannelPnLSection.tsx
- @radix-ui/react-dialog
- eans
- @radix-ui/react-dropdown-menu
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
- @radix-ui/react-separator
- twoManHandlingFee
- mirakl/types.ts
- SidebarPeriodSelector.tsx
- attributionExecutive.ts
- marketplaces/page.tsx
- DateRangeCalendar.tsx
- kuantokusta/feedBuilder.ts
- AdvancedInsightsSection.tsx

## God Nodes (most connected - your core abstractions)
1. `lucide-react` - 81 edges
2. `next` - 78 edges
3. `react` - 73 edges
4. `createInsForgeAdminClient()` - 67 edges
5. `createInsForgeServerClient()` - 57 edges
6. `Badge()` - 53 edges
7. `Button` - 53 edges
8. `formatEur()` - 51 edges
9. `cn()` - 50 edges
10. `requireStoreRole()` - 50 edges

## Surprising Connections (you probably didn't know these)
- `PeriodDialogSidebarProps` --references--> `PeriodKey`  [EXTRACTED]
  src/components/PeriodDialogSidebar.tsx → src/types/domain.ts
- `DropdownMenuSubContent` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts
- `DropdownMenuSubTrigger` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts
- `POST()` --indirect_call--> `sanitizeCatalogItem()`  [INFERRED]
  src/app/api/stores/[id]/sync-catalog/route.ts → src/lib/catalog/productMappers.ts

## Import Cycles
- None detected.

## Communities (93 total, 30 thin omitted)

### Community 0 - "idealo/feedBuilder.ts"
Cohesion: 0.14
Nodes (24): dynamic, GET(), buildDirectLinkWithUtms(), buildIdealoXmlFeed(), BuildIdealoXmlParams, BuildIdealoXmlResult, escapeXml(), formatCategoryPath() (+16 more)

### Community 1 - "MarketplaceSection.tsx"
Cohesion: 0.16
Nodes (23): ChannelRequestDialog(), ChannelRequestDialogProps, IdealoChannelWorkspaceProps, KuantoKustaChannelWorkspaceProps, formatShortDate(), MarketplaceCatalogView(), MarketplaceCatalogViewProps, StatusFilter (+15 more)

### Community 2 - "cn"
Cohesion: 0.13
Nodes (24): Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, SelectContent, SelectItem (+16 more)

### Community 3 - "idealo/types.ts"
Cohesion: 0.11
Nodes (23): fmtEur(), IdealoAuditTables(), IdealoAuditTablesProps, IdealoClickAuditCard(), IdealoClickAuditCardProps, PERIOD_NAMES, CONDITION_GRADES, CONDITION_TYPES (+15 more)

### Community 4 - "OrderSecurityTab.tsx"
Cohesion: 0.07
Nodes (58): GET(), RouteContext, FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, LEAD_OPTIONS, OrderCommercialTab() (+50 more)

### Community 5 - "clickTracker.ts"
Cohesion: 0.17
Nodes (20): dynamic, GET(), RouteContext, dynamic, extractClientIp(), GET(), RouteContext, aggregateClickAudit() (+12 more)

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
Nodes (27): OrdersDailyCalendar(), OrdersDailyCalendarProps, SHORT_DAYS, OrdersHeatmapSection(), OrdersHeatmapSectionProps, TimingBandsView(), TimingBandsViewProps, TimingPatternView() (+19 more)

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
Cohesion: 0.09
Nodes (23): dependencies, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-slot@^1.5.0, @radix-ui/react-tooltip@^1.4.1 (+15 more)

### Community 14 - "@radix-ui/react-select"
Cohesion: 0.20
Nodes (6): @astryxdesign/core@^0.7.16, @radix-ui/react-select@^2.4.1, @radix-ui/react-tabs@^1.2.1, @astryxdesign/core, @radix-ui/react-select, @radix-ui/react-tabs

### Community 15 - "package.json"
Cohesion: 0.10
Nodes (25): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, tailwindcss@3.4.17, @types/node@^22.15.0 (+17 more)

### Community 16 - "Badge"
Cohesion: 0.09
Nodes (32): ClaimedInvite, MemberWithEmail, dynamic, InvitePage(), InvitePageProps, dynamic, SignupPage(), AcceptInviteForm() (+24 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.12
Nodes (20): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+12 more)

### Community 19 - "[channel]/config/route.ts"
Cohesion: 0.11
Nodes (28): GET(), handleSyncCron(), POST(), safeEqual(), verifyCronSecret(), GET(), RouteContext, GET() (+20 more)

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
Cohesion: 0.11
Nodes (15): StoresPage(), StoresPageProps, CommissionEditDialogProps, StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions(), StoreGatewayCommissionsCardProps (+7 more)

### Community 24 - "next"
Cohesion: 0.18
Nodes (14): next, zod, GET(), GET(), PATCH(), RouteContext, toggleModuleSchema, crmUpdateSchema (+6 more)

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.24
Nodes (8): public.get_store_members_with_email(), public.resolve_user_id_by_email(), idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_users(), public.platform_admins, public.store_invitations, trg_store_invitations_immutable_store_id

### Community 26 - "orderMetrics.ts"
Cohesion: 0.18
Nodes (20): DEFAULT_MARKETPLACE_CHANNELS, estimateGatewayFee(), normalizeChannelSlug(), resolveGatewayKey(), computeGatewayMetrics(), computeMultichannelPnL(), computeOrdersKpis(), computePlatformAttribution() (+12 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "next"
Cohesion: 0.08
Nodes (41): DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), GET(), RouteContext, commissionItemSchema (+33 more)

### Community 30 - "createInsForgeAdminClient"
Cohesion: 0.16
Nodes (25): DELETE(), POST(), provisionSchema, POST(), signupSchema, acceptSchema, POST(), ROLE_RANK (+17 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 33 - "offerHelpers.ts"
Cohesion: 0.20
Nodes (14): MiraklPriceSimulatorCardProps, ConditionResolution, MiraklPricingResolution, RFC-4180, CalculatePriceParams, CategoryMarginRule, MarketplaceConfigInput, miraklEnvironmentSchema (+6 more)

### Community 34 - "public.store_members"
Cohesion: 0.16
Nodes (11): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, public.admin_list_stores() (+3 more)

### Community 35 - "assertSameOriginMutation"
Cohesion: 0.12
Nodes (18): PATCH(), PATCH(), RouteContext, updateProductSchema, POST(), RouteContext, syncCatalogBodySchema, POST() (+10 more)

### Community 36 - "KuantoKustaChannelWorkspace.tsx"
Cohesion: 0.19
Nodes (16): CategoryFilterCard(), ChannelWorkspaceShell(), ChannelWorkspaceShellProps, STATUS_TONE_CLS, KuantoKustaChannelWorkspace(), KuantoKustaConditionMapperCard(), KuantoKustaRulesPanelProps, KuantoKustaFeedUrlCard() (+8 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "plugin-download/route.ts"
Cohesion: 0.27
Nodes (6): GET(), RouteContext, getWooConnectorTemplate(), buildConfiguredWooPlugin(), escapePhpSingleQuoted(), WooPluginConfig

### Community 39 - "lucide-react"
Cohesion: 0.24
Nodes (12): lucide-react, IdealoChannelWorkspace(), IdealoConditionMapperCard(), IdealoFeedUrlCard(), IdealoFeedUrlCardProps, IdealoRulesTab(), IdealoRulesTabProps, IdealoSummaryTab() (+4 more)

### Community 40 - "public.channel_clicks"
Cohesion: 0.15
Nodes (8): public.upsert_products_batch(), idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "csvBuilder.ts"
Cohesion: 0.20
Nodes (15): buildCategoryHierarchyIndex(), BuildMiraklCsvParams, buildMiraklOfferCsv(), ChannelOverrideItem, ProductCatalogItem, ProductCsvError, RFC-4180, escapeCsvField() (+7 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.18
Nodes (13): extractSecret(), POST(), safeEqual(), computeProductContentHash(), HashableProductData, RawWooCatalogItem, sanitizeCatalogItem(), SanitizedProductPayload (+5 more)

### Community 48 - "MiraklChannelWorkspace.tsx"
Cohesion: 0.12
Nodes (27): ConfigRow, ConditionMapperCard(), formatLastSyncLabel(), MiraklChannelWorkspace(), MiraklChannelWorkspaceProps, MiraklPriceSimulatorCard(), formatMiraklHost(), PcComponentesConfigCard() (+19 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "configDiff.ts"
Cohesion: 0.36
Nodes (10): computeIdealoConfigDiff(), computeKuantoKustaConfigDiff(), computeMiraklConfigDiff(), recordChange(), sameStringSet(), stableStringify(), baseIdealo, baseKuantoKusta (+2 more)

### Community 52 - "domain.ts"
Cohesion: 0.11
Nodes (30): GET(), ordersQuerySchema, HomePage(), HomePageProps, AdvancedInsightsSection(), GrowthPill(), KpiSummaryCards(), KpiSummaryCardsProps (+22 more)

### Community 53 - "requestGuards.ts"
Cohesion: 0.33
Nodes (7): GET(), maskSecret(), RouteContext, updateIntegrationSchema, POST(), getTrustedAppOrigin(), SAFE_FEED_SECRET_REGEX

### Community 54 - "categoryTree.ts"
Cohesion: 0.36
Nodes (5): CategoryCommissionsCard(), addNodeIdentifiers(), CategoryHierarchyIndex, formatCategoryBreadcrumb(), getProductCategoryLayers()

### Community 55 - "MultichannelPnLSection.tsx"
Cohesion: 0.24
Nodes (8): ExpenseDialog(), ExpenseDialogProps, ExpenseForm(), ExpenseFormProps, PRESET_CHANNELS, MultichannelPnLSectionProps, MultichannelPnLSummary, ChannelExpense

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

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

### Community 76 - "formatEur"
Cohesion: 0.15
Nodes (25): GatewayBentoOverview(), GatewayBentoOverviewProps, GatewayKpiHeader(), GatewayKpiHeaderProps, GatewayAnalyticsSection(), GatewayAnalyticsSectionProps, GatewayCardGrid(), GatewayCardGridProps (+17 more)

### Community 86 - "mirakl/types.ts"
Cohesion: 0.16
Nodes (15): KuantoKustaConditionMapperCardProps, KuantoKustaRulesPanel(), computeEffectiveKuantoKustaPct(), KK_CONDITION_PRESETS, KK_REFERENCE_RATES, KuantoKustaConditionRule, kuantoKustaConditionRuleSchema, KuantoKustaExtraSettings (+7 more)

### Community 90 - "SidebarPeriodSelector.tsx"
Cohesion: 0.11
Nodes (39): CommissionEditDialog(), PRIMARY_PRESETS, SidebarPeriodSelector(), applyPresetKey(), applySelection(), buildHref(), getTargetPath(), openDialog() (+31 more)

### Community 95 - "attributionExecutive.ts"
Cohesion: 0.13
Nodes (27): react, AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout() (+19 more)

### Community 98 - "marketplaces/page.tsx"
Cohesion: 0.06
Nodes (38): @insforge/sdk@1.5.2, @insforge/sdk, AuthFormState, signInAction(), signInSchema, signOutAction(), AdminPage(), POST() (+30 more)

### Community 102 - "DateRangeCalendar.tsx"
Cohesion: 0.32
Nodes (7): DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES, startOfDay()

### Community 105 - "kuantokusta/feedBuilder.ts"
Cohesion: 0.12
Nodes (27): dynamic, GET(), RouteContext, buildKuantoKustaXmlFeed(), BuildKuantoKustaXmlParams, BuildKuantoKustaXmlResult, buildLinkWithUtms(), computeOfferPrices() (+19 more)

### Community 110 - "AdvancedInsightsSection.tsx"
Cohesion: 0.23
Nodes (10): AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta(), AdvancedInsightsData (+2 more)

## Knowledge Gaps
- **8 isolated node(s):** `RFC-4180`, `RFC-4180`, `RFC-4180`, `next/core-web-vitals`, `next/typescript` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 419 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `idealo/feedBuilder.ts`, `MarketplaceSection.tsx`, `idealo/types.ts`, `OrderSecurityTab.tsx`, `clickTracker.ts`, `dependencies`, `ingest/orders/route.ts`, `dependencies`, `package.json`, `Badge`, `[channel]/config/route.ts`, `domain.ts`, `stores/page.tsx`, `next`, `createInsForgeAdminClient`, `postcss.config.mjs`, `assertSameOriginMutation`, `KuantoKustaChannelWorkspace.tsx`, `plugin-download/route.ts`, `lucide-react`, `sync-catalog/route.ts`, `MiraklChannelWorkspace.tsx`, `domain.ts`, `requestGuards.ts`, `MultichannelPnLSection.tsx`, `formatEur`, `SidebarPeriodSelector.tsx`, `marketplaces/page.tsx`, `kuantokusta/feedBuilder.ts`?**
  _High betweenness centrality (0.133) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `idealo/feedBuilder.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13793103448275862 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `MarketplaceSection.tsx`, `cn`, `idealo/types.ts`, `OrderSecurityTab.tsx`, `OrdersHeatmapSection.tsx`, `dependencies`, `dependencies`, `package.json`, `Badge`, `domain.ts`, `stores/page.tsx`, `offerHelpers.ts`, `KuantoKustaChannelWorkspace.tsx`, `MiraklChannelWorkspace.tsx`, `domain.ts`, `categoryTree.ts`, `MultichannelPnLSection.tsx`, `formatEur`, `mirakl/types.ts`, `SidebarPeriodSelector.tsx`, `attributionExecutive.ts`, `marketplaces/page.tsx`, `DateRangeCalendar.tsx`, `AdvancedInsightsSection.tsx`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.13118279569892474 - nodes in this community are weakly interconnected._
- **Why does `react` connect `attributionExecutive.ts` to `MarketplaceSection.tsx`, `cn`, `idealo/types.ts`, `OrderSecurityTab.tsx`, `OrdersHeatmapSection.tsx`, `dependencies`, `dependencies`, `package.json`, `Badge`, `domain.ts`, `stores/page.tsx`, `postcss.config.mjs`, `offerHelpers.ts`, `KuantoKustaChannelWorkspace.tsx`, `lucide-react`, `MiraklChannelWorkspace.tsx`, `categoryTree.ts`, `MultichannelPnLSection.tsx`, `formatEur`, `mirakl/types.ts`, `SidebarPeriodSelector.tsx`, `marketplaces/page.tsx`, `DateRangeCalendar.tsx`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `idealo/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11396011396011396 - nodes in this community are weakly interconnected._