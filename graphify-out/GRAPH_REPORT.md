# Graph Report - endtropia-hub  (2026-11-26)

## Corpus Check
- 271 files · ~971,048 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 1959 nodes · 5384 edges · 113 communities (85 shown, 28 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 154 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c2026408`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- feedBuilder.ts
- clickTracker.ts
- cn
- SidebarPeriodSelector.tsx
- OrderSecurityTab.tsx
- react-dom.js
- cn
- public.upsert_orders_batch
- public.upsert_orders_batch
- OrdersHeatmapSection.tsx
- dependencies
- 20261118130920_multitenant-core.sql
- ingest/orders/route.ts
- dependencies
- lucide-react
- package.json
- react
- scripts
- @radix-ui/react-separator
- [channel]/config/route.ts
- AppSidebar.tsx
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
- MiraklPriceSimulatorCard.tsx
- public.store_members
- assertSameOriginMutation
- ia
- extends
- plugin-download/route.ts
- ri
- public.channel_clicks
- next.config.mjs
- mirakl/types.ts
- postcss.config.mjs
- sync-catalog/route.ts
- MiraklChannelWorkspace.tsx
- properties
- type
- utils.ts
- domain.ts
- StoreModulesManager.tsx
- login/page.tsx
- MultichannelPnLSection.tsx
- KpiSummaryCards.tsx
- eans
- xk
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
- support.js
- twoManHandlingFee
- kuantokusta/types.ts
- m
- react.js
- react
- ProductDetailDialog.tsx
- MarketplaceSection.tsx
- Fn
- qt
- un
- attributionExecutive.ts
- SidebarPeriodSelector
- an
- login/page.tsx
- ok
- tj
- qe
- DateRangeCalendar.tsx
- j
- L
- kuantokusta/feedBuilder.ts
- Button
- kuantokusta/feedServer.ts
- configDiff.ts
- ChannelTabId
- AdvancedInsightsSection.tsx
- DeviceAnalyticsSection.tsx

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
- `xt()` --indirect_call--> `pe()`  [INFERRED]
  Marketplaces – Propuesta UX-project/_runtime/support.js → Marketplaces – Propuesta UX-project/_runtime/react-dom.js
- `un()` --indirect_call--> `we()`  [INFERRED]
  Marketplaces – Propuesta UX-project/_runtime/support.js → Marketplaces – Propuesta UX-project/_runtime/react-dom.js
- `dh()` --indirect_call--> `Ke()`  [INFERRED]
  Marketplaces – Propuesta UX-project/_runtime/react-dom.js → Marketplaces – Propuesta UX-project/_runtime/support.js
- `th()` --indirect_call--> `S()`  [INFERRED]
  Marketplaces – Propuesta UX-project/_runtime/react-dom.js → Marketplaces – Propuesta UX-project/_runtime/react.js
- `ld()` --indirect_call--> `S()`  [INFERRED]
  Marketplaces – Propuesta UX-project/_runtime/react-dom.js → Marketplaces – Propuesta UX-project/_runtime/react.js

## Import Cycles
- None detected.

## Communities (113 total, 28 thin omitted)

### Community 0 - "feedBuilder.ts"
Cohesion: 0.12
Nodes (28): dynamic, GET(), buildDirectLinkWithUtms(), buildIdealoXmlFeed(), BuildIdealoXmlParams, BuildIdealoXmlResult, escapeXml(), formatCategoryPath() (+20 more)

### Community 1 - "clickTracker.ts"
Cohesion: 0.14
Nodes (23): dynamic, GET(), RouteContext, dynamic, extractClientIp(), GET(), RouteContext, aggregateClickAudit() (+15 more)

### Community 2 - "cn"
Cohesion: 0.13
Nodes (24): Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, DropdownMenuSubContent, DropdownMenuSubTrigger (+16 more)

### Community 3 - "SidebarPeriodSelector.tsx"
Cohesion: 0.14
Nodes (22): PRIMARY_PRESETS, SidebarPeriodSelectorProps, isSameDay(), PeriodDialogSidebar(), PeriodDialogSidebarProps, PeriodFilterBarProps, CAPITAL_SPANISH_MONTHS, compute12MonthOptions() (+14 more)

### Community 4 - "OrderSecurityTab.tsx"
Cohesion: 0.09
Nodes (49): GET(), RouteContext, FraudAndOrdersWorkspaceProps, FraudRadarSectionProps, LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload (+41 more)

### Community 5 - "react-dom.js"
Cohesion: 0.04
Nodes (72): $a(), Ab(), Ag(), bc(), Bd(), be(), Bg(), Cc() (+64 more)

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
Cohesion: 0.07
Nodes (27): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, @insforge/sdk@1.5.2, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1 (+19 more)

### Community 14 - "lucide-react"
Cohesion: 0.10
Nodes (32): lucide-react, fmtEur(), IdealoAuditTables(), IdealoAuditTablesProps, IdealoChannelWorkspace(), IdealoClickAuditCard(), IdealoClickAuditCardProps, PERIOD_NAMES (+24 more)

### Community 15 - "package.json"
Cohesion: 0.10
Nodes (25): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, tailwindcss@3.4.17, @types/node@^22.15.0 (+17 more)

### Community 16 - "react"
Cohesion: 0.09
Nodes (29): class-variance-authority, react, ClaimedInvite, MemberWithEmail, dynamic, InvitePage(), InvitePageProps, dynamic (+21 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.13
Nodes (19): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+11 more)

### Community 19 - "[channel]/config/route.ts"
Cohesion: 0.10
Nodes (27): GET(), handleSyncCron(), POST(), safeEqual(), verifyCronSecret(), GET(), PUT(), RouteContext (+19 more)

### Community 20 - "AppSidebar.tsx"
Cohesion: 0.17
Nodes (18): AppShellProps, AppSidebar(), AppSidebarProps, buildNavGroups(), NavGroup, NavItem, StoreSwitcher(), StoreSwitcherProps (+10 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "stores/page.tsx"
Cohesion: 0.09
Nodes (17): StoresPage(), StoresPageProps, CommissionEditDialogProps, NewStoreDialog(), handleSubmit(), StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission() (+9 more)

### Community 24 - "app/page.tsx"
Cohesion: 0.19
Nodes (14): AdminPage(), CatalogPage(), CatalogPageProps, OperationsPage(), OperationsPageProps, HomePage(), HomePageProps, StoreModulesManager() (+6 more)

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.24
Nodes (8): public.get_store_members_with_email(), public.resolve_user_id_by_email(), idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_users(), public.platform_admins, public.store_invitations, trg_store_invitations_immutable_store_id

### Community 26 - "orderMetrics.ts"
Cohesion: 0.44
Nodes (9): estimateGatewayFee(), normalizeChannelSlug(), resolveGatewayKey(), computeGatewayMetrics(), computeMultichannelPnL(), computeOrdersKpis(), computePlatformAttribution(), r1() (+1 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "next"
Cohesion: 0.07
Nodes (48): DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), crmUpdateSchema, PATCH(), RouteContext (+40 more)

### Community 30 - "createInsForgeAdminClient"
Cohesion: 0.15
Nodes (27): GET(), DELETE(), POST(), provisionSchema, GET(), PATCH(), RouteContext, toggleModuleSchema (+19 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 33 - "MiraklPriceSimulatorCard.tsx"
Cohesion: 0.54
Nodes (6): MiraklPriceSimulatorCard(), MiraklPriceSimulatorCardProps, calculateOfferPrice(), CalculatePriceParams, PriceStrategy, RoundStrategy

### Community 34 - "public.store_members"
Cohesion: 0.16
Nodes (11): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, public.admin_list_stores() (+3 more)

### Community 35 - "assertSameOriginMutation"
Cohesion: 0.14
Nodes (18): next, GET(), maskSecret(), PATCH(), RouteContext, updateIntegrationSchema, POST(), RouteContext (+10 more)

### Community 36 - "ia"
Cohesion: 0.09
Nodes (38): ah(), fb(), $g(), gf(), gi(), hi(), ia(), ic() (+30 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "plugin-download/route.ts"
Cohesion: 0.25
Nodes (7): GET(), RouteContext, getTrustedAppOrigin(), getWooConnectorTemplate(), buildConfiguredWooPlugin(), escapePhpSingleQuoted(), WooPluginConfig

### Community 39 - "ri"
Cohesion: 0.15
Nodes (43): aa(), ac(), Bf(), dh(), b(), c(), d(), e() (+35 more)

### Community 40 - "public.channel_clicks"
Cohesion: 0.15
Nodes (8): public.upsert_products_batch(), idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "mirakl/types.ts"
Cohesion: 0.12
Nodes (26): MiraklClientOptions, MiraklImportStatusResponse, MiraklUploadResponse, BuildMiraklCsvParams, BuildMiraklCsvResult, buildMiraklOfferCsv(), ChannelOverrideItem, ConditionResolution (+18 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.13
Nodes (20): zod, extractSecret(), POST(), safeEqual(), PATCH(), RouteContext, updateProductSchema, POST() (+12 more)

### Community 48 - "MiraklChannelWorkspace.tsx"
Cohesion: 0.12
Nodes (23): ConfigRow, MarketplacesPage(), MarketplacesPageProps, ModuleRow, CategoryCommissionsCard(), ConditionMapperCard(), MiraklChannelWorkspaceProps, PcComponentesConfigCard() (+15 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "utils.ts"
Cohesion: 0.15
Nodes (10): clsx@^2.1.1, @radix-ui/react-separator@^1.2.0, @radix-ui/react-tooltip@^1.4.1, tailwind-merge@^3.7.0, clsx, @radix-ui/react-separator, @radix-ui/react-tooltip, tailwind-merge (+2 more)

### Community 52 - "domain.ts"
Cohesion: 0.10
Nodes (33): GET(), ordersQuerySchema, computePeriodComparison(), formatDayOfWeek(), normalizeCities(), normalizeDevices(), SPANISH_DAYS, MultichannelPnLRow (+25 more)

### Community 53 - "StoreModulesManager.tsx"
Cohesion: 0.28
Nodes (6): CATEGORY_TITLES, StoreOption, UiModule, MODULE_REGISTRY, ModuleCategory, ModuleDefinition

### Community 54 - "login/page.tsx"
Cohesion: 0.39
Nodes (6): @insforge/sdk, POST(), getAuthCookieOptions(), isHttpsRequest(), config, middleware()

### Community 55 - "MultichannelPnLSection.tsx"
Cohesion: 0.20
Nodes (9): ExpenseDialog(), ExpenseDialogProps, ExpenseForm(), ExpenseFormProps, PRESET_CHANNELS, MultichannelPnLSection(), MultichannelPnLSectionProps, usePersistentState() (+1 more)

### Community 56 - "KpiSummaryCards.tsx"
Cohesion: 0.60
Nodes (4): GrowthPill(), KpiSummaryCards(), KpiSummaryCardsProps, PeriodComparison

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "xk"
Cohesion: 0.09
Nodes (39): af(), B(), bj(), Bk(), cf(), $d(), Db(), Dc() (+31 more)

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

### Community 83 - "support.js"
Cohesion: 0.10
Nodes (18): Be(), Ct(), de(), Fe(), Ht(), it(), me(), _n() (+10 more)

### Community 86 - "kuantokusta/types.ts"
Cohesion: 0.15
Nodes (23): CategoryFilterCard(), KuantoKustaChannelWorkspace(), KuantoKustaConditionMapperCard(), KuantoKustaConditionMapperCardProps, KuantoKustaRulesPanel(), KuantoKustaRulesPanelProps, KuantoKustaFeedUrlCard(), KuantoKustaFeedUrlCardProps (+15 more)

### Community 87 - "m"
Cohesion: 0.13
Nodes (25): df(), Eg(), Gk(), $h(), hc(), jd(), Kh(), Li() (+17 more)

### Community 88 - "react.js"
Cohesion: 0.12
Nodes (16): B(), C(), D(), E(), fa(), M(), N(), O() (+8 more)

### Community 89 - "react"
Cohesion: 0.35
Nodes (7): AttributionCrossFlowMatrix(), AttributionDetailDrilldown(), AttributionDetailedTable(), AttributionExecutiveCallout(), AttributionVisualCards(), RoleBadge(), PlatformAttributionTable()

### Community 90 - "ProductDetailDialog.tsx"
Cohesion: 0.37
Nodes (8): CommissionEditDialog(), PRIMARY_PRESETS, DialogContent, DialogDescription, DialogFooter(), DialogHeader(), DialogOverlay, DialogTitle

### Community 91 - "MarketplaceSection.tsx"
Cohesion: 0.15
Nodes (24): ChannelRequestDialog(), ChannelRequestDialogProps, formatShortDate(), MarketplaceCatalogView(), MarketplaceCatalogViewProps, StatusFilter, formatRelativeTime(), formatShortDate() (+16 more)

### Community 92 - "Fn"
Cohesion: 0.23
Nodes (12): Fn(), d(), h(), k(), m(), N(), w(), x() (+4 more)

### Community 93 - "qt"
Cohesion: 0.29
Nodes (8): Kk(), Bt(), Ft(), ge(), H(), qt(), Wt(), ye()

### Community 94 - "un"
Cohesion: 0.21
Nodes (17): D(), Dt(), en(), F(), gt(), Jt(), K(), le() (+9 more)

### Community 95 - "attributionExecutive.ts"
Cohesion: 0.16
Nodes (17): AttributionCrossFlowMatrixProps, AttributionDetailDrilldownProps, AttributionDetailedTableProps, AttributionExecutiveCalloutProps, AttributionVisualCardsProps, PlatformAttributionTableProps, AttributionExecutiveReport, classifyAttributionRole() (+9 more)

### Community 96 - "SidebarPeriodSelector"
Cohesion: 0.26
Nodes (13): SidebarPeriodSelector(), applyPresetKey(), applySelection(), buildHref(), getTargetPath(), openDialog(), PeriodFilterBar(), applyPresetKey() (+5 more)

### Community 97 - "an"
Cohesion: 0.21
Nodes (11): Ae(), an(), f(), u(), cn(), ln(), sn(), te() (+3 more)

### Community 98 - "login/page.tsx"
Cohesion: 0.24
Nodes (10): AuthFormState, signInAction(), signInSchema, signOutAction(), LoginPage(), LoginPageProps, initialState, LoginForm() (+2 more)

### Community 99 - "ok"
Cohesion: 0.16
Nodes (19): ai(), bi(), ci(), Dg(), ef(), Eh(), hb(), kb() (+11 more)

### Community 100 - "tj"
Cohesion: 0.25
Nodes (9): bh(), ch(), Ck(), Ie(), me(), Qc(), sj(), tj() (+1 more)

### Community 101 - "qe"
Cohesion: 0.25
Nodes (8): hn(), jn(), mn(), ne(), Nt(), pn(), qe(), Vn()

### Community 102 - "DateRangeCalendar.tsx"
Cohesion: 0.32
Nodes (7): DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES, startOfDay()

### Community 103 - "j"
Cohesion: 0.33
Nodes (6): Ee(), j(), Ke(), kt(), Ve(), Ze()

### Community 104 - "L"
Cohesion: 0.21
Nodes (13): c(), i(), Dn(), b(), f(), l(), u(), gn() (+5 more)

### Community 105 - "kuantokusta/feedBuilder.ts"
Cohesion: 0.19
Nodes (18): buildKuantoKustaXmlFeed(), BuildKuantoKustaXmlParams, BuildKuantoKustaXmlResult, buildLinkWithUtms(), computeOfferPrices(), CONDITION_CATEGORY_WORDS, escapeXml(), extractCategoryPairs() (+10 more)

### Community 106 - "Button"
Cohesion: 0.24
Nodes (10): FraudAndOrdersWorkspace(), FraudRadarSection(), OrderForensicDialog(), OrdersTableRow(), OrdersTableSection(), StatusFilter, SyncOrdersButtonProps, Button (+2 more)

### Community 107 - "kuantokusta/feedServer.ts"
Cohesion: 0.21
Nodes (11): dynamic, GET(), RouteContext, KuantoKustaChannelOverride, KuantoKustaProductItem, fetchStoreProducts(), safeTokenEqual(), serveKuantoKustaXmlFeed() (+3 more)

### Community 108 - "configDiff.ts"
Cohesion: 0.36
Nodes (10): computeIdealoConfigDiff(), computeKuantoKustaConfigDiff(), computeMiraklConfigDiff(), recordChange(), sameStringSet(), stableStringify(), baseIdealo, baseKuantoKusta (+2 more)

### Community 109 - "ChannelTabId"
Cohesion: 0.28
Nodes (8): ChannelWorkspaceShell(), ChannelWorkspaceShellProps, STATUS_TONE_CLS, IdealoChannelWorkspaceProps, KuantoKustaChannelWorkspaceProps, ChannelTabId, getImplementedChannels(), ChannelConfigDiff

### Community 110 - "AdvancedInsightsSection.tsx"
Cohesion: 0.36
Nodes (6): AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), CityDistributionSectionProps, AdvancedInsightsData, CityMetricRow

### Community 112 - "DeviceAnalyticsSection.tsx"
Cohesion: 0.60
Nodes (4): DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta(), DeviceMetricRow

## Knowledge Gaps
- **7 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `RFC-4180`, `Endtropia Hub Scope and Permanent Exclusions` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 458 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `assertSameOriginMutation` to `feedBuilder.ts`, `clickTracker.ts`, `SidebarPeriodSelector.tsx`, `OrderSecurityTab.tsx`, `dependencies`, `ingest/orders/route.ts`, `dependencies`, `lucide-react`, `package.json`, `react`, `[channel]/config/route.ts`, `AppSidebar.tsx`, `stores/page.tsx`, `app/page.tsx`, `next`, `createInsForgeAdminClient`, `postcss.config.mjs`, `plugin-download/route.ts`, `sync-catalog/route.ts`, `MiraklChannelWorkspace.tsx`, `domain.ts`, `login/page.tsx`, `MultichannelPnLSection.tsx`, `formatEur`, `kuantokusta/types.ts`, `ProductDetailDialog.tsx`, `MarketplaceSection.tsx`, `login/page.tsx`, `Button`, `kuantokusta/feedServer.ts`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `RFC-4180` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `feedBuilder.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12121212121212122 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `cn`, `SidebarPeriodSelector.tsx`, `OrderSecurityTab.tsx`, `OrdersHeatmapSection.tsx`, `dependencies`, `dependencies`, `package.json`, `react`, `AppSidebar.tsx`, `stores/page.tsx`, `MiraklPriceSimulatorCard.tsx`, `MiraklChannelWorkspace.tsx`, `StoreModulesManager.tsx`, `MultichannelPnLSection.tsx`, `KpiSummaryCards.tsx`, `formatEur`, `kuantokusta/types.ts`, `react`, `ProductDetailDialog.tsx`, `MarketplaceSection.tsx`, `attributionExecutive.ts`, `login/page.tsx`, `DateRangeCalendar.tsx`, `Button`, `ChannelTabId`, `AdvancedInsightsSection.tsx`, `DeviceAnalyticsSection.tsx`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `clickTracker.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1396011396011396 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `cn`, `SidebarPeriodSelector.tsx`, `OrderSecurityTab.tsx`, `OrdersHeatmapSection.tsx`, `dependencies`, `dependencies`, `lucide-react`, `package.json`, `AppSidebar.tsx`, `stores/page.tsx`, `postcss.config.mjs`, `MiraklPriceSimulatorCard.tsx`, `MiraklChannelWorkspace.tsx`, `utils.ts`, `StoreModulesManager.tsx`, `MultichannelPnLSection.tsx`, `formatEur`, `kuantokusta/types.ts`, `react`, `ProductDetailDialog.tsx`, `MarketplaceSection.tsx`, `attributionExecutive.ts`, `login/page.tsx`, `DateRangeCalendar.tsx`, `Button`, `ChannelTabId`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.13227513227513227 - nodes in this community are weakly interconnected._