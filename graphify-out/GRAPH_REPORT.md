# Graph Report - endtropia-hub  (2026-11-20)

## Corpus Check
- 156 files · ~71,685 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .example 1, .css 1)

## Summary
- 903 nodes · 2498 edges · 36 communities (29 shown, 7 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6d0a703f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- Badge
- domain.ts
- getStoreMetricsData.ts
- stores/page.tsx
- 20261118130920_multitenant-core.sql
- cn
- react
- public.upsert_orders_batch
- lucide-react
- dependencies
- stores/page.tsx
- ingest/orders/route.ts
- Button
- components.json
- getStoreMetricsData.ts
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
- @radix-ui/react-dropdown-menu
- login/page.tsx
- @radix-ui/react-separator
- postcss.config.mjs
- StoreMembersSection.tsx
- react-dom@^19.1.0

## God Nodes (most connected - your core abstractions)
1. `Button` - 51 edges
2. `cn()` - 50 edges
3. `formatEur()` - 49 edges
4. `lucide-react` - 48 edges
5. `react` - 45 edges
6. `next` - 42 edges
7. `Badge()` - 37 edges
8. `createInsForgeAdminClient()` - 34 edges
9. `createInsForgeServerClient()` - 30 edges
10. `public.upsert_orders_batch()` - 29 edges

## Surprising Connections (you probably didn't know these)
- `public.get_store_kpi_bundle()` --reads_from--> `public.orders`  [EXTRACTED]
  migrations/20261118141322_scalability-rpcs.sql → migrations/20261118130920_multitenant-core.sql
- `handleSubmit()` --calls--> `slugifyStoreName()`  [EXTRACTED]
  src/components/NewStoreDialog.tsx → src/lib/stores/pluginGenerator.ts
- `PeriodDialogSidebarProps` --references--> `PeriodKey`  [EXTRACTED]
  src/components/PeriodDialogSidebar.tsx → src/types/domain.ts
- `DateShortcutOption` --references--> `PeriodKey`  [EXTRACTED]
  src/lib/metrics/dateRangeUtils.ts → src/types/domain.ts
- `trg_store_members_protect_last_owner` --triggers--> `public.store_members`  [EXTRACTED]
  migrations/20261118163539_security-hardening.sql → migrations/20261118130920_multitenant-core.sql

## Import Cycles
- None detected.

## Communities (36 total, 7 thin omitted)

### Community 0 - "next"
Cohesion: 0.06
Nodes (76): next, zod, GET(), DELETE(), POST(), provisionSchema, POST(), signupSchema (+68 more)

### Community 1 - "Badge"
Cohesion: 0.09
Nodes (52): GET(), RouteContext, FraudAndOrdersWorkspace(), FraudAndOrdersWorkspaceProps, FraudRadarSection(), FraudRadarSectionProps, LEAD_OPTIONS, OrderCommercialTab() (+44 more)

### Community 2 - "domain.ts"
Cohesion: 0.08
Nodes (47): AttributionCrossFlowMatrix(), AttributionCrossFlowMatrixProps, AttributionDetailedTable(), AttributionDetailedTableProps, AttributionExecutiveCallout(), AttributionExecutiveCalloutProps, AttributionVisualCards(), AttributionVisualCardsProps (+39 more)

### Community 3 - "getStoreMetricsData.ts"
Cohesion: 0.06
Nodes (43): idx_channel_expenses_store_period, idx_orders_store_dni, idx_orders_store_email, idx_orders_store_first_platform, idx_orders_store_ip, idx_orders_store_ordered, idx_orders_store_payment_method, idx_orders_store_phone (+35 more)

### Community 4 - "stores/page.tsx"
Cohesion: 0.10
Nodes (32): StoreSwitcher(), ThemeToggle(), Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle (+24 more)

### Community 5 - "20261118130920_multitenant-core.sql"
Cohesion: 0.11
Nodes (27): Endtropia Hub Scope and Permanent Exclusions, InsForge SSR Auth and Admin Client Architecture, Mandatory Phase Closure Checklist, Ponytail Engineering Standards and 300-Line Limit, Strict Multi-Tenant RLS Security Rules, Mandatory Session Startup Order, WooCommerce Zero-Overhead Rules, Migration 20261118130920_multitenant-core.sql (+19 more)

### Community 6 - "cn"
Cohesion: 0.12
Nodes (3): public.get_store_kpi_bundle(), public.upsert_orders_batch(), public.upsert_orders_batch()

### Community 7 - "react"
Cohesion: 0.27
Nodes (7): react, AcceptInviteForm(), AcceptInviteFormProps, IntegrationSummary, StoreIntegrationCardProps, Input, InputProps

### Community 8 - "public.upsert_orders_batch"
Cohesion: 0.07
Nodes (28): NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_INSFORGE_ANON_KEY, NEXT_PUBLIC_INSFORGE_URL, args, context, dockerfile, build, container_name (+20 more)

### Community 9 - "lucide-react"
Cohesion: 0.26
Nodes (10): lucide-react, AdminPage(), AppShell(), AppShellProps, NavTabs(), NavTabsProps, StoreSwitcherProps, SessionContext (+2 more)

### Community 10 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, @astryxdesign/core@^0.7.16, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.3.1, @radix-ui/react-select@^2.4.1 (+16 more)

### Community 11 - "stores/page.tsx"
Cohesion: 0.15
Nodes (7): StoresPage(), StoresPageProps, NewStoreDialog(), handleSubmit(), StoreIntegrationCard(), StoreMembersSection(), SyncOrdersButton()

### Community 12 - "ingest/orders/route.ts"
Cohesion: 0.12
Nodes (22): devDependencies, @astryxdesign/cli@^0.7.16, autoprefixer@^10.4.21, eslint@^9.27.0, eslint-config-next@^15.3.3, postcss@^8.5.3, @types/node@^22.15.0, @types/react@^19.1.0 (+14 more)

### Community 13 - "Button"
Cohesion: 0.22
Nodes (8): ExpenseDialog(), ExpenseForm(), PRESET_CHANNELS, MultichannelPnLSection(), SyncOrdersButtonProps, Button, ButtonProps, buttonVariants

### Community 14 - "components.json"
Cohesion: 0.19
Nodes (17): extractSecret(), normalizeBodyItems(), POST(), safeEqual(), boundedString(), buildOrderUpsertRow(), cleanSpanishPhone(), emptyToNull() (+9 more)

### Community 15 - "getStoreMetricsData.ts"
Cohesion: 0.05
Nodes (65): GET(), ordersQuerySchema, OperationsPage(), OperationsPageProps, HomePage(), HomePageProps, CommissionEditDialog(), DateRangeCalendar() (+57 more)

### Community 16 - "layout.tsx"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+12 more)

### Community 17 - "scripts"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 19 - "extends"
Cohesion: 0.24
Nodes (10): @insforge/sdk@1.5.2, @insforge/sdk, AuthFormState, signInSchema, signOutAction(), POST(), getAuthCookieOptions(), isHttpsRequest() (+2 more)

### Community 20 - "tailwindcss"
Cohesion: 0.32
Nodes (5): next-themes@^0.4.6, next-themes, metadata, RootLayout(), ThemeProvider()

### Community 21 - "next.config.mjs"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, start, test:core, typecheck

### Community 22 - "@radix-ui/react-dropdown-menu"
Cohesion: 0.27
Nodes (7): CommissionEditDialogProps, StoreGatewayCommissionsCard(), handleReset(), handleSaveCommission(), persistCommissions(), StoreGatewayCommissionsCardProps, CustomGatewayFee

### Community 23 - "Badge"
Cohesion: 0.17
Nodes (12): class-variance-authority, dynamic, SignupPage(), AdminDirectorySection(), AdminDirectorySectionProps, AdminStoreRow, AdminUserRow, PublicSignupForm() (+4 more)

### Community 24 - "postcss.config.mjs"
Cohesion: 0.50
Nodes (3): extends, next/core-web-vitals, next/typescript

### Community 25 - "20261118193320_custom-gateway-commissions.sql"
Cohesion: 0.50
Nodes (3): tailwindcss@3.4.17, tailwindcss, config

### Community 27 - "formatEur"
Cohesion: 0.06
Nodes (67): AdvancedInsightsSection(), AdvancedInsightsSectionProps, InsightTab, CityDistributionSection(), CityDistributionSectionProps, DeviceAnalyticsSection(), DeviceAnalyticsSectionProps, getDeviceMeta() (+59 more)

### Community 29 - "login/page.tsx"
Cohesion: 0.36
Nodes (7): signInAction(), LoginPage(), LoginPageProps, initialState, LoginForm(), LoginFormProps, sanitizeNextPath()

### Community 30 - "@radix-ui/react-separator"
Cohesion: 0.20
Nodes (6): @astryxdesign/theme-neutral@^0.7.16, @radix-ui/react-separator@^1.2.0, tailwind-merge@^3.7.0, @astryxdesign/theme-neutral, @radix-ui/react-separator, tailwind-merge

### Community 33 - "StoreMembersSection.tsx"
Cohesion: 0.32
Nodes (7): ClaimedInvite, MemberWithEmail, MemberItem, PendingInvite, StoreMembersSectionProps, MemberRow, StoreRole

## Knowledge Gaps
- **5 isolated node(s):** `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions`, `Pure Identity Matching and 7-Vector Fraud Auditor`, `InsForge Project Infrastructure (Endtropia-Hub)`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 223 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `Badge`, `stores/page.tsx`, `react`, `lucide-react`, `dependencies`, `stores/page.tsx`, `ingest/orders/route.ts`, `Button`, `components.json`, `getStoreMetricsData.ts`, `extends`, `tailwindcss`, `Badge`, `formatEur`, `login/page.tsx`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **What connects `next/core-web-vitals`, `next/typescript`, `Endtropia Hub Scope and Permanent Exclusions` to the rest of the system?**
  _5 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.06117216117216117 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `next`, `Badge`, `domain.ts`, `StoreMembersSection.tsx`, `stores/page.tsx`, `react`, `dependencies`, `stores/page.tsx`, `ingest/orders/route.ts`, `Button`, `getStoreMetricsData.ts`, `@radix-ui/react-dropdown-menu`, `Badge`, `formatEur`, `login/page.tsx`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `Badge` be split into smaller, more focused modules?**
  _Cohesion score 0.0865424430641822 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `Badge`, `domain.ts`, `StoreMembersSection.tsx`, `stores/page.tsx`, `dependencies`, `ingest/orders/route.ts`, `Button`, `getStoreMetricsData.ts`, `tailwindcss`, `@radix-ui/react-dropdown-menu`, `Badge`, `formatEur`, `login/page.tsx`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `domain.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08299240210403273 - nodes in this community are weakly interconnected._