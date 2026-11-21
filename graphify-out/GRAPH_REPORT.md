# Graph Report - endtropia-hub  (2026-11-21)

## Corpus Check
- 209 files · ~918,221 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .example 1, .css 1)

## Summary
- 1128 nodes · 3132 edges · 52 communities (39 shown, 13 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `85471e0f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- MultichannelPnLSection.tsx
- getStoreMetricsData.ts
- cn
- react
- stores/page.tsx
- requestGuards.ts
- cn
- public.upsert_orders_batch
- public.upsert_orders_batch
- domain.ts
- dependencies
- 20261118130920_multitenant-core.sql
- ingest/orders/route.ts
- dependencies
- OrderRecord
- package.json
- stores/page.tsx
- scripts
- @radix-ui/react-separator
- lucide-react
- lucide-react
- next.config.mjs
- sync/route.ts
- StoreMembersSection.tsx
- app/page.tsx
- 20261118193320_custom-gateway-commissions.sql
- Input
- 20261121212027_phase5a-mirakl-pccomponentes.sql
- createInsForgeServerClient
- provision/route.ts
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- mirakl/types.ts
- public.store_members
- next
- tailwindcss
- extends
- plugin-download/route.ts
- idx_orders_custom_fields_gin
- public.get_store_advanced_insights
- next.config.mjs
- react-dom@^19.1.0
- postcss.config.mjs
- @radix-ui/react-dropdown-menu
- @radix-ui/react-separator

## God Nodes (most connected - your core abstractions)
1. `lucide-react` - 64 edges
2. `react` - 60 edges
3. `next` - 58 edges
4. `Button` - 53 edges
5. `formatEur()` - 51 edges
6. `createInsForgeAdminClient()` - 50 edges
7. `cn()` - 50 edges
8. `createInsForgeServerClient()` - 45 edges
9. `Badge()` - 43 edges
10. `assertSameOriginMutation()` - 37 edges

## Surprising Connections (you probably didn't know these)
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `public.find_order_forensic_candidates()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118163539_security-hardening.sql → migrations/20261118130920_multitenant-core.sql
- `idx_orders_custom_fields_gin` --indexes--> `public.orders`  [EXTRACTED]
  migrations/20261118215619_add-order-custom-fields.sql → migrations/20261118130920_multitenant-core.sql
- `public.get_store_advanced_insights()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261119103713_store-insights-daily-calendar.sql → migrations/20261118130920_multitenant-core.sql
- `POST()` --indirect_call--> `sanitizeCatalogItem()`  [INFERRED]
  src/app/api/stores/[id]/sync-catalog/route.ts → src/lib/catalog/productMappers.ts

## Import Cycles
- None detected.

## Communities (52 total, 13 thin omitted)

### Community 0 - "MultichannelPnLSection.tsx"
Cohesion: 0.23
Nodes (8): class-variance-authority, ExpenseDialog(), ExpenseForm(), PRESET_CHANNELS, MultichannelPnLSection(), Button, ButtonProps, buttonVariants

### Community 1 - "getStoreMetricsData.ts"
Cohesion: 0.05
Nodes (78): GET(), ordersQuerySchema, AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionDetailedTableProps (+70 more)

### Community 2 - "cn"
Cohesion: 0.10
Nodes (32): StoreSwitcher(), ThemeToggle(), Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle (+24 more)

### Community 3 - "react"
Cohesion: 0.09
Nodes (45): CommissionEditDialog(), DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES, startOfDay() (+37 more)

### Community 4 - "stores/page.tsx"
Cohesion: 0.12
Nodes (35): GET(), RouteContext, LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload, OrderForensicDialogProps, TabId (+27 more)

### Community 5 - "requestGuards.ts"
Cohesion: 0.14
Nodes (18): GET(), maskSecret(), PATCH(), RouteContext, updateIntegrationSchema, POST(), RouteContext, syncCatalogBodySchema (+10 more)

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
Nodes (63): AdvancedInsightsSection(), AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta(), GatewayBentoOverview() (+55 more)

### Community 10 - "dependencies"
Cohesion: 0.09
Nodes (26): CatalogFilterBar(), CatalogFilterBarProps, CatalogMobileCard(), CatalogMobileCardProps, CatalogSection(), CatalogSectionProps, CatalogTable(), CatalogTableProps (+18 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.12
Nodes (23): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+15 more)

### Community 12 - "ingest/orders/route.ts"
Cohesion: 0.17
Nodes (20): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), POST(), RouteContext, syncBodySchema, boundedString() (+12 more)

### Community 13 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, @astryxdesign/core@^0.7.16, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-select@^2.4.1 (+16 more)

### Community 14 - "OrderRecord"
Cohesion: 0.23
Nodes (14): FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, OrdersTableRow(), OrdersTableRowProps, OrdersTableSection(), OrdersTableSectionProps (+6 more)

### Community 15 - "package.json"
Cohesion: 0.12
Nodes (22): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/react@^19.1.0 (+14 more)

### Community 16 - "stores/page.tsx"
Cohesion: 0.12
Nodes (10): StoresPage(), StoresPageProps, StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions(), StoreIntegrationCard(), StoreMembersSection() (+2 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.15
Nodes (18): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+10 more)

### Community 19 - "lucide-react"
Cohesion: 0.20
Nodes (9): lucide-react, CommissionEditDialogProps, AppSidebar(), buildNavGroups(), NavGroup, NavItem, NavTabsProps, StoreGatewayCommissionsCardProps (+1 more)

### Community 20 - "lucide-react"
Cohesion: 0.21
Nodes (10): react, dynamic, SignupPage(), RoleBadge(), PublicSignupForm(), IntegrationSummary, StoreIntegrationCardProps, Badge() (+2 more)

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "sync/route.ts"
Cohesion: 0.21
Nodes (8): GET(), GET(), RouteContext, POST(), RouteContext, RFC-4180, MiraklMmpClient, marketplaceConfigSchema

### Community 23 - "StoreMembersSection.tsx"
Cohesion: 0.16
Nodes (12): ClaimedInvite, MemberWithEmail, AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow, AdminUserRow, MemberItem, PendingInvite (+4 more)

### Community 24 - "app/page.tsx"
Cohesion: 0.06
Nodes (47): @insforge/sdk@1.5.2, @insforge/sdk, AuthFormState, signInAction(), signInSchema, signOutAction(), AdminPage(), POST() (+39 more)

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.24
Nodes (8): public.get_store_members_with_email(), public.resolve_user_id_by_email(), idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_users(), public.platform_admins, public.store_invitations, trg_store_invitations_immutable_store_id

### Community 26 - "Input"
Cohesion: 0.20
Nodes (8): AcceptInviteForm(), AcceptInviteFormProps, initialState, LoginFormProps, NewStoreDialog(), handleSubmit(), Input, InputProps

### Community 27 - "20261121212027_phase5a-mirakl-pccomponentes.sql"
Cohesion: 0.48
Nodes (6): public.store_marketplace_configs, public.store_marketplace_credentials, trg_store_marketplace_configs_immutable_store, trg_store_marketplace_configs_updated_at, trg_store_marketplace_credentials_immutable_store, trg_store_marketplace_credentials_updated_at

### Community 29 - "createInsForgeServerClient"
Cohesion: 0.11
Nodes (34): zod, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), PATCH(), commissionItemSchema (+26 more)

### Community 30 - "provision/route.ts"
Cohesion: 0.19
Nodes (20): DELETE(), POST(), provisionSchema, POST(), signupSchema, acceptSchema, POST(), ROLE_RANK (+12 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 33 - "mirakl/types.ts"
Cohesion: 0.06
Nodes (48): ConditionMapperCard(), MarketplaceSection(), PcComponentesConfigCard(), PricingMarginCard(), SyncStatusCard(), ChannelCardProps, ConditionMapperCardProps, ConditionOption (+40 more)

### Community 34 - "public.store_members"
Cohesion: 0.16
Nodes (11): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, public.admin_list_stores() (+3 more)

### Community 35 - "next"
Cohesion: 0.13
Nodes (16): next, GET(), GET(), PATCH(), RouteContext, toggleModuleSchema, crmUpdateSchema, RouteContext (+8 more)

### Community 36 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "plugin-download/route.ts"
Cohesion: 0.27
Nodes (6): GET(), RouteContext, getWooConnectorTemplate(), buildConfiguredWooPlugin(), escapePhpSingleQuoted(), WooPluginConfig

### Community 56 - "@radix-ui/react-separator"
Cohesion: 0.20
Nodes (6): @astryxdesign/theme-neutral@^0.7.16, @radix-ui/react-separator@^1.2.0, tailwind-merge@^3.7.0, @astryxdesign/theme-neutral, @radix-ui/react-separator, tailwind-merge

## Knowledge Gaps
- **7 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `RFC-4180`, `RFC-4180`, `Endtropia Hub Scope and Permanent Exclusions` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 303 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `MultichannelPnLSection.tsx`, `getStoreMetricsData.ts`, `cn`, `react`, `stores/page.tsx`, `requestGuards.ts`, `domain.ts`, `dependencies`, `ingest/orders/route.ts`, `dependencies`, `OrderRecord`, `package.json`, `stores/page.tsx`, `lucide-react`, `lucide-react`, `sync/route.ts`, `app/page.tsx`, `Input`, `createInsForgeServerClient`, `provision/route.ts`, `postcss.config.mjs`, `plugin-download/route.ts`?**
  _High betweenness centrality (0.114) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `RFC-4180` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `getStoreMetricsData.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.050693069306930696 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `MultichannelPnLSection.tsx`, `getStoreMetricsData.ts`, `mirakl/types.ts`, `next`, `react`, `stores/page.tsx`, `cn`, `domain.ts`, `dependencies`, `dependencies`, `OrderRecord`, `package.json`, `stores/page.tsx`, `lucide-react`, `StoreMembersSection.tsx`, `app/page.tsx`, `Input`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.09696969696969697 - nodes in this community are weakly interconnected._
- **Why does `react` connect `lucide-react` to `MultichannelPnLSection.tsx`, `getStoreMetricsData.ts`, `mirakl/types.ts`, `react`, `stores/page.tsx`, `cn`, `domain.ts`, `dependencies`, `dependencies`, `OrderRecord`, `package.json`, `stores/page.tsx`, `lucide-react`, `StoreMembersSection.tsx`, `app/page.tsx`, `Input`, `postcss.config.mjs`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.08709273182957393 - nodes in this community are weakly interconnected._