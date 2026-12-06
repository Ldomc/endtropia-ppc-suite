# CHANGELOG.md — Endtropia Hub

Formato basado en [Keep a Changelog](https://keepachangelog.com/es/1.1.0/).

## [0.15.1] — 2026-12-06 — Mejoras UX & Adjuntos Salientes en Centro de Incidencias (`M07`)

### Añadido y Mejorado
- **Pestaña «Esperando cliente» y compatibilidad `moduleKeys`:** añadido filtro `awaiting_customer` en `IncidentThreadList.tsx` y soporte de `meta.moduleKeys` (incluyendo alias legacy `channel_*`) en `incidentSync.ts`.
- **Envío de adjuntos 📎 desde el Hub (`replyFiles.ts`, `miraklInboxClient.ts`, `backmarketSavClient.ts`, `reply/route.ts`, `IncidentReplyComposer.tsx`):**
  - Permite adjuntar hasta `3` archivos (`image/jpeg`, `image/png`, `image/webp`, `application/pdf`, máx. `3 MB` cada uno) enviándolos por `multipart/form-data` en Mirakl `M12` (`files`) y BackMarket `/ws/sav/{id}/msg` (`attachment`).
- **Flujo n8n (`flujos/Hub - Cron Incidencias y Mensajes.json`):** plantilla importable para sincronizar `/api/cron/sync-incidents` sin disparar ofertas.
- **Verificación:** ampliado `incidentCore.test.ts` (`validateReplyFileMeta`); `npm run check` en verde y todos los archivos `<= 300` líneas.

## [0.15.0] — 2026-12-06 — Isla A (`M08`): Almacenamiento Privado Cloudflare R2 BYOS

### Añadido
- **Migración PG16 (`migrations/20261206100000_phase8a-store-storage-r2.sql`):**
  - Nueva tabla `public.store_storage_configs` (`account_id` 32 hex, `bucket_name`, `access_key_id`, `secret_access_key`, `cors_configured`, `lifecycle_configured`, `last_verified_at`, trigger `prevent_store_id_change()`) con RLS habilitada y `REVOKE ALL FROM PUBLIC, anon, authenticated` (acceso exclusivo servidor).
- **Motor S3v4 & Servicio (`src/lib/storage/{types,r2Signer,r2Service}.ts`, `r2Signer.test.ts`, `README.md`):**
  - Firma AWS Signature V4 pura con `node:crypto` (cero SDK de AWS): `signR2Request()`, `signR2PresignedPutUrl()` (con `x-amz-checksum-sha256` obligatorio y caducidad 60–900s) y `signR2PresignedGetUrl()` (`response-content-disposition: attachment`).
  - Allowlist estricta de MIME (`image/jpeg`, `image/png`, `image/webp`, `application/pdf` ≤ 10 MB; `video/mp4`, `video/quicktime`, `video/webm` ≤ 80 MB; prohibición explícita de SVG/HTML) y construcción anti-SSRF del endpoint (`https://<accountId>.r2.cloudflarestorage.com`).
  - `verifyAndConfigureR2Bucket()`: prueba E2E (`PUT`/`HEAD`/`GET`/`DELETE` en `tmp/`), configuración automática `PutBucketCors` y `PutBucketLifecycleConfiguration` (expiración `tmp/` a 24h) con fallback visual.
- **API & UI `/stores` (`src/app/api/stores/[id]/storage/route.ts`, `src/components/StoreStorageR2Card.tsx`, `src/app/stores/page.tsx`):**
  - Endpoints `GET|PUT|POST` protegidos con `requireStoreRole(storeId, ["owner"])` + `assertSameOriginMutation()` y tarjeta en `/stores` con indicadores de estado (`Verificado`, `CORS`, `tmp/ 24h`) y JSON CORS copiable.
- **Verificación:** `npm run db:migrate` aplicado (`20261206100000_phase8a-store-storage-r2.sql`), `npm run check` en verde (`tsc --noEmit`, `next lint`, `node --test` incluyendo `r2Signer.test.ts`, `next build`) y `<= 300` líneas en todos los archivos tocados.

## [0.14.11] — 2026-12-05 — Adaptador Aislado BackMarket SAV (`/ws/sav*`) en Centro de Incidencias (`M07`)

### Añadido y Mejorado
- **Adaptador BackMarket SAV aislado (`src/lib/incidents/{backmarketSavClient,backmarketSavNormalizer,backmarketSync}.ts`):**
  - Cliente HTTP puro (`GET /ws/sav` paginado e incremental por `last_modification_date`, `GET /ws/sav/{careFolderId}`, `POST /ws/sav/{careFolderId}/msg` vía `multipart/form-data`, `POST /ws/sav/{careFolderId}/note` para `id >= 100_000_000` y descarga segura de adjuntos) con manejo de `HTTP 429` y `User-Agent` de tienda, **sin modificar `miraklInboxClient.ts` ni `src/lib/marketplaces/backmarket/`**.
  - Normalización pura `normalizeBackMarketCareFolder()` (`BACKMARKET_SAV`, `state=0/9`, `initiator`, `orderline` y adjuntos) con `persistNormalizedThread()` compartido en `incidentSync.ts`.
- **Enrutamiento Multi-Canal y UI (`src/lib/incidents/{incidentService,incidentChannels}.ts`, `src/app/api/stores/[id]/incidents/route.ts`, `src/app/api/cron/sync-incidents/route.ts`, `IncidentCenterWorkspace.tsx`, `IncidentThreadDetail.tsx`):**
  - `syncStoreAllIncidentChannels()` y `syncAllActiveIncidentStores()` ejecutan Mirakl y BackMarket SAV de forma independiente con contadores y errores separados.
  - `replyToStoreThread()`, `resolveStoreThreadIncident()` (con `/note` opcional en BackMarket en lugar de `OR64`) y `downloadIncidentAttachment()` (anti-SSRF vía `assertSafeExternalUrl()`).
  - UI adaptada en hilos `backmarket`: oculta campo `ID línea (OR64)` y selector Cliente/Operador, y muestra aviso de reapertura automática si la carpeta SAV estaba cerrada.
- **Verificación:** `incidentCore.test.ts` ampliado con tests BackMarket SAV; `npm run check` en verde (`232/232` tests en `32` suites, `tsc --noEmit`, `next lint`, `next build`) y todos los archivos tocados `<= 300` líneas.

## [0.14.10] — 2026-12-05 — Endurecimiento y Completado de Centro de Incidencias & Mensajería (`M07`)

### Añadido y Mejorado
- **Cliente y Sincronización Mirakl (`src/lib/incidents/{types,miraklInboxClient,incidentSync,incidentService}.ts`):**
  - Corregida la resolución de URL base Mirakl en `incidentSync.ts` usando `resolveMiraklEffectiveBaseUrl()` (`prod_api_url`/`test_api_url`/`custom_api_url` con fallback legacy `api_base_url` SSRF-safe).
  - Paginación `M11` (`next_page_token` / `page_token`, tope 10 páginas) e incrementalidad con `updated_since` (solape de 5 min) en `syncStoreMiraklInbox()` + `syncAllActiveIncidentStores()`.
  - Soporte **`OR43`** (`POST /api/orders/{order_id}/threads`) para abrir hilos reales sobre pedidos Mirakl al crear incidencias desde el Hub (con fallback explícito a ticket interno `manual-...`), **`M13`** (`GET /api/inbox/threads/{attachment_id}/download`) para descargar adjuntos de forma segura verificando pertenencia al hilo, y extracción de `MMP_ORDER_LINE` (`order_line_id`) en `normalizeMiraklThread()` sin sobrescribir ediciones manuales.
  - Helper SLA puro `formatReplyWaitLabel()` en `types.ts`.
- **Seguridad, Gating Modular y Cron (`src/lib/incidents/routeGuard.ts`, `src/app/api/stores/[id]/incidents/**`, `src/app/api/cron/sync-incidents/route.ts`, `src/app/incidents/page.tsx`):**
  - Gating fail-closed por `store_modules.incident_center` en SSR (`/incidents` con `ModuleDisabledBanner`) y en todos los endpoints (`403` si está desactivado).
  - Protección CSRF (`assertSameOriginMutation`) y trazabilidad del actor real (`auth.user.name || auth.user.email`) en mutaciones `POST`.
  - Nuevo proxy `GET /api/stores/[id]/incidents/[threadId]/attachments/[attachmentId]` (`M13`, `X-Content-Type-Options: nosniff`) y cron `GET|POST /api/cron/sync-incidents` protegido con `verifyCronRequestSecret` (`CRON_SECRET`).
- **UX de Bandeja (`src/components/incidents/{IncidentCenterWorkspace,IncidentThreadList,IncidentThreadDetail,NewIncidentDialog}.tsx`):**
  - Filtro por canal, toggle «Solo incidencias» y badge SLA de espera en la lista de hilos.
  - Reseteo limpio de borrador por hilo (`key`), enlaces clicables a adjuntos `M13`, enlace directo al pedido en `/orders`, panel inline para `order_line_id` + nota al resolver (`OR64`) y `NewIncidentDialog` migrado a `<dialog>` nativo (`showModal()`, `closedby="any"` + fallback pointer).
- **Verificación:** Ampliado `incidentCore.test.ts`; `npm run check` en verde (`231/231` tests en `32` suites, `tsc --noEmit`, `next lint`, `next build`) y `<= 300` líneas en todos los archivos de `src/lib/incidents/`, `src/components/incidents/`, `/incidents` y `/api/.../incidents*`.

## [0.14.9] — 2026-12-04 — Rediseño Visual Limpio, Pedidos Unificados (`/orders`), Antifraude (`/fraud`) y Estado CRM `fraud`

### Añadido y Mejorado
- **Sistema visual y navegación (`src/app/layout.tsx`, `tailwind.config.ts`, `src/app/globals.css`, `src/components/ui/card.tsx`, `src/components/AppShell.tsx`, `src/components/navigation/{navConfig,AppSidebar,SidebarPeriodSelector}.tsx`):**
  - Tipografía nítida con `Plus Jakarta Sans` + `JetBrains Mono` (`next/font/google`), paleta dual claro/oscuro calibrada con `color-scheme` nativo (`viewport.colorScheme`, `accent-color` y `scrollbar-color`) y superficies planas con bordes precisos.
  - Menú lateral limpiado: `Seguridad 2FA` trasladado al bloque de perfil de usuario (pie del sidebar) y selector de `Periodo` movido a la cabecera contextual de las vistas analíticas/operativas (`/`, `/orders`, `/fraud`) evitando ruido en pantallas sin filtro temporal.
- **Unificación de Pedidos (`/orders`) y separación de Antifraude (`/fraud`):**
  - Nueva vista `/orders` (`src/app/orders/page.tsx`, `src/components/orders/OrdersHubWorkspace.tsx`) con 3 pestañas ARIA: **Todos los pedidos** (WooCommerce), **Cola Marketplaces** (`MarketplaceOrdersWorkspace` embebido con aviso de cola en tiempo real) y **Rescate Comercial** (clientes web con ≥2 fallos sin compra cobrada).
  - Nueva vista `/fraud` (`src/app/fraud/page.tsx`, `src/components/fraud/FraudWorkspace.tsx`) dedicada exclusivamente al Centinela Antifraude sobre checkout WooCommerce, abriendo `OrderForensicDialog` en la pestaña `Seguridad` por defecto.
  - Redirecciones 100% compatibles en `/operations` → `/orders` y `/marketplace-orders` → `/orders?tab=marketplaces` preservando parámetros `store` y periodo.
- **Estado CRM `fraud` y exclusión de marketplaces en Antifraude (`migrations/20261204193000_orders-lead-status-fraud.sql`, `src/types/domain.ts`, `src/app/api/orders/[id]/crm/route.ts`, `src/components/OrderCommercialTab.tsx`, `src/lib/fraud/fraudRadar.ts`, `src/lib/stores/getStoreMetricsData.ts`, `src/lib/fraud/fraudAuditor.test.ts`):**
  - Ampliado `public.orders.lead_status` para admitir `'fraud'` (*Fraude / Sospechoso*).
  - `analyzeStoreFraudRadar()` excluye pedidos originados en marketplaces (`isMarketplaceOriginOrder()`) y excluye leads marcados como `fraud`/`discarded` de la cola de Rescate Comercial.

## [0.14.8] — 2026-12-04 — Enlaces Directos Mirakl (`/mmp/shop/offer`), Etiquetas CSV Neutras y Default `prod` Sin Sandbox

### Corregido y Mejorado
- **Deep-links Seller Portal (`src/lib/marketplaces/registry.ts`, `src/lib/marketplaces/mirakl/backofficeLinks.ts`, `backofficeLinks.test.ts`):**
  - Sustituido el enlace `"Catálogo MCM"` (`/mcm/front/inventory/list`) por **`"Mis ofertas"` (`/mmp/shop/offer`)** en toda la suite Mirakl.
  - Añadido `excludedBackofficeLinks` en `MiraklChannelDefinition` y ocultado `"Devoluciones"` (`/mmp/shop/return/all`) en **PcComponentes** y **PhoneHouse** (7 enlaces en ambos; 8 enlaces en MediaMarkt y Carrefour).
- **Entorno por defecto y UI de conexión (`src/app/api/stores/[id]/marketplaces/[channel]/config/route.ts`, `src/lib/marketplaces/mirakl/syncExecutor.ts`, `src/app/marketplaces/page.tsx`, `src/components/marketplaces/PcComponentesConfigCard.tsx`):**
  - Los canales Mirakl sin URL Sandbox predefinida (`carrefour`, `phonehouse`, etc.) ahora arrancan por defecto en `environment: "prod"` cuando aún no existe fila en `store_marketplace_configs` (API GET, SSR hub y `syncExecutor`).
  - Renombrada la opción `mediamarkt` del selector CSV (`OF01`) a `"Extendido + Precio tachado (11-12 cols: + canon, tipo-iva, strike-price-type)"` con marcado `(Recomendado)` contextual y aclaración de `URL activa por defecto`.
- **Seguridad y verificación:** Confirmado cero API keys ni tokens UUID hardcodeados en `src/` ni `migrations/`. `npm run check` en verde (`229/229` tests en `32` suites, `next build` y `lint` con salida `0`).

## [0.14.7] — 2026-12-04 — MediaMarkt & Motor Mirakl Configurable (`OF01 import_mode`, URLs por entorno, Formato CSV, Canon e IVA)

### Añadido y Corregido
- **Motor Mirakl & Perfiles (`src/lib/marketplaces/registry.ts`, `mirakl/{types,client,platformDiscovery,backofficeLinks,csvProfiles,csvBuilder,syncExecutor,configDiff}.ts`, `shared/{pricing,offerHelpers}.ts`, `configDiff.ts`, `orders/orderAdapters.ts`):**
  - `MiraklMmpClient.uploadOffersCsv()` (`OF01`): corregido para enviar `import_mode` (`NORMAL`/`REPLACE`) dentro del cuerpo `multipart/form-data` en lugar de query string `?mode=`, alineado con `doc_mirakl/mirakl_mmp_seller_openapi3.json` (`schema_47`) y `flujos/feed global`.
  - **URLs editables por entorno (`prod_api_url` / `test_api_url`):** `resolveMiraklEffectiveBaseUrl()`, `pickMiraklCustomUrlForEnv()` y `buildMiraklBackofficeLinks()` soportan override HTTPS anti-SSRF independiente para Producción y Sandbox con fallback retrocompatible a `custom_api_url`.
  - **Formato CSV seleccionable (`csv_profile`) y fiscalidad configurable:** `resolveMiraklCsvProfile()`, `resolveMiraklCanon()` (precedencia atributo → categoría Padre/Hijo → `default_canon_eur`, con exención opcional `canon_new_only` en reacondicionados) y `resolveMiraklVatRate()` con `default_vat_rate` configurable (manteniendo REBU `"0"` automático).
  - Limpiadas etiquetas oficiales de MediaMarkt (`11 — Nuevo`, `10 — Excelente`, `8 — Muy bueno`, `7 — Bueno`), PhoneHouse (`11/1/2/3`, `defaultLeadtimeToShip: 3`) y Carrefour (`11/10`), eliminado el default hardcodeado de PcComponentes en `marketplaceConfigSchema.condition_mappings`, y alineados los presets CSV verificados desde HTML real (`pccomponentes` → `es_fiscal`, `carrefour` & `phonehouse` → `standard`, `mediamarkt` → `defaultStrikePriceType: "lowest-prior-price-according-to-state-law"`).
  - Extraído `mirakl/configDiff.ts` para mantener `configDiff.ts` y `syncExecutor.ts` estrictamente `<= 300` líneas.
- **Rutas API & UI `/marketplaces` (`config/route.ts`, `discover/route.ts`, `error-report/route.ts`, `PcComponentesConfigCard.tsx`, `MiraklDiscoveryPanel.tsx`, `PricingMarginCard.tsx`, `CategoryCommissionsCard.tsx`, `CategoryMarginsTable.tsx`, `MiraklPriceSimulatorCard.tsx`, `SyncStatusCard.tsx`, `MiraklBackofficeLinksCard.tsx`, `MiraklChannelWorkspace.tsx`, `useMiraklChannelState.ts`):**
  - En *Publicación*: URL editable por entorno activo, selector de formato CSV (`standard` / `es_fiscal` / `mediamarkt`), botón unificado de prueba/detección `OF61/AF01` con aplicación en 1 clic del formato detectado y corrección del falso estado sucio tras `OF61`.
  - En *Reglas*: `leadtime` dinámico por canal, configuración de `canon` por defecto / exención reacondicionados / `Canon €` por categoría, `default_vat_rate`, simulador operativo también en `prefer_sale` con oferta opcional y resumen compacto en `SyncStatusCard`.
- **Verificación:** Ampliadas `mediamarktCsv.test.ts`, `platformDiscovery.test.ts`, `backofficeLinks.test.ts` y `configDiff.test.ts`; `npm run check` en verde y todos los archivos modificados en `src/` `<= 300` líneas.

## [0.14.6] — 2026-12-02 — Gobernanza de Roles (`admin` vs `owner`) y Ocultación de `/admin` al Cliente

### Añadido y Corregido
- **Gestión de equipo para `admin` con blindaje de `owner` y `platform_admins` (`src/lib/stores/memberPermissions.ts`, `memberPermissions.test.ts`, `src/app/api/stores/[id]/members/route.ts`, `StoreMembersSection.tsx`, `src/app/stores/page.tsx`):**
  - El rol `admin` (dueño de tienda) ahora puede invitar, cambiar roles (`admin`/`viewer`) y eliminar miembros `admin`/`viewer` en `/stores`.
  - Bloqueado estrictamente en backend y UI que `admin` asigne rol `owner`, modifique/elimine a un `owner` o a una cuenta `platform_admins`, o revoque invitaciones de `owner`; la integración WooCommerce sigue reservada exclusivamente a `owner`.
- **Limpieza de visibilidad `/admin` (`ModuleDisabledBanner.tsx`, `IdealoChannelWorkspace.tsx`, `KuantoKustaChannelWorkspace.tsx`, `MiraklChannelWorkspace.tsx`, `MarketplaceHubView.tsx`, `hubCardMeta.ts`, `MarketplaceOrdersWorkspace.tsx`, `OrdersConfigTab.tsx`, `ReconciliationWorkspace.tsx`):**
  - Eliminados los enlaces y referencias directas a `/admin` para usuarios que no son Super Admin (`!isSuperAdmin`), sustituidos por mensajes claros de contacto con administración.

## [0.14.5] — 2026-12-02 — Bloque B: Autenticación 2FA (TOTP RFC 6238 + Códigos de Recuperación)

### Añadido
- **Migración PG16 (`migrations/20261202142500_auth-totp-mfa.sql`):**
  - Tablas `auth.user_mfa` (secreto TOTP cifrado, `totp_enabled`, `last_used_step`, `recovery_code_hashes`) y `auth.mfa_challenges` (retos temporales de 5 min, máx. 5 intentos), revocadas de `PUBLIC`, `anon` y `authenticated`.
  - Actualizada `public.admin_list_users()` para exponer `totp_enabled`.
- **Motor TOTP & Ciclo de Retos (`src/lib/auth/totp.ts`, `mfaStore.ts`, `mfaChallenges.ts`, `totp.test.ts`):**
  - Implementación RFC 6238 pura con `node:crypto` (Base32 + HMAC-SHA1, ventana ±1 paso, protección anti-replay `last_used_step`), cifrado AES-256-GCM sobre `AUTH_SESSION_SECRET`, generación de QR con `qrcode` y 8 códigos de recuperación SHA-256 de un solo uso.
- **Flujo Login 2FA & Autogestión `/security` (`src/app/actions/auth.ts`, `src/app/login/verify/page.tsx`, `MfaVerifyForm.tsx`, `src/app/api/auth/mfa/{route,verify/route}.ts`, `src/app/security/page.tsx`, `SecurityTotpSection.tsx`, `navConfig.ts`):**
  - Reto intermedio con cookie `et_mfa` `httpOnly` antes de emitir `et_session` para usuarios con 2FA activo (protegido por `auth.rate_limits`).
  - Nueva vista `/security` en la navegación para activar 2FA con QR/clave manual, regenerar códigos o desactivar 2FA validando contraseña + código actual.
- **Super Admin `/admin` (`src/app/api/admin/users/route.ts`, `AdminDirectorySection.tsx`, `SuperAdminConsole.tsx`):**
  - Badge `2FA` en el directorio de usuarios y acción `Reset 2FA` con diálogo de confirmación (elimina TOTP/códigos y revoca sesiones en `auth.sessions`).

## [0.14.4] — 2026-12-02 — Hardening Auth (Bloque A): Invitaciones Atómicas, Anti-Fuerza Bruta y Gestión de Usuarios `/admin`

### Añadido y Corregido
- **Migración PG16 (`migrations/20261202135000_auth-bruteforce-and-password-resets.sql`):**
  - Nuevas tablas `auth.rate_limits` (`key`, `attempts`, `window_started_at`, `locked_until`) y `auth.password_resets` (`user_id`, `token_hash`, `created_by`, `expires_at`, `used_at`), revocadas de `PUBLIC`, `anon` y `authenticated`.
- **Protección Anti-Fuerza Bruta (`src/lib/auth/rateLimitCore.ts`, `rateLimit.ts`, `rateLimitCore.test.ts`, `src/app/actions/auth.ts`):**
  - `checkAuthRateLimit()` / `recordAuthFailure()` / `clearAuthFailures()` con backoff progresivo (5 min → 15 min → 45 min → 1h) evaluado **antes** de `scryptSync` en `signInAction`, `POST /api/invitations/accept` y `POST /api/auth/reset-password`.
- **Flujo de Invitaciones Atómico (`src/app/api/invitations/accept/route.ts`, `src/app/invite/[token]/page.tsx`, `src/components/AcceptInviteForm.tsx`, `src/app/api/stores/[id]/members/route.ts`):**
  - Transacción única (`BEGIN ... FOR UPDATE ... COMMIT`) que bloquea y reclama la invitación sin quemar el token si falla el alta o la asignación de tienda.
  - Auto-login automático (`createSessionForUser`) para cuentas recién creadas, activación de `email_verified = true` al aceptar, e invalidación inmediata de caché (`invalidateSessionCache`) al aceptar invitaciones o cambiar/revocar miembros.
  - Botón explícito `signOutToLoginAction` en `/invite/[token]` para cambiar de cuenta sin bucles cuando ya hay otra sesión abierta, contraste dual claro/oscuro, toggle mostrar contraseña y `copyTextSafe()` (`src/lib/clipboard.ts`) para portapapeles sin HTTPS.
- **Gestión Global de Usuarios y Reset de Contraseña en `/admin` (`src/app/api/admin/users/route.ts`, `src/lib/auth/passwordReset.ts`, `src/app/reset-password/[token]/page.tsx`, `src/components/ResetPasswordForm.tsx`, `src/app/api/auth/reset-password/route.ts`, `AdminDirectorySection.tsx`, `SuperAdminConsole.tsx`):**
  - Generación de enlaces de restablecimiento de un solo uso (SHA-256, 24h) que invalidan sesiones antiguas en `auth.sessions` y limpian bloqueos tras guardar la nueva clave.
  - Eliminación global de cuentas en `auth.users` con diálogo de confirmación y protecciones estrictas (prohibido auto-eliminarse, eliminar Super Admins o borrar al último `owner` de cualquier tienda).

## [0.14.3] — 2026-12-01 — Auditoría oficial KuantoKusta KMS (`doc_kuantokusta/`) + Preview XML + Rechazo manual

### Añadido y Mejorado
- **Corrección crítica y hardening KMS (`src/lib/marketplaces/orders/`):**
  - `orderNormalizer.ts` & `miraklTypes.ts` & `types.ts`: corregido `orderState === "WaitingApproval"` (sin espacio, conforme a OpenAPI KK Seller API v1.2.0; mantiene compatibilidad con `"Waiting Approval"`), extracción de `commission.totalValue` (`commissionTotal`) y `deliveryAddress.servicePoint` (puntos DHL en `address_2` + `servicePointName`).
  - `kuantoKustaAdapter.ts` & `orderAdapters.ts`: soporte de entorno **Producción / Sandbox** (`https://seller.kuantokusta.pt` vs `https://seller-sandbox.kuantokusta.pt` vía `extra_settings.kms_environment`, default `"prod"`), manejo de rate limits `HTTP 429` (`Retry-After`) + pausa entre páginas, `getOrdersCount()` (`GET /api/kms/orders/count`), `getCancellationReasons()` (`GET /api/kms/cancellation-reasons`) y `cancelOrder()` (`PATCH /api/kms/orders/{id}/cancel`).
- **Endpoints & Rechazo manual en `/marketplace-orders`:**
  - `POST /api/stores/[id]/marketplaces/kuantokusta/kms-test`: prueba en vivo de conexión KMS (`x-api-key` + entorno).
  - `GET /api/stores/[id]/marketplaces/kuantokusta/preview`: diagnóstico en vivo de exportados vs omitidos del Feed XML (`computeKuantoKustaFeedStatsForStore()` en `feedServer.ts`).
  - `GET|POST /api/stores/[id]/marketplaces/orders/kuantokusta-cancel` + `KuantoKustaRejectModal.tsx` + `OrdersInboxTab.tsx` + `MarketplaceOrdersWorkspace.tsx`: rechazo manual desde el Hub con motivos oficiales KMS, actualización a `manual_resolved` y liberación de reservas en `stock_reservations`.
- **UI KuantoKusta en `/marketplaces` (`KuantoKustaSettingsCards.tsx`, `KuantoKustaFeedUrlCard.tsx`, `KuantoKustaBackofficeLinksCard.tsx`, `KuantoKustaChannelWorkspace.tsx`, `KuantoKustaKmsKeyCard.tsx`):**
  - Bloque **Publicación & Sincronización** con diagnóstico en vivo de exportación XML (`Actualizar diagnóstico`, `Copiar URL`, `Probar XML`) + tarjeta **Accesos directos · KuantoKusta** (8 enlaces al Seller Portal agrupados en *Operativa y Catálogo* y *Envíos y Cuenta*).
  - Selector **Producción / Sandbox** y botón **Probar conexión** en la tarjeta de clave KMS (`config/route.ts` con `kms_environment`).
- **Verificación:** `npm run check` en verde (`tsc --noEmit`, `next lint`, `210` tests en `31` suites incluyendo `orderNormalizer.test.ts` y `feedBuilder.test.ts`, `next build`) y `<= 300` líneas en todo `src/`.

## [0.14.2] — 2026-12-01 — Especialización individual de Google Shopping, Meta Catalog y OpenAI Feed

### Añadido y Mejorado
- **Formateadores dedicados por canal (`src/lib/marketplaces/catalogFeeds/`):**
  - **Meta Catalog (`metaFormatter.ts`, conforme a `doc_meta/meta-especificaciones-datos-productos-catalogo.md`):** `<g:availability>` con espacio (`in stock`/`out of stock`), `<g:additional_image_link>` consolidado separado por comas (máx. 20 URLs), `<g:shipping>` en formato `ES::Estandar:<precio>`, `<g:description>` distinta del título si falta descripción en WooCommerce y exclusión de `<g:identifier_exists>`.
  - **OpenAI Product Feed (`openaiFormatter.ts`, conforme a `doc_openia/doc_openia_products_feed.md`):** esquema JSONL oficial (`is_eligible_search`, `is_eligible_checkout`, `item_id`, `url`, `image_url`, `additional_image_urls`, `shipping_price`, `target_countries`, `store_country`, `mpn` condicionado a `brand`, sin `inventory_quantity`).
  - **Google Shopping (`feedFormatters.ts`):** preservado en `renderCatalogRssXml` con `<g:availability>` (`in_stock`/`out_of_stock`).
- **Reglas limpias & PVP exacto (`feedBuilder.ts`, `CatalogFeedWorkspace.tsx`):**
  - Eliminados **Comisión / Margen (%)** y **Comisiones y Márgenes por Categoría** en los 3 feeds (`markupPct = 0` obligatorio para emitir siempre el PVP de WooCommerce y evitar *price mismatch*).
  - Ocultado **Google Product Category** en `openai_feed` por no usarse en JSONL.
- **UI & Accesos directos (`ChannelWorkspaceShell.tsx`, `CatalogFeedSettingsCards.tsx`):**
  - Eliminados subtítulos técnicos innecesarios en cabecera y bloque URL del feed; añadidos accesos directos en 1 clic a **Google Merchant Center**, **Meta Commerce Manager** y **ChatGPT Business Hub**.
- **Verificación:** `npm run check` en verde (`tsc --noEmit`, `next lint`, `209` tests en `node --test` y `next build`) y `<= 300` líneas en todo `src/`.

## [0.14.1] — 2026-11-30 — Catálogo Maestro: columna `Canales`

### Añadido y Mejorado
- **Columna `Canales` (`CatalogTable.tsx`, `CatalogChannelPills.tsx`, `CatalogSection.tsx`):** pills compactos por canal con estado (`synced`/`omitted`/`error`), motivo en tooltip y apertura de la ficha existente (`ProductDetailDialog`, pestaña *Marketplaces*) al hacer clic.
- **Dominio puro `src/lib/catalog/channelPills.ts` (+ `channelPills.test.ts`):** `groupChannelPills()` agrupa por producto y ordena error > omitido > publicado.
- **Endpoint `GET /api/stores/[id]/products/channel-states?ids=`:** lectura RLS-scoped de `product_channel_states` para los (máx. 100, uuid validados con Zod) productos de la página; la carga es no bloqueante y falla en silencio sin afectar al catálogo.
- **Sin cambios de BD ni en los contratos de `/api/stores/[id]/products`.**

## [0.14.0] — 2026-11-29 — Fase 7: Centro Unificado de Incidencias y Mensajería

### Añadido y Mejorado
- **Migración PG16 (`migrations/20261129140000_phase7-incident-center.sql`):**
  - Nuevas tablas multi-tenant `public.marketplace_threads` y `public.marketplace_messages` con índices por `(store_id, status, last_message_at DESC)` y `external_order_id`, triggers `prevent_store_id_change()` y RLS estricto (`has_store_role()`).
- **Isla `src/lib/incidents/` (`types.ts`, `miraklInboxClient.ts`, `incidentSync.ts`, `incidentService.ts`, `incidentCore.test.ts`, `README.md`):**
  - Cliente Mirakl oficial para mensajería e incidencias: `M11` (`GET /api/inbox/threads?with_messages=true`), `M12` (`POST /api/inbox/threads/{thread_id}/message` vía `multipart/form-data` `message_input`) y `OR64` (`PUT /api/orders/{order_id}/lines/{line}/resolve_incident`).
  - Sync fail-closed por `store_modules` + `store_marketplace_configs.enabled = true`, normalización de estados (`awaiting_shop`, `awaiting_customer`, `resolved`), resolución de destinatarios `to` y creación de tickets internos manuales.
- **API & UI (`/incidents`, `/api/stores/[id]/incidents*`, `AppSidebar`, `MODULE_REGISTRY`):**
  - Endpoints protegidos con `requireStoreRole` + Zod (`GET/POST /api/stores/[id]/incidents`, `GET .../[threadId]`, `POST .../[threadId]/reply`, `POST .../[threadId]/resolve`).
  - Nueva vista `/incidents` (`IncidentCenterWorkspace`, `IncidentThreadList`, `IncidentThreadDetail`, `NewIncidentDialog`) con KPIs de bandeja, filtros, sincronización Mirakl, respuesta directa y cierre `OR64`.
  - Módulo `incident_center` promovido a `implemented: true` (`defaultEnabled: false`, respetando el *freeze* de `movilines`) y tests actualizados en `moduleRegistry.test.ts`.
- **Consolidación de Blueprint:** Eliminada la carpeta provisional `proyecto0/` tras haber absorbido e implementado íntegramente sus especificaciones de escala (worker `system_jobs`, `product_channel_states`, `store_daily_kpis` + Redis REST y Centro de Incidencias) dentro de la arquitectura modular del repositorio, trasladando los ítems de UI futuros a `DESARROLLO_POR_FASES.md`.
- **Verificación:** `npm run check` en verde (`tsc --noEmit`, `next lint`, `node --test` con `incidentCore.test.ts`, `next build` y `<= 300` líneas en todo `src/`).

## [0.13.6] — 2026-11-29 — Bloque 4: Escala BD (`store_daily_kpis` + caché Redis REST)

### Añadido y Mejorado
- **Migración PG16 (`migrations/20261129133000_store-daily-kpis.sql`):**
  - Nueva tabla pre-agregada `public.store_daily_kpis` (`PRIMARY KEY (store_id, kpi_date)`, `paid_orders`, `failed_orders`, `pending_orders`, `paid_revenue`, `failed_revenue`, `avg_days_to_purchase`, `platform_breakdown jsonb`) con RLS estricto (`has_store_role()`) y trigger `prevent_store_id_change()`.
  - RPC idempotente `public.refresh_store_daily_kpis(p_store_id uuid, p_from_date date DEFAULT NULL)` (`SECURITY DEFINER`, revocada para `PUBLIC`/`anon`/`authenticated`) para recalcular agregados diarios sin escanear `orders` en vivo.
- **Isla Caché Distribuida (`src/lib/cache/storeCache.ts`, `storeCache.test.ts`, `README.md`):**
  - Cliente de caché sin dependencias externas compatible con Redis REST (`REDIS_REST_URL` + `REDIS_REST_TOKEN` documentados en `.env.example`) con L1 acotado en memoria (`Map`, máx. 300 entradas) y comportamiento fail-open.
  - Integrado en `src/lib/stores/getStoreMetricsData.ts` (`buildMetricsCacheKey`, `invalidateMetricsCache`) preservando intacta la forma de `StoreDashboardData` en **Rendimiento (`/`)**.
- **Job Asíncrono `refresh_daily_kpis` (`src/lib/jobs/types.ts`, `jobWorker.ts`, `src/app/api/ingest/orders/route.ts`):**
  - Nuevo tipo de job `refresh_daily_kpis` en `system_jobs` que invoca `refresh_store_daily_kpis` e invalida la caché de la tienda, encolado de forma no bloqueante tras la ingesta de pedidos.
- **Verificación:** `npm run check` en verde (`tsc --noEmit`, `next lint`, `node --test` con `storeCache.test.ts`, `next build` y `<= 300` líneas en todo `src/`).

## [0.13.5] — 2026-11-29 — Bloque 2: Estado Aislado por Canal (`product_channel_states`)

### Añadido y Mejorado
- **Migración PG16 (`migrations/20261129131500_product-channel-states.sql`):**
  - Nueva tabla `public.product_channel_states` (`UNIQUE (store_id, product_id, channel_key)`, `sync_status IN ('synced', 'omitted', 'error')`, `published_price`, `published_stock`, `last_sync_error`, `last_synced_at`) con RLS estricto (`has_store_role()`) y trigger `prevent_store_id_change()`.
- **Helper Compartido (`src/lib/marketplaces/shared/channelStateStore.ts`, `channelStateStore.test.ts`):**
  - `buildChannelStateRows()` + `persistChannelSyncStates()` (upsert por lotes de 250 filas), integrados en `mirakl/syncExecutor.ts` y `backmarket/syncExecutor.ts` para aislar errores y estados por canal sin sobrescribirse entre sí.
- **Verificación:** `npm run check` en verde (`tsc --noEmit`, `next lint`, `node --test` con `channelStateStore.test.ts`, `next build` y `<= 300` líneas en todo `src/`).

## [0.13.4] — 2026-11-29 — Bloque 1: Worker Transaccional de Colas (`system_jobs`)

### Añadido y Mejorado
- **Migración SQL PG16 (`migrations/20261129130000_system-jobs-worker-rpcs.sql`):**
  - Índice parcial `idx_system_jobs_processing_stale` y RPC `public.claim_system_jobs(p_limit, p_stale_minutes)` (`SECURITY DEFINER`, `FOR UPDATE SKIP LOCKED`) que reclama lotes atómicos sin contención y recupera jobs huérfanos en `processing > 15 min`.
- **Isla `src/lib/jobs/` (`types.ts`, `queueCore.ts`, `jobWorker.ts`, `jobQueue.test.ts`, `README.md`):**
  - `enqueueSystemJob()` con deduplicación por `idempotency_key` y `enqueueActiveMarketplaceSyncJobs()` fail-closed (`stores.active` + `store_modules`).
  - `processJobsBatchCore()` con backoff exponencial (`30s`, `60s`, `120s`… hasta `3600s`) y handlers para `marketplace_sync` (Mirakl `OF01` / BackMarket `/ws/listings`, auto-encolando `marketplace_poll` en +60s), `marketplace_poll` (`OF02` / `/ws/tasks`) y `orders_process` (Fase 6A).
- **Endpoints Cron (`/api/cron/process-jobs`, `/api/cron/sync-marketplaces?enqueue=1`):**
  - Nuevo `GET|POST /api/cron/process-jobs` protegido con `CRON_SECRET` (`verifyCronRequestSecret`) + modo cola opcional `?enqueue=1` (`202 Accepted`) en `sync-marketplaces`.
- **Verificación:** `npm run check` en verde (`tsc --noEmit`, `next lint`, `node --test` con `jobQueue.test.ts`, `next build` y `<= 300` líneas en todo `src/`).

## [0.13.3] — 2026-11-29 — Mejoras `catalogFeeds` (Google Shopping, Meta Catalog, OpenAI)

### Añadido y Mejorado
- **Disponibilidad `out_of_stock` y Categorías Google Jerárquicas (`src/lib/marketplaces/catalogFeeds/{types,feedFormatters,feedBuilder,feedServer}.ts`):**
  - Nueva opción `emit_out_of_stock` en `extra_settings`: cuando está activa, los productos con stock `0` o `outofstock` se emiten con `<g:availability>out_of_stock</g:availability>` en lugar de omitirse del feed.
  - Nuevo mapa jerárquico `category_google_categories` con herencia Padre → Subcategoría (`getProductCategoryLayers()`) y fallback a `google_product_category` global, configurable desde `CategoryGoogleCategoryCard.tsx`.
- **Diagnóstico en Vivo de Feeds (`/api/stores/[id]/marketplaces/feeds/[channel]/preview`, `CatalogFeedSettingsCards.tsx`, `CatalogFeedWorkspace.tsx`):**
  - Nuevo endpoint RLS-scoped `GET .../preview` (`computeCatalogFeedStatsForStore()`) y bloque en *Resumen* con contadores de exportados vs omitidos por stock / estado / EAN-URL y aviso directo a *Mapeo de estados* si `exported === 0` por `pa_estado` sin mapear.
- **Verificación:** `feedBuilder.test.ts` ampliado y `npm run check` completo en verde (`tsc --noEmit`, `next lint`, `node --test`, `next build` y `<= 300` líneas en todo `src/`).

## [0.13.2] — 2026-11-28 — Bloque 3: Deep-Links Mirakl y Limpieza UX

### Añadido y Mejorado
- **Deep-Links al Portal Seller Mirakl (`src/lib/marketplaces/mirakl/backofficeLinks.ts`, `backofficeLinks.test.ts`, `MiraklBackofficeLinksCard.tsx`, `MiraklChannelWorkspace.tsx`):**
  - Generador puro SSRF-safe (compatible con cliente y servidor, sin `node:net`) que resuelve el origen HTTPS efectivo del canal (`custom_api_url` o host `prod`/`test`) y construye los 8 accesos directos agrupados en **Operativa y Catálogo** (`Pedidos`, `Devoluciones`, `Incidencias`, `Calificaciones`, `Catálogo MCM`) y **Contabilidad y Extractos** (`Mis extractos`, `Documentos contables`, `Transacciones`), visibles en la pestaña *Resumen* de cualquier canal Mirakl.
- **Limpieza UX (eliminación de textos de relleno redundantes):**
  - Compactadas cabeceras y subtítulos en `src/app/admin/page.tsx`, `MarketplaceOrdersWorkspace.tsx`, `ReconciliationWorkspace.tsx` y `SyncStatusCard.tsx` sin alterar Rendimiento, Operaciones, Catálogo Maestro, Idealo ni PcComponentes.
- **Verificación:** `npm run check` en verde (`tsc --noEmit`, `next lint`, `197/197` tests en `29` suites incluyendo `backofficeLinks.test.ts`, `next build` y `<= 300` líneas en todo `src/`).

## [0.13.1] — 2026-11-27 — Auditoría Bloques 1 & 2: Refactor `/admin`, Visibilidad SaaS `/marketplaces`, Cron BackMarket y `shared/`

### Añadido y Mejorado
- **Hardening y Refactor Super Admin (`/admin`, `src/lib/modules/`, `/api/admin/stores/[id]/modules`):**
  - `src/lib/modules/moduleRegistry.ts`, `moduleFilters.ts`, `moduleRegistry.test.ts` y `README.md`: clasificación explícita de los `25` módulos (`18` implementados + `7` `Próximamente`: `marketplace_wallapop`, `incident_center`, `abandoned_cart`, `post_purchase_reviews`, `google_reviews`, `social_auto_post`, `cookies_consent`), categorías `Base`, `Marketplaces`, `Feeds & Marketing` y `Operaciones`, soporte `legacyKeys` (`channel_pccomponentes`), `badgeHint` (`Requiere OF61/AF01`), filtros/contadores y guarda `Object.hasOwn(MODULE_REGISTRY, key)` contra claves de prototipo (`toString`, `constructor`, `__proto__`).
  - `src/app/api/admin/stores/[id]/modules/route.ts`: fail-closed (`400` en módulos desconocidos o `implemented: false`), validación Zod + `Object.hasOwn` y preservación atómica de `store_modules.settings` JSONB cuando `settings` se omite en `PATCH`.
  - `src/app/admin/page.tsx`, `SuperAdminConsole.tsx`, `QuickProvisionCard.tsx`, `StoreModulesManager.tsx` y `ModuleCard.tsx`: alcance SaaS unificado vía `admin_list_stores`, barra de búsqueda, filtros por categoría/estado, contadores por tienda y tarjetas deshabilitadas en gris ("Próximamente") para módulos no implementados.
- **Visibilidad SaaS y Puentes Operativos en `/marketplaces` (`src/lib/marketplaces/hubCatalog.ts`, `src/components/marketplaces/`):**
  - `hubCatalog.ts` y `hubCatalog.test.ts`: partición estricta `isChannelContracted()` (`implementedInHub && moduleEnabled === true`) para «Tus canales» vs «Amplía tus canales de venta» (`Solicitar activación`) y agrupación en 3 familias de UI (`Mirakl`, `Feeds XML/IA`, `APIs Propias`).
  - `MarketplaceSection.tsx`, `MarketplaceHubView.tsx`, `MarketplaceCatalogView.tsx`, `ChannelFilterControls.tsx`, `ExpandChannelCard.tsx`, `UncontractedChannelCard.tsx`, `EnabledChannelsContext.tsx` y `ChannelWorkspaceShell.tsx`: filtro por familia + buscador, guarda de acceso directo `?channel=` y selector «Cambiar canal» acotado a canales contratados.
  - `MarketplaceOpsBridgeBar.tsx` conectado en `MarketplaceHubView.tsx`, `MarketplaceOrdersWorkspace.tsx` y `ReconciliationWorkspace.tsx` (`src/app/reconciliation/page.tsx`) creando navegación cruzada `/marketplaces` ↔ `/marketplace-orders` ↔ `/reconciliation`.
- **Cron BackMarket, Tarifa Grado `9` y Desacoplamiento `shared/`:**
  - `src/lib/marketplaces/cronSync.ts`, `cronSync.test.ts` y `src/app/api/cron/sync-marketplaces/route.ts`: soporte unificado de `backmarket` (`refreshBackMarketTaskStatus` + `executeBackMarketSync`) con gating fail-closed por `stores.active`, `store_modules.marketplace_backmarket = true` y `enabled = true`, además de recuperación de tareas `running` caducadas (`STALE_RUNNING_MS`).
  - `src/lib/marketplaces/backmarket/csvBuilder.ts` y `csvBuilder.test.ts`: corrección de tarifa para grado `9` (`Premium`), usando `rate_refurbished` en lugar de `rate_new` y verificado con test unitario explícito.
  - Desacopladas `pricing.ts`, `eanWaterfall.ts`, `categoryTree.ts` y `offerHelpers.ts` en `src/lib/marketplaces/shared/`, con re-exports limpios en `src/lib/marketplaces/mirakl/` (`sharedReexports.test.ts`) e imports directos desde `kuantokusta/`, `catalogFeeds/`, `backmarket/` y `shared/feedLoader.ts`.
  - Creados los `6` `README.md` locales pendientes (`shared/`, `mirakl/`, `idealo/`, `kuantokusta/`, `catalogFeeds/`, `orders/`), creado `src/lib/modules/README.md` y actualizado `src/lib/marketplaces/README.md` (`<= 50` líneas, 5 bloques).

## [0.13.0] — Fase 5C · Isla 5C-3a (`M12`): Conector Aislado BackMarket (CSV 20 cols Multi-Mercado UE + Pedidos)

### Añadido y Mejorado
- **Isla Aislada `src/lib/marketplaces/backmarket/` (`types.ts`, `csvBuilder.ts`, `client.ts`, `orderAdapter.ts`, `syncExecutor.ts`, `README.md`):**
  - `csvBuilder.ts`: generador puro multi-mercado de 20 columnas (`ean;category_id;title;description;brand;price_new;weight;image1;color;sim_lock;screen_size;model;storage;memory;dual_sim;network;sku;quantity;price;state`) con los 13 mercados UE (`es-es`, `fr-fr`, `de-de`, `sv-se`, etc.), enums localizados por idioma, `CATEGORY_MAP` (`2`, `5`, `170`, `511`, `559`) + `category_id_overrides`, gross-up neto `PVP / (1 - pct/100)` (`calculateOfferPrice`), conversión SEK en `sv-se`, resta de `stock_reservations` + `safety_stock`, y omisión estricta cuando `pa_estado` (`{9,0,1,2,3}`) o `category_id` no están mapeados.
  - `client.ts` & `syncExecutor.ts`: cliente HTTP `https://www.backmarket.fr` con `Authorization: Basic` aislado en `store_marketplace_credentials` + `User-Agent`, subida `POST /ws/listings` por mercado activo y polling `GET /ws/tasks/{taskId}` con gating fail-closed sobre `store_modules.marketplace_backmarket`.
  - `orderAdapter.ts` + `orders/orderAdapters.ts`: adaptador `BackMarketOrderAdapter` (`GET /ws/orders?date_creation=...` y `POST /ws/orders/{id}/` con `new_state: 2`) conectado a `orderEngine.ts` (extractando `orderAdapters.ts` para mantener `<= 300` líneas) y a `GET /api/stores/[id]/marketplaces/orders` (`channel_readiness`).
- **APIs, UI y Hub (`/api/stores/[id]/marketplaces/backmarket/{config,conditions,sync,status}`, `BackMarketChannelWorkspace.tsx`, `BackMarketSettingsCards.tsx`, `useBackMarketChannelState.ts`):**
  - Espacio de trabajo de 4 pestañas (*Resumen*, *Publicación*, *Reglas*, *Mapeo*), tarjetas Hub SSR (`hubCardMeta.ts`, `page.tsx`), selector multi-mercado UE, visor de tareas `/ws/tasks` y corrección en `ConditionMapperCard.tsx` (`officialStates[0]?.code`).
- **Migración PG16 & Verificación (`migrations/20261127180000_phase5c3a-backmarket-module.sql`, `csvBuilder.test.ts`):**
  - Seed idempotente de `marketplace_backmarket` con `enabled = false` en `movilines` y `zomvy`. Suite nativa `csvBuilder.test.ts` integrada en `npm run test:core`.

## [0.12.0] — Fase 6 · Isla 6B: Radar de Conciliación Semántica de Stock y Títulos (`stock_reconciliation`)

### Añadido y Mejorado
- **Isla `src/lib/reconciliation/` (`types.ts`, `semanticAudit.ts`, `reconciliationService.ts`, `README.md`):**
  - Motor puro `analyzeStoreReconciliation()` (0 I/O, auditoría 100% pasiva) + `extractStorageGb()` + `detectTitleConditionIntent()` (distinguiendo `"como nuevo"` como `"refurbished"` y nunca `"new"`).
  - Detecta `stock_status_drift` (`stock_quantity > 0` con `outofstock` o `<= 0` con `instock`), `oversell_risk` (reservas activas > stock o stock al límite), `stale_reservation` (reservas `reserved` caducadas en `stock_reservations`), `semantic_title_mismatch` (contradicciones de capacidad `GB`/`TB` y condición entre título/`custom_title` y ficha), `missing_ean_or_sku` y `channel_sync_error`.
  - Cargador RLS-scoped paginado `runStoreStockReconciliation()` (`1000/pág`) respetando `store_modules.stock_reconciliation`.
- **APIs RLS + Liberación Segura de Reservas (`src/app/api/stores/[id]/reconciliation{,/release}/route.ts`):**
  - `GET /api/stores/[id]/reconciliation`: auditoría bajo demanda (`owner|admin|viewer`, `Cache-Control: no-store`).
  - `POST /api/stores/[id]/reconciliation/release`: valida CSRF (`assertSameOriginMutation`), rol `owner|admin` y esquema discriminado (`expired_all` | `single`) filtrando siempre por `.eq("store_id", storeId).eq("status", "reserved")` en `stock_reservations`.
- **UI y Navegación (`/reconciliation`, `ReconciliationWorkspace.tsx`, `ReconciliationFindingsTable.tsx`, `navConfig.ts`):**
  - Nueva vista **Conciliación Stock** con KPIs ejecutivos, panel de reservas activas/caducadas con liberación en 1 clic, filtros por severidad/categoría/búsqueda y tabla accionable.
- **Migración PG16 & Verificación (`migrations/20261127173500_phase6b-stock-reconciliation-module.sql`, `semanticAudit.test.ts`):**
  - Seed idempotente de `stock_reconciliation` en `public.store_modules` manteniendo desactivados todos los módulos Mirakl, feeds y `order_auto_accept` en `movilines`.
  - `npm run check` completo en verde (`170/170` tests en `21` suites, `tsc --noEmit`, `next lint`, `next build` y `<= 300` líneas en todo `src/`).

## [0.11.1] — Fase 5C · Isla 5C-1b: Autodescubrimiento Mirakl (`OF61`/`AF01`), URL API Personalizada SSRF-Safe y 5 Canales Mirakl

### Añadido y Mejorado
- **Autodescubrimiento Oficial Mirakl (`src/lib/marketplaces/mirakl/platformDiscovery.ts`, `/api/stores/[id]/marketplaces/[channel]/discover`, `MiraklDiscoveryPanel.tsx`):**
  - Nuevos helpers `discoverMiraklPlatformMetadata()`, `parseOf61StatesResponse()` (`GET /api/offers/states`), `parseAf01OfferFieldsResponse()` (`GET /api/additional_fields?entities=OFFER`) y `recommendCsvProfileFromAf01()` con cacheo seguro en `store_marketplace_configs.extra_settings`.
  - Validación SSRF estricta (`validateCustomMiraklUrl()` solo HTTPS sin credenciales ni rangos privados/localhost) y `resolveMiraklEffectiveBaseUrl()` conectados en `config` `PUT`, `syncExecutor.ts`, `error-report/route.ts`, `miraklAdapter.ts` y `orderEngine.ts`.
  - Nuevo panel `MiraklDiscoveryPanel.tsx` en pestaña *Publicación* de `MiraklChannelWorkspace.tsx` + preferencia automática por los estados `OF61` detectados frente a los estáticos.
- **Expansión Familia Mirakl (`registry.ts`, `channelCatalog.ts`, `moduleRegistry.ts`, `commissions.ts`, `miraklChannelMeta.ts`):**
  - Activados **`worten`** (`worten-prod.mirakl.net` / `worten-preprod.mirakl.net`), **`elcorteingles`** (`api.marketplace.elcorteingles.es`, `"es_fiscal"`), **`conforama`** (`conforama-prod.mirakl.net`), **`decathlon`** (`marketplace-decathlon-eu.mirakl.net`) y **`pixmania`** (`pixplace.pixmania.com`), manteniendo `fnac` diferido hasta confirmar Mirakl vs API nativa.
  - Extraído `orders/miraklChannelMeta.ts` con los 9 canales Mirakl para normalización `OR11`/`OR21`.
- **Migración PG16 & Tests (`migrations/20261127164500_phase5c1b-mirakl-expansion.sql`, `platformDiscovery.test.ts`):**
  - Seed idempotente en `public.store_modules` con `enabled = false` en `movilines` y `zomvy`; suite nativa `platformDiscovery.test.ts` (`5/5`) y `npm run check` completo (`166/166` tests) en verde.

## [0.11.0] — Fase 5C · Isla 5C-2 (`M11B`): Familia Feeds de Catálogo & Comercio IA (Google Shopping XML, Meta Catalog XML, OpenAI Product Feed JSONL)

### Añadido y Mejorado
- **Capa Compartida de Carga y Escaneo (`src/lib/marketplaces/shared/feedParsing.ts`, `shared/feedLoader.ts`):**
  - Unificado `parseCapabilityFeedFilename()` (`hash32` `.xml`/`.jsonl`), `safeTokenEqual()` (`timingSafeEqual`), `loadStoreFeedContext()` (gating `401`/`404`, productos paginados `1000/pág`, `product_channel_overrides`, `stock_reservations`, `get_store_categories()`) y `scanStoreConditions()`.
- **Motor Unificado `catalogFeeds` (`src/lib/marketplaces/catalogFeeds/{types,feedFormatters,feedBuilder,feedServer}.ts`):**
  - **`google_shopping`** (`feed_google_shopping`, XML RSS 2.0 `g:*` sin Google Ads API), **`meta_catalog`** (`feed_meta_shop`, XML RSS 2.0) y **`openai_feed`** (`feed_openai_shopping`, JSONL ChatGPT Shopping con bandera `enable_checkout`).
  - Reutilización íntegra de comisión neta (`calculateOfferPrice()`), herencia Padre → Subcategorías diferenciando `new` vs `refurbished`/`used`, cascada EAN (`resolveOfferEan()`), resta de `stock_reservations` + `safety_stock`, UTMs y omisión estricta cuando `pa_estado` está vacío o sin mapear (cero fallbacks a `new`).
- **Rutas API y Migración PG16 (`migrations/20261127161500_phase5c2-catalog-feeds.sql`, `moduleRegistry.ts`):**
  - Endpoint público protegido por Capability URL `GET /api/feeds/catalog/[channel]/[feedFile]` (`hash32`) y APIs RLS-scoped `GET/PUT /api/stores/[id]/marketplaces/feeds/[channel]/config` + `GET .../conditions`.
  - Seed idempotente de `feed_google_shopping`, `feed_meta_shop` y `feed_openai_shopping` en `public.store_modules` con `enabled = false` en `movilines` y `zomvy`.
- **UI 3 Niveles (`/marketplaces`, `CatalogFeedWorkspace.tsx`, `CatalogFeedSettingsCards.tsx`, `hubCardMeta.ts`):**
  - Tarjetas y filtros en Hub/Catálogo para `catalog_feed` y Workspace Nivel 2 (4 pestañas, URL privada + rotación de token, reglas + `CategoryCommissionsCard`, filtro jerárquico y mapeador estricto de `pa_estado`).
- **Tests Nativos & Verificación:** Nueva suite `src/lib/marketplaces/catalogFeeds/feedBuilder.test.ts` (`3/3` tests) y actualización de `productOverrides.test.ts`; `npm run check` completo en verde (`161/161` tests en `16` suites, `tsc --noEmit`, `next lint`, `next build` y `<= 300` líneas en todo `src/`).

## [0.10.1] — Fase 5C · Isla 5C-1: Familia Mirakl MMP (`carrefour` + `phonehouse`), Perfil `es_fiscal` y Guarda Fail-Closed

### Añadido y Mejorado
- **Perfil CSV `"es_fiscal"` (10 columnas) (`src/lib/marketplaces/mirakl/csvProfiles.ts`, `csvBuilder.ts`):**
  - Cabecera oficial `sku;product-id;product-id-type;price;quantity;state;leadtime-to-ship;canon;tipo-iva;update-delete` (`state`, `canon="0"`, `tipo-iva="0"|"21"` vía `resolveMiraklVatRate()`, `leadtime-to-ship`, sin `strike-price-type` ni `discount-price`) contrastada con `flujos/feed global marketplaces productos modificados.json`.
  - Preservados intactos los perfiles `"standard"` (8 cols PcComponentes) y `"mediamarkt"` (11/12 cols + `dual_strike`), manteniendo todos los archivos en `src/` `<= 300` líneas.
- **Canales Mirakl Verificados `carrefour` y `phonehouse` (`registry.ts`, `channelCatalog.ts`, `moduleRegistry.ts`, `commissions.ts`, `orderNormalizer.ts`):**
  - `carrefour`: `prod` `https://carrefoures-prod.mirakl.net`, `csvProfile: "es_fiscal"`, `leadtime: 2`, estados `11 / 10`, EAN `["ean_carrefour", "ean", "global_unique_id"]`, `defaultConditionMappings: {}`, `MIRAKL_CHANNEL_META.carrefour` (`carrefour_mirakl`, `no-reply@carrefour.es`, `ID Pedido Carrefour`).
  - `phonehouse`: `prod` `https://phonehousespain-prod.mirakl.net`, `csvProfile: "es_fiscal"`, `leadtime: 2`, estados `11 / 1 / 2 / 3`, EAN `["ean_phonehouse", "ean", "global_unique_id"]`, `defaultConditionMappings: {}`, `MIRAKL_CHANNEL_META.phonehouse` (`phonehouse_mirakl`, `no-reply@phonehouse.es`, `ID Pedido PhoneHouse`), añadido a `MODULE_REGISTRY` (`defaultEnabled: false`) y `DEFAULT_MARKETPLACE_CHANNELS`.
  - Equilibrado `featuredInExpand` (4 canales) en `channelCatalog.ts`; `worten` (`enabledInUi: false`) y canales Mirakl sin especificación verificable (`fnac`, `elcorteingles`, `conforama`, `decathlon`, `pixmania`) permanecen fuera del registro activo.
- **Guarda Fail-Closed de Sandbox & Seguridad Operativa (`registry.ts`, `mirakl/client.ts`, `syncExecutor.ts`, `error-report/route.ts`, `orderEngine.ts`, `PcComponentesConfigCard.tsx`):**
  - `urls.test` es ahora opcional en `MiraklChannelDefinition`; `getMiraklBaseUrl()` y `MiraklMmpClient` fallan cerrado (`throw`) si `environment === "test"` y `!channel.urls.test` (sin fallback a `prod`).
  - `PcComponentesConfigCard.tsx` deshabilita y señala el botón `Staging / Eval` cuando el canal carece de URL sandbox verificada, conservando los defaults seguros `enabled: false` y `environment: "test"`.
- **Conector WooCommerce (`wordpress/endtropia-woo-connector.php`, `src/lib/stores/connectorTemplate.ts`) y Migración PG16:**
  - Añadidas claves `_ean_carrefour` / `ean_carrefour` al extractor batch del conector y sincronizado `EMBEDDED_CONNECTOR_B64`.
  - Migración `migrations/20261127150000_phase5c1-mirakl-carrefour-phonehouse.sql`: seed idempotente de `marketplace_carrefour` y `marketplace_phonehouse` en `public.store_modules` con `enabled = false` para todas las tiendas.
- **Tests Nativos (`node --test`):**
  - Nueva suite `src/lib/marketplaces/mirakl/esFiscalCsv.test.ts` + ampliación en `src/lib/marketplaces/orders/orderNormalizer.test.ts` integradas en `npm run test:core`.

## [0.10.0] — Migración Completa a PostgreSQL 16 Self-Hosted y Auth SSR Nativa (Cero Dependencia InsForge)

### Añadido y Migrado
- **Bootstrap PostgreSQL 16 & Runner de Migraciones (`migrations/00000000000000_postgres16-bootstrap.sql`, `scripts/db-migrate.mjs`, `package.json` `db:migrate`):**
  - Creado esquema nativo `auth` (`auth.users`, `auth.sessions`, `auth.uid()` leyendo `current_setting('app.current_user_id', true)`), roles `anon`/`authenticated` `NOLOGIN`, función `system.update_updated_at()` y tabla idempotente `public._schema_migrations`.
  - Aplicadas las 27 migraciones SQL (bootstrap + 26 migraciones históricas) sobre PostgreSQL 16 self-hosted (`hub-endtropia-db`).
- **Isla M00 — Capa SQL Nativa & RLS (`src/lib/db/`):**
  - `pool.ts`: singleton `pg.Pool` con parsers PostgREST (OIDs 1184/1114/1700/20) y `runWithDbMode()` (`BEGIN; SET LOCAL ROLE authenticated; set_config('app.current_user_id', ...); COMMIT`).
  - `sqlCompiler.ts`, `queryExecutor.ts`, `queryBuilder.ts`: compilador SQL parametrizado y builder compatible `{ data, error, count }` (`.from()`, `.rpc()`, `.or()`, `.not("in")`, `.upsert()`, `.single()`, `.maybeSingle()`).
- **Isla M01 — Autenticación SSR Nativa (`src/lib/auth/password.ts`, `session.ts`, `src/lib/insforge/server.ts`, `src/app/actions/auth.ts`, `src/app/api/auth/refresh/route.ts`, `src/lib/auth/userProvisioning.ts`, `src/middleware.ts`, `src/app/c/idealo/[storeSlug]/[productId]/route.ts`):**
  - Sustituido `@insforge/sdk` al 100% (desinstalado de `package.json`, 0 imports restantes en `src/`) por hashing `scrypt` + sesiones opacas HMAC-SHA-256 en `auth.sessions` mediante cookie `et_session` `httpOnly` (`14 días`).
  - Mantenida la interfaz `createInsForgeServerClient` / `createInsForgeAdminClient` sobre `src/lib/db/` para compatibilidad sin fricción entre islas.
- **Migración de Datos 1:1 y Entorno (`.env.example`, `Dockerfile`):**
  - Migrados íntegros 1:1 los `3` usuarios en `auth.users` y las `16` tablas `public` (incluido `3066` pedidos con ajuste de secuencia IDENTITY y `4535` productos).
  - Verificadas aislamiento estricto RLS por tienda, denegación a `authenticated` sobre tablas/RPCs admin y funcionamiento de las 7 RPCs principales; todos los checks de `npm run check` (`151/151` tests, `typecheck`, `lint` y `build`) en verde.

## [0.9.1] — Hardening de Isla 6A: Stock Atómico al Comitear, Protección `manual_resolved`, Conector WP v3.6.1 y Paginación KMS

### Corregido y Mejorado
- **Migración InsForge (`migrations/20261126192239_harden-phase6a-orders-atomic-stock.sql`):**
  - Endurecida `public.reserve_stock_for_marketplace_order(...)` adquiriendo el bloqueo `ORDER BY id FOR UPDATE` en `products` **antes** del check de idempotencia `v_existing` (y `ON CONFLICT DO NOTHING` al insertar), eliminando colisiones `23505` en ejecuciones solapadas cron/manual.
  - Nueva RPC atómica server-only `public.commit_marketplace_order_reservations(...)` (`REVOKE ALL` a clientes): al pasar reservas de `reserved` a `committed`, sincroniza en la misma transacción `products.stock_quantity` / `stock_status` con `updated_stocks` devuelto por WooCommerce (o decrementa el stock comprometido como fallback), cerrando la ventana de sobreventa mientras llega el webhook asíncrono de WP.
- **Motor de Pedidos y Adaptadores (`orderEngineCore.ts`, `orderEngine.ts`, `wooOrderInjector.ts`, `wooPayloadBuilder.ts`, `kuantoKustaAdapter.ts`, `types.ts`, `orders/route.ts`):**
  - Los pedidos marcados como `manual_resolved` ahora se omiten de forma permanente (`skipped_manual_resolved`), evitando que el siguiente cron los sobrescriba o auto-acepte; al marcarlos resueltos vía `PATCH`, se liberan sus reservas activas.
  - Los errores técnicos del RPC de reserva se clasifican como `failed` (sin disparar alertas falsas de falta de stock en Telegram).
  - Añadido meta `_shipping_nif` (paridad con flujo n8n MediaMarkt) y paginación multipágina (`page = 1..5`, 100/página con deduplicación) en `KuantoKustaOrderAdapter`.
- **Conector WooCommerce v3.6.1 (`wordpress/endtropia-woo-connector.php`, `connectorTemplate.ts`) y UI (`OrdersConfigTab.tsx`):**
  - `order_create` ahora usa `$order->calculate_totals(true)` (paridad 100% con `POST /wp-json/wc/v3/orders` del flujo n8n respetando clases fiscales IVA/REBU del producto), sustituye la función deprecada `wc_reduce_order_stock()` por `wc_maybe_reduce_stock_levels()` y devuelve `updated_stocks` post-venta.
  - `OrdersConfigTab.tsx` resincroniza el `draft` al actualizarse `settings` tras guardar.
- **Tests Nativos:** Nuevas pruebas de regresión en `orderEngineCore.test.ts` y `pluginGenerator.test.ts` (145/145 verdes).

## [0.9.0] — Fase 6 · Isla 6A: Motor Unificado de Pedidos & Auto-Aceptación de Marketplaces (`order_auto_accept`)

### Añadido y Mejorado
- **Migración InsForge (`migrations/20261126163335_phase6a-marketplace-orders.sql`):**
  - Creada tabla `public.marketplace_orders` (clave única `(store_id, channel_key, external_order_id)`, RLS estricto `REVOKE ALL` + `has_store_role` + trigger inmutable `store_id`) como registro unificado anti-duplicados y máquina de estados (`pending_acceptance`, `accepted`, `woo_synced`, `insufficient_stock`, `manual_resolved`, `failed`).
  - Añadidas columnas aisladas (`REVOKE ALL`) `store_marketplace_credentials.secondary_api_key` (para KuantoKusta KMS `x-api-key`, desacoplada del `hash32` del feed XML) y `store_integrations.telegram_bot_token` (bot de Telegram opcional por tienda).
  - Creada RPC atómica `public.reserve_stock_for_marketplace_order(...)` (`SECURITY DEFINER`, `SET search_path = pg_catalog, public, pg_temp`, `REVOKE ALL` a clientes) con bloqueo `ORDER BY id FOR UPDATE` en `products`, cálculo de stock neto `stock_quantity - reservas_activas` para todas las líneas del pedido e inserción atómica en `stock_reservations` (TTL 2h, índice único parcial anti-duplicados). Seed idempotente de `order_auto_accept` (`enabled = false`) en `store_modules`.
- **Motor Unificado y Adaptadores (`src/lib/marketplaces/orders/`):**
  - `mirakl/client.ts` + `registry.ts`: añadidos endpoints `OR11` (`GET /api/orders`) y `OR21` (`PUT /api/orders/{id}/accept`, HTTP 204) según `doc_mirakl/orders.md`; corregido host de producción de PcComponentes a `https://pccomponentes-prod.mirakl.net`.
  - `orderNormalizer.ts` & `wooPayloadBuilder.ts`: normalizadores puros para Mirakl (PcComponentes, MediaMarkt, Worten; NIF desde `mms-customer-tax-id` / `additional_info`) y KuantoKusta KMS (`Waiting Approval`/`Approved`, split `customerName`, strip de `id_suffix`), constructor de payload WooCommerce y formateador HTML seguro de alertas Telegram.
  - `miraklAdapter.ts`, `kuantoKustaAdapter.ts`, `wooOrderInjector.ts`, `orderEngineCore.ts` & `orderEngine.ts`: bucle secuencial multi-pedido por canal que evita sobreventa intra-lote (reserva atómica previa a aceptar, rollback automático si falla la API del marketplace, política de **rechazo exclusivamente manual** si falta stock con alerta única en app + Telegram opcional por tienda, inyección idempotente a WooCommerce y cierre `committed` de reservas).
- **Conector WooCommerce v3.6.0 (`wordpress/endtropia-woo-connector.php`, `connectorTemplate.ts`):**
  - Añadido endpoint REST `POST /wp-json/endtropia/v1/order-create` protegido por `x-feed-secret`, con candado atómico por pedido y doble verificación idempotente sobre meta `_et_marketplace_order_id` + `_source_market`, asignación de NIF, atribución First/Last Touch y descuento nativo de stock (`wc_reduce_order_stock`).
- **Endpoints API & UI:**
  - `GET/POST /api/cron/process-orders` (`CRON_SECRET` con `timingSafeEqual`, solo cabecera), `GET/POST/PATCH /api/stores/[id]/marketplaces/orders` (listado RLS, disparo manual, reintento, resolución de alertas y liberación manual de reservas) y `PUT /api/stores/[id]/marketplaces/orders/config` (persistencia de reglas por canal, stock de seguridad, TTL y estado inicial Woo en `store_modules.settings`).
  - Nueva pantalla dedicada **`/marketplace-orders`** accesible desde el menú lateral (**«Pedidos Marketplaces»** bajo *Analítica & Pedidos*) con 2 pestañas (`MarketplaceOrdersWorkspace.tsx`, `OrdersInboxTab.tsx`, `ActiveReservationsPanel.tsx`, `OrdersConfigTab.tsx`): *Bandeja de Pedidos & Reservas* (4 KPIs, filtros por canal/estado, reintentar, enlace directo a WooCommerce y liberación manual de reservas) y *Configuración* (control independiente `auto_accept`/`inject_woo` por canal, buffer de seguridad, TTL, estado inicial Woo, estado Telegram y endpoint Cron).
  - `/marketplaces` vuelve a su diseño limpio de 3 niveles (muestra únicamente un aviso contextual de 1 línea si existen pedidos sin stock pendientes).
  - `KuantoKustaKmsKeyCard.tsx` en pestaña *Publicación* de KuantoKusta y soporte de `Telegram Bot Token` opcional por tienda en `StoreIntegrationCard.tsx` + `/api/stores/[id]/integration`.
- **Tests Nativos (`node --test`):** Nuevas suites `orderNormalizer.test.ts`, `orderEngineCore.test.ts` y verificación v3.6.0 en `pluginGenerator.test.ts` integradas en `npm run test:core`.

## [0.8.4] — Isla 5B-4: Pestaña Marketplaces en Ficha de Producto (`product_channel_overrides`)

### Añadido
- **Dominio Puro & Tests Nativos (`src/lib/marketplaces/productOverrides.ts`, `productOverrides.test.ts`):**
  - Validación Zod estricta (`productOverrideInputSchema`) sobre canales implementados en `channelCatalog.ts`, normalización de strings vacíos a `null`, decimales con coma/punto redondeados a 2 decimales, `safety_stock` entero `>= 0` y saneamiento automático de `custom_title = null` en canales Mirakl (`OF01` no transmite título).
  - Helpers puros `isDefaultOverride()` (para borrado limpio de filas al restablecer a valores heredados del PIM), `computeEffectiveChannelStock()` (descuenta `stock_reservations` + `safety_stock`, fuerza `0` en `paused`/`excluded`) y `sortChannelsForProductTab()` (ordena canales activos primero).
  - Suite nativa `node --test` (`productOverrides.test.ts`, 7 tests) integrada en `npm run test:core`.
- **Route Handler API (`src/app/api/stores/[id]/products/[productId]/overrides/route.ts`):**
  - `GET`: Lectura RLS-scoped en paralelo (`Promise.all`) de pertenencia del producto a `store_id`, overrides existentes en `product_channel_overrides`, estado de activación por canal (`store_modules` + `store_marketplace_configs`), reservas vigentes (`stock_reservations`) y permiso `canEdit` (`owner`/`admin` vs `viewer`).
  - `PUT`: Protección CSRF (`assertSameOriginMutation`), rol `owner`/`admin`, validación UUID + Zod, comprobación anti-cross-tenant de propiedad de `product_id` y `UPSERT` atómico (`onConflict: "store_id,product_id,channel_key"`) o `DELETE` limpio cuando el override vuelve a valores por defecto del PIM.
- **UI en Ficha de Producto (`ProductDetailDialog.tsx`, `ProductMarketplacesTab.tsx`, `ChannelOverrideCard.tsx`, `CatalogTable.tsx`, `CatalogSection.tsx`):**
  - Nueva 4.ª pestaña **«Marketplaces»** con carga perezosa al abrirla, tablist ARIA accesible (`role="tablist"`/`role="tab"`/`role="tabpanel"`, navegación por teclado con activación explícita) y ocultación de «Guardar Ficha» (WooCommerce) al editar overrides locales de canal.
  - Tarjetas independientes por canal (`<form aria-labelledby>`) con radios accesibles de estado (`Publicado`/`Pausado`/`Excluido`), `Precio fijo (€)`, `Stock seguridad` con vista previa en vivo de stock neto, `Título personalizado` visible solo en canales que lo consumen (`Idealo`, `KuantoKusta`), aviso para padres `variable`, visualización de `last_sync_error` y botones `Restablecer`/`Guardar` (solo lectura para `viewer`).

## [0.8.3] — Auditoría y Hardening de Isla 5 (RLS Categorías, Mapeador MediaMarkt, Gobernanza Fail-Closed y Multitienda)

### Seguridad y Corregido
- **Blindaje Multi-Tenant en RPC de Categorías (`migrations/20261126140654_fix-get-store-categories-rls.sql`):**
  - Convertida `public.get_store_categories(uuid)` de `SECURITY DEFINER` sin filtro a `SECURITY INVOKER`, delegando el aislamiento al RLS estricto de `public.products` (`has_store_role`) para usuarios `authenticated` mientras las llamadas de servidor vía `createInsForgeAdminClient()` continúan operando sin interrupción.
- **Mapeador de Estados Mirakl / MediaMarkt (`ConditionMapperCard.tsx`, `MiraklChannelWorkspace.tsx`, `offerHelpers.ts`, `[channel]/conditions/route.ts`, `csvBuilder.ts`):**
  - Añadida opción explícita vacía (`— Sin mapear (se omite del CSV) —`) en `ConditionMapperCard` para evitar que un estado sin mapear muestre `11 — Nuevo` preseleccionado e impida disparar `onChange` en MediaMarkt.
  - Extraído `findMiraklConditionMapping` (case-insensitive) compartido entre `offerHelpers.ts`, `MiraklChannelWorkspace.tsx` y `ConditionMapperCard.tsx`; eliminada la precarga hardcodeada `"Nuevo"` en `[channel]/conditions/route.ts` y el fallback `attrs.condition` en Mirakl, Idealo y KuantoKusta.
  - Evitada la contaminación de `products.last_sync_error` con errores de estado sin mapear en productos agotados o en borrador (`stock_quantity <= 0` o `status !== "publish"`), manteniendo su omisión segura del CSV.
- **Defaults por Canal, Gobernanza Fail-Closed y Credenciales (`registry.ts`, `syncExecutor.ts`, `[channel]/config/route.ts`, `kuantokusta/config/route.ts`, `idealo/config/route.ts`, `cron/sync-marketplaces/route.ts`):**
  - Inyectados defaults propios de `channelDef` (`defaultConditionMappings`, `defaultEanPriority`, `defaultLeadtimeToShip`) en `syncExecutor.ts` y en el alta inicial de `PUT .../config` para impedir que defaults de PcComponentes contaminen MediaMarkt, KuantoKusta o Idealo.
  - Verificación explícita de `{ error }` en todos los `upsert` a `store_marketplace_credentials` (Mirakl, KuantoKusta e Idealo) y soporte para rotación aislada del token `hash32` sin guardar cambios sin confirmar de otras pestañas.
  - Gobernanza `store_modules` endurecida a **fail-closed** en `syncExecutor.ts` y `/api/cron/sync-marketplaces` (con conteo real `total_eligible`), devolviendo `module_enabled` en `GET [channel]/config` y mostrando banner/estado `"Módulo inactivo"` también en PcComponentes y MediaMarkt (`MiraklChannelWorkspace.tsx`, `useMiraklChannelState.ts`, `MarketplaceHubView.tsx`).
- **Aislamiento Multitienda UI, Idealo y Diff (`page.tsx`, `MarketplaceSection.tsx`, `channelCatalog.ts`, `configDiff.ts`, `idealo/feedBuilder.ts`, `/c/idealo/[storeSlug]/[productId]/route.ts`):**
  - Añadidos `key={activeStore.id}` en `<MarketplaceSection>` y `key={activeChannel.key}` en `<MiraklChannelWorkspace>` para evitar snapshots/estado residual al cambiar de tienda o canal.
  - Corregido `free_shipping_threshold_eur = 0` en `idealo/feedBuilder.ts` (ahora exige `threshold > 0`), añadido `.eq("channel_key", "idealo")` en dedup/burst del Click Tracker, normalizado `strike_price_type` contra el default del canal en `configDiff.ts` y equilibrados 4 canales destacados en `channelCatalog.ts`.
  - Añadidas pruebas de regresión en `mediamarktCsv.test.ts`, `configDiff.test.ts` e `idealo/feedBuilder.test.ts` (128/128 tests verdes).

## [0.8.2] — Isla 5B-1: MediaMarkt (Mirakl) — Perfil CSV MediaMarktSaturn, Precio Tachado (`dual_strike`) y Activación en `/marketplaces`

### Añadido y Mejorado
- **Activación Plug-and-Play de MediaMarkt (`src/lib/marketplaces/registry.ts`, `src/lib/marketplaces/channelCatalog.ts`):**
  - Habilitado `mediamarkt` (`enabledInUi: true`, `implementedInHub: true`) con hosts reales de MediaMarktSaturn (`https://mediamarktsaturn.mirakl.net` / `https://mediamarktsaturn-sandbox.mirakl.net`), `defaultLeadtimeToShip: 2`, `csvProfile: "mediamarkt"`, códigos oficiales `11 / 10 / 8 / 7` y `defaultConditionMappings: {}` (detección dinámica estricta de `pa_estado` sobre stock > 0 sin precarga hardcodeada).
  - Unificado el control de módulos mediante `moduleKeys` (`["marketplace_mediamarkt", "channel_mediamarkt"]`) en `syncExecutor.ts` y `/api/cron/sync-marketplaces` para respetar el switch de `/admin` sin alterar `channel_pccomponentes`.
- **Motor CSV MediaMarkt y Split Cohesivo ≤ 300 Líneas (`src/lib/marketplaces/mirakl/offerHelpers.ts`, `csvBuilder.ts`, `syncExecutor.ts`):**
  - Extraídos helpers puros (`escapeCsvField`, `resolveConditionStateCode` con `channelLabel` dinámico, `resolveCategoryMarkupPct`, `isProductInCategoryFilter`, `resolveMiraklVatRate` y `resolveMiraklOfferPricing`) a `offerHelpers.ts` (re-exportados desde `csvBuilder.ts` para 100% compatibilidad).
  - Cabecera oficial MediaMarktSaturn (`sku;product-id;product-id-type;price;[discount-price;]quantity;state;leadtime-to-ship;canon;tipo-iva;strike-price-type;update-delete`): incluye `discount-price` solo en estrategia `dual_strike`, resuelve `tipo-iva` automáticamente (`REBU`/`0` → `"0"`, estándar → `"21"`), `canon` `"0"` y `strike-price-type` configurable (`recommended-retail-price` por defecto o `lowest-prior-price-according-to-state-law`), con guarda estricta `discountPrice < price` tras redondeo comercial.
  - **Cero regresiones en PcComponentes:** mantiene exactamente su CSV de 8 columnas (`state-code`) byte a byte.
- **UX Nivel 2 Reutilizada (`PcComponentesConfigCard.tsx`, `PricingMarginCard.tsx`, `MiraklPriceSimulatorCard.tsx`, `MiraklChannelWorkspace.tsx`, `configDiff.ts`):**
  - Identidad dinámica por canal (`MM` rojo + hosts reales `mediamarktsaturn` en lugar de literales de PcComponentes).
  - Estrategia `dual_strike` y selector `strike-price-type` visibles solo en canales con perfil MediaMarkt, con seguimiento de cambios en `computeMiraklConfigDiff` y previsualización en vivo de precio tachado + oferta en `MiraklPriceSimulatorCard`.
- **Tests Nativos (`src/lib/marketplaces/mirakl/mediamarktCsv.test.ts`, `configDiff.test.ts`, `package.json`):**
  - Nueva suite `node --test` cubriendo cabecera oficial de 11 y 12 columnas (`dual_strike`), guarda de redondeo/override, `tipo-iva` REBU vs 21%, cascada `ean_mediamarkt`, errores atribuidos a `MediaMarkt` y no-regresión PcComponentes.

## [0.8.1] — Isla 5B-3: KuantoKusta Feed XML Privado (`hash32`), Tarifas MKP/DUO con Comisión Neta y Workspace Nivel 2

### Añadido
- **Dominio Puro y Servidor XML KuantoKusta (`src/lib/marketplaces/kuantokusta/`):**
  - `types.ts`: Esquemas Zod estrictos (`kuantoKustaConfigInputSchema`, `kuantoKustaExtraSettingsSchema`), selector de plan tarifario `MKP`/`DUO`, recargo opcional `+1% BNPL (Floa/Klarna)`, `IVA sobre comisión (%)`, referencia oficial 2025 (`KK_REFERENCE_RATES`), `id_suffix` opcional (vacío por defecto para tiendas nuevas; editable a `"001"` para migraciones), parser `parseKuantoKustaFeedFilename` (`hash32`) y `computeEffectiveKuantoKustaPct`.
  - `feedBuilder.ts`: Generador UTF-8 `<products><product>` reutilizando el estándar universal de comisión neta (`calculateOfferPrice` — `PVP / (1 - tasaEfectiva/100)` sobre `<price>` y `<sales_price>`), cascada EAN (`ean_kuantokusta` → `ean`), herencia jerárquica Padre → Subcategorías (`% Nuevo` vs `% Reacondicionado`), sustracción de `stock_reservations` + `safety_stock`, `<family>` limpio y mapeo estricto case-insensitive de `pa_estado` (cero fallback silencioso a `Nuevo`).
  - `feedServer.ts`: Servidor con Capability URL obligatoria `/api/feeds/kuantokusta/<storeSlug>_<hash32>.xml`, comparación `timingSafeEqual` con `401` uniforme anti-enumeración y paginación `.range()` en bloques de 1.000.
  - `feedBuilder.test.ts`: Suite nativa `node --test` integrada en `npm run test:core` (comisión neta MKP/DUO + BNPL + IVA, herencia de categorías, `id_suffix`, reservas de stock, omisión de estados sin mapear y validación `hash32`).
- **Route Handlers API (`src/app/api/`):**
  - `GET /api/feeds/kuantokusta/[feedFile]`: Sirve el XML en tiempo real (0ms de overhead de sesión gracias a la exclusión `/api/feeds/` en `middleware.ts`, sin FTP ni ficheros obsoletos).
  - `GET/PUT /api/stores/[id]/marketplaces/kuantokusta/config`: Auto-aprovisiona `hash32` en `store_marketplace_credentials` (`REVOKE ALL`), valida con Zod + CSRF y permite rotar la URL en 1 clic.
  - `GET /api/stores/[id]/marketplaces/kuantokusta/conditions`: Detección dinámica de `pa_estado` sobre productos con `stock_quantity > 0`.
- **Integración UX 3 Niveles en `/marketplaces`:**
  - Activado `kuantokusta` en `channelCatalog.ts`, añadido `computeKuantoKustaConfigDiff` en `configDiff.ts` (+ tests en `configDiff.test.ts`), snapshot SSR en `src/app/marketplaces/page.tsx` y tarjeta de telemetría en `MarketplaceHubView.tsx`.
  - Creado Workspace Nivel 2 (`KuantoKustaChannelWorkspace.tsx`, `KuantoKustaSettingsCards.tsx`, `KuantoKustaRulesPanel.tsx` con simulador cliente + tabla oficial 2025 + `CategoryCommissionsCard`, y `KuantoKustaConditionMapperCard.tsx`).
- **Roadmap & Gobernanza:** Documentado el estándar universal de comisión neta para futuras integraciones y planificada en `DESARROLLO_POR_FASES.md` la futura isla unificada de **Motor de Pedidos & Auto-Aceptación de Marketplaces** (`order_auto_accept` + `stock_reservations` para Mirakl `OR11`/`OR21`, KuantoKusta KMS y futuros canales).

## [0.8.0] — Rediseño UX Escalable de `/marketplaces` (3 Niveles: Hub, Workspace por Canal y Catálogo)

### Mejorado y Añadido
- **Arquitectura UX de 3 Niveles sin pérdida de funcionalidad (`src/lib/marketplaces/channelCatalog.ts`, `src/lib/marketplaces/configDiff.ts`, `src/app/marketplaces/page.tsx`):**
  - **Nivel 1 — Hub de Canales (`MarketplaceHubView.tsx`):** Sustituye el apilado de pestañas y acordeones por un panel limpio con tarjetas de «Tus canales» alimentadas en SSR (`store_marketplace_configs` + `store_modules`), sección «Amplía tus canales de venta» (4 canales destacados) y banner «Sugerir un canal».
  - **Nivel 2 — Workspace Unificado por Canal (`ChannelWorkspaceShell.tsx`, `MiraklChannelWorkspace.tsx`, `useMiraklChannelState.ts`, `IdealoChannelWorkspace.tsx`, `IdealoSummaryTab.tsx`, `IdealoSettingsCards.tsx`, `MiraklPriceSimulatorCard.tsx`):**
    - Cabecera con breadcrumb `Marketplaces / <Canal>`, selector rápido **Cambiar canal**, estado en vivo, switch principal (`Canal activo` / `Feed activo`) y pestañas accesibles en una sola fila (`role="tablist"`/`role="tab"`, `aria-selected`, navegación por teclado) con badges de cambios pendientes y alertas.
    - **Barra sticky inferior de cambios sin guardar** (`Descartar` / `Guardar cambios`) respaldada por `configDiff.ts` + suite nativa `configDiff.test.ts` y realce índigo de campos editados.
    - **Paridad 100% garantizada:** PcComponentes/Mirakl (`Resumen` con `SyncStatusCard`/polling `OF02`/descarga `OF03`, `Publicación` con credenciales + `CategoryFilterCard`, `Reglas` con `PricingMarginCard` + `CategoryCommissionsCard` + simulador cliente `MiraklPriceSimulatorCard`, `Mapeo de estados` con `ConditionMapperCard`) e Idealo CPC (`Resumen`, `Publicación` con URL privada `hash32`/rotación + `CategoryFilterCard`, `Reglas` + resumen lateral, `Mapeo de estados`, `Rendimiento` con `IdealoClickAuditCard` + `IdealoAuditTables`).
  - **Nivel 3 — Catálogo Completo y Solicitud (`MarketplaceCatalogView.tsx`, `ChannelRequestDialog.tsx`):** Buscador en vivo, chips de estado (`Todos`, `Activos`, `Disponibles`, `En revisión`), filtro por tipo y modal nativo `<dialog>` (`showModal()` + fallback de light-dismiss por bounding-box) con envío a `leo@endtropia.com` y enlace directo a `/admin` para Super Admins.
  - Eliminado `IdealoChannelPanel.tsx` (sustituido por `IdealoChannelWorkspace.tsx`) y retirado el badge estático `Mirakl` en `navConfig.ts`.

## [0.7.9] — Auditoría Forense CPC de Idealo (Fuga Stock 0, Ráfagas Click-Fraud, Desglose Diario y ROAS/Sangradores)

### Añadido y Mejorado
- **Migración InsForge (`20261125175434_phase5b2-idealo-forensic-audit.sql`):**
  - Añadidas columnas forenses a `public.channel_clicks`: `stock_at_click`, `price_at_click`, `referer_source` (`idealo`/`direct`/`external`), `device_type` (`mobile`/`desktop`/`tablet`/`bot`) e `is_suspicious_burst` con índice `idx_channel_clicks_ip_burst`.
  - Actualizada la RPC `public.get_channel_click_audit(...)` para calcular en PostgreSQL: fuga de presupuesto en productos con stock 0, ráfagas sospechosas por IP (`>= 5` clics en 10 min en cualquier producto), origen real Idealo vs directo/externo, desglose diario (`Europe/Madrid`) y cruce automático con pedidos cobrados (`processing`/`completed`) de `public.orders` para ROAS por SKU y detección de **Productos Sangradores** (`>= 30` clics o `>= 10 €` y `0` ventas).
- **Click Tracker & UI (`route.ts`, `clickTracker.ts`, `IdealoClickAuditCard.tsx`, `IdealoAuditTables.tsx`):**
  - Captura no bloqueante vía `after()` de `stock_at_click`, `price_at_click`, `referer_source`, `device_type` y ráfagas IP sin añadir latencia al `HTTP 307`.
  - Panel de auditoría enriquecido con 4 KPIs forenses, pestaña **Por producto** (con filtro *Solo sangradores*, buscador y paginación), pestaña **Desglose diario** para cuadrar facturas y **Exportar CSV** ampliado con Stock 0, Ráfagas, Pedidos, Ventas y ROAS.

## [0.7.8] — Hardening SaaS de Isla 5B-2 (Capability URL hash32, RPC PostgreSQL escalable y Mapeador `pa_estado` limpio)

### Mejorado y Corregido
- **Mapeador de Estados `pa_estado` sin estados fantasma (`types.ts`, `feedBuilder.ts`, `IdealoConditionMapperCard.tsx`):**
  - Eliminada la precarga hardcodeada de 8 estados en `DEFAULT_IDEALO_CONDITION_MAPPINGS` (ahora `{}`), evitando duplicados por mayúsculas/minúsculas (`Como nuevo` vs `Como Nuevo`).
  - Matching estrictamente insensible a mayúsculas/minúsculas; estados sin mapear se marcan en ámbar y se omiten del XML (cero fallback silencioso a `NEW`). Botón para limpiar estados obsoletos en 1 clic.
- **Auditoría CPC 100% en PostgreSQL (`20261125171330_phase5b2-idealo-click-audit-rpc.sql`, `clicks/route.ts`, `IdealoClickAuditCard.tsx`):**
  - Nueva RPC `public.get_channel_click_audit(...)` con `SECURITY DEFINER` + `has_store_role` que agrega KPIs y agrupa productos sobre índice sin tope de 5.000 filas (preparada para > 4.000 €/mes en Idealo).
  - Sincronizada con el calendario global del Sidebar (`?period=&start=&end=`), buscador por producto/SKU, paginación servidor (25/página) y botón **Exportar CSV** (`format=csv`).
- **Seguridad SaaS Anti-Enumeración (`feedServer.ts`, `/api/feeds/idealo/[feedFile]`, `config/route.ts`, `IdealoChannelPanel.tsx`):**
  - Capability URL obligatoria `/api/feeds/idealo/<storeSlug>_<hash32>.xml` con hash criptográfico de 32 chars hex auto-provisionado en `store_marketplace_credentials`, validación `timingSafeEqual` (401 uniforme anti-enumeración) y botón **Rotar URL** con confirmación.

## [0.7.7] — Isla 5B-2: Idealo Feed XML URL + Click Tracker CPC Configurable

### Añadido
- **Migración InsForge (`20261125111547_phase5b2-idealo-clicks.sql`):**
  - Creada tabla `public.channel_clicks` con RLS estricto (`REVOKE ALL`, `GRANT SELECT` a miembros de tienda vía `has_store_role`), trigger de inmutabilidad `store_id`, snapshot histórico de `cpc_eur` (default `0.3100`), `ip_hash` SHA-256, `is_bot` e `is_duplicate`, más índices de consulta y deduplicación.
  - Seed idempotente de `marketplace_idealo` en `public.store_modules`.
- **Dominio Puro Idealo (`src/lib/marketplaces/idealo/`):**
  - `feedBuilder.ts`: Generador de feed XML UTF-8 compatible con el esquema real `<products><product>` de Idealo (precios regular/oferta, umbral dinámico de envío gratis, stock neto restando `stock_reservations`, herencia jerárquica de categorías, EAN prioritario `ean_idealo` + fallback `Ean_2`, mapeo `conditionType`/`condition`).
  - `clickTracker.ts`: Detección de bots/previews/`HEAD`, hash de IP sin PII, validación anti-Open-Redirect contra dominios autorizados de la tienda e inyección limpia de UTMs, y agregador de auditoría CPC (`billableClicks`, `botClicks`, `duplicateClicks`, `estimatedCostEur`, `topProducts`).
  - Suites nativas `feedBuilder.test.ts` y `clickTracker.test.ts` integradas en `npm run test:core`.
- **Endpoints y Middleware:**
  - `GET /api/feeds/idealo?store=<slug>[&token=<secret>]`: Sirve el XML en tiempo real con protección por `feed_token` opcional (encendible/apagable y rotatable con `timingSafeEqual`).
  - `GET /c/idealo/[storeSlug]/[productId]`: Redirección instantánea `HTTP 307` hacia WooCommerce con registro no bloqueante en `channel_clicks` mediante `after()` de Next.js 15 y deduplicación en ventana de 5 minutos.
  - `GET/PUT /api/stores/[id]/marketplaces/idealo/config`, `GET /api/stores/[id]/marketplaces/idealo/conditions` (detección dinámica de `pa_estado` en stock > 0) y `GET /api/stores/[id]/marketplaces/idealo/clicks`.
  - Excluidas rutas públicas `/c/` y `/api/feeds/` del `matcher` de `src/middleware.ts` para 0ms de overhead de sesión.
- **UI en `/marketplaces`:**
  - Nueva pestaña **Idealo (CPC)** con `IdealoChannelPanel.tsx` (URL copiable, banner de aviso si `marketplace_idealo` está desactivado en `/admin`, switch de protección con token rotatable, CPC configurable, recorte de título tras ` - `, envío gratis por umbral, stock mínimo y filtro de categorías), `IdealoConditionMapperCard.tsx` (mapeo dinámico de `pa_estado` → `conditionType`/`condition`, recorte por estado y exclusión) y `IdealoClickAuditCard.tsx` (auditoría de clics facturables vs bots/duplicados y top productos).

## [0.7.6] — Arquitectura Plug-and-Play por Islas (ChannelRegistry, Rutas `[channel]` y Contratos `README.md`)

### Añadido y Refactorizado
- **Registro Central de Canales Mirakl (`src/lib/marketplaces/registry.ts`):**
  - Centraliza URLs (`test`/`prod`), `moduleKey`, prioridades de EAN por defecto, códigos oficiales de estado y prefijos de error para `pccomponentes`, `mediamarkt` y `worten`.
  - Generalizados `MiraklMmpClient`, `syncExecutor.ts` (`executeMiraklChannelSync`, `refreshMiraklImportStatus`) y `/api/cron/sync-marketplaces` para operar sobre cualquier canal registrado sin código hardcodeado.
- **Rutas API Dinámicas (`/api/stores/[id]/marketplaces/[channel]/*`):**
  - Reemplazadas las 5 rutas fijas de `pccomponentes` por rutas dinámicas `[channel]` (`config`, `conditions`, `sync`, `status`, `error-report`) con validación 404 contra `registry.ts`. Actualizados `MarketplaceSection.tsx` y `SyncStatusCard.tsx`.
- **Gobernanza y Memoria de Islas (`MEMORY.md`, `DESARROLLO_POR_FASES.md`, `src/lib/*/README.md`):**
  - Compactado `MEMORY.md` a ficha ejecutiva rápida por islas; dividida Fase 5B en 4 islas independientes (`5B-1` MediaMarkt, `5B-2` Idealo + Click Tracker, `5B-3` KuantoKusta, `5B-4` Overrides UI).
  - Generados contratos locales `README.md` en cada isla de `src/lib/` para reducir pérdida de contexto en agentes IA.

## [0.7.5] — Herencia Jerárquica de Categorías (Padre → Subcategorías) y Selector Limpio

### Añadido y Mejorado
- **RPC Jerárquica (`migrations/20261124202400_get-store-categories-parent.sql`):**
  - Actualizada `public.get_store_categories(uuid)` para devolver `parent_id` extraído de `attributes->'categories'` con validación segura de formato numérico.
- **Motor de Herencia Multinivel (`categoryTree.ts`, `csvBuilder.ts`, `syncExecutor.ts`):**
  - `getProductCategoryLayers` ordena las categorías por profundidad de especificidad (hojas asignadas al producto en nivel 0, padres en nivel 1, abuelos/raíz en niveles superiores).
  - **Comisiones por Categoría:** Cualquier producto en una subcategoría o nieta hereda automáticamente la comisión de su categoría padre; si existe una excepción en una subcategoría concreta, prevalece sobre el padre.
  - **Filtro de Categorías:** Incluir o excluir una categoría padre abarca automáticamente a toda su descendencia.
  - Añadidos tests unitarios de herencia multinivel y excepciones hijas en `offerCsv.test.ts`.
- **Interfaz Despejada por Defecto (`CategoryCommissionsCard.tsx`, `CategoryFilterCard.tsx`):**
  - Ambos paneles muestran únicamente las categorías principales (raíz) por defecto, incorporando el conmutador opcional `Ver subcategorías` (y breadcrumbs `Padre › Hija`) para configurar excepciones puntuales sin ruido visual.

## [0.7.4] — Comisión Neta (Gross-Up), Validación Estricta de Estados con Errores por Producto y Hardening Mirakl

### Añadido y Corregido
- **Fórmula de Cobertura Íntegra de Comisión Neta (`pricing.ts`, `PricingMarginCard.tsx`, `CategoryCommissionsCard.tsx`):**
  - Actualizado el cálculo de precio a `PVP / (1 - comisión / 100)` con tope de seguridad del `95%` (`max(95)` en Zod e inputs), garantizando que tras la comisión del marketplace la tienda reciba el PVP neto íntegro.
- **Omisión Segura de Estados Sin Mapear y Trazabilidad en Producto (`csvBuilder.ts`, `syncExecutor.ts`, `SyncStatusCard.tsx`):**
  - Eliminado el fallback silencioso a `11 (Nuevo)` cuando un producto tiene `pa_estado` vacío o sin equivalencia en `condition_mappings`. Ahora el producto se omite del CSV (`skipped_unmapped_condition`), se registra el motivo exacto en `products.sync_status = 'error'` y `products.last_sync_error` (`[PcComponentes] ...` visible en `/catalog` y su ficha), y se muestra una muestra en `SyncStatusCard.tsx`.
  - Al corregirse o mapearse el estado, los errores `[PcComponentes]` previos se limpian en lote sin tocar errores de WooCommerce.
  - Omitidos también productos con precio calculado `<= 0.00 €` (`skipped_invalid_price`).
- **Correcciones de Multi-Tenant, RLS y Paginación (`syncExecutor.ts`, `status/route.ts`, `conditions/route.ts`, `cron/sync-marketplaces/route.ts`):**
  - Corregido el mapeo de columnas de `product_channel_overrides` (`publish_status` en lugar de `status`/`custom_sku`) y añadido filtro estricto `.eq("store_id", storeId)` en overrides y reservas bajo `admin`.
  - Paginación determinista `.range(...)` en bloques de 1.000 para catálogo completo sin cortes de límite de filas.
  - Verificación de `stores.active = true` y módulo `channel_pccomponentes` en `store_modules`.
  - Actualización de estado `OF02` en `status/route.ts` movida a cliente `admin` tras validar rol para no fallar silenciosamente bajo RLS cuando consulta un `viewer`.
  - Auto-recuperación en `/api/cron/sync-marketplaces`: antes de omitir una tienda marcada como `running`, consulta `OF02` en Mirakl (y caduca bloqueos de más de 30 minutos). Autenticación con `crypto.timingSafeEqual` solo por cabecera HTTP.

## [0.7.3] — Comisiones por Categoría (Nuevo vs Reacondicionado) y Endpoint Cron para n8n

### Añadido
- **Comisiones por Categoría Editables por Tienda (`CategoryCommissionsCard.tsx`, `csvBuilder.ts`, `types.ts`):**
  - Configuración visual en `/marketplaces` sobre las categorías reales de WooCommerce de cada tienda (`% Nuevo` para código Mirakl `11` vs `% Reacondicionado` para códigos `1–4`), con fallback al porcentaje por defecto y selección del mayor porcentaje si un producto pertenece a varias categorías.
- **Endpoint Cron Multitienda (`/api/cron/sync-marketplaces`):**
  - Ruta automatizada `GET`/`POST` protegida por `CRON_SECRET` para disparo periódico desde n8n o Vercel Cron sobre todas las tiendas activas.

## [0.7.2] — Detección Dinámica de `pa_estado` sobre Stock Activo

### Mejorado
- **`GET /api/stores/[id]/marketplaces/pccomponentes/conditions`:** Eliminadas listas precargadas específicas de tienda y el fallback técnico a `products.condition` (`"new"`). Escanea únicamente productos con `stock_quantity > 0`.

## [0.7.1] — Filtro Universal de Categorías para Marketplaces, Ingesta Reactiva, Blindaje de CPU de Hosting (Conector v3.5.1) y Selector de Sincronización PIM

### Añadido y Mejorado
- **Persistencia de Periodo en `localStorage` y Cambio a "Este mes" por Defecto (`periodStorage.ts`, `periods.ts`, `AppSidebar.tsx`):**
  - **Predeterminado "Este mes":** Modificado `DEFAULT_PERIOD` en `periods.ts` de `"30d"` a `"this_month"`, de modo que al ingresar a la plataforma o abrir cualquier tienda se presenten directamente los datos del mes activo en curso.
  - **Módulo de Almacenamiento Persistente (`periodStorage.ts`):** Implementadas las utilidades cliente `savePeriodPreference` y `loadPeriodPreference` con clave `endtropia_active_period` en `localStorage` (tolerante a navegación privada y cuotas de almacenamiento).
  - **Propagación entre Pestañas (`AppSidebar.tsx` & `StoreSwitcher.tsx`):** Los enlaces de navegación del sidebar y del selector de tiendas ahora preservan `period`, `start` y `end` en la query string (`navQuery`), permitiendo conmutar entre *Rendimiento*, *Operaciones*, *Catálogo* y *Marketplaces* sin que el filtro de fechas se reinicie.
  - **Auto-Restauración Reactiva (`SidebarPeriodSelector.tsx`):** Al cargar una ruta sin parámetro `?period=...`, lee automáticamente `localStorage` y restaura el rango guardado.
  - **Restablecimiento Inteligente (`PeriodFilterBar.tsx`):** El botón de restablecer ahora devuelve el estado a `this_month` con tooltip «Restablecer a Este mes».
- **Elevación UI de Catálogo Maestro PIM y Modal de Ficha (`CatalogSection.tsx` & `ProductDetailDialog.tsx`):**
  - **Corrección en API de Productos (`GET /api/stores/[id]/products`):** Incorporadas las columnas `attributes`, `description`, `short_description`, `brand`, `version` y `last_sync_error` en la selección de base de datos. Corregido el problema donde la ficha del producto mostraba 0 atributos y sin categorías porque el endpoint de consulta del catálogo no proyectaba el campo JSONB `attributes` hacia el frontend.
  - **Ampliación de Modal de Producto (`ProductDetailDialog.tsx`):** Aumentado el ancho a `max-w-4xl w-[95vw]` para mayor amplitud visual, permitiendo visualizar y editar cómodamente los campos generales, atributos dinámicos `pa_*`, categorías y EANs específicos por canal sin compresión visual.
  - **Botón Doble Split Pill de Sincronización:** Reemplazado el menú dropdown por una pastilla segmentada ultraligera `[ ⚡ | 🗄️ ]` sin texto invasivo:
    - Botón izquierdo (`Zap`, tooltip `Sincronizar cambios recientes (48h)`): sincronización rápida con `modifiedAfter` en ~2 segundos.
    - Divisor vertical integrado.
    - Botón derecho (`Database`, tooltip `Volcado completo de catálogo`): barrido completo página a página.
    - Indicador de carga independiente con spinner (`Loader2`) y bloqueo reactivo durante la ejecución.
  - **Paginación Superior Compacta:** Añadidas las flechas de navegación `[ < ] [ > ]` (Anterior y Siguiente) sin texto en la barra superior del catálogo, alineadas junto al botón doble de sincronización.
  - **Limpieza de Cabecera:** Eliminado el subtítulo redundante de gestión centralizada para una vista más despejada y profesional.
- **Selector de Sincronización de Catálogo Maestro PIM (`CatalogSection.tsx` & `sync-catalog`):**
  - **Parámetro `modifiedAfter` en Route Handler:** Validado con Zod en `POST /api/stores/[id]/sync-catalog` y trasladado dinámicamente como query parameter al feed de WooCommerce.
- **Blindaje de CPU y Memoria en Hosting WooCommerce (Conector v3.5.1):**
  - **Candados Atómicos de Concurrencia (`_et_lock_orders`, `_et_lock_catalog`):** Implementados con `add_option()` de WordPress sobre el índice primario/único de `wp_options`. Si una segunda petición pesada entra mientras otra está activa, responde instantáneamente **HTTP 429 Too Many Requests con `Retry-After: 30` en < 2ms**, previniendo saturación de CPU y saturación de base de datos.
  - **Candado Huérfano Auto-Expirable (TTL 90s):** Si un proceso PHP es interrumpido abruptamente, el candado expira y se libera automáticamente a los 90 segundos.
  - **Liberación Garantizada (`try / finally`):** Asegura que el candado siempre se libera independientemente del resultado de la petición.
  - **Tope de Tiempo de Ejecución:** `@set_time_limit(60);` al inicio de cada feed para cortar procesos colgados.
  - **Caché Transient del `COUNT(1)` (5 min):** El costoso `COUNT(1)` del catálogo se almacena en caché transient por 5 minutos indexado por hash del `$where`, evitando ejecutar escaneos masivos idénticos en cada página de paginación.
  - **Paginación Segura:** Reducido el tamaño máximo de lote de 250 a 100 elementos (50 por defecto) para eliminar picos de memoria en PHP-FPM.
  - **Filtro Incremental `modified_after` en `orders_feed`:** Soporte para consultar exclusivamente pedidos modificados desde una fecha/hora dada sin recorrer históricos.
  - **Concatenación de Atributos Múltiples:** Corregida la resolución de términos repetidos bajo la misma taxonomía `pa_*` en `catalog_feed` para evitar sobrescrituras.
- **Filtro Universal de Categorías para Marketplaces:**
  - **Migración `20261124123736_add-marketplace-category-filter.sql`:** Incorpora las columnas `category_filter_mode` (`'all'`, `'include'`, `'exclude'`) y `selected_categories` (`text[]`) a la tabla `store_marketplace_configs`.
  - **Migración `20261124124242_get-store-categories.sql`:** Función RPC `public.get_store_categories(p_store_id uuid)` con `SECURITY DEFINER` para consultar y agregar de forma atómica e indexada las categorías de catálogo y sus conteos de productos desde `attributes->'categories'`.
  - **Endpoint `GET /api/stores/[id]/categories`:** Retorna el árbol plano de categorías y total de referencias asociadas de la tienda con verificación estricta de roles (`requireStoreRole`).
  - **Motor de Filtrado Mirakl (`csvBuilder.ts`):** `isProductInCategoryFilter` discrimina ofertas según ID de categoría, slug o nombre. Los productos excluidos se cuantifican en la métrica `skipped_category_filter` del resumen de sincronización. Test unitario en `offerCsv.test.ts`.
  - **Componente UI `CategoryFilterCard.tsx`:** Tarjeta plegable con estado persistente en `localStorage` (`usePersistentState`), selector de modo (Todo el catálogo / Solo seleccionadas / Excluir seleccionadas), barra de búsqueda en vivo, botones de selección masiva y contador de productos.
- **Ingesta Reactiva de Productos y Stock (Push Webhook):**
  - **Endpoint `POST /api/ingest/products`:** Recibe eventos en tiempo real de creación, actualización o cambio de stock de productos desde WooCommerce. Autenticación con comparación temporal segura (`safeEqual`) contra `woo_feed_secret` o `webhook_secret`.
  - **Protección Anti-Bucles:** Detección de cabecera `X-Sync-Origin: hub` para ignorar ecos de sincronización originados en el Hub.
  - **Procesamiento de Lote:** Validación con Zod (`incomingProductSchema`), sanitización con `sanitizeCatalogItem` y actualización atómica vía RPC `upsert_products_batch`.
  - **Suite de Pruebas Unitaria:** `src/lib/ingest/productsIngest.test.ts` con cobertura de payloads unitarios, lotes, envolturas de objeto y preservación de categorías.
- **Conector WooCommerce v3.5.0 (`wordpress/endtropia-woo-connector.php`):**
  - Hooks activos: `woocommerce_new_product`, `woocommerce_update_product`, `woocommerce_product_set_stock`, `woocommerce_variation_set_stock` y `woocommerce_trash_product`.
  - Despacho no bloqueante (`blocking => false`) a `/api/ingest/products`.
  - Plantilla comprimida base64 en `src/lib/stores/connectorTemplate.ts` actualizada a v3.5.0.

## [0.7.0] — Fase 5A: Motor Mirakl MMP & Piloto PcComponentes (Ofertas, Mapeo de Estados y Blindaje de Secretos)

### Añadido y Mejorado
- **Infraestructura y Aislamiento de Secretos en InsForge (`20261121212027_phase5a-mirakl-pccomponentes.sql`):**
  - **`public.store_marketplace_configs`:** Configuración comercial por tenant y marketplace (`environment`, `condition_attribute`, `condition_mappings`, `price_markup_pct`, `price_strategy`, `round_strategy`, `min_stock_threshold`, `leadtime_to_ship`, `last_sync_summary`). RLS estricto para lectura de miembros y mutaciones solo por `owner`/`admin`.
  - **`public.store_marketplace_credentials`:** Almacenamiento seguro de claves API de marketplaces desacoplado de la configuración pública con `REVOKE ALL ON ... FROM anon, authenticated`, accesible exclusivamente desde el servidor vía `createAdminClient()`.
  - Capacidad `channel_pccomponentes` inicializada en `store_modules` para todas las tiendas.
- **Motor de Dominio Mirakl (`src/lib/marketplaces/mirakl/`):**
  - **`pricing.ts`:** Cálculo de precios con márgenes porcentuales (+X%), estrategia de precio base (`prefer_sale` vs `regular_only`), y redondeos comerciales psicológicos (`exact`, `95`, `99`). Verificado con suite unitaria nativa `pricing.test.ts`.
  - **`eanWaterfall.ts`:** Cascada de resolución de códigos de barras priorizando atributos de canal (`_ean_pccomponentes`), metadatos o EAN maestro, sanitización y validación estricta con regex `/^(?:\d{8}|\d{12}|\d{13}|\d{14})$/`. Verificado con `eanWaterfall.test.ts`.
  - **`csvBuilder.ts`:** Generación de CSV Mirakl MMP conforme a RFC 4180 con delimitador `;` y saltos de línea CRLF. Excluye automáticamente productos padre variables (`product_type != 'variable'`) para prevenir rechazos, y deduce reservas activas (`stock_reservations`) y stock de seguridad para evitar sobreventa. Verificado con `offerCsv.test.ts`.
  - **`client.ts`:** Cliente HTTP para API REST de Mirakl MMP Seller (`OF01 /api/offers/imports`, `OF02 /api/offers/imports/{id}`, `OF03 /api/offers/imports/{id}/error_report`) con soporte de entornos Staging (`pccomponentes-eval`) y Producción (`pccomponentes-marketplace`), y timeout de 15s.
- **Rutas API en Next.js App Router (`src/app/api/stores/[id]/marketplaces/pccomponentes/`):**
  - `GET /config`: Retorna configuración comercial enmascarada (`has_api_key`, `api_key_last4`) sin exponer el secreto.
  - `PUT /config`: Mutación Zod protegida con CSRF para actualizar credenciales y reglas de negocio.
  - `GET /conditions`: Detección en vivo de los términos reales de estado existentes en la tienda (`pa_estado`) y códigos oficiales de Mirakl.
  - `POST /sync`: Generación de ofertas y subida multipart a Mirakl OF01.
  - `GET /status`: Sondeo de estado OF02 y consolidación de métricas de importación.
  - `GET /error-report`: Proxy seguro para descarga de informes de errores CSV de Mirakl.
- **Panel Visual en Hub (`/marketplaces`):**
  - Acceso integrado desde el menú lateral (`navConfig.ts`) con insignia «Mirakl».
  - Pestañas de canal: selector PcComponentes (piloto activo) y tabs preparadas para MediaMarkt y Worten (Fase 5B).
  - Tarjeta de credenciales `PcComponentesConfigCard.tsx` con switch de activación de canal, toggle de entorno y gestión segura de API Key.
  - Mapeador de estados interactivo `ConditionMapperCard.tsx` con detección automática de atributos de tienda y asignación a códigos Mirakl (11, 1, 2, 3, 4).
  - Configuración de precios `PricingMarginCard.tsx` con markup %, redondeo comercial, días de preparación y stock mínimo.
  - Monitor de sincronización `SyncStatusCard.tsx` con métricas en tiempo real (ofertas exportadas, aceptadas, omitidas, errores) y descarga de rechazos.
  - Esqueleto de streaming fluido `marketplaces/loading.tsx`.

## [0.6.7] — Edición Centralizada de Título y Ficha de Producto con Atributos Dinámicos y EANs en `/catalog` (Conector v3.4.0)

### Añadido y Mejorado
- **Ficha y Drawer de Producto Completa (`ProductDetailDialog.tsx`, `ProductDetailTabs.tsx`):**
  - Creado modal/drawer interactivo accesible al hacer clic sobre el título o miniatura del producto en escritorio (`CatalogTable.tsx`) o en móvil (`CatalogMobileCard.tsx`).
  - **Pestaña General & Precios:** Edición en vivo del Título del producto (con contador de caracteres y guardado atómico hacia InsForge y WooCommerce), Precio Base, Precio Oferta, Stock y Estado (`publish`, `draft`, `pending`, `private`). Enlace directo al producto en la tienda online.
  - **Pestaña Atributos & EANs:** Desglose visual de categorías WooCommerce jerárquicas, tabla de EANs específicos por marketplace (`_ean_pccomponentes`, `_ean_mediamarkt`, etc.) y lista dinámica de atributos de tienda (`pa_*` y locales).
  - **Pestaña Descripción:** Renderizado limpio de la descripción corta y completa del producto.
- **Sincronización Bidireccional de Título en Conector WooCommerce v3.4.0:**
  - El endpoint `/wp-json/endtropia/v1/product-update` ahora recibe el campo `title` y actualiza atómicamente el nombre del producto en WordPress (`$product->set_name()`).
  - La ruta API `PATCH /api/stores/[id]/products/[productId]` propaga el nuevo título hacia WooCommerce con la cabecera `X-Sync-Origin: hub` anti-bucles.
  - Actualizada la plantilla de conector embebida en `src/lib/stores/connectorTemplate.ts` y sincronizado el código fuente en `wordpress/endtropia-woo-connector.php`.

## [0.6.6] — Selector de Periodo en Menú Lateral, Rendimiento Instantáneo y Conector WooCommerce v3.3.0

### Añadido y Mejorado
- **Selector de Calendario en Menú Lateral (`SidebarPeriodSelector.tsx`):**
  - Trasladado el selector de periodos temporal desde la barra superior de contenido al menú lateral (`AppSidebar.tsx`), liberando espacio vertical en Rendimiento y Operaciones.
  - Soporte de tres modalidades de renderizado: widget con presets directos en barra lateral expandida, icono compacto con tooltip en barra colapsada (64px) y botón táctil directo en la cabecera móvil de 56px.
- **Optimización de Rendimiento & Carga Inmediata (0ms de latencia percibida):**
  - Creados componentes de streaming (`loading.tsx`, `operations/loading.tsx`, `catalog/loading.tsx`) con esqueletos visuales suaves (`animate-pulse`) eliminando los bloqueos de interfaz durante la navegación.
  - Desacopladas las consultas en `getStoreMetricsData`: la vista de Rendimiento omite el escaneo de 2.500 registros del radar antifraude y pedidos, mientras que Operaciones omite las consultas analíticas de heatmap 24h y dispositivos.
  - Caché en memoria de corto plazo (25s TTL) en bundles de métricas y deduplicación de contexto de sesión (`React.cache()`), reduciendo las consultas repetitivas a la base de datos de InsForge.
- **Conector Oficial WooCommerce v3.3.0 (`endtropia-woo-connector.php`):**
  - Extracción en lote de categorías jerárquicas (`product_cat`), atributos taxonómicos `pa_*` (`pa_estado`, `pa_almacenamiento`, `pa_color`, `pa_ram`, etc.) y metacampos de EAN multicanal (`_ean_pccomponentes`, `_ean_mediamarkt`, `_ean_kuantokusta`, etc.).
  - Herencia inteligente de términos y categorías para variaciones desde el producto padre.
  - Sincronización en `products.attributes` JSONB y visualización directa de estado (`pa_estado`) y atributos en la tabla y tarjetas de Catálogo PIM.

## [0.6.5] — Navegación Lateral Escalable, Tarjetas Móviles PIM y Permisos de Actualización RLS

### Añadido y Mejorado
- **Menú Lateral de Navegación (`AppSidebar.tsx`):**
  - Implementado sidebar colapsable en escritorio y drawer deslizante táctil en móviles (`AppSidebar.tsx`), eliminando la sobrecarga de pestañas horizontales y preparando la arquitectura visual para módulos de marketplaces (PcComponentes, MediaMarkt, etc.).
  - Barra superior simplificada de 56px con selector de tienda, botón hamburguesa en móviles y acceso directo a Ajustes/Perfil/Logout.
- **Vista de Tarjetas Móviles en Catálogo PIM (`CatalogMobileCard.tsx`):**
  - Reemplazada la tabla truncada de 7 columnas en pantallas pequeñas por una cuadrícula de tarjetas táctiles responsivas con miniatura, identificadores (SKU/EAN), badges de estado y campos numéricos inline para stock, precio regular y precio de oferta.
  - Barra de filtros responsiva (`CatalogFilterBar.tsx`) que se apila verticalmente en móviles y en fila en escritorio.
- **Manejo Transparente de Errores en PIM (`CatalogSection.tsx`):**
  - Captura y muestra los mensajes exactos devueltos por la API en caso de fallo en lugar de mensajes genéricos estáticos.

### Corregido
- **Error RLS al Actualizar Productos Inline (`fix-products-update-grant`):**
  - Creada y aplicada migración `20261121165715_fix-products-update-grant.sql` otorgando `GRANT UPDATE` al rol `authenticated` en `content_hash`, `version`, `sku`, `ean`, `condition`, `brand`, etc.
  - Corrige el fallo PostgreSQL ("permission denied for column content_hash of relation products") que provocaba el aviso `"Error al actualizar y sincronizar el producto"` al editar stock o precios desde el dashboard.

## [0.6.4] — Resolución Real de Precios de Oferta y Regular en Conector WooCommerce

### Corregido
- **Extracción de Precios en `catalog-feed` (`wordpress/endtropia-woo-connector.php`):**
  - Desacoplada la dependencia errónea de `min_price` y `max_price` de `wc_product_meta_lookup` (que en productos simples representan únicamente el precio activo `_price` perdiendo el precio base).
  - Implementada resolución en lote desde `wp_postmeta` de las claves reales `_regular_price` y `_sale_price` con validación de bandera `lookup.onsale`.
  - Ahora `regular_price` reporta siempre el precio base de catálogo original y `sale_price` reporta la oferta vigente cuando está activa, o `null` si no hay rebaja.
  - Actualizada la plantilla de distribución embebida en `src/lib/stores/connectorTemplate.ts`.

## [0.6.3] — Corrección de Índice de SKUs para Compatibilidad con Catálogos Reales de WooCommerce

### Corregido
- **Error 23505 en Batch Upsert (`idx_products_store_sku`):**
  - Aplicada migración `20261121150144_fix-products-sku-index.sql` para convertir el índice de SKU en no-único (`CREATE INDEX idx_products_store_sku`).
  - La clave natural de unicidad se mantiene estricta sobre `(store_id, woo_product_id)`. Esto permite que tiendas reales de WooCommerce donde existen productos distintos con el mismo SKU (como los Samsung Galaxy S23 con SKU duplicado `1399` por duplicación manual en WordPress) se sincronicen sin bloquear el proceso ni generar colisiones.
  - Mejorado `CatalogSection.tsx` para exponer `data.details` en las alertas de sincronización.

## [0.6.2] — Sincronización Progresiva del Catálogo Completo y Barra de Progreso en Vivo

### Añadido y Mejorado
- **Sincronización Progresiva Multi-Lote (`/api/stores/[id]/sync-catalog`):**
  - Soporte para parámetros `startPage`, `maxPages` y `limitPerPage` (200 refs/lote) en el endpoint de sincronización.
  - La interfaz de usuario en `CatalogSection.tsx` realiza un bucle secuencial asíncrono página a página (`1..totalPages`) procesando catálogos de miles de referencias sin riesgo de timeout HTTP.
  - Barra de progreso reactiva en tiempo real con micro-contador de lotes (`Lote X de Y`), referencias procesadas acumuladas y porcentaje visual animado.
  - Persistencia transaccional segura: cada lote de 200 productos se consolida de forma atómica en InsForge antes de solicitar el siguiente lote a WordPress.

## [0.6.1] — Desacople de Dependencias Físicas en Docker para Despliegues Coolify/Portainer

### Corregido
- **Fallo de Build en Docker (`/app/wordpress: not found`):**
  - Desacoplada la dependencia física de la carpeta local `wordpress/` en el stage `runner` del `Dockerfile`.
  - Creada utilidad `src/lib/stores/connectorTemplate.ts` con la plantilla de PHP comprimida y empaquetada en base64 para servir la descarga del plugin (`/api/stores/[id]/plugin-download`) de forma nativa e independiente tanto en local (si el archivo físico existe) como en contenedores Docker de producción donde la carpeta `wordpress/` no se clona desde Git.
  - Actualizado `src/lib/stores/pluginGenerator.test.ts` para usar `getWooConnectorTemplate()`, garantizando ejecución verde y autosuficiente de tests en cualquier entorno CI/CD.

## [0.6.0] — Fase 4: Catálogo Maestro PIM, Sincronización WooCommerce y Gobernanza Modular de Capacidades

### Añadido y Mejorado
- **Migración de Base de Datos en InsForge (`20261121131807_phase4-catalog-pim.sql`):**
  - Tabla `public.store_modules`: Feature flags granulares para que el Super Admin active o desactive de forma independiente cada canal o automatización (`woo_sync`, `marketplace_pccomponentes`, `marketplace_mediamarkt`, `marketplace_worten`, `marketplace_carrefour`, `marketplace_kuantokusta`, `marketplace_idealo`, `marketplace_wallapop`, `stock_reconciliation`, `order_auto_accept`, etc.). RLS estricta: solo lectura para miembros de tienda y mutaciones restringidas exclusivamente al Super Admin.
  - Tabla `public.products`: Catálogo maestro PIM con identificadores `woo_product_id`, `sku`, `ean`, títulos limpios, descripción, marca, condición (`new` / `refurbished`), tipo (`simple` / `variable` / `variation`), precios, stock y metadatos JSONB. Unicidad natural por `(store_id, woo_product_id)` e índice único condicional para SKUs no vacíos (previniendo colisiones por productos sin SKU en WooCommerce).
  - Tabla `public.product_channel_overrides`: Almacén de personalización independiente por marketplace (título custom, precio recalculado con comisiones, stock de seguridad `safety_stock`, estado de publicación `published`/`paused`/`excluded`).
  - Tabla `public.stock_reservations`: Registro de reservas atómicas temporales para prevenir sobreventas durante la latencia de propagación de APIs de marketplaces.
  - Tabla `public.system_jobs`: Cola transaccional para jobs asíncronos bajo patrón Postgres `FOR UPDATE SKIP LOCKED`.
  - RPC `public.upsert_products_batch`: Ingesta y actualización atómica en lote desde el pull feed de WooCommerce preservando versiones y hashes.
- **Conector Oficial de WooCommerce (`endtropia-woo-connector.php`):**
  - Unificación de endpoints de catálogo con tracking de pedidos:
    - `GET /wp-json/endtropia/v1/catalog-feed`: Feed paginado ultrarrápido (hasta 250 refs/página) apoyado en `wc_product_meta_lookup`, resolución de imágenes y EANs en lote.
    - `POST /wp-json/endtropia/v1/product-update`: Actualización atómica de stock, precios y estado con cabecera `X-Sync-Origin: hub` y flag en memoria para prevenir bucles de sincronización recursiva.
  - Conservación del plugin de consentimiento (`endtropia-consent-manager.php`) como módulo de frontend 100% independiente para tiendas que requieran Consent Mode v2 sin banners pesados.
- **Lógica Pura y Mapeadores con Cobertura de Tests Nativos:**
  - `src/lib/catalog/contentHash.ts`: Función criptográfica pura para generar hashes deterministas SHA-256 de atributos sincronizables.
  - `src/lib/catalog/productMappers.ts`: Normalizador con generación sintética de SKUs (`WC-${id}`), limpieza de etiquetas HTML en títulos y validación de precios.
  - Tests automáticos nativos ejecutables con `node --test` ampliando la suite global a **69/69 tests pasando**.
- **Backend y API Route Handlers:**
  - `POST /api/stores/[id]/sync-catalog`: Pull paginado seguro con verificación de módulo activo, anti-SSRF y registro en `system_jobs`.
  - `GET /api/stores/[id]/products`: Consulta paginada (25 por página) con búsqueda en tiempo real por título, SKU o EAN y filtros de estado.
  - `PATCH /api/stores/[id]/products/[productId]`: Edición rápida inline de stock y precios con push inmediato a WooCommerce.
  - `GET/PATCH /api/admin/stores/[id]/modules`: Endpoints protegidos para consulta y conmutación de módulos por tienda por el Super Admin.
- **Frontend y Experiencia de Usuario:**
  - Nueva vista de catálogo maestro en `/catalog` (`CatalogSection.tsx`, `CatalogTable.tsx`, `CatalogFilterBar.tsx`): tabla interactiva con miniaturas, badges de estado, inputs de edición directa con guardado automático al desenfocar o pulsar Enter, y botón de sincronización bajo demanda con feedback en tiempo real.
  - Pestaña de navegación `Catálogo` en `NavTabs.tsx` con icono `Package`.
  - Panel de control de módulos por tienda en `/admin` (`StoreModulesManager.tsx`): interfaz visual con conmutadores agrupados por Marketplaces, Operaciones y Marketing.
- **Estándares de Ingeniería Verificados:**
  - `npm run check` completado con código `0` (typecheck + linter con 0 advertencias + 69/69 tests unitarios + build de producción con 18 rutas).
  - 100% de los archivos en `src/` cumplen el límite estricto de $\le 300$ líneas (archivo más extenso: 295 líneas).
  - Grafo `/graphify` actualizado (982 nodos, 2709 aristas, 47 comunidades).

## [0.5.16] — Selector de Periodo Responsivo en Móvil y Documentación Local Offline de Mirakl MMP Seller API

### Añadido y Mejorado
- **Diseño Móvil y Scroll del Modal de Periodo (`PeriodFilterBar.tsx`):**
  - Contención `max-h-[92vh] flex flex-col overflow-hidden` en `DialogContent`.
  - Área central con desplazamiento fluido `flex-1 overflow-y-auto overscroll-contain py-2 my-1 border-y border-border/60`.
  - Pie fijo `DialogFooter` (`shrink-0`) asegurando que el botón **«Aplicar periodo»** y el resumen de días permanezcan siempre 100% visibles y accesibles en cualquier pantalla móvil al seleccionar fechas a mano.
- **Diferenciación entre Selección Activa e Indicador en Tiempo Real (`PeriodDialogSidebar.tsx`):**
  - Incorporada propiedad `isSelected` en trimestres (`1T` a `4T`), meses y atajos (`7d`, `30d`, `90d`, `Histórico`, `Este año`).
  - El botón seleccionado activo ahora destaca con estilo principal `bg-indigo-600 text-white font-bold shadow-xs`.
  - Eliminado el color de fondo ámbar que simulaba una selección activa falsa en `isCurrent`; sustituido por un punto sutil (`bg-amber-500`) en la esquina superior que indica con elegancia cuál es el mes o trimestre en curso hoy sin confundir al usuario.
- **Descarga y Compilación de Documentación Local Mirakl MMP Seller (`doc_mirakl/`):**
  - Dataset OpenAPI 3.0 completo en JSON (`mirakl_mmp_seller_openapi3.json`, 15.8 MB) y página oficial HTML (`mirakl_mmp_seller_page.html`).
  - Módulos documentados en Markdown listos para consulta local inmediata sin conexión ni límites de red:
    - `README.md`: Guía de autenticación por API Key, URLs base de PcComponentes, MediaMarkt y Carrefour, y mapa de todas las operaciones.
    - `offers.md`: 19 operaciones de ofertas, stocks y precios (OF01, OF02, OF21, OF24, etc.).
    - `products.md`: 11 operaciones de catálogo y sincronización (PR01, PR11, PR21, etc.).
    - `orders.md`: 24 operaciones de pedidos, transiciones de estado, aceptación y tracking (OR11, OR24, OR28, etc.).
    - `stores.md`, `platform_settings.md`, `returns.md`, `multiple_shipments.md`, `invoicing_and_accounting.md`, `messages.md`, etc.
- **Verificación:**
  - `npm run check` completado con éxito (TypeScript, ESLint, 61/61 tests unitarios y build de producción con 17/17 páginas estáticas).
  - 100% de los archivos en `src/` $\le 300$ líneas.

## [0.5.15] — Captura de Tokens de Click Reales (`click_id`, `click_id_type`) en Plugin WooCommerce v3.1.0 y Feed REST

### Añadido y Mejorado
- **Captura Nativa de Tokens de Click Reales (`endtropia-woo-connector.php` v3.1.0):**
  - Detección, extracción y sanitización de tokens de click alfanuméricos reales:
    - Google Ads: `gclid` (estándar/desktop), `gbraid` (iOS Web-to-App) y `wbraid` (iOS Web-to-Web).
    - Meta Ads: `fbclid`.
    - TikTok Ads: `ttclid`.
    - Microsoft Ads: `msclkid`.
- **Persistencia en Sesión de WooCommerce (`capture_origin`):**
  - Almacena `et_click_id` y `et_click_id_type` en `WC()->session` junto con `et_last_click_id` / `et_last_click_id_type` garantizando que los carritos y la navegación de hasta 48 horas conserven el token intacto.
- **Persistencia en Pedido de WooCommerce (`on_order_created`):**
  - Guarda los metadatos `_et_click_id` y `_et_click_id_type` en cada pedido de WooCommerce.
- **Transmisión en Webhooks e Ingesta:**
  - Incluye `click_id` y `click_id_type` en los webhooks `conversion_insert` y `conversion_update`.
  - Mapeado y entregado en el endpoint REST `/orders-feed` (`/wp-json/endtropia/v1/orders-feed`) para sincronización histórica o manual.
- **Preparado para Conversiones Offline (Google Ads API & n8n):**
  - El token real queda listo para su consumo directo por pipelines de subida de conversiones offline a Google Ads (`UploadClickConversions`) y Meta CAPI.
- **Verificación:**
  - Añadido test unitario en `pluginGenerator.test.ts` (61/61 tests pasando, 0 fallos).
  - Verificación `npm run check` completada con salida 0.

### Añadido y Mejorado
- **Desglose Jerárquico Expandible en Atribución (`AttributionDetailDrilldown.tsx`):**
  - Chevron interactivo desplegable en cada fila de canal tanto en la Vista Visual (`AttributionVisualCards.tsx`) como en la Vista Detalle (`AttributionDetailedTable.tsx`).
  - Badge numérico en cada canal indicando la cantidad de sub-orígenes detectados (ej. `3 sub-fuentes` en Referral).
  - Pestañas de perspectiva integradas en el sub-panel: *En Compras (Last-Touch)* vs *En Entradas (First-Touch)* con conteo de pedidos y facturación generada por cada variante (ej. `cetelem.es`, `sequra.es`, `chollometro.com`, o campañas UTM / apps específicas).
- **Pastillas Clicables de Pedidos Woo (`[#woo_order_id]`):**
  - Cada sub-origen despliega pastillas interactivas monoespaciadas con los números de pedido de WooCommerce reales (`[#18421] [#18395]...`) y limitador visual con pastilla "+N más".
  - Al hacer clic en cualquier pastilla, se abre instantáneamente el expediente forense completo del pedido (`OrderForensicDialog`) con scoring antifraude, datos del cliente, verificación de identidad y acceso directo a WhatsApp/Llamada.
- **Resolución Forense Dual por UUID y `woo_order_id` (`/api/orders/[id]/forensics`):**
  - Actualizada la API de auditoría forense para resolver indistintamente por el UUID de la base de datos o por el número nativo de pedido de WooCommerce enviado desde las pastillas de atribución.
- **Migración de Base de Datos y RPC Escalable:**
  - Creada y aplicada migración `20261120111034_kpi-bundle-platform-details.sql`:
    - La función RPC `get_store_kpi_bundle` ahora agrega `first_detail` y `last_detail` en matrices JSON (`firstDetails`, `lastDetails`) con `detail`, `orders`, `revenue` y `orderIds` (`jsonb_agg(woo_order_id)`).
- **Enlace de Canales Detectados Globales en Gastos (`MultichannelPnLSection.tsx` & `page.tsx`):**
  - Conectado `data.distinctPlatforms` al componente de gastos para alimentar el desplegable con el 100% de plataformas históricas detectadas en la tienda, independientemente del rango de fechas activo.
- **Documentación Integral del Plugin WordPress (`wordpress/README.md`):**
  - Creado manual técnico completo de `endtropia-woo-connector.php` v3.0.0: consumo cero de CPU en hosting compartido, filtros antibot, webhooks asíncronos no bloqueantes (`blocking => false`), TTL de 48h, resolución de apps móviles (`android-app://`, shims iOS, Dark Social) y autenticación segura con `hash_equals`.
- **Verificación y Cobertura:**
  - 60/60 tests nativos ejecutados con `node --test` pasando al 100% (añadida verificación de mapeo de sub-detalles y ordenación en `sqlBundleMappers.test.ts`).
  - Cero errores TypeScript, cero avisos ESLint y 100% de los archivos $\le 300$ líneas.

## [0.5.13] — Atribución Multicanal Inteligente: Roles Comerciales, Barras Comparativas First/Last, Detección de Financieras y Matriz de Recorrido

### Añadido y Mejorado
- **Roles Comerciales de Plataforma (`attributionExecutive.ts`):**
  - Clasificación automática y rigurosa de cada canal en función de su comportamiento de captación vs. cierre:
    - **`Origina` (Indigo):** Atrae clientes en primer contacto pero el usuario finaliza la compra por otro canal (`firstTouchRevenue > lastTouchRevenue` por >5%).
    - **`Cierra` (Verde):** Recoge y monetiza tráfico iniciado en otros canales (`lastTouchRevenue > firstTouchRevenue` por >5%).
    - **`Neutral` (Gris):** Comportamiento simétrico entre captación y cierre (diferencia <5%).
    - **`Pocos datos` (Atenuado):** Canales con menos de 10 pedidos en el periodo (evita tomar decisiones erróneas con muestras sin significancia estadística).
- **Barras Comparativas Duales & Aportación Neta (`AttributionVisualCards.tsx`):**
  - Representación gráfica horizontal simultánea de First-Touch (barra morada/indigo) y Last-Touch (barra verde/emerald) con facturación y número de pedidos.
  - Columna de **Aportación Neta**: Cálculo del valor diferencial directo (`▲ +X €` en verde o `▼ −X €` en rojo/naranja con porcentaje relativo sobre la captación).
- **Detección y Alerta de Pasarelas en `Referral`:**
  - Identificación automática de retornos técnicos desde pasarelas de financiación o pago bancario (Cetelem, SeQura, Redsys) cuando `Referral` presenta un incremento desproporcionado en Last-Touch.
  - Alerta visual en la tarjeta y advertencia ejecutiva destacada: previene interpretar el retorno del checkout como un canal publicitario o de captación a potenciar.
- **Matriz de Recorrido de Cliente / Customer Journey (`AttributionCrossFlowMatrix.tsx` & migración SQL):**
  - Aplicada migración `20261120085804_kpi-bundle-cross-flow.sql`: La función RPC de PostgreSQL `get_store_kpi_bundle` ahora calcula el cruce exacto `first_platform` $\to$ `last_platform` sobre los pedidos cobrados reales.
  - Vista en matriz interactiva: Eje vertical (Por dónde entra) $\to$ Eje horizontal (Desde dónde compra), con mapa de calor de intensidad de pedidos, recaudación en tooltip, realce de diagonal ("Cierra en el mismo canal") y porcentaje de retención final.
- **Recomendación Estratégica Ejecutiva & Control de Ojo (`AttributionExecutiveCallout.tsx`):**
  - Callout con análisis cuantitativo dinámico: cuota del canal originador líder (ej. Idealo con >50% de captación), volumen de facturación trasladado a otros canales y recomendación para no recortar presupuesto guiándose solo por Last-Touch.
  - Botón de ojo (`Eye` / `EyeOff`) persistente en `localStorage` (`et_rec_attribution_visible`).
- **Selector de Vista Segmentado Solo Iconos:**
  - Botones ultra-compactos en la cabecera: Vista Visual (`LayoutList`), Vista Detalle (`Table`) y Matriz de Recorrido (`ArrowLeftRight`), con persistencia en `localStorage` (`et_attribution_view_mode`).
- **Verificación y Cobertura:**
  - 59/59 tests nativos pasando con `node --test` (añadida suite `attributionExecutive.test.ts`).
  - Cero errores TypeScript (`tsc --noEmit`), cero avisos ESLint y 100% de los archivos $\le 300$ líneas.

## [0.5.12] — Corrección de Permisos en Gastos, Desplegable Inteligente de Canales y Edición Directa de Facturas

### Añadido y Corregido
- **Corrección de Permisos en Guardado de Gastos (`channel_expenses`):**
  - Aplicada migración `20261119165855_fix-channel-expenses-grant.sql`: Se otorgó `GRANT UPDATE ON public.channel_expenses TO authenticated`.
  - Resuelto el error *"Sin permisos o error al guardar el gasto"* (en Postgres, la operación `ON CONFLICT DO UPDATE` de PostgREST requiere privilegio `UPDATE` a nivel de tabla aunque la fila sea nueva).
- **Desplegable Inteligente de Canales (`ExpenseForm.tsx`):**
  - Sustituido el `<datalist>` no interactivo por un `<select>` nativo con flecha desplegable visible y grupos `<optgroup>`:
    - *Marketplaces y Campañas*: Idealo, PcComponentes, MediaMarkt, KuantoKusta, Miravia, Google Ads, Meta Ads, TikTok Ads.
    - *Canales detectados en tienda*: Lista dinámica de todas las plataformas reales detectadas en los pedidos de la tienda.
    - *+ Otro canal (escribir personalizado)...*: Abre un campo de texto para ingresar cualquier canal ad-hoc.
- **Edición Directa y Borrado de Gastos (`MultichannelPnLSection.tsx` & `ExpenseDialog.tsx`):**
  - Añadido botón icono de edición (`Pencil`) en cada factura registrada del listado.
  - Al pulsar el lápiz se abre el diálogo precargado con el canal, mes, año, importe, nº de factura y notas para modificarlo en 1 clic.
  - Se mantiene el botón de papelera (`Trash2`) para eliminación directa.
- **Modularidad y Límites:**
  - Extraído `ExpenseForm.tsx` (252 líneas) de `ExpenseDialog.tsx` (108 líneas), manteniendo el 100% de los archivos $\le 300$ líneas.

## [0.5.11] — Auditoría de Coherencia, Simplificación Minimalista de Cabeceras y Persistencia de UI en LocalStorage

### Mejorado y Corregido
- **Pestañas Solo Iconos en Inteligencia de Pedidos (`AdvancedInsightsSection.tsx`):**
  - Segmented control reducido a botones icono ultra-compactos (`CalendarDays`, `MapPin`, `Smartphone`) con tooltips contextuales (`Horarios & 30d`, `Ciudades compradoras`, `Distribución por dispositivos`) eliminando el texto para máxima coherencia visual con la sección de pasarelas.
- **Persistencia Reactiva de Preferencias de UI (`usePersistentState.ts`):**
  - Hook cliente ligero y seguro contra desajustes de hidratación SSR que sincroniza automáticamente las preferencias del usuario con `localStorage`.
  - Se recuerda el estado de colapso/despliegue (`isOpen`) de las 4 secciones principales (`et_section_gateways_open`, `et_section_insights_open`, `et_section_attribution_open`, `et_section_pnl_open`).
  - Se recuerda el estado del toggle de ojo (`showRecommendation`) en Pasarelas (`et_rec_gateway_visible`) y en Cuándo Vendemos (`et_rec_timing_visible`).
  - Se recuerda la pestaña activa de Inteligencia de Pedidos (`et_insights_active_tab`) y de Cuándo Vendemos (`et_timing_active_tab`), así como la vista de Pasarelas (`et_gateways_view_mode`).
  - Al recargar la página o volver a navegar, se conservan exactamente todas las preferencias sin reiniciarse a abierto.
- **Simplificación y Limpieza de Cabeceras en `/`:**
  - *Métricas de Pasarelas de Pago*: Eliminado subtítulo redundante; convertidos los botones de vista `Resumen` y `Detalle` y el botón `[Ajustar tasas]` en botones icono ultra-compactos con tooltips accesibles.
  - *Inteligencia de Pedidos & Comportamiento*: Eliminado subtítulo y etiqueta decorativa `Insights` en el título.
  - *Cierre por Plataforma*: Eliminado subtítulo descriptivo para mayor ligereza visual.
  - *P&L Multicanal*: Eliminado subtítulo redundante, manteniendo el título directo y la pastilla `CPA & ROAS`.
- **Auditoría Integral de Rendimiento (`/`):**
  - Verificación matemática y lógica del 100% de métricas en los 5 bloques: Barra de Periodos, Tarjetas Macro-KPI, Métricas de Pasarelas de Pago, Inteligencia de Pedidos & Comportamiento, Atribución First/Last Touch y P&L Multicanal.
  - Corrección en `MultichannelPnLSection.tsx`: Formateo de MER en la vista colapsada ajustado a multiplicador `${pnl.mer.toFixed(2)}x` para total consistencia con la tarjeta superior (eliminando el símbolo `%` erróneo en el micro-resumen).
  - Precisión en el informe ejecutivo de pasarelas (`gatewayExecutive.ts`): Ajuste de redacción de "en espera" a "sin cobrar" en la detección de fricción para no confundir capital fallido con pedidos en estado pendiente.
  - Limpieza de tipos y mocks en `gatewayExecutive.test.ts`: Eliminadas propiedades redundantes en los datos de prueba, alineándolos estrictamente con la interfaz de dominio `GatewayMetricRow`.
  - Verificación de build y pruebas: 54/54 tests nativos pasando, cero errores TypeScript (`tsc --noEmit`), cero avisos ESLint y 0 archivos > 300 líneas.

## [0.5.10] — Suite Completa de Pasarelas de Pago: Bento Cards "¿Dónde se queda el dinero?", Embudo Global, Badges Inteligentes, Tabla con Ordenación y Control de Ojo

### Añadido y Mejorado
- **Adaptación Integral del Diseño de Pasarelas (`Pasarelas de pago.html`):**
  - **Tarjetas Bento de Cabecera (`GatewayBentoOverview.tsx`):**
    - *¿Dónde se queda el dinero?*: Muestra la cifra total de capital sin cobrar con barra horizontal acumulativa con gradiente de opacidad por pasarela y lista en 2 columnas con importes exactos y porcentaje de fuga de capital.
    - *Embudo global*: Tasa de aprobación global, barra de progreso apilada de 3 segmentos (verde aprobados, azul pendientes, rojo fallidos), métricas tri-partitas y comparativa directa: *"Por cada 100 € intentados: X € cobrados vs. Y € sin cobrar"*.
  - **Tarjetas Individuales con Badges de Estado y Alerta Crítica (`GatewayCardGrid.tsx` & `gatewayFlags.ts`):**
    - Sistema de etiquetas inteligentes automáticas: *Muestra pequeña* (< 30 intentos), *Aprobación crítica* (< 30% con muestra), *Muchos pendientes* (> 30% pendientes), *Tasa sin configurar* (ventas con 0 € de comisión) y *Sin alertas*.
    - Borde y anillo de alerta rojo (`.hot`) en pasarelas con aprobación crítica para captar atención inmediata.
    - Barra de embudo de 3 segmentos por pasarela con desglose textual de aprobados, pendientes y fallidos.
  - **Tabla de Detalle con Ordenación Interactiva (`GatewayTableView.tsx`):**
    - Controles de ordenación por *Más capital sin cobrar*, *Más intentos* o *Menor aprobación*.
    - Columnas enriquecidas con etiquetas de estado, barra de embudo tricolor, porcentaje sobre capital intentado, mini-barra de peso sobre el total sin cobrar y porcentaje de comisión efectiva.
  - **5 Tarjetas KPI Superiores (`GatewayKpiHeader.tsx`):**
    - *Intentos*, *Aprobación global*, *Cobrado*, *Sin cobrar* y *Comisión estimada*.
  - **Motor de Recomendaciones Inteligentes (`gatewayExecutive.ts`):**
    - Diagnóstico de capital en limbo, detección de cuellos de botella en pasarelas de financiación y advertencia de comisiones sin configurar.
  - **Control de Visibilidad con Icono Ojo (`Eye` / `EyeOff`):**
    - Disponible tanto en *Métricas de Pasarelas de Pago* como en *Inteligencia de Pedidos & Comportamiento / Cuándo Vendemos*.
- **Modularidad y Límites de Código (Ponytail):**
  - `GatewayBentoOverview.tsx`: 185 líneas.
  - `GatewayCardGrid.tsx`: 178 líneas.
  - `GatewayTableView.tsx`: 214 líneas.
  - `GatewayKpiHeader.tsx`: 68 líneas.
  - `gatewayFlags.ts`: 43 líneas.
  - `gatewayExecutive.ts`: 102 líneas.
  - `GatewayAnalyticsSection.tsx`: 244 líneas.
  - 100% de los archivos ≤ 300 líneas. Cobertura: 54/54 tests pasando.

## [0.5.9] — Selector de Periodos Ultra-Compacto: Barra Simplificada con Botón Icono, Atajos Estructurados y Selector de 12 Meses

### Añadido y Mejorado
- **Barra de Periodos Principal Simplificada (`PeriodFilterBar.tsx`):**
  - Segmented control reducido a 3 accesos rápidos principales: `[ Este mes ] [ Mes ant. ] [ 30 días ]`.
  - Reemplazo del botón de texto `[ Personalizado ]` por un botón icono ultra-compacto `[ 📅 ]` (`h-7 w-8 p-0`).
  - Estado activo dinámico en el icono `[ 📅 ]` (color índigo) cuando se selecciona cualquier rango personalizado, trimestre, año completo o histórico.
  - La línea de resolución inferior continúa mostrando el nombre resuelto, rango exacto y botón de restablecimiento rápido `[X Restablecer]` a 30 días.
- **Estructuración Optimizada de Atajos en el Modal (`PeriodDialogSidebar.tsx`):**
  - Reorganización vertical y en rejilla bajo la sección **Atajos**:
    - `Histórico` (un clic para periodo completo).
    - `Este año` (un clic para año en curso).
    - `Este trimestre` (un clic para trimestre actual).
    - Fila compacta de 3 días: `[ 7d ] [ 30d ] [ 90d ]`.
    - Fila compacta de 4 trimestres: `[ 1T ] [ 2T ] [ 3T ] [ 4T ]` (con desglose y bloqueo de trimestres futuros).
- **Selector Cuadrícula de 12 Meses (`Ene` .. `Dic`):**
  - Sustituida la lista vertical previa por una cuadrícula interactiva de 4 columnas × 3 filas con los 12 meses del año (`Ene`, `Feb`, `Mar`, `Abr`, `May`, `Jun`, `Jul`, `Ago`, `Sep`, `Oct`, `Nov`, `Dic`).
  - Navegador de año integrado (`‹ 2026 ›`) para consultar meses de años anteriores con un solo clic.
  - El mes en curso se resalta con borde y fondo ámbar, los meses pasados están disponibles con selección directa, y los meses futuros quedan inhabilitados con opacidad atenuada.
- **Ampliación de Utilidades y Cobertura de Tests (`dateRangeUtils.ts` & `dateRangeUtils.test.ts`):**
  - Implementadas `computeQuarterOptions` y `compute12MonthOptions`.
  - Añadidos tests unitarios nativos con `node --test`, alcanzando **52 tests pasando** con 0 fallos.
- **Límites de Código:**
  - `PeriodFilterBar.tsx`: 273 líneas.
  - `PeriodDialogSidebar.tsx`: 172 líneas.
  - `dateRangeUtils.ts`: 208 líneas.
  - 100% de los archivos ≤ 300 líneas.

## [0.5.8] — Suite Analítica Temporal "Cuándo Vendemos" (Resumen Unificado 24h, Semanas Naturales, Franjas Horarias e Insights Ejecutivos)

### Añadido y Mejorado
- **Suite Analítica Temporal Multiperspectiva (`OrdersHeatmapSection.tsx`):**
  - Implementación completa de la suite de temporización inspirada en el diseño unificado de "Cuándo vendemos", articulada en 5 perspectivas interactivas:
    - **Resumen Unificado (`UnifiedTimingChart.tsx`):** Unifica en un único lienzo visual la curva de distribución horaria de 24 horas (con resalte en índigo de las 4 horas punta más fuertes), cabecera con las 5 franjas clave (Madrugada, Mañana, Mediodía, Tarde, Noche), matriz 7×24 de cruces día-hora con gradiente térmico esmeralda, y columna lateral derecha de totales por día con barra de volumen horizontal.
    - **Semanas Naturales (`TimingWeeksView.tsx`):** Agrupación estricta de lunes a domingo a partir de la serie diaria real. Visualiza ritmo diario (pedidos/día), volumen acumulado, ingresos cobrados, ticket medio, identificador de semana parcial (`parcial · X días`) y variación porcentual delta (`▲` / `▼ %`) respecto a la semana previa.
    - **Franjas Horarias (`TimingBandsView.tsx`):** Desglose de las 5 franjas comerciales con barras de progreso, pedidos totales, cadencia por hora y cuota porcentual sobre el total de ventas. Incluye matriz interactiva 7 días × 5 franjas para identificar qué franja convierte mejor en cada día específico de la semana.
    - **Patrón 24 h (`TimingPatternView.tsx`):** Matriz térmica completa de 7 días × 24 horas con escala graduada de densidad (0 a Pico) y visualización detallada por celda al pasar el cursor.
    - **Calendario Diario (`OrdersDailyCalendar.tsx`):** Cuadrícula día por día para evaluar el impacto de campañas y promociones en la cadencia diaria del mes.
- **Caja de Conclusiones e Insights Ejecutivos Accionables (`timingExecutive.ts`):**
  - Generador inteligente de narrativa ejecutiva que contextualiza los datos según la pestaña activa: días de mayor densidad, horas críticas recomendadas para pauta publicitaria y soporte, franjas marginales a desestimar y alertas de variaciones intersemanales ("Para decidir: ...").
- **Indicador Dinámico de Pico Máximo:**
  - Pastilla flotante en el encabezado con diseño ámbar (`Pico: [Día] [Hora] · X pedidos`) que destaca instantáneamente el cruce de máxima venta en el periodo analizado.
- **4 Tarjetas Mini-KPI de Temporización:**
  - En la vista *Resumen*, métricas rápidas de contexto: *Pedidos cobrados*, *Ingresos cobrados*, *Ticket medio* y *Pedidos al día*.
- **Motor Matemático y Cobertura de Pruebas (`timingInsights.ts` & `timingInsights.test.ts`):**
  - Funciones puras para el cálculo de matrices 7×24, 7×5, totales horarios/diarios, identificación de horas pico y agregación de semanas naturales de lunes a domingo.
  - Tests nativos con `node --test` (`timingInsights.test.ts`), elevando la suite obligatoria a 50 tests pasando con éxito.
- **Modularidad y Límites de Código (Ponytail):**
  - `src/lib/metrics/timingInsights.ts`: 264 líneas.
  - `src/lib/metrics/timingExecutive.ts`: 120 líneas.
  - `src/components/timing/UnifiedTimingChart.tsx`: 175 líneas.
  - `src/components/timing/TimingWeeksView.tsx`: 105 líneas.
  - `src/components/timing/TimingBandsView.tsx`: 139 líneas.
  - `src/components/timing/TimingPatternView.tsx`: 134 líneas.
  - `src/components/OrdersHeatmapSection.tsx`: 165 líneas.
  - 100% de los archivos de `src/` estrictamente ≤ 300 líneas.

## [0.5.7] — Selector de Periodos Avanzado: Calendario Visual Interactivo Dual-Month, Atajos y Días Dinámicos

### Añadido y Mejorado
- **Calendario Visual Interactivo Dual-Month (`DateRangeCalendar.tsx`):**
  - Implementada selección de rango mediante dos clics con previsualización dinámica en *hover*.
  - Vista dual de dos meses consecutivos (con navegación anterior/siguiente) adaptativa a mes único en dispositivos móviles.
  - Sombreado de rango con extremos redondeados (*pill edges*), indicador del día actual (*today dot*), bloqueo de fechas futuras y días de la semana con formato L-D (lunes a domingo).
- **Barra Lateral con Atajos y Meses Recientes (`PeriodDialogSidebar.tsx`):**
  - Sección **Atajos**: accesos rápidos con un solo clic a *Últimos 7 días*, *Últimos 30 días*, *Últimos 90 días*, *Este trimestre*, *Trimestre anterior* y *Este año*.
  - Sección **Meses**: accesos directos al mes en curso (con pastilla *en curso*) y a los 3 meses cerrados anteriores.
- **Línea de Resolución Activa bajo la Barra (`PeriodFilterBar.tsx`):**
  - Desglose textual continuo con el nombre del periodo, rango exacto de fechas (`X mmm – Y mmm AAAA`) y el cómputo total de días.
  - Botón de restablecimiento directo a 30 días (`Restablecer`) cuando hay un rango personalizado activo.
- **Utilidades Matemáticas de Fechas (`dateRangeUtils.ts`):**
  - Cálculo de días inclusivos (`countDays`), formateo en español (`formatRangeText`), serialización ISO (`toIsoDate`, `parseIsoDate`) y cálculo de trimestres/meses.
  - Suite de tests unitarios nativos con `node --test` (`dateRangeUtils.test.ts`), elevando la cobertura a 48 tests pasando.
- **Corrección de Cuota de Dispositivos y Detección Retroactiva:**
  - **Base de Datos (`20261119114648_accurate-device-insights.sql`):** Corregida la RPC `get_store_advanced_insights` para no realizar `COALESCE(device_type, 'desktop')`. Ahora solo agrega pedidos con dispositivo identificado (`WHERE device_type IS NOT NULL`), evitando que 983 pedidos históricos previos a la métrica contaminaran la cuota como falsos ordenadores.
  - **Conector WordPress (`endtropia-woo-connector.php`):** Añadido soporte para `tablet` (iPad/Tablet) y fallback a `$order->get_customer_user_agent()` nativo de WooCommerce en el feed (`get_feed_orders`), permitiendo recuperar el dispositivo real en pedidos históricos al sincronizar.
- **Modularidad y Límites de Código:**
  - `dateRangeUtils.ts`: 122 líneas.
  - `PeriodDialogSidebar.tsx`: 67 líneas.
  - `PeriodFilterBar.tsx`: 290 líneas.
  - `DateRangeCalendar.tsx`: 221 líneas.
  - 100% de los archivos de `src/` estrictamente ≤ 300 líneas.

## [0.5.6] — Barra de Filtros Sticky, Secciones Desplegables, Calendario Diario 30d en Mapa de Calor y Forense de Clusters Mejorado

### Añadido y Mejorado
- **Barra de Periodos Sticky / Flotante (`PeriodFilterBar`):**
  - Implementado contenedor fijo (`sticky top-14 z-20`) con fondo translúcido (`backdrop-blur-md bg-background/85`) tanto en el Dashboard Principal (`src/app/page.tsx`) como en Operaciones (`src/app/operations/page.tsx`).
  - Permite cambiar de fechas y periodos en cualquier punto del scroll sin tener que volver a la parte superior.
- **Secciones Desplegables con Acordeón (`[Ocultar / Ver]`):**
  - Añadido control de visibilidad interactivo en las 4 secciones principales del dashboard:
    - *Métricas de Pasarelas de Pago* (`GatewayAnalyticsSection.tsx`).
    - *Inteligencia de Pedidos & Comportamiento* (`AdvancedInsightsSection.tsx`).
    - *Cierre por Plataforma* (`PlatformAttributionTable.tsx`).
    - *P&L Multicanal & Gasto por Marketplace* (`MultichannelPnLSection.tsx`).
  - Al colapsar una sección, se muestra un micro-resumen ejecutivo en la barra del encabezado con los KPIs clave (ej. facturación cobrada, aprobados, ROAS/MER) para no perder contexto visual.
- **Vista de Calendario Diario de 30 Días en Mapa de Calor (`OrdersDailyCalendar` & `OrdersHeatmapSection`):**
  - Añadido selector de perspectiva `[Patrón Horario (24h)]` vs `[Calendario Diario (30d)]` en la cabecera del mapa de calor.
  - Nuevo sub-componente modular `src/components/OrdersDailyCalendar.tsx` (101 líneas) que renderiza una cuadrícula día por día con sombreado proporcional de intensidad según ingresos cobrados, badge con el día pico de mayor facturación y tooltip interactivo al pasar el ratón.
  - Migración SQL `migrations/20261119103713_store-insights-daily-calendar.sql`: la RPC `get_store_advanced_insights` devuelve ahora `daily_agg` con la serie temporal día a día del periodo.
- **Auditoría Forense de Identidad y Clusters (`OrderForensicDialog` & `OrderSecurityTab`):**
  - **Inclusión de la orden abierta en el cluster:** El modal ahora muestra todos los pedidos del cluster, incluyendo la orden activa identificada con una pastilla azul `[Actual]`.
  - **Color de la pastilla PENDING armonizado:** Cambiado el estilo de `PENDING` a amarillo/ámbar (`bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/20`), coincidiendo exactamente con la tabla principal de pedidos.
  - **Modal ampliado:** Anchura aumentada a `max-w-4xl` para visualización holgada de matrices de vectores y tablas de intentos.
  - **Método de pago en cada operación del cluster:** Cada intento del historial en *Operaciones del cluster* muestra ahora su método de pago con pastilla e icono (`CreditCard`, ej. *Redsys*, *Apple Pay*, *Bizum*, etc.), permitiendo identificar inmediatamente si el cliente probó diferentes pasarelas tras un fallo.
  - **Desglose interactivo de direcciones múltiples:** Si el vector `DIRECCIÓN` detecta discrepancias (ej. "2 Direcciones / Múltiples destinos"), ahora incluye un botón interactivo `[Ver N destinos ▾]` que despliega en un panel las direcciones exactas (calle, ciudad, código postal) detectadas entre los pedidos del cluster.
- **Verificación Técnica:**
  - 42/42 tests unitarios nativos pasando (`npm run test:core`).
  - 100% de los archivos en `src/` estrictamente ≤ 300 líneas (verificado con script).
  - `npm run check` completado con salida 0 (typecheck, lint, tests, build 17/17 páginas).

## [0.5.5] — Islas de Analítica Avanzada: Comparativa vs Periodo Anterior (MoM/YoY), Mapa de Calor de Horarios, Distribución por Ciudad y Métricas por Dispositivo

### Añadido y Mejorado
- **Comparativa Porcentual vs. Periodo Anterior en KPIs (`KpiSummaryCards`):**
  - Implementado helper `getPreviousPeriodBounds` en `src/lib/metrics/periods.ts` y cálculo matemático exacto `computePeriodComparison` en `src/lib/metrics/advancedAnalytics.ts`.
  - En las 4 tarjetas KPI de cabecera (`KpiSummaryCards.tsx`), se muestran insignias inteligentes con la variación respecto al periodo previo:
    - Facturación Cobrada: `%` de crecimiento (verde si sube, rojo si baja) y variación de pedidos.
    - Tasa de Cierre Real: diferencia en puntos porcentuales (`+X.X pp` / `-X.X pp`).
    - Ticket Medio (AOV): variación porcentual del ticket.
  - Consulta SQL agregada en paralelo con zero-overhead en `src/lib/stores/getStoreMetricsData.ts`.
- **Mapa de Calor de Concentración de Pedidos (Día × Hora, `OrdersHeatmapSection`):**
  - Matriz interactiva de 7 días (Lunes a Domingo) × 24 horas (00:00 a 23:00h) con sombreado de intensidad visual proporcional (de 0% a 100%) según densidad de compras cobradas.
  - Cálculo reactivo del pico horario más rentable del periodo (día + hora con mayor volumen y facturación).
  - Inspección al vuelo con hover en cada celda mostrando pedidos cobrados, facturación e intentos totales.
- **Distribución Geográfica por Ciudad (`CityDistributionSection`):**
  - Ranking de ciudades compradoras (`customer_city`) ordenadas por volumen de facturación cobrada.
  - Tarjetas Bento con barras de progreso de cuota de mercado (`sharePct`), número de pedidos cobrados vs intentos, y ticket medio (AOV) por ciudad.
- **Analítica de Comportamiento por Tipo de Dispositivo (`DeviceAnalyticsSection`):**
  - Desglose y segmentación de compras entre Móvil / Smartphone (`mobile`), Ordenador de Escritorio (`desktop`), Tablet y otros.
  - Indicador de canal dominante, cuota de facturación sobre el total, tasa de cierre por dispositivo y ticket medio por pantalla.
- **Contenedor Segmentado sin Scroll Infinito (`AdvancedInsightsSection`):**
  - Nuevo componente `src/components/AdvancedInsightsSection.tsx` integrado en el dashboard de rendimiento (`src/app/page.tsx`).
  - Control por pestañas pastilla (`[Mapa de calor]`, `[Ciudades]`, `[Dispositivos]`) para alternar las perspectivas de analítica con 1 solo clic y mantener la interfaz limpia y ejecutiva.
- **RPC Agregada en Base de Datos InsForge:**
  - Migración SQL `migrations/20261118221735_store-advanced-insights.sql`: función `public.get_store_advanced_insights(p_store_id uuid, p_start timestamptz, p_end timestamptz)` bajo RLS (`has_store_role`), agrupando heatmap, top ciudades y tipos de dispositivo en un solo roundtrip JSON (<2 KB).
- **Verificación Técnica:**
  - 42/42 tests unitarios nativos pasando (`node --test`), incluyendo suite `advancedAnalytics.test.ts`.
  - 100% de los archivos en `src/` estrictamente ≤ 300 líneas (todos los componentes entre 94 y 277 líneas).
  - Verificación `npm run check` limpia (typecheck 0 errores, ESLint 0 advertencias, 42 tests, build de producción 17/17 páginas estáticas y dinámicas).

## [0.5.4] — Bento Cards de Pasarelas, Detección Dinámica de Métodos de Pago, Selector de Fechas Avanzado y Trust Score en Operaciones

### Añadido y Mejorado
- **Detección Dinámica y Granular de Pasarelas de Pago:**
  - Desacoplados métodos de pago wallet y fintech (`googlepay`, `applepay`, `klarna`, etc.) para evitar que queden agrupados erróneamente bajo Redsys cuando el slug técnico contiene el prefijo/sufijo bancario (caso verificado: `googlepayredirecredsys` ahora se resuelve correctamente como **Google Pay**).
  - En `mapSqlGateways`, se prioriza de forma dinámica `payment_method_title` sobre el identificador técnico en bruto, asegurando que cada tienda visualice sus métodos exactos sin requerir código harcodeado.
- **Vista Bento en Tarjetas para Analítica de Pasarelas (`GatewayCardGrid`):**
  - Creado `src/components/GatewayCardGrid.tsx` inspirado en la visualización solicitada: tarjetas bento con barra de progreso dual (verde % aprobados vs rojo % rechazados/fallidos), número total de intentos, y desglose de capital no cobrado/atrapado.
  - Añadido selector de vista con botones `[Tarjetas]` y `[Tabla]` en `src/components/GatewayAnalyticsSection.tsx`.
- **Selector de Periodo con Calendario y Rangos Personalizados (`PeriodFilterBar`):**
  - Mantenidos los accesos rápidos habituales (*Este mes*, *Mes ant.*, *30 días*, *Este año*, *Histórico*).
  - Añadido diálogo modal accesible ("Personalizar...") con accesos a ventanas adicionales (*7 días*, *90 días*, meses cerrados recientes) y selectores de fecha nativos (*Desde* y *Hasta*).
  - Soporte de tipo `PeriodKey` ampliado con `"custom"`, procesado con fechas ISO en `periods.ts`, `getStoreMetricsData.ts`, `src/app/page.tsx` y `src/app/operations/page.tsx`.
  - Reubicado el botón `Sync WooCommerce` a la vista de Ajustes (`/stores`), liberando espacio en la cabecera del panel.
- **Trust Score en la Tabla de Registro de Pedidos:**
  - En `src/components/OrdersTableSection.tsx` y `src/components/OrdersTableRow.tsx`, reemplazada la columna `FIRST → LAST` por `TRUST SCORE`.
  - Implementado helper `src/lib/fraud/orderTrust.ts` que cruza en tiempo real el pedido con los incidentes del radar antifraude (Alertas de Multi-Identidad, Ráfagas IP, Fricción o candidatos a Rescate Comercial), mostrando insignias semánticas:
    - Verde (100% Conforme / 90% Pendiente)
    - Ámbar (70% Rescate Comercial / 60% Fricción bancaria / 75% Fallido)
    - Rojo (15% Multi-Identidad crítica / 35% Ráfaga de bots)
  - Añadidas columnas `customer_dni` y `customer_ip` a `ORDER_LIST_COLUMNS`.
- **Tipo de Dispositivo y Metadatos JSONB en Pedidos:**
  - Migración SQL `20261118215619_add-order-custom-fields.sql`: añadida columna `custom_fields jsonb NOT NULL DEFAULT '{}'::jsonb` con índice GIN (`jsonb_path_ops`) en `public.orders`, permitiendo absorber campos personalizados y datos de plugins de checkout de cada tienda sin alterar el esquema relacional.
  - Actualizado el conector WooCommerce (`wordpress/endtropia-woo-connector.php`) para guardar `_et_device_type` en el metadato del pedido y exponerlo en el endpoint `/orders-feed` para sincronización histórica.
  - Actualizado `src/lib/ingest/ordersIngest.ts` y sus tipos (`OrderRecord`, `PersistedOrderRow`) con tests unitarios verificando la persistencia de `device_type` y `custom_fields`.
- **Limpieza de Marca en Navbar:**
  - Retirada la pastilla estática de versión `Endtropia Hub v3.0` de `src/components/AppShell.tsx`, dando acabado 100% profesional y limpio al navbar de marca blanca.
- **Verificación Técnica:**
  - 35/35 tests unitarios nativos pasando (`node --test`), incluyendo suite `orderTrust.test.ts`.
  - 100% de los archivos en `src/` estrictamente ≤ 300 líneas (el archivo mayor tiene 277 líneas).
  - Compilación de producción (`npm run build`) y linter sin fallos.

## [0.5.3] — Marca Blanca en Navbar, Limpieza Visual de Cabeceras y Gestión CRUD de Comisiones de Pasarela

### Añadido y Mejorado
- **Navbar Marca Blanca & Protagonismo de Tienda:**
  - El selector de tienda (`StoreSwitcher`) ahora es el héroe principal en la esquina superior izquierda del navbar (`AppShell`), mostrando isotipo de tienda, nombre, dominio y badge de rol RLS, eliminando el titular rígido "Endtropia Hub v3.0" que ahora pasa a ser un sutil identificador discreto.
  - Componente de navegación dinámica `NavTabs` con resaltado activo según la ruta actual (*Rendimiento*, *Operaciones*, *Ajustes*, *Super Admin*).
- **Limpieza de Cabeceras y Viewport Primario:**
  - Eliminado el encabezado redundante `RENDIMIENTO & FINANZAS / Movilines` en `src/app/page.tsx` y la cabecera en `src/app/operations/page.tsx`.
  - Eliminado el titular y párrafo redundante de Centinela en `FraudRadarSection` ("Centinela Antifraude & Rescate Comercial LIVE RADAR..."), situando las 4 tarjetas de métricas operativas directamente arriba.
  - Sección "Incidentes Auditados" convertida en desplegable interactivo (*Ver incidentes / Ocultar*), colapsada por defecto para dar acceso inmediato a la tabla de pedidos.
  - Reubicado el badge de diagnóstico en vivo `WebhookHealthBadge` a la pestaña **Ajustes** (`/stores`), colocándolo junto a la configuración técnica, prueba de conexión y claves de WooCommerce.
  - Eliminado el banner de rescate comercial de `src/app/page.tsx`, reservándolo exclusivamente para la consola operativa de `/operations`.
  - Con esta reorganización, el selector de periodo y los 4 KPIs superiores (`KpiSummaryCards`) entran en el primer viewport visual sin necesidad de hacer scroll.
- **Filtro de Periodos Compacto y Preservación de Rutas (`PeriodFilterBar`):**
  - Diseño más compacto, limpio y estilizado con controles tipo pastilla.
  - Soporte de `basePath` para mantener al usuario en su vista activa (`/operations` o `/`) al cambiar entre 7d, 30d, 90d, Este mes, Mes ant., Este año o Histórico.
- **Gestión CRUD de Comisiones de Pasarela Negociadas (`/stores`):**
  - Migración SQL `20261118193320_custom-gateway-commissions.sql`: añadida columna `custom_commissions jsonb NOT NULL DEFAULT '{}'::jsonb` en la tabla `public.stores`, con permisos `GRANT UPDATE` para roles `owner` y `admin`.
  - Ruta API segura `src/app/api/stores/[id]/commissions/route.ts` con validación Zod, verificación de origen y comprobación de rol.
  - Componentes modulares `StoreGatewayCommissionsCard` y `CommissionEditDialog` (ambos estrictamente ≤ 300 líneas) para listar, añadir, editar y restablecer comisiones bancarias/TPV (porcentaje variable % y tarifa fija por pedido en €).
  - Cálculo dinámico en `mapSqlGateways` y `getStoreMetricsData`, reemplazando los valores genéricos por defecto por las tasas exactas de cada comercio. Añadido enlace directo "Ajustar tasas" en `GatewayAnalyticsSection`.
- **Clarificación de P&L Multicanal (Gasto Mensual):**
  - Añadido bloque de ayuda cuando no hay gasto registrado (`totalSpendEur === 0`), aclarando que los costes se introducen a nivel mensual (año/mes) y que pulsar "+ Registrar gasto" desbloquea el cálculo automático de CPA First/Last, ROAS y MER.
- **Verificación Técnica:**
  - 100% de los archivos en `src/` cumplen el estándar modular (≤ 300 líneas por archivo, el mayor tiene 297 líneas).
  - 30/30 tests unitarios nativos pasando (`node --test`), 0 errores de TypeScript, 0 avisos de ESLint y build de producción de Next.js (17 rutas) sin fallos.

## [0.5.2] — Soporte Dual de Tema (Light & Dark Theme con shadcn/ui y next-themes)

### Añadido y Mejorado
- **Integración Nativa de Temas Claro y Oscuro:**
  - Instalado `next-themes` y creado componente `ThemeProvider` (`src/components/theme-provider.tsx`) con soporte para persistencia en `localStorage`, detección de preferencia del sistema y prevención de saltos de hidratación (`suppressHydrationWarning`).
  - Creado componente `ThemeToggle` (`src/components/ThemeToggle.tsx`) con menú desplegable accesible (Claro, Oscuro, Sistema) e iconos reactivos Sol/Luna en la cabecera global de `AppShell`.
- **Paleta de Tokens Semánticos (`src/app/globals.css`):**
  - `:root` (Light Mode): fondo limpio slate-50 (`#f8fafc`), tarjetas blancas puras (`#ffffff`), bordes de baja saturación (`#e2e8f0`), y textos en alto contraste (`#0f172a` y `#64748b`).
  - `.dark` (Dark Mode): preservado íntegro el diseño Obsidian Dark (`#0b0d12`) con tarjetas oscuras (`#10141d`), glows ambientales y bordes profundos (`#1e293b`).
- **Refactorización Integral a Tokens Semánticos:**
  - Actualizadas todas las primitivas UI de `src/components/ui/` (`Card`, `Badge`, `Button`, `Input`, `Dialog`, `DropdownMenu`, `Table`, `Tabs`, `Select`, `Separator`, `Tooltip`) para usar tokens universales (`bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`, etc.).
  - Adaptadas todas las secciones principales (`KpiSummaryCards`, `PlatformAttributionTable`, `GatewayAnalyticsSection`, `MultichannelPnLSection`, `FraudRadarSection`, `OrdersTableSection`, `OrdersTableRow`, `PeriodFilterBar`, `WebhookHealthBadge`, `StoreSwitcher`, `NewStoreDialog`, `ExpenseDialog`, `StoreIntegrationCard`, `StoreMembersSection`, `SuperAdminConsole`, `AdminDirectorySection`, páginas de login, signup e invitación) asegurando legibilidad óptima y contrastes nítidos en ambos temas.
- **Verificación Técnica:**
  - Cero archivos en `src/` superan el límite de 300 líneas (archivo mayor: 289 líneas).
  - Verificación `npm run check` completada con éxito (0 avisos de linter, 0 errores de TypeScript, 29/29 tests unitarios pasando y compilación de producción de Next.js sin errores).

## [0.5.1] — Separación de Espacios (Rendimiento vs Operaciones) y Diagnóstico de Webhooks en Vivo

### Añadido y Mejorado
- **División en 2 Espacios de Trabajo Cohesivos (Rendimiento vs Operaciones):**
  - **`/` (Rendimiento):** Diseñado para Dirección, Finanzas y Crecimiento. Agrupa en un solo flujo ejecutivo:
    1. KPIs superiores (Facturación cobrada, Total pedidos, Cierre real, AOV, Fallidos, Rescate potencial).
    2. Rendimiento de Pasarelas y Financiación inmediatamente debajo de los KPIs (aprobación %, capital no cobrado, comisiones) permitiendo diagnosticar al instante caídas en el cierre.
    3. Atribución por Plataforma (First-Touch vs Last-Touch).
    4. P&L Multicanal (CPA, ROAS, MER).
    5. Banner puente contextual hacia Operaciones con métricas de capital en rescate y alertas antifraude.
  - **`/operations` (Operaciones):** Diseñado para el equipo de Riesgos, Soporte y Ventas. Consola de acción en tiempo real:
    1. Centinela Radar Antifraude (ataques multi-identidad por IP/teléfono, ráfagas bot y discrepancias DNI).
    2. Rescate Comercial directo (clientes con rechazo bancario o financiación denegada listos para contacto).
    3. Tabla de Pedidos interactiva vinculada al Radar: al hacer clic en cualquier tarjeta del radar, filtra la tabla en el acto mostrando teléfono, dirección, notas forenses y botón de WhatsApp en 1 clic.
- **Badge de Diagnóstico de Webhooks en Vivo (`WebhookHealthBadge`):**
  - Indicador visual tipo pulso en el navbar de `AppShell` que muestra el estado en tiempo real del flujo de pedidos de WooCommerce:
    - `Webhooks en vivo` con pulso esmeralda si hubo pedidos recientes (<60 min).
    - Tiempo transcurrido ("hace X min / X horas") del último pedido recibido.
    - Detección de latencia o inactividad con sugerencia de comprobación.
- **WooCommerce Connector Hardening (`endtropia-woo-connector.php`):**
  - Añadido registro de errores nativo de WooCommerce (`wc_get_logger`) en el envío de webhooks asíncronos (`blocking => false`), facilitando la depuración directa desde *WooCommerce > Estado > Registros* en caso de fallos de red o configuración.
- **Navegación Fluida:**
  - `StoreSwitcher` preserva el contexto de la ruta actual (`/operations` o `/`) al alternar entre tiendas.
- **Verificación Técnica:**
  - 100% de los archivos de `src/` cumplen la regla de modularidad (estrictamente `<= 300` líneas).
  - Verificación `npm run check` superada con `0` warnings de linter, `0` errores de tipos, `29/29` tests nativos pasando y build de producción de Next.js generado con éxito.

## [0.5.0] — Elevación de UI/UX (shadcn/ui + High-End Visual Design)

### Añadido y Mejorado
- **Integración de `shadcn/ui` sobre Tailwind CSS 3.4.17:**
  - Configurado `components.json` con soporte RSC, alias `@/components/ui`, y tokens HSL adaptados a Obsidian Dark (`#0b0d12`).
  - Instaladas dependencias compatibles con React 19: `clsx`, `tailwind-merge`, `class-variance-authority`, `tailwindcss-animate` y primitivas Radix UI (`@radix-ui/react-slot`, `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-tabs`, `@radix-ui/react-tooltip`, `@radix-ui/react-select`, `@radix-ui/react-separator`).
  - Colección de primitivas base en `src/components/ui/`: `Button` (variantes `default`, `outline`, `secondary`, `destructive`, `emerald`, `ghost`), `Card` (arquitectura Double-Bezel), `Badge` (`default`, `secondary`, `destructive`, `success`, `warning`, `info`), `Input`, `Dialog`, `DropdownMenu`, `Tabs`, `Table`, `Tooltip`, `Select`, `Separator`.
- **Arquitectura Double-Bezel y Micro-Aesthetics:**
  - `KpiSummaryCards`: implementado contenedor shell con hairline `border-slate-800/80` y glow ambiental difuso (esmeralda, índigo, sky, ámbar), combinado con core interior en alto contraste y tipografía mono tabular (`tabular-nums`).
  - `AppShell`: navegación flotante tipo isla con backdrop blur (`#0b0d12/85`), badge de estado en vivo y selector de tienda contextual.
  - `StoreSwitcher`: reemplazado el `<select>` nativo por un `DropdownMenu` interactivo de Radix con badges de rol (`owner` en verde, `admin` en azul, `member` en gris) y check de tienda activa.
  - `PeriodFilterBar`: segmented control estilo pill con indicador activo destacado y feedback con badges.
  - `PlatformAttributionTable` & `GatewayAnalyticsSection`: contenedores dobles con cabeceras `sticky` con blur, badges semánticos de aprobación/pendiente/fallido y métricas mono alineadas.
  - `FraudRadarSection`: rediseño SOC/Ciberseguridad con badges de alerta parpadeante, filtros interactivos en 1 clic y botón de rescate comercial directo.
  - `OrdersTableSection`: modularizado extrayendo `OrdersTableRow` para mantener `<= 260` líneas, con buscador con focus ring y badges de estado unificados.
  - `StoreIntegrationCard`: añadido `autoComplete="new-password"` en el campo de `woo_feed_secret` para neutralizar el autocompletado involuntario de contraseñas del navegador.
  - Formularios de autenticación (`/login`, `/signup`, `/invite/[token]`): rediseñados con efecto Double-Bezel y auras de luz ambiente.
- **Calidad de Código y Verificación:**
  - Cumplimiento de regla de modularidad: 100% de los archivos en `src/` se mantienen estrictamente `<= 300` líneas (máximo 289 líneas).
  - Verificación `npm run check` completada con éxito (typecheck, lint, 29/29 tests pasando y compilación de producción de Next.js sin errores).

## [0.4.1] — Endurecimiento de Seguridad (Remediación Auditoría Run 1: SEC-02 a SEC-13)

### Seguridad y Correcciones
- **Migración SQL `migrations/20261118163539_security-hardening.sql`:**
  - Revocado `UPDATE (active)` en `public.stores` para `authenticated` (SEC-05).
  - Trigger atómico `prevent_last_owner_removal` en `public.store_members` + RPC atómico `claim_store_invitation` (SEC-06).
  - RPC parametrizado bajo RLS `find_order_forensic_candidates` sustituyendo `.or(...ilike...)` con fail-closed en `/api/orders/[id]/forensics` (SEC-08).
  - `upsert_orders_batch` endurecido contra regresión de estado en webhooks asíncronos, preservación de `revenue` si se omite en `conversion_update` y protección de atribución real frente a `'Directo'` en `backfill` (SEC-13).
- **Control de acceso y onboarding (SEC-02, SEC-04, SEC-09):**
  - `POST /api/stores` restringido a Super Admin cuando `ALLOW_PUBLIC_SIGNUP=false`.
  - `POST /api/stores/[id]/members` limitado a invitaciones por enlace seguro (eliminado pre-registro directo no-admin y oráculo de enumeración); `GET` restringido a fila propia para `viewer`.
  - `POST /api/invitations/accept` exige sesión del usuario si el email ya existe, reclama atómicamente el token y nunca degrada un rol superior existente.
  - `GET /plugin-download`, `GET/PATCH /integration` y `POST /test-connection` restringidos estrictamente a `owner`, sin mutaciones BD en `GET` y rotación automática de `woo_feed_secret` si cambia `woo_base_url`.
- **Anti-SSRF, CSRF, Redirecciones y Plantilla PHP (SEC-03, SEC-10, SEC-11, SEC-12):**
  - `src/lib/stores/urlSafety.ts`: resolución DNS (`dns.lookup`) + bloqueo de IPv4-mapped IPv6, `0/8`, `100.64/10`, `::`, hostnames Docker sin punto y `redirect: "error"` en `fetch()`.
  - `src/lib/auth/requestGuards.ts`: validación `Origin` / `Sec-Fetch-Site` / `Content-Type: application/json` en mutaciones API.
  - `src/lib/auth/redirects.ts`: bloqueo de caracteres de control (`%09`) + validación `new URL`.
  - `src/lib/stores/pluginGenerator.ts`: replacer callback `() => ...` eliminando expansión de patrones `$` (`$&`, `` $` ``, `$$`).
- **Motor Antifraude, Telegram, Ingesta y Despliegue (SEC-07, SEC-13 + Hardening):**
  - Corregido `fraudRadar.ts` (comparación DNI por pedido en vez de `dnis[0], dnis[0]`), deduplicación de palabras y validación de direcciones/teléfonos antes de `Trust 100%` en `fraudAuditor.ts`.
  - `telegramRescue.ts` migrado a `parse_mode: "HTML"` escapado + botón `inline_keyboard` + timeout 5s.
  - `/api/ingest/orders` devuelve `401` uniforme (sin enumeración de slugs), límite 512 KB, comparación SHA-256 en tiempo constante y límites `.max()` en Zod.
  - Cabeceras HTTP de seguridad en `next.config.mjs`, `httpOnly: true` en ambas cookies de sesión, `@insforge/sdk` fijado en `1.5.2`, `/app/wordpress` solo lectura en `Dockerfile` y `Cache-Control: no-store, private` en `/orders-feed` de WordPress.

## [0.4.0] — Fase 3: Onboarding Multitienda Rápido (< 2 Minutos)

### Añadido
- Migración SQL `migrations/20261118143750_onboarding-rpcs.sql` con 3 RPCs restringidos a `project_admin`:
  - `public.create_store_with_owner`: alta atómica en 1 transacción de `stores` + `store_members ('owner')` + `store_integrations`.
  - `public.get_store_members_with_email`: listado seguro de miembros con email desde `auth.users`.
  - `public.resolve_user_id_by_email`: resolución de UUID por correo para asignar roles desde UI.
- Módulos puros de onboarding y seguridad (`src/lib/stores/pluginGenerator.ts`, `urlSafety.ts`, `storeAuth.ts`) con 4 tests nativos `node --test` (`src/lib/stores/pluginGenerator.test.ts`), protección anti-SSRF (bloqueo de hosts locales/privados) y escape PHP para inyección segura de constantes.
- Endpoints de onboarding y gestión de equipo:
  - `POST /api/stores`: alta atómica de nueva tienda con generación criptográfica de `webhook_secret` y `woo_feed_secret`.
  - `GET/PATCH /api/stores/[id]/integration`: lectura enmascarada, actualización de URL/secretos/Telegram y rotación de `webhook_secret` (`owner`/`admin`).
  - `GET /api/stores/[id]/plugin-download`: descarga directa del plugin PHP preconfigurado por tienda (`Cache-Control: no-store`).
  - `POST /api/stores/[id]/test-connection`: ping en vivo contra `/wp-json/endtropia/v1/orders-feed?limit=1` con latencia y total de pedidos.
  - `GET/POST/PATCH/DELETE /api/stores/[id]/members`: gestión de roles `owner`/`admin`/`viewer` con protección del último `owner`.
- Interfaz `/stores` (`src/app/stores/page.tsx`) y componentes `NewStoreDialog` (`<dialog>` nativo), `StoreIntegrationCard`, `StoreMembersSection`, más navegación `KPIs` / `Tiendas` en `AppShell` y preservación de ruta en `StoreSwitcher`.
- Empaquetado Docker/Portainer listo para producción (`Dockerfile` multi-stage standalone copiando `wordpress/`, `.dockerignore` y `docker-compose.yml` mapeado a `${APP_PORT:-39080}:3000`).

### Añadido (Fase 3B — Super Admin, Invitaciones y Registro Controlado)
- Migración SQL `migrations/20261118153624_super-admin-and-invitations.sql`: `public.platform_admins`, `public.store_invitations` (tokens hasheados SHA-256, caducidad 7 días, `store_id` inmutable) y RPCs `verify_user_email_by_id`, `admin_list_stores` y `admin_list_users`.
- Panel **Super Admin** (`/admin`, `SuperAdminConsole` + `AdminDirectorySection` + `/api/admin/overview` + `/api/admin/provision`) visible solo a `platform_admins`: permite crear tienda + usuario verificado + asignación de rol en 1 clic y buscar entre miles de tiendas y usuarios sin tocar SQL ni InsForge.
- Alta directa con contraseña o **enlace de invitación** (`/invite/[token]` + `/api/invitations/accept`) directamente desde `/stores → Usuarios y Roles` y desde `/admin`.
- Auto-registro `/signup` (`POST /api/auth/signup`) desactivado por defecto y activable por variable de entorno `ALLOW_PUBLIC_SIGNUP=true` (cubierto por 4 tests nativos en `src/lib/auth/invitations.test.ts`).
- Detección dinámica `Secure` de cookies de sesión (`src/lib/auth/cookieSecurity.ts`): marca `Secure` automáticamente detrás de proxies HTTPS (Cloudflare Tunnel) y permite iniciar/mantener sesión también en acceso LAN HTTP directo (`http://192.168.1.40:39080`).
- Conector WordPress (`wordpress/endtropia-woo-connector.php`): etiquetado first-party de tráfico pagado por click-ID y UTM (`Google Ads` vía `gclid`/`gbraid`/`wbraid`, `Meta Ads` vía `fbclid`, `TikTok Ads` vía `ttclid`, `Microsoft Ads` vía `msclkid`, sin ninguna API externa).
- Analítica de Pasarelas de Pago (`GatewayAnalyticsSection.tsx`, `orderMetrics.ts`, `sqlBundleMappers.ts`): añadido el desglose completo por método de pago de **Aceptados % (n)**, **Pendientes % (n)** y **Cancel./Fallidos % (n)**.

## [0.3.0] — Fase 2: Centinela Antifraude y Rescate Comercial

### Añadido
- Motor puro de resolución de identidad (`src/lib/fraud/identityMatching.ts`) con normalización (teléfono 9 dígitos, DNI, email, nombre NFD), filtro anti-falsos positivos (`areNamesSubstantiallyDifferent`) y 5 señales deterministas de clustering.
- Radar global antifraude (`src/lib/fraud/fraudRadar.ts`) con las 4 reglas calibradas incluyendo la mejora aprobada de **multi-identidad por teléfono e IP pública**.
- Auditoría forense de 7 vectores y Trust Score (`src/lib/fraud/fraudAuditor.ts`) incluyendo la mejora aprobada de **penalización por ráfagas rápidas `< 60s` en `>= 3` intentos** (`MEDIUM`, score `55`), cubierta por 5 tests nativos en `src/lib/fraud/fraudAuditor.test.ts`.
- Endpoints seguros bajo RLS: `GET /api/orders/[id]/forensics` (búsqueda histórica indexada por IP/email/teléfono/DNI en todo el historial de la tienda), `PATCH /api/orders/[id]/crm` (restringido por RLS y column-grants a `owner`/`admin`) y filtro `order_ids` en `GET /api/orders`.
- Alerta opcional no bloqueante por tienda en Telegram (`src/lib/notifications/telegramRescue.ts`) activable con `telegram_chat_id` en `store_integrations` + `TELEGRAM_BOT_TOKEN`.
- Interfaz modular Centinela Antifraude & Rescate Comercial: `FraudRadarSection`, `FraudAndOrdersWorkspace`, `OrderForensicDialog` (`<dialog>` nativo + `tablist` accesible con teclado), `OrderCommercialTab` (WhatsApp 1 clic, llamada, estado CRM y bitácora) y `OrderSecurityTab` (matriz 7 vectores + historial vinculado).

## [0.2.0] — Fase 1: Métricas KPI WooCommerce, Plataformas, Pasarelas y CPA/Marketplaces

### Añadido
- Alta en InsForge de las 2 tiendas iniciales (**Movilines** y **Zomvy**) con registros `store_integrations` protegidos en servidor.
- Migración de escalabilidad `migrations/20261118141322_scalability-rpcs.sql` pensada para miles de tiendas:
  - `public.upsert_orders_batch(store_id, orders jsonb)`: ingesta atómica en 1 sola operación SQL (`ON CONFLICT DO UPDATE` preservando atribución y `lead_status` en `conversion_update`, sin race conditions).
  - `public.get_store_kpi_bundle(store_id, start, end)` (`SECURITY INVOKER` bajo RLS): agregaciones KPI, atribución First/Last-Touch y pasarelas calculadas en Postgres (~2 KB por consulta, sin límite de filas).
- Endpoint paginado en servidor `GET /api/orders` (25 pedidos/página, filtros SQL por periodo, estado, plataforma y búsqueda).
- Ingesta multitienda `POST /api/ingest/orders` (Zod con coerción `z.coerce.number()` para `revenue`/`order_id`, autenticación `x-webhook-secret` en tiempo constante y resolución por `client_slug`).
- Sincronizador/backfill paginado `POST /api/stores/[id]/sync-orders` (≤250/página, restringido a `owner`/`admin`).
- CRUD autenticado por RLS `/api/expenses` (`GET`/`POST`/`DELETE`) para gastos mensuales por marketplace/canal.
- Plantilla WordPress limpia [wordpress/endtropia-woo-connector.php](wordpress/endtropia-woo-connector.php) (cero Google Ads, cero secretos hardcodeados, protección bots/caché y TTL 48h).
- Motor puro de métricas y diccionario global de comisiones (`src/lib/metrics/commissions.ts`, `periods.ts`, `orderMetrics.ts`) + `src/lib/ingest/ordersIngest.ts`, con 10 tests nativos `node --test`.
- Dashboard completo de Fase 1: filtro de periodos + sync, tarjetas KPI ejecutivas, tabla First-Touch vs Last-Touch y ventas asistidas, analítica de pasarelas, P&L multicanal (MER, CPA First/Last, ROAS) con modal `<dialog>` nativo de gastos y tabla filtrable/paginada de pedidos.

## [0.1.0] — Fase 0: Reinicio Limpio, InsForge Multi-Tenant, RLS y Gobernanza

### Eliminado
- Purga total del legado de Google Ads (API, GAQL, campañas, keywords, PMax, scripts Python, workflows antiguos) y del esquema/cliente de Supabase.
- Eliminación de todas las credenciales hardcodeadas del repositorio anterior.

### Añadido
- Vinculación de proyecto InsForge (`Endtropia-Hub`) mediante `@insforge/cli` y configuración del servidor MCP de InsForge para Antigravity.
- Migración SQL inicial `migrations/20261118130920_multitenant-core.sql` con tablas `stores`, `store_members`, `store_integrations`, `orders` (incluyendo `customer_city`) y `channel_expenses`.
- Aislamiento estricto multi-tenant con RLS real (`public.has_store_role` `SECURITY DEFINER`), revocación de permisos amplios por defecto, grants por columna en `orders` y `stores`, y triggers `prevent_store_id_change`.
- Aplicación base Next.js 15 App Router en la raíz (`src/`) con TypeScript estricto, Tailwind CSS 3.4, Zod y `@insforge/sdk/ssr`.
- Autenticación SSR por usuario/contraseña (`/login`, Server Actions con cookies `httpOnly`, `/api/auth/refresh`, `src/middleware.ts`) y shell multitienda con `StoreSwitcher` filtrado por RLS.
- Gate automatizado `npm run check` (`typecheck` + `lint` + `node --test` + `build`).
- Documentación de gobernanza y memoria viva: `AGENTS.md`, `MEMORY.md`, `DESARROLLO_POR_FASES.md` y grafo inicial en `graphify-out/GRAPH_REPORT.md`.
