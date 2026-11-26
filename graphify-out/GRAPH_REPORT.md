# Graph Report - endtropia-hub  (2026-11-26)

## Corpus Check
- 260 files · ~962,961 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 1891 nodes · 5131 edges · 107 communities (80 shown, 27 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 154 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fed859b4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- feedBuilder.ts
- clickTracker.ts
- cn
- SidebarPeriodSelector.tsx
- fraudRadar.ts
- react-dom.js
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
- Button
- scripts
- @radix-ui/react-separator
- syncExecutor.ts
- AppSidebar.tsx
- next.config.mjs
- properties
- Input
- stores/page.tsx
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
- ok
- extends
- plugin-download/route.ts
- ri
- public.channel_clicks
- next.config.mjs
- csvBuilder.ts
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
- StoreGatewayCommissionsCard
- merchantId
- merchantName
- packagingUnit
- replica
- size
- sku
- support.js
- twoManHandlingFee
- feedServer.ts
- m
- react.js
- react
- ProductDetailDialog.tsx
- OrderSecurityTab.tsx
- Fn
- ni
- un
- attributionExecutive.ts
- SidebarPeriodSelector
- an
- login/page.tsx
- OrderRecord
- tj
- qe
- DateRangeCalendar.tsx
- j
- L
- Dn
- zt

## God Nodes (most connected - your core abstractions)
1. `lucide-react` - 77 edges
2. `next` - 72 edges
3. `react` - 71 edges
4. `createInsForgeAdminClient()` - 62 edges
5. `Button` - 53 edges
6. `createInsForgeServerClient()` - 52 edges
7. `formatEur()` - 51 edges
8. `cn()` - 50 edges
9. `Badge()` - 49 edges
10. `m()` - 47 edges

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

## Communities (107 total, 27 thin omitted)

### Community 0 - "feedBuilder.ts"
Cohesion: 0.20
Nodes (16): buildDirectLinkWithUtms(), buildIdealoXmlFeed(), BuildIdealoXmlParams, BuildIdealoXmlResult, escapeXml(), formatCategoryPath(), formatIdealoTitle(), formatShippingCost() (+8 more)

### Community 1 - "clickTracker.ts"
Cohesion: 0.18
Nodes (19): dynamic, extractClientIp(), GET(), RouteContext, aggregateClickAudit(), BLEEDER_MIN_CLICKS, BLEEDER_MIN_COST_EUR, buildClickAuditCsv() (+11 more)

### Community 2 - "cn"
Cohesion: 0.13
Nodes (24): Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, DropdownMenuSubContent, DropdownMenuSubTrigger (+16 more)

### Community 3 - "SidebarPeriodSelector.tsx"
Cohesion: 0.14
Nodes (24): PRIMARY_PRESETS, SidebarPeriodSelectorProps, isSameDay(), PeriodDialogSidebar(), PeriodDialogSidebarProps, PeriodFilterBarProps, PRIMARY_PRESETS, CAPITAL_SPANISH_MONTHS (+16 more)

### Community 4 - "fraudRadar.ts"
Cohesion: 0.30
Nodes (17): GET(), RouteContext, auditIdentityCoherence(), analyzeStoreFraudRadar(), FraudIncident, hasIdentityConflict(), isFailedOrCancelled(), areNamesSubstantiallyDifferent() (+9 more)

### Community 5 - "react-dom.js"
Cohesion: 0.04
Nodes (71): $a(), Ab(), bc(), Bd(), be(), Ce(), dd(), de() (+63 more)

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
Nodes (54): GatewayBentoOverview(), GatewayBentoOverviewProps, GatewayKpiHeader(), GatewayKpiHeaderProps, GatewayAnalyticsSection(), GatewayAnalyticsSectionProps, GatewayCardGrid(), GatewayCardGridProps (+46 more)

### Community 10 - "dependencies"
Cohesion: 0.09
Nodes (22): CatalogFilterBar(), CatalogFilterBarProps, CatalogMobileCard(), CatalogMobileCardProps, CatalogSection(), CatalogSectionProps, CatalogTable(), CatalogTableProps (+14 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.10
Nodes (25): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+17 more)

### Community 12 - "ingest/orders/route.ts"
Cohesion: 0.17
Nodes (20): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), POST(), RouteContext, syncBodySchema, boundedString() (+12 more)

### Community 13 - "dependencies"
Cohesion: 0.07
Nodes (27): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, @insforge/sdk@1.5.2, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1 (+19 more)

### Community 14 - "idealo/types.ts"
Cohesion: 0.14
Nodes (16): IdealoAuditTablesProps, CONDITION_GRADES, CONDITION_TYPES, IdealoConditionMapperCardProps, IdealoConditionGrade, idealoConditionGradeSchema, IdealoConditionRule, idealoConditionRuleSchema (+8 more)

### Community 15 - "package.json"
Cohesion: 0.10
Nodes (25): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, tailwindcss@3.4.17, @types/node@^22.15.0 (+17 more)

### Community 16 - "Button"
Cohesion: 0.12
Nodes (24): class-variance-authority, AcceptInviteForm(), AcceptInviteFormProps, AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow, AdminUserRow, fmtEur() (+16 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.13
Nodes (19): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+11 more)

### Community 19 - "syncExecutor.ts"
Cohesion: 0.12
Nodes (21): GET(), handleSyncCron(), POST(), safeEqual(), verifyCronSecret(), MiraklClientOptions, MiraklImportStatusResponse, MiraklMmpClient (+13 more)

### Community 20 - "AppSidebar.tsx"
Cohesion: 0.17
Nodes (18): lucide-react, AppShellProps, AppSidebar(), AppSidebarProps, buildNavGroups(), NavGroup, NavItem, StoreSwitcher() (+10 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "Input"
Cohesion: 0.11
Nodes (14): ClaimedInvite, MemberWithEmail, dynamic, SignupPage(), NewStoreDialog(), PublicSignupForm(), MemberItem, PendingInvite (+6 more)

### Community 24 - "stores/page.tsx"
Cohesion: 0.16
Nodes (18): CatalogPage(), CatalogPageProps, MarketplacesPage(), OperationsPage(), OperationsPageProps, HomePage(), HomePageProps, StoresPage() (+10 more)

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.24
Nodes (8): public.get_store_members_with_email(), public.resolve_user_id_by_email(), idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_users(), public.platform_admins, public.store_invitations, trg_store_invitations_immutable_store_id

### Community 26 - "orderMetrics.ts"
Cohesion: 0.13
Nodes (28): ExpenseDialogProps, ExpenseFormProps, MultichannelPnLSectionProps, ChannelBillingModel, CommissionRule, DEFAULT_GATEWAY_COMMISSIONS, DEFAULT_MARKETPLACE_CHANNELS, estimateGatewayFee() (+20 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "next"
Cohesion: 0.07
Nodes (49): next, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), GET(), RouteContext (+41 more)

### Community 30 - "createInsForgeAdminClient"
Cohesion: 0.12
Nodes (32): GET(), DELETE(), POST(), provisionSchema, GET(), PATCH(), RouteContext, toggleModuleSchema (+24 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 33 - "mirakl/types.ts"
Cohesion: 0.21
Nodes (13): MiraklPriceSimulatorCardProps, calculateOfferPrice(), CalculatePriceParams, CategoryMarginRule, categoryMarginRuleSchema, miraklEnvironmentSchema, MiraklOfferItem, PriceStrategy (+5 more)

### Community 34 - "public.store_members"
Cohesion: 0.16
Nodes (11): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, public.admin_list_stores() (+3 more)

### Community 35 - "assertSameOriginMutation"
Cohesion: 0.11
Nodes (26): zod, crmUpdateSchema, PATCH(), RouteContext, GET(), maskSecret(), PATCH(), RouteContext (+18 more)

### Community 36 - "ok"
Cohesion: 0.09
Nodes (43): aa(), af(), ah(), ai(), bi(), ci(), Dg(), ef() (+35 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "plugin-download/route.ts"
Cohesion: 0.27
Nodes (6): GET(), RouteContext, getWooConnectorTemplate(), buildConfiguredWooPlugin(), escapePhpSingleQuoted(), WooPluginConfig

### Community 39 - "ri"
Cohesion: 0.16
Nodes (43): ac(), Bf(), dh(), b(), c(), d(), e(), f() (+35 more)

### Community 40 - "public.channel_clicks"
Cohesion: 0.15
Nodes (8): public.upsert_products_batch(), idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store, public.get_channel_click_audit(), idx_channel_clicks_ip_burst, public.get_channel_click_audit()

### Community 42 - "csvBuilder.ts"
Cohesion: 0.20
Nodes (17): addNodeIdentifiers(), buildCategoryHierarchyIndex(), CategoryHierarchyIndex, getProductCategoryLayers(), StoreCategoryNode, BuildMiraklCsvParams, BuildMiraklCsvResult, buildMiraklOfferCsv() (+9 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.13
Nodes (19): extractSecret(), POST(), safeEqual(), PATCH(), RouteContext, updateProductSchema, POST(), RouteContext (+11 more)

### Community 48 - "MiraklChannelWorkspace.tsx"
Cohesion: 0.06
Nodes (73): ConfigRow, MarketplacesPageProps, ModuleRow, CategoryCommissionsCard(), CategoryFilterCard(), ChannelRequestDialog(), ChannelRequestDialogProps, ChannelWorkspaceShell() (+65 more)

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
Cohesion: 0.12
Nodes (26): GET(), ordersQuerySchema, CityDistributionSectionProps, DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta(), computePeriodComparison(), formatDayOfWeek() (+18 more)

### Community 53 - "StoreModulesManager.tsx"
Cohesion: 0.14
Nodes (9): AdminPage(), CATEGORY_TITLES, StoreModulesManager(), StoreOption, UiModule, SuperAdminConsole(), MODULE_REGISTRY, ModuleCategory (+1 more)

### Community 54 - "login/page.tsx"
Cohesion: 0.39
Nodes (6): @insforge/sdk, POST(), getAuthCookieOptions(), isHttpsRequest(), config, middleware()

### Community 55 - "MultichannelPnLSection.tsx"
Cohesion: 0.17
Nodes (9): AdvancedInsightsSection(), AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), ExpenseDialog(), ExpenseForm(), PRESET_CHANNELS, MultichannelPnLSection() (+1 more)

### Community 56 - "KpiSummaryCards.tsx"
Cohesion: 0.43
Nodes (6): GrowthPill(), KpiSummaryCards(), KpiSummaryCardsProps, OrdersKpiSummary, RawSqlKpiBundle, PeriodComparison

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "xk"
Cohesion: 0.11
Nodes (32): bj(), Bk(), cf(), $d(), Db(), Dc(), di(), fi() (+24 more)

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

### Community 76 - "StoreGatewayCommissionsCard"
Cohesion: 0.47
Nodes (4): StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions()

### Community 83 - "support.js"
Cohesion: 0.10
Nodes (18): Be(), Bt(), Fe(), Ft(), ge(), H(), Ht(), me() (+10 more)

### Community 86 - "feedServer.ts"
Cohesion: 0.23
Nodes (11): dynamic, GET(), RouteContext, dynamic, GET(), parseIdealoFeedFilename(), IdealoChannelOverride, fetchStoreProducts() (+3 more)

### Community 87 - "m"
Cohesion: 0.11
Nodes (27): Ag(), B(), Bg(), Cc(), cd(), Cg(), df(), Gk() (+19 more)

### Community 88 - "react.js"
Cohesion: 0.13
Nodes (17): B(), C(), D(), E(), fa(), M(), N(), O() (+9 more)

### Community 89 - "react"
Cohesion: 0.21
Nodes (14): react, AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps (+6 more)

### Community 90 - "ProductDetailDialog.tsx"
Cohesion: 0.21
Nodes (14): ProductDetailDialog(), AttributesTab(), DescriptionTab(), GeneralTab(), CommissionEditDialog(), CommissionEditDialogProps, StoreGatewayCommissionsCardProps, DialogContent (+6 more)

### Community 91 - "OrderSecurityTab.tsx"
Cohesion: 0.17
Nodes (17): LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload, OrderForensicDialogProps, TabId, getGatewayLabel(), getStatusBadgeStyle() (+9 more)

### Community 92 - "Fn"
Cohesion: 0.16
Nodes (17): Fn(), d(), h(), k(), m(), N(), w(), x() (+9 more)

### Community 93 - "ni"
Cohesion: 0.18
Nodes (17): Eg(), hc(), Hk(), ia(), jk(), Kk(), Li(), Lk() (+9 more)

### Community 94 - "un"
Cohesion: 0.25
Nodes (15): D(), Dt(), en(), F(), Jt(), K(), le(), Lt() (+7 more)

### Community 95 - "attributionExecutive.ts"
Cohesion: 0.23
Nodes (12): AttributionDetailDrilldownProps, PlatformAttributionTableProps, classifyAttributionRole(), enrichAttributionRows(), FINANCING_PATTERNS, generateAttributionExecutive(), isFinancingSuspect(), AttributionCrossFlowRow (+4 more)

### Community 96 - "SidebarPeriodSelector"
Cohesion: 0.26
Nodes (13): SidebarPeriodSelector(), applyPresetKey(), applySelection(), buildHref(), getTargetPath(), openDialog(), PeriodFilterBar(), applyPresetKey() (+5 more)

### Community 97 - "an"
Cohesion: 0.21
Nodes (11): Ae(), an(), f(), u(), cn(), ln(), sn(), te() (+3 more)

### Community 98 - "login/page.tsx"
Cohesion: 0.26
Nodes (10): AuthFormState, signInAction(), signInSchema, signOutAction(), LoginPage(), LoginPageProps, initialState, LoginForm() (+2 more)

### Community 99 - "OrderRecord"
Cohesion: 0.23
Nodes (11): FraudAndOrdersWorkspaceProps, FraudRadarSectionProps, OrdersTableRowProps, OrdersTableSectionProps, FraudRadarSummary, computeOrderTrust(), OrderTrustInfo, FAILED_ORDER_STATUSES (+3 more)

### Community 100 - "tj"
Cohesion: 0.18
Nodes (12): bh(), ch(), Ck(), Id(), Ie(), ii(), ji(), me() (+4 more)

### Community 101 - "qe"
Cohesion: 0.25
Nodes (8): hn(), jn(), mn(), ne(), Nt(), pn(), qe(), Vn()

### Community 102 - "DateRangeCalendar.tsx"
Cohesion: 0.32
Nodes (7): DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES, startOfDay()

### Community 103 - "j"
Cohesion: 0.29
Nodes (7): Ct(), de(), j(), Ke(), kt(), Ve(), Ze()

### Community 104 - "L"
Cohesion: 0.47
Nodes (6): c(), i(), L(), yn(), c(), u()

### Community 105 - "Dn"
Cohesion: 0.60
Nodes (5): Dn(), b(), f(), l(), u()

### Community 106 - "zt"
Cohesion: 0.40
Nodes (5): Ee(), gt(), it(), on(), zt()

## Knowledge Gaps
- **7 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `RFC-4180`, `Endtropia Hub Scope and Permanent Exclusions` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 449 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `clickTracker.ts`, `SidebarPeriodSelector.tsx`, `fraudRadar.ts`, `formatEur`, `dependencies`, `ingest/orders/route.ts`, `dependencies`, `package.json`, `Button`, `syncExecutor.ts`, `AppSidebar.tsx`, `Input`, `stores/page.tsx`, `createInsForgeAdminClient`, `postcss.config.mjs`, `assertSameOriginMutation`, `plugin-download/route.ts`, `sync-catalog/route.ts`, `MiraklChannelWorkspace.tsx`, `domain.ts`, `StoreModulesManager.tsx`, `login/page.tsx`, `MultichannelPnLSection.tsx`, `feedServer.ts`, `ProductDetailDialog.tsx`, `login/page.tsx`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `RFC-4180` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.13227513227513227 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `AppSidebar.tsx` to `cn`, `SidebarPeriodSelector.tsx`, `formatEur`, `dependencies`, `dependencies`, `idealo/types.ts`, `package.json`, `Button`, `Input`, `stores/page.tsx`, `next`, `createInsForgeAdminClient`, `mirakl/types.ts`, `MiraklChannelWorkspace.tsx`, `domain.ts`, `StoreModulesManager.tsx`, `MultichannelPnLSection.tsx`, `KpiSummaryCards.tsx`, `react`, `ProductDetailDialog.tsx`, `OrderSecurityTab.tsx`, `login/page.tsx`, `DateRangeCalendar.tsx`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `SidebarPeriodSelector.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.135632183908046 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `cn`, `SidebarPeriodSelector.tsx`, `formatEur`, `dependencies`, `dependencies`, `package.json`, `Button`, `AppSidebar.tsx`, `Input`, `stores/page.tsx`, `postcss.config.mjs`, `mirakl/types.ts`, `MiraklChannelWorkspace.tsx`, `utils.ts`, `StoreModulesManager.tsx`, `MultichannelPnLSection.tsx`, `ProductDetailDialog.tsx`, `OrderSecurityTab.tsx`, `login/page.tsx`, `DateRangeCalendar.tsx`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `react-dom.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04169787765293383 - nodes in this community are weakly interconnected._