# Graph Report - endtropia-hub  (2026-11-21)

## Corpus Check
- 177 files · ~902,213 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .example 1, .css 1)

## Summary
- 989 nodes · 2718 edges · 47 communities (38 shown, 9 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4785be9c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- react
- domain.ts
- domain.ts
- getStoreMetricsData.ts
- stores/page.tsx
- 20261118130920_multitenant-core.sql
- cn
- public.upsert_orders_batch
- public.upsert_orders_batch
- domain.ts
- dependencies
- 20261118130920_multitenant-core.sql
- ingest/orders/route.ts
- dependencies
- components.json
- package.json
- stores/page.tsx
- scripts
- @radix-ui/react-separator
- PlatformAttributionTable.tsx
- lucide-react
- next.config.mjs
- next
- StoreMembersSection.tsx
- app/page.tsx
- 20261118193320_custom-gateway-commissions.sql
- next.config.mjs
- sync-catalog/route.ts
- StoreGatewayCommissionsCard.tsx
- plugin-download/route.ts
- DateRangeCalendar.tsx
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- requestGuards.ts
- public.store_members
- @radix-ui/react-separator
- public.get_store_advanced_insights
- extends
- tailwindcss
- public.get_store_advanced_insights
- public.get_store_kpi_bundle
- next.config.mjs
- @radix-ui/react-dropdown-menu
- react-dom@^19.1.0
- postcss.config.mjs

## God Nodes (most connected - your core abstractions)
1. `lucide-react` - 53 edges
2. `react` - 51 edges
3. `Button` - 51 edges
4. `formatEur()` - 51 edges
5. `cn()` - 50 edges
6. `next` - 48 edges
7. `createInsForgeAdminClient()` - 41 edges
8. `Badge()` - 37 edges
9. `createInsForgeServerClient()` - 34 edges
10. `assertSameOriginMutation()` - 33 edges

## Surprising Connections (you probably didn't know these)
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `public.find_order_forensic_candidates()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118163539_security-hardening.sql → migrations/20261118130920_multitenant-core.sql
- `public.get_store_advanced_insights()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118221735_store-advanced-insights.sql → migrations/20261118130920_multitenant-core.sql
- `public.get_store_advanced_insights()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261119114648_accurate-device-insights.sql → migrations/20261118130920_multitenant-core.sql
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261120111034_kpi-bundle-platform-details.sql → migrations/20261118130920_multitenant-core.sql

## Import Cycles
- None detected.

## Communities (47 total, 9 thin omitted)

### Community 0 - "react"
Cohesion: 0.15
Nodes (14): class-variance-authority, react, AdminDirectorySection(), ExpenseDialog(), ExpenseForm(), PRESET_CHANNELS, FraudRadarSection(), PublicSignupForm() (+6 more)

### Community 1 - "domain.ts"
Cohesion: 0.08
Nodes (52): GET(), ordersQuerySchema, ExpenseDialogProps, ExpenseFormProps, GrowthPill(), KpiSummaryCards(), KpiSummaryCardsProps, MultichannelPnLSectionProps (+44 more)

### Community 2 - "domain.ts"
Cohesion: 0.09
Nodes (33): StoreSwitcher(), StoreSwitcherProps, ThemeToggle(), Card, CardContent, CardDescription, CardFooter, CardHeader (+25 more)

### Community 3 - "getStoreMetricsData.ts"
Cohesion: 0.12
Nodes (28): CommissionEditDialog(), isSameDay(), PeriodDialogSidebar(), PeriodDialogSidebarProps, PeriodFilterBar(), applySelection(), openDialog(), PRIMARY_PRESETS (+20 more)

### Community 4 - "stores/page.tsx"
Cohesion: 0.09
Nodes (50): GET(), RouteContext, FraudAndOrdersWorkspaceProps, FraudRadarSectionProps, LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload (+42 more)

### Community 5 - "20261118130920_multitenant-core.sql"
Cohesion: 0.14
Nodes (27): next, zod, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), crmUpdateSchema (+19 more)

### Community 6 - "cn"
Cohesion: 0.11
Nodes (27): Endtropia Hub Scope and Permanent Exclusions, InsForge SSR Auth and Admin Client Architecture, Mandatory Phase Closure Checklist, Ponytail Engineering Standards and 300-Line Limit, Strict Multi-Tenant RLS Security Rules, Mandatory Session Startup Order, WooCommerce Zero-Overhead Rules, Migration 20261118130920_multitenant-core.sql (+19 more)

### Community 7 - "public.upsert_orders_batch"
Cohesion: 0.12
Nodes (3): public.get_store_kpi_bundle(), public.upsert_orders_batch(), public.upsert_orders_batch()

### Community 8 - "public.upsert_orders_batch"
Cohesion: 0.07
Nodes (28): NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_INSFORGE_ANON_KEY, NEXT_PUBLIC_INSFORGE_URL, args, context, dockerfile, build, container_name (+20 more)

### Community 9 - "domain.ts"
Cohesion: 0.06
Nodes (63): AdvancedInsightsSection(), AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta() (+55 more)

### Community 10 - "dependencies"
Cohesion: 0.10
Nodes (18): CatalogFilterBar(), CatalogFilterBarProps, CatalogSection(), CatalogSectionProps, CatalogTable(), CatalogTableProps, CatalogTableRow(), CatalogFilterParams (+10 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.13
Nodes (22): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+14 more)

### Community 12 - "ingest/orders/route.ts"
Cohesion: 0.17
Nodes (20): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), POST(), RouteContext, syncBodySchema, boundedString() (+12 more)

### Community 13 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, @astryxdesign/core@^0.7.16, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-select@^2.4.1 (+16 more)

### Community 14 - "components.json"
Cohesion: 0.21
Nodes (15): POST(), signupSchema, acceptSchema, POST(), ROLE_RANK, createStoreSchema, POST(), buildInviteUrl() (+7 more)

### Community 15 - "package.json"
Cohesion: 0.12
Nodes (22): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/react@^19.1.0 (+14 more)

### Community 16 - "stores/page.tsx"
Cohesion: 0.12
Nodes (11): StoresPage(), StoresPageProps, NewStoreDialog(), handleSubmit(), StoreIntegrationCard(), StoreMembersSection(), SyncOrdersButton(), SyncOrdersButtonProps (+3 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.15
Nodes (18): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+10 more)

### Community 19 - "PlatformAttributionTable.tsx"
Cohesion: 0.12
Nodes (26): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps (+18 more)

### Community 20 - "lucide-react"
Cohesion: 0.19
Nodes (13): lucide-react, dynamic, InvitePage(), InvitePageProps, dynamic, SignupPage(), AcceptInviteForm(), AcceptInviteFormProps (+5 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "next"
Cohesion: 0.16
Nodes (17): GET(), DELETE(), provisionSchema, GET(), PATCH(), RouteContext, toggleModuleSchema, DELETE() (+9 more)

### Community 23 - "StoreMembersSection.tsx"
Cohesion: 0.21
Nodes (10): ClaimedInvite, MemberWithEmail, AdminDirectorySectionProps, AdminStoreRow, AdminUserRow, MemberItem, PendingInvite, StoreMembersSectionProps (+2 more)

### Community 24 - "app/page.tsx"
Cohesion: 0.07
Nodes (43): @insforge/sdk@1.5.2, @insforge/sdk, AuthFormState, signInAction(), signInSchema, signOutAction(), AdminPage(), POST() (+35 more)

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.24
Nodes (8): public.get_store_members_with_email(), public.resolve_user_id_by_email(), idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_users(), public.platform_admins, public.store_invitations, trg_store_invitations_immutable_store_id

### Community 26 - "next.config.mjs"
Cohesion: 0.31
Nodes (7): PATCH(), assertSafeExternalUrl(), BLOCKED_HOST_SUFFIXES, isBlockedIp(), isBlockedIpv4(), parseIpv4Octets(), validateExternalStoreUrl()

### Community 27 - "sync-catalog/route.ts"
Cohesion: 0.21
Nodes (8): POST(), RouteContext, syncCatalogBodySchema, computeProductContentHash(), HashableProductData, RawWooCatalogItem, sanitizeCatalogItem(), SanitizedProductPayload

### Community 28 - "StoreGatewayCommissionsCard.tsx"
Cohesion: 0.27
Nodes (7): CommissionEditDialogProps, StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions(), StoreGatewayCommissionsCardProps, CustomGatewayFee

### Community 29 - "plugin-download/route.ts"
Cohesion: 0.27
Nodes (6): GET(), RouteContext, getWooConnectorTemplate(), buildConfiguredWooPlugin(), escapePhpSingleQuoted(), WooPluginConfig

### Community 30 - "DateRangeCalendar.tsx"
Cohesion: 0.32
Nodes (7): DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES, startOfDay()

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 33 - "requestGuards.ts"
Cohesion: 0.29
Nodes (8): POST(), GET(), maskSecret(), RouteContext, updateIntegrationSchema, POST(), getTrustedAppOrigin(), SAFE_FEED_SECRET_REGEX

### Community 34 - "public.store_members"
Cohesion: 0.16
Nodes (11): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, public.admin_list_stores() (+3 more)

### Community 35 - "@radix-ui/react-separator"
Cohesion: 0.20
Nodes (6): @astryxdesign/theme-neutral@^0.7.16, @radix-ui/react-separator@^1.2.0, tailwind-merge@^3.7.0, @astryxdesign/theme-neutral, @radix-ui/react-separator, tailwind-merge

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

## Knowledge Gaps
- **5 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions`, `Pure Identity Matching and 7-Vector Fraud Auditor`, `InsForge Project Infrastructure (Endtropia-Hub)`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 258 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `20261118130920_multitenant-core.sql` to `react`, `domain.ts`, `domain.ts`, `getStoreMetricsData.ts`, `stores/page.tsx`, `domain.ts`, `dependencies`, `ingest/orders/route.ts`, `dependencies`, `components.json`, `package.json`, `stores/page.tsx`, `lucide-react`, `next`, `app/page.tsx`, `sync-catalog/route.ts`, `plugin-download/route.ts`, `postcss.config.mjs`, `requestGuards.ts`?**
  _High betweenness centrality (0.113) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions` to the rest of the system?**
  _5 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `domain.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07740384615384616 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `react`, `domain.ts`, `domain.ts`, `getStoreMetricsData.ts`, `stores/page.tsx`, `domain.ts`, `dependencies`, `dependencies`, `package.json`, `stores/page.tsx`, `PlatformAttributionTable.tsx`, `StoreMembersSection.tsx`, `app/page.tsx`, `StoreGatewayCommissionsCard.tsx`, `DateRangeCalendar.tsx`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `domain.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09371980676328502 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `domain.ts`, `getStoreMetricsData.ts`, `stores/page.tsx`, `domain.ts`, `dependencies`, `dependencies`, `package.json`, `stores/page.tsx`, `PlatformAttributionTable.tsx`, `lucide-react`, `StoreMembersSection.tsx`, `app/page.tsx`, `StoreGatewayCommissionsCard.tsx`, `DateRangeCalendar.tsx`, `postcss.config.mjs`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `getStoreMetricsData.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12091038406827881 - nodes in this community are weakly interconnected._