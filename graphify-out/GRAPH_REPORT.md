# Graph Report - endtropia-hub  (2026-11-25)

## Corpus Check
- 237 files · ~942,831 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 1392 nodes · 3670 edges · 82 communities (54 shown, 28 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2b694b12`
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
- Input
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
- getStoreMetricsData.ts
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- next
- createInsForgeAdminClient
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- mirakl/types.ts
- public.store_members
- assertSameOriginMutation
- NavTabs.tsx
- extends
- plugin-download/route.ts
- modules/route.ts
- public.channel_clicks
- next.config.mjs
- csvBuilder.ts
- postcss.config.mjs
- sync-catalog/route.ts
- lucide-react
- properties
- type
- tailwindcss
- clsx
- login/page.tsx
- requestGuards.ts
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
1. `lucide-react` - 68 edges
2. `next` - 65 edges
3. `react` - 64 edges
4. `createInsForgeAdminClient()` - 62 edges
5. `Button` - 53 edges
6. `formatEur()` - 51 edges
7. `cn()` - 50 edges
8. `createInsForgeServerClient()` - 48 edges
9. `Badge()` - 45 edges
10. `requireStoreRole()` - 43 edges

## Surprising Connections (you probably didn't know these)
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `public.find_order_forensic_candidates()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118163539_security-hardening.sql → migrations/20261118130920_multitenant-core.sql
- `GET()` --calls--> `createInsForgeServerClient()`  [EXTRACTED]
  src/app/api/expenses/route.ts → src/lib/insforge/server.ts
- `POST()` --indirect_call--> `sanitizeCatalogItem()`  [INFERRED]
  src/app/api/stores/[id]/sync-catalog/route.ts → src/lib/catalog/productMappers.ts
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts

## Import Cycles
- None detected.

## Communities (82 total, 28 thin omitted)

### Community 0 - "feedBuilder.ts"
Cohesion: 0.13
Nodes (26): dynamic, fetchStoreProducts(), GET(), safeTokenEqual(), buildDirectLinkWithUtms(), buildIdealoXmlFeed(), BuildIdealoXmlParams, BuildIdealoXmlResult (+18 more)

### Community 1 - "idealo/types.ts"
Cohesion: 0.11
Nodes (25): GET(), resolveStartDate(), RouteContext, dynamic, extractClientIp(), GET(), RouteContext, aggregateClickAudit() (+17 more)

### Community 2 - "cn"
Cohesion: 0.13
Nodes (24): Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, SelectContent, SelectItem (+16 more)

### Community 3 - "SidebarPeriodSelector.tsx"
Cohesion: 0.06
Nodes (64): GET(), ordersQuerySchema, CommissionEditDialog(), CommissionEditDialogProps, DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS (+56 more)

### Community 4 - "fraudRadar.ts"
Cohesion: 0.10
Nodes (44): GET(), RouteContext, FraudAndOrdersWorkspaceProps, FraudRadarSectionProps, LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload (+36 more)

### Community 5 - "stores/page.tsx"
Cohesion: 0.10
Nodes (14): StoresPage(), StoresPageProps, StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions(), IntegrationSummary, StoreIntegrationCard() (+6 more)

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
Cohesion: 0.08
Nodes (51): GatewayBentoOverview(), GatewayBentoOverviewProps, GatewayKpiHeader(), GatewayKpiHeaderProps, GatewayAnalyticsSection(), GatewayAnalyticsSectionProps, GatewayCardGrid(), GatewayCardGridProps (+43 more)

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
Nodes (30): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-select@^2.4.1 (+22 more)

### Community 14 - "Input"
Cohesion: 0.15
Nodes (15): signInAction(), LoginPage(), LoginPageProps, dynamic, SignupPage(), initialState, LoginForm(), LoginFormProps (+7 more)

### Community 15 - "package.json"
Cohesion: 0.12
Nodes (22): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/react@^19.1.0 (+14 more)

### Community 16 - "react"
Cohesion: 0.19
Nodes (10): react, AcceptInviteFormProps, ExpenseDialog(), ExpenseForm(), PRESET_CHANNELS, MultichannelPnLSection(), SyncOrdersButtonProps, Button (+2 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.12
Nodes (20): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+12 more)

### Community 19 - "syncExecutor.ts"
Cohesion: 0.14
Nodes (18): GET(), handleSyncCron(), POST(), safeEqual(), verifyCronSecret(), SyncStatusCardProps, MiraklMmpClient, BuildMiraklCsvResult (+10 more)

### Community 20 - "Badge"
Cohesion: 0.16
Nodes (15): class-variance-authority, dynamic, InvitePage(), InvitePageProps, AcceptInviteForm(), AuditPeriod, IdealoClickAuditCardProps, PERIOD_LABELS (+7 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "properties"
Cohesion: 0.06
Nodes (31): type, type, type, type, type, type, type, type (+23 more)

### Community 23 - "StoreMembersSection.tsx"
Cohesion: 0.16
Nodes (12): ClaimedInvite, MemberWithEmail, AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow, AdminUserRow, MemberItem, PendingInvite (+4 more)

### Community 24 - "domain.ts"
Cohesion: 0.05
Nodes (54): AdminPage(), CatalogPage(), CatalogPageProps, MarketplacesPage(), MarketplacesPageProps, OperationsPage(), OperationsPageProps, HomePage() (+46 more)

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.24
Nodes (8): public.get_store_members_with_email(), public.resolve_user_id_by_email(), idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_users(), public.platform_admins, public.store_invitations, trg_store_invitations_immutable_store_id

### Community 26 - "getStoreMetricsData.ts"
Cohesion: 0.06
Nodes (69): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps (+61 more)

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "next"
Cohesion: 0.10
Nodes (39): next, zod, crmUpdateSchema, RouteContext, GET(), RouteContext, commissionItemSchema, GET() (+31 more)

### Community 30 - "createInsForgeAdminClient"
Cohesion: 0.22
Nodes (17): DELETE(), POST(), provisionSchema, POST(), signupSchema, acceptSchema, POST(), ROLE_RANK (+9 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 33 - "mirakl/types.ts"
Cohesion: 0.13
Nodes (19): MiraklClientOptions, MiraklImportStatusResponse, MiraklUploadResponse, BuildMiraklCsvParams, CalculatePriceParams, CategoryMarginRule, categoryMarginRuleSchema, MarketplaceConfigInput (+11 more)

### Community 34 - "public.store_members"
Cohesion: 0.16
Nodes (11): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, public.admin_list_stores() (+3 more)

### Community 35 - "assertSameOriginMutation"
Cohesion: 0.17
Nodes (14): DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), PATCH(), DELETE(), GET() (+6 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "plugin-download/route.ts"
Cohesion: 0.25
Nodes (7): GET(), RouteContext, getTrustedAppOrigin(), getWooConnectorTemplate(), buildConfiguredWooPlugin(), escapePhpSingleQuoted(), WooPluginConfig

### Community 39 - "modules/route.ts"
Cohesion: 0.29
Nodes (8): GET(), GET(), PATCH(), RouteContext, toggleModuleSchema, isKnownModule(), requireSuperAdmin(), SuperAdminCheck

### Community 40 - "public.channel_clicks"
Cohesion: 0.70
Nodes (4): idx_channel_clicks_dedup, idx_channel_clicks_store_channel_time, public.channel_clicks, trg_channel_clicks_immutable_store

### Community 42 - "csvBuilder.ts"
Cohesion: 0.24
Nodes (10): buildMiraklOfferCsv(), ConditionResolution, escapeCsvField(), isProductInCategoryFilter(), ProductCatalogItem, resolveCategoryMarkupPct(), resolveConditionStateCode(), RFC-4180 (+2 more)

### Community 47 - "sync-catalog/route.ts"
Cohesion: 0.18
Nodes (13): extractSecret(), POST(), safeEqual(), computeProductContentHash(), HashableProductData, RawWooCatalogItem, sanitizeCatalogItem(), SanitizedProductPayload (+5 more)

### Community 48 - "lucide-react"
Cohesion: 0.15
Nodes (22): lucide-react, CategoryCommissionsCard(), CategoryFilterCard(), ConditionMapperCard(), IdealoChannelPanel(), IdealoChannelPanelProps, IdealoClickAuditCard(), MarketplaceSection() (+14 more)

### Community 49 - "properties"
Cohesion: 0.09
Nodes (23): type, type, type, type, type, type, properties, type (+15 more)

### Community 50 - "type"
Cohesion: 0.09
Nodes (22): items, type, items, type, items, type, items, type (+14 more)

### Community 51 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

### Community 52 - "clsx"
Cohesion: 0.33
Nodes (4): clsx@^2.1.1, @radix-ui/react-dropdown-menu@^2.2.1, clsx, @radix-ui/react-dropdown-menu

### Community 54 - "login/page.tsx"
Cohesion: 0.24
Nodes (10): @insforge/sdk@1.5.2, @insforge/sdk, AuthFormState, signInSchema, signOutAction(), POST(), getAuthCookieOptions(), isHttpsRequest() (+2 more)

### Community 56 - "requestGuards.ts"
Cohesion: 0.19
Nodes (10): GET(), maskSecret(), RouteContext, updateIntegrationSchema, generateFeedToken(), PUT(), putBodySchema, RouteContext (+2 more)

### Community 60 - "eans"
Cohesion: 0.67
Nodes (3): items, type, eans

### Community 61 - "urlSafety.ts"
Cohesion: 0.15
Nodes (15): PATCH(), POST(), RouteContext, syncCatalogBodySchema, POST(), RouteContext, syncBodySchema, POST() (+7 more)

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
- **7 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `RFC-4180`, `Endtropia Hub Scope and Permanent Exclusions` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 391 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `feedBuilder.ts`, `idealo/types.ts`, `SidebarPeriodSelector.tsx`, `fraudRadar.ts`, `stores/page.tsx`, `formatEur`, `dependencies`, `ingest/orders/route.ts`, `dependencies`, `Input`, `package.json`, `react`, `syncExecutor.ts`, `Badge`, `domain.ts`, `createInsForgeAdminClient`, `postcss.config.mjs`, `assertSameOriginMutation`, `NavTabs.tsx`, `plugin-download/route.ts`, `modules/route.ts`, `sync-catalog/route.ts`, `login/page.tsx`, `requestGuards.ts`, `urlSafety.ts`?**
  _High betweenness centrality (0.121) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `RFC-4180` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `feedBuilder.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13118279569892474 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `cn`, `SidebarPeriodSelector.tsx`, `NavTabs.tsx`, `stores/page.tsx`, `fraudRadar.ts`, `formatEur`, `dependencies`, `dependencies`, `Input`, `package.json`, `react`, `Badge`, `StoreMembersSection.tsx`, `domain.ts`, `getStoreMetricsData.ts`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `idealo/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11494252873563218 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `cn`, `SidebarPeriodSelector.tsx`, `fraudRadar.ts`, `stores/page.tsx`, `formatEur`, `dependencies`, `dependencies`, `Input`, `package.json`, `lucide-react`, `Badge`, `StoreMembersSection.tsx`, `domain.ts`, `getStoreMetricsData.ts`, `postcss.config.mjs`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.13118279569892474 - nodes in this community are weakly interconnected._