# Graph Report - endtropia-hub  (2026-11-21)

## Corpus Check
- 181 files · ~904,209 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .example 1, .css 1)

## Summary
- 1002 nodes · 2756 edges · 55 communities (40 shown, 15 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c4bfeff6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- react
- domain.ts
- domain.ts
- getStoreMetricsData.ts
- stores/page.tsx
- createInsForgeAdminClient
- cn
- public.upsert_orders_batch
- public.upsert_orders_batch
- domain.ts
- dependencies
- 20261118130920_multitenant-core.sql
- ingest/orders/route.ts
- dependencies
- signup/page.tsx
- package.json
- StoreMembersSection
- scripts
- @radix-ui/react-separator
- PlatformAttributionTable.tsx
- lucide-react
- next.config.mjs
- admin/page.tsx
- StoreMembersSection.tsx
- stores/page.tsx
- 20261118193320_custom-gateway-commissions.sql
- @astryxdesign/core@^0.7.16
- @radix-ui/react-dialog
- createInsForgeServerClient
- provision/route.ts
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- [productId]/route.ts
- public.store_members
- next
- public.get_store_advanced_insights
- extends
- plugin-download/route.ts
- public.get_store_advanced_insights
- public.get_store_kpi_bundle
- next.config.mjs
- Button
- urlSafety.ts
- postcss.config.mjs
- requestGuards.ts
- login/page.tsx
- StoreIntegrationCard.tsx
- tailwindcss
- @astryxdesign/theme-neutral@^0.7.16
- @radix-ui/react-slot
- @radix-ui/react-tooltip
- tailwind-merge

## God Nodes (most connected - your core abstractions)
1. `lucide-react` - 56 edges
2. `react` - 53 edges
3. `formatEur()` - 51 edges
4. `Button` - 51 edges
5. `cn()` - 50 edges
6. `next` - 50 edges
7. `createInsForgeAdminClient()` - 41 edges
8. `Badge()` - 37 edges
9. `createInsForgeServerClient()` - 34 edges
10. `assertSameOriginMutation()` - 33 edges

## Surprising Connections (you probably didn't know these)
- `POST()` --indirect_call--> `sanitizeCatalogItem()`  [INFERRED]
  src/app/api/stores/[id]/sync-catalog/route.ts → src/lib/catalog/productMappers.ts
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts
- `LoginForm()` --indirect_call--> `signInAction()`  [INFERRED]
  src/components/LoginForm.tsx → src/app/actions/auth.ts
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `public.find_order_forensic_candidates()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118163539_security-hardening.sql → migrations/20261118130920_multitenant-core.sql

## Import Cycles
- None detected.

## Communities (55 total, 15 thin omitted)

### Community 0 - "react"
Cohesion: 0.16
Nodes (10): react, AcceptInviteFormProps, ExpenseDialog(), ExpenseForm(), PRESET_CHANNELS, MultichannelPnLSection(), NewStoreDialog(), handleSubmit() (+2 more)

### Community 1 - "domain.ts"
Cohesion: 0.06
Nodes (68): GET(), ordersQuerySchema, HomePage(), HomePageProps, AttributionCrossFlowMatrixProps, AttributionDetailedTableProps, AttributionVisualCardsProps, ExpenseDialogProps (+60 more)

### Community 2 - "domain.ts"
Cohesion: 0.09
Nodes (33): clsx@^2.1.1, clsx, StoreSwitcher(), Card, CardContent, CardDescription, CardFooter, CardHeader (+25 more)

### Community 3 - "getStoreMetricsData.ts"
Cohesion: 0.08
Nodes (40): CommissionEditDialog(), CommissionEditDialogProps, DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES (+32 more)

### Community 4 - "stores/page.tsx"
Cohesion: 0.10
Nodes (45): GET(), RouteContext, FraudAndOrdersWorkspaceProps, FraudRadarSectionProps, LEAD_OPTIONS, OrderCommercialTab(), OrderCommercialTabProps, ForensicPayload (+37 more)

### Community 5 - "createInsForgeAdminClient"
Cohesion: 0.20
Nodes (22): DELETE(), PUT(), PATCH(), DELETE(), GET(), inviteMemberSchema, PATCH(), patchMemberSchema (+14 more)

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
Nodes (19): CatalogFilterBar(), CatalogFilterBarProps, CatalogMobileCard(), CatalogMobileCardProps, CatalogSectionProps, CatalogTable(), CatalogTableProps, CatalogTableRow() (+11 more)

### Community 11 - "20261118130920_multitenant-core.sql"
Cohesion: 0.13
Nodes (22): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+14 more)

### Community 12 - "ingest/orders/route.ts"
Cohesion: 0.19
Nodes (17): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), boundedString(), buildOrderUpsertRow(), cleanSpanishPhone(), emptyToNull() (+9 more)

### Community 13 - "dependencies"
Cohesion: 0.10
Nodes (20): dependencies, class-variance-authority@^0.7.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dropdown-menu@^2.2.1, @radix-ui/react-select@^2.4.1, @radix-ui/react-separator@^1.2.0, @radix-ui/react-tabs@^1.2.1 (+12 more)

### Community 14 - "signup/page.tsx"
Cohesion: 0.47
Nodes (3): dynamic, SignupPage(), PublicSignupForm()

### Community 15 - "package.json"
Cohesion: 0.12
Nodes (22): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/react@^19.1.0 (+14 more)

### Community 17 - "scripts"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 18 - "@radix-ui/react-separator"
Cohesion: 0.15
Nodes (18): idx_products_store_parent, idx_products_store_search, idx_products_store_sku, idx_products_store_title, public.product_channel_overrides, public.products, public.stock_reservations, public.store_modules (+10 more)

### Community 19 - "PlatformAttributionTable.tsx"
Cohesion: 0.19
Nodes (13): lucide-react, AttributionCrossFlowMatrix(), AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable(), AttributionExecutiveCallout(), AttributionExecutiveCalloutProps, AttributionVisualCards() (+5 more)

### Community 20 - "lucide-react"
Cohesion: 0.29
Nodes (7): dynamic, InvitePage(), InvitePageProps, AcceptInviteForm(), Badge(), BadgeProps, badgeVariants

### Community 21 - "next.config.mjs"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 22 - "admin/page.tsx"
Cohesion: 0.28
Nodes (6): CATEGORY_TITLES, StoreOption, UiModule, MODULE_REGISTRY, ModuleCategory, ModuleDefinition

### Community 23 - "StoreMembersSection.tsx"
Cohesion: 0.16
Nodes (12): ClaimedInvite, MemberWithEmail, AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow, AdminUserRow, MemberItem, PendingInvite (+4 more)

### Community 24 - "stores/page.tsx"
Cohesion: 0.06
Nodes (47): @insforge/sdk@1.5.2, @insforge/sdk, AuthFormState, signInAction(), signInSchema, signOutAction(), AdminPage(), POST() (+39 more)

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.24
Nodes (8): public.get_store_members_with_email(), public.resolve_user_id_by_email(), idx_store_invitations_email_lower, idx_store_invitations_store_pending, public.admin_list_users(), public.platform_admins, public.store_invitations, trg_store_invitations_immutable_store_id

### Community 29 - "createInsForgeServerClient"
Cohesion: 0.13
Nodes (18): zod, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), crmUpdateSchema, PATCH() (+10 more)

### Community 30 - "provision/route.ts"
Cohesion: 0.21
Nodes (14): POST(), provisionSchema, POST(), signupSchema, acceptSchema, POST(), ROLE_RANK, buildInviteUrl() (+6 more)

### Community 31 - "postcss.config.mjs"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 32 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 33 - "[productId]/route.ts"
Cohesion: 0.18
Nodes (9): RouteContext, updateProductSchema, RouteContext, syncCatalogBodySchema, computeProductContentHash(), HashableProductData, RawWooCatalogItem, sanitizeCatalogItem() (+1 more)

### Community 34 - "public.store_members"
Cohesion: 0.16
Nodes (11): idx_store_members_store, idx_store_members_user_store, public.has_store_role(), public.store_members, public.stores, trg_store_members_updated_at, trg_stores_updated_at, public.admin_list_stores() (+3 more)

### Community 35 - "next"
Cohesion: 0.26
Nodes (10): next, GET(), GET(), PATCH(), RouteContext, toggleModuleSchema, createStoreSchema, isKnownModule() (+2 more)

### Community 37 - "extends"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 38 - "plugin-download/route.ts"
Cohesion: 0.25
Nodes (7): GET(), RouteContext, getWooConnectorTemplate(), buildConfiguredWooPlugin(), escapePhpSingleQuoted(), slugifyStoreName(), WooPluginConfig

### Community 42 - "Button"
Cohesion: 0.28
Nodes (8): class-variance-authority, OrdersTableRow(), OrdersTableSection(), StatusFilter, SyncOrdersButtonProps, Button, ButtonProps, buttonVariants

### Community 43 - "urlSafety.ts"
Cohesion: 0.36
Nodes (5): BLOCKED_HOST_SUFFIXES, isBlockedIp(), isBlockedIpv4(), parseIpv4Octets(), validateExternalStoreUrl()

### Community 47 - "requestGuards.ts"
Cohesion: 0.39
Nodes (6): GET(), maskSecret(), RouteContext, updateIntegrationSchema, getTrustedAppOrigin(), SAFE_FEED_SECRET_REGEX

### Community 48 - "login/page.tsx"
Cohesion: 0.38
Nodes (5): LoginPage(), LoginPageProps, initialState, LoginForm(), LoginFormProps

### Community 49 - "StoreIntegrationCard.tsx"
Cohesion: 0.29
Nodes (3): IntegrationSummary, StoreIntegrationCard(), StoreIntegrationCardProps

### Community 50 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

## Knowledge Gaps
- **5 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions`, `Pure Identity Matching and 7-Vector Fraud Auditor`, `InsForge Project Infrastructure (Endtropia-Hub)`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 264 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `react`, `domain.ts`, `domain.ts`, `getStoreMetricsData.ts`, `stores/page.tsx`, `createInsForgeAdminClient`, `domain.ts`, `dependencies`, `ingest/orders/route.ts`, `dependencies`, `signup/page.tsx`, `package.json`, `PlatformAttributionTable.tsx`, `lucide-react`, `stores/page.tsx`, `createInsForgeServerClient`, `provision/route.ts`, `postcss.config.mjs`, `[productId]/route.ts`, `plugin-download/route.ts`, `Button`, `requestGuards.ts`, `login/page.tsx`?**
  _High betweenness centrality (0.098) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions` to the rest of the system?**
  _5 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `domain.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05994397759103642 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `domain.ts`, `domain.ts`, `getStoreMetricsData.ts`, `stores/page.tsx`, `domain.ts`, `dependencies`, `Button`, `dependencies`, `signup/page.tsx`, `package.json`, `login/page.tsx`, `StoreIntegrationCard.tsx`, `PlatformAttributionTable.tsx`, `lucide-react`, `admin/page.tsx`, `StoreMembersSection.tsx`, `stores/page.tsx`, `postcss.config.mjs`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `domain.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09178743961352658 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `PlatformAttributionTable.tsx` to `react`, `domain.ts`, `domain.ts`, `getStoreMetricsData.ts`, `stores/page.tsx`, `domain.ts`, `dependencies`, `Button`, `dependencies`, `signup/page.tsx`, `package.json`, `login/page.tsx`, `StoreIntegrationCard.tsx`, `lucide-react`, `admin/page.tsx`, `StoreMembersSection.tsx`, `stores/page.tsx`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `getStoreMetricsData.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08470588235294117 - nodes in this community are weakly interconnected._