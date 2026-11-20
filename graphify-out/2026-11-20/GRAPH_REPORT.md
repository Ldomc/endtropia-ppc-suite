# Graph Report - endtropia-hub  (2026-11-20)

## Corpus Check
- 158 files · ~75,046 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .example 1, .css 1)

## Summary
- 911 nodes · 2526 edges · 38 communities (33 shown, 5 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `300f12f4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- createInsForgeAdminClient
- Badge
- domain.ts
- getStoreMetricsData.ts
- stores/page.tsx
- 20261118130920_multitenant-core.sql
- cn
- Button
- public.upsert_orders_batch
- lucide-react
- dependencies
- stores/page.tsx
- ingest/orders/route.ts
- createInsForgeServerClient
- components.json
- PeriodFilterBar.tsx
- layout.tsx
- scripts
- @radix-ui/react-separator
- extends
- tailwindcss
- next.config.mjs
- @radix-ui/react-dropdown-menu
- Badge
- postcss.config.mjs
- 20261118193320_custom-gateway-commissions.sql
- next.config.mjs
- formatEur
- clsx
- login/page.tsx
- next
- postcss.config.mjs
- domain.ts
- urlSafety.ts
- plugin-download/route.ts
- integration/route.ts

## God Nodes (most connected - your core abstractions)
1. `formatEur()` - 51 edges
2. `Button` - 51 edges
3. `cn()` - 50 edges
4. `lucide-react` - 49 edges
5. `react` - 48 edges
6. `next` - 42 edges
7. `Badge()` - 37 edges
8. `createInsForgeAdminClient()` - 34 edges
9. `createInsForgeServerClient()` - 30 edges
10. `public.upsert_orders_batch()` - 29 edges

## Surprising Connections (you probably didn't know these)
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts
- `LoginForm()` --indirect_call--> `signInAction()`  [INFERRED]
  src/components/LoginForm.tsx → src/app/actions/auth.ts
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261120111034_kpi-bundle-platform-details.sql → migrations/20261118130920_multitenant-core.sql
- `GET()` --calls--> `createInsForgeServerClient()`  [EXTRACTED]
  src/app/api/orders/[id]/forensics/route.ts → src/lib/insforge/server.ts

## Import Cycles
- None detected.

## Communities (38 total, 5 thin omitted)

### Community 0 - "createInsForgeAdminClient"
Cohesion: 0.15
Nodes (21): POST(), signupSchema, acceptSchema, POST(), ROLE_RANK, DELETE(), GET(), inviteMemberSchema (+13 more)

### Community 1 - "Badge"
Cohesion: 0.08
Nodes (55): GET(), RouteContext, OperationsPage(), OperationsPageProps, FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps (+47 more)

### Community 2 - "domain.ts"
Cohesion: 0.06
Nodes (75): GET(), ordersQuerySchema, HomePageProps, AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailDrilldown(), AttributionDetailDrilldownProps, AttributionDetailedTable() (+67 more)

### Community 3 - "getStoreMetricsData.ts"
Cohesion: 0.06
Nodes (44): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+36 more)

### Community 4 - "stores/page.tsx"
Cohesion: 0.12
Nodes (26): Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, DropdownMenuSubContent, DropdownMenuSubTrigger (+18 more)

### Community 5 - "20261118130920_multitenant-core.sql"
Cohesion: 0.11
Nodes (27): Endtropia Hub Scope and Permanent Exclusions, InsForge SSR Auth and Admin Client Architecture, Mandatory Phase Closure Checklist, Ponytail Engineering Standards and 300-Line Limit, Strict Multi-Tenant RLS Security Rules, Mandatory Session Startup Order, WooCommerce Zero-Overhead Rules, Migration 20261118130920_multitenant-core.sql (+19 more)

### Community 6 - "cn"
Cohesion: 0.12
Nodes (3): public.get_store_kpi_bundle(), public.upsert_orders_batch(), public.upsert_orders_batch()

### Community 7 - "Button"
Cohesion: 0.17
Nodes (15): react, AcceptInviteForm(), AcceptInviteFormProps, ExpenseForm(), PRESET_CHANNELS, initialState, LoginFormProps, PublicSignupForm() (+7 more)

### Community 8 - "public.upsert_orders_batch"
Cohesion: 0.07
Nodes (28): NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_INSFORGE_ANON_KEY, NEXT_PUBLIC_INSFORGE_URL, args, context, dockerfile, build, container_name (+20 more)

### Community 9 - "lucide-react"
Cohesion: 0.28
Nodes (9): lucide-react, NavTabs(), NavTabsProps, StoreSwitcher(), ThemeToggle(), DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel (+1 more)

### Community 10 - "dependencies"
Cohesion: 0.07
Nodes (30): dependencies, @astryxdesign/core@^0.7.16, @astryxdesign/theme-neutral@^0.7.16, class-variance-authority@^0.7.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-select@^2.4.1 (+22 more)

### Community 11 - "stores/page.tsx"
Cohesion: 0.12
Nodes (12): AdminPage(), HomePage(), StoresPage(), StoresPageProps, AppShell(), NewStoreDialog(), handleSubmit(), StoreIntegrationCard() (+4 more)

### Community 12 - "ingest/orders/route.ts"
Cohesion: 0.12
Nodes (22): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/react@^19.1.0 (+14 more)

### Community 13 - "createInsForgeServerClient"
Cohesion: 0.16
Nodes (20): zod, DELETE(), deleteQuerySchema, expenseUpsertSchema, GET(), POST(), crmUpdateSchema, PATCH() (+12 more)

### Community 14 - "components.json"
Cohesion: 0.17
Nodes (20): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), POST(), RouteContext, syncBodySchema, boundedString() (+12 more)

### Community 15 - "PeriodFilterBar.tsx"
Cohesion: 0.09
Nodes (39): CommissionEditDialog(), CommissionEditDialogProps, DateRangeCalendar(), renderMonthGrid(), DateRangeCalendarProps, DOW_LABELS, isSameDay(), MONTH_NAMES (+31 more)

### Community 16 - "layout.tsx"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 17 - "scripts"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 19 - "extends"
Cohesion: 0.23
Nodes (11): @insforge/sdk@1.5.2, @insforge/sdk, AuthFormState, signInAction(), signInSchema, signOutAction(), POST(), getAuthCookieOptions() (+3 more)

### Community 20 - "tailwindcss"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 21 - "next.config.mjs"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 22 - "@radix-ui/react-dropdown-menu"
Cohesion: 0.47
Nodes (4): StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions()

### Community 23 - "Badge"
Cohesion: 0.15
Nodes (11): class-variance-authority, AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow, AdminUserRow, ExpenseDialog(), MultichannelPnLSection(), SuperAdminConsole() (+3 more)

### Community 24 - "postcss.config.mjs"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

### Community 27 - "formatEur"
Cohesion: 0.06
Nodes (65): AdvancedInsightsSection(), AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta(), GatewayBentoOverview() (+57 more)

### Community 28 - "clsx"
Cohesion: 0.33
Nodes (4): clsx@^2.1.1, @radix-ui/react-dropdown-menu@^2.2.1, clsx, @radix-ui/react-dropdown-menu

### Community 29 - "login/page.tsx"
Cohesion: 0.27
Nodes (8): LoginPage(), LoginPageProps, dynamic, SignupPage(), LoginForm(), isPublicSignupEnabled(), resolveSelectedStore(), sanitizeNextPath()

### Community 30 - "next"
Cohesion: 0.27
Nodes (10): next, GET(), DELETE(), POST(), provisionSchema, createStoreSchema, POST(), requireSuperAdmin() (+2 more)

### Community 33 - "domain.ts"
Cohesion: 0.19
Nodes (15): ClaimedInvite, MemberWithEmail, AppShellProps, CityDistributionSectionProps, MemberItem, PendingInvite, StoreMembersSectionProps, StoreSwitcherProps (+7 more)

### Community 34 - "urlSafety.ts"
Cohesion: 0.24
Nodes (9): PATCH(), POST(), RouteContext, assertSafeExternalUrl(), BLOCKED_HOST_SUFFIXES, isBlockedIp(), isBlockedIpv4(), parseIpv4Octets() (+1 more)

### Community 36 - "plugin-download/route.ts"
Cohesion: 0.31
Nodes (5): GET(), RouteContext, buildConfiguredWooPlugin(), escapePhpSingleQuoted(), WooPluginConfig

### Community 37 - "integration/route.ts"
Cohesion: 0.39
Nodes (6): GET(), maskSecret(), RouteContext, updateIntegrationSchema, getTrustedAppOrigin(), SAFE_FEED_SECRET_REGEX

## Knowledge Gaps
- **5 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions`, `Pure Identity Matching and 7-Vector Fraud Auditor`, `InsForge Project Infrastructure (Endtropia-Hub)`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 225 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `createInsForgeAdminClient`, `Badge`, `domain.ts`, `Button`, `lucide-react`, `dependencies`, `stores/page.tsx`, `ingest/orders/route.ts`, `createInsForgeServerClient`, `components.json`, `PeriodFilterBar.tsx`, `extends`, `tailwindcss`, `Badge`, `formatEur`, `login/page.tsx`, `urlSafety.ts`, `plugin-download/route.ts`, `integration/route.ts`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions` to the rest of the system?**
  _5 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Badge` be split into smaller, more focused modules?**
  _Cohesion score 0.07700851536467974 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `createInsForgeAdminClient`, `domain.ts`, `domain.ts`, `Badge`, `stores/page.tsx`, `Button`, `dependencies`, `stores/page.tsx`, `ingest/orders/route.ts`, `PeriodFilterBar.tsx`, `Badge`, `formatEur`, `login/page.tsx`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `domain.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05584192439862543 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Button` to `Badge`, `domain.ts`, `domain.ts`, `stores/page.tsx`, `lucide-react`, `dependencies`, `stores/page.tsx`, `ingest/orders/route.ts`, `PeriodFilterBar.tsx`, `tailwindcss`, `Badge`, `formatEur`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `getStoreMetricsData.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05737704918032787 - nodes in this community are weakly interconnected._