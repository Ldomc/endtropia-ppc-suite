# 🚀 Guía de Despliegue y Protocolo de Alta de Nuevas Tiendas (Endtropia PPC Suite)

Esta guía documenta el funcionamiento técnico, el proceso de despliegue en producción y el protocolo operativo paso a paso para dar de alta nuevos clientes y tiendas en el ecosistema **Endtropia PPC Suite**.

---

## 🏗️ 1. Arquitectura del Ecosistema Multi-Inquilino

El sistema está diseñado para que la agencia Endtropia pueda gestionar decenas de tiendas y cuentas de Google Ads desde un único cerebro central sin duplicar infraestructura:

```mermaid
flowchart TD
    subgraph Tiendas_Clientes["Tiendas Clientes (WooCommerce)"]
        W1["Cliente A (Movilines)"]
        W2["Cliente B (Nueva Tienda)"]
        S1["endtropia-pixel-manager.php"]
        S2["endtropia-traffic-tracker.php"]
        S3["endtropia-catalog-feed.php"]
    end

    subgraph Google_Ads["Google Ads Infrastructure"]
        MCC["Endtropia MCC (1460335029)"]
        SubA["Subcuenta A (4884058808)"]
        SubB["Subcuenta B (10 dígitos)"]
        MCC --> SubA
        MCC --> SubB
    end

    subgraph Cerebro_Central["Endtropia Core"]
        N8N["n8n Orchestrator (test.drxo.es)"]
        SUPA[("Supabase DB (PostgreSQL)")]
        DASH["Dashboard Next.js 14 (Vercel)"]
        TELEGRAM["Telegram Bot (@Gads_tracker_bot)"]
    end

    W1 & W2 -.->|Webhook Asíncrono Pedidos| N8N
    N8N -->|Auditoría Diaria GAQL v26| MCC
    N8N <-->|Sincronización Snapshot| SUPA
    SUPA <-->|Lectura & Mutación| DASH
    N8N -->|Reporte con Botón 1-Clic| TELEGRAM
    TELEGRAM -->|Aprobar Negativas| N8N
    DASH -->|Negativizar / Pausar| N8N
```

---

## 🚢 2. Despliegue del Dashboard (Next.js 14 App Router)

El panel de control multi-tienda reside en la carpeta `/dashboard`.

### Opción A: Despliegue en Vercel (Recomendado)
1. **Subir repositorio a GitHub/GitLab**.
2. **Importar proyecto en Vercel**:
   - Selecciona el repositorio.
   - En **Root Directory**, selecciona la carpeta `dashboard`.
   - Vercel detectará automáticamente **Next.js**.
3. **Configurar Variables de Entorno en Vercel** (*Settings > Environment Variables*):
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key_publica
   SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key_privada
   ```
4. **Hacer clic en Deploy**. El panel estará disponible en una URL HTTPS con CDN global (ej. `https://ppc.endtropia.com`).

### Opción B: Despliegue en VPS / Servidor Node.js
```bash
cd dashboard
npm install
npm run build
# Ejecutar con PM2 para alta disponibilidad
pm2 start npm --name "endtropia-dashboard" -- run start -- -p 3000
```

### Opción C: Despliegue en Portainer + Cloudflare Tunnel (Stack Independiente)

Esta opción es ideal para alojar el Dashboard en tu propia infraestructura o VPS manteniendo **aislamiento total** respecto a otros stacks (como tu stack de n8n) y **cero puertos expuestos** a internet público gracias a Cloudflare Tunnel:

#### 1. Crear el Stack en Portainer:
1. En tu panel de Portainer, ve a **Stacks** > **Add stack**.
2. Dale un nombre, por ejemplo: `endtropia-dashboard`.
3. Selecciona el método de despliegue:
   - **Opción Repositorio Git:** Conecta tu repo y define `Compose path: docker-compose.yml`.
   - **Opción Web Editor:** Pega el contenido de `docker-compose.yml`:
     ```yaml
     version: '3.8'

     services:
       endtropia-dashboard:
         build:
           context: ./dashboard
           dockerfile: Dockerfile
           args:
             NEXT_PUBLIC_SUPABASE_URL: ${NEXT_PUBLIC_SUPABASE_URL}
             NEXT_PUBLIC_SUPABASE_ANON_KEY: ${NEXT_PUBLIC_SUPABASE_ANON_KEY}
         image: endtropia-dashboard:latest
         container_name: endtropia-dashboard
         restart: unless-stopped
         ports:
           - "39080:3000"
         environment:
           - NODE_ENV=production
           - PORT=3000
           - HOSTNAME=0.0.0.0
           - NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
           - NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY}
           - SUPABASE_SERVICE_ROLE_KEY=${SUPABASE_SERVICE_ROLE_KEY}
           - N8N_WEBHOOK_URL=${N8N_WEBHOOK_URL}
           - TELEGRAM_BOT_TOKEN=${TELEGRAM_BOT_TOKEN}
           - TELEGRAM_CHAT_ID=${TELEGRAM_CHAT_ID}
         networks:
           - endtropia-net

     networks:
       endtropia-net:
         driver: bridge
     ```
4. En la sección inferior **Environment variables**, añade:
   - `NEXT_PUBLIC_SUPABASE_URL`: `https://tu-proyecto.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: `tu_anon_key`
   - `SUPABASE_SERVICE_ROLE_KEY`: `tu_service_role_key`
   - `N8N_WEBHOOK_URL`: `https://tu-n8n.dominio.com/webhook/universal-gads-mutator`
5. Haz clic en **Deploy the stack**. Next.js compilará en modo `standalone` (~140MB) y levantará en el puerto local 3000.

#### 2. Configurar el Subdominio en Cloudflare Tunnel:
1. Accede a tu panel de **Cloudflare Zero Trust** > **Networks** > **Tunnels**.
2. Selecciona tu túnel activo y ve a la pestaña **Public Hostnames** > **Add a public hostname**.
3. Configura la ruta de entrada:
   - **Subdomain:** `ppc` (o `ads` o `dashboard`).
   - **Domain:** `tudominio.com` (ej: `ppc.tudominio.com`).
   - **Type:** `HTTP`.
   - **URL:** `localhost:39080` (o `127.0.0.1:39080`).
4. Guarda los cambios. En 3 segundos tendrás acceso HTTPS global con TLS gestionado por Cloudflare, protección WAF y **cero puertos abiertos en tu router/firewall**.

---

## 📋 3. Protocolo de Alta de Nuevas Tiendas (Onboarding Paso a Paso)

Sigue rigurosamente estos 5 pasos para integrar un nuevo cliente en menos de 15 minutos sin tocar código de backend:

### PASO 1: Vinculación en Google Ads MCC de Endtropia
No es necesario solicitar accesos ni crear nuevas credenciales de API para cada cliente. La cuenta de administrador (MCC) de Endtropia gestiona todas las subcuentas con una sola credencial OAuth en n8n.

1. **Acción de Endtropia**:
   - Entra en tu cuenta de administrador de Google Ads: **Endtropia MCC (`1460335029`)**.
   - Menú lateral izquierdo: **Cuentas** > **Rendimiento**.
   - Haz clic en el botón azul **"+"** y elige **"Vincular cuenta existente"**.
   - Introduce el ID de 10 dígitos del cliente (formato: `123-456-7890`).
   - Selecciona nivel de acceso: **Administrador**.
   - Haz clic en **Enviar solicitud de vinculación**.

2. **Acción que debe realizar el Cliente** (instrucciones para enviar al cliente):
   > *"Hola [Nombre]. Te acabamos de enviar una solicitud de vinculación desde nuestra cuenta administradora de Google Ads (**Endtropia**, ID: 1460-335-029).  
   > Para aceptarla:  
   > 1. Entra a tu cuenta de Google Ads ([ads.google.com](https://ads.google.com)).  
   > 2. Haz clic en **Herramientas y Configuración** (icono de llave inglesa) en el menú superior o lateral.  
   > 3. En la sección 'Configuración', pulsa en **Acceso y Seguridad**.  
   > 4. Haz clic en la pestaña superior **Administradores**.  
   > 5. Verás la solicitud pendiente de **Endtropia**. Pulsa en **Aceptar** y confirma los accesos.*"

---

### PASO 2: Recopilación de Datos Clave del Cliente
Solicita o define la siguiente ficha técnica del cliente:

| Campo | Ejemplo | Descripción |
| :--- | :--- | :--- |
| **Nombre Comercial** | `Calzados Gómez` | Nombre para reportes e interfaz |
| **Slug Identificador** | `calzados-gomez` | Minúsculas, sin espacios (conecta el snippet con Supabase) |
| **Google Ads Customer ID** | `9876543210` | 10 dígitos numéricos sin guiones |
| **CPA Objetivo (€)** | `15.00` | Coste Máximo por Conversión admisible |
| **ROAS Objetivo** | `4.0` | Retorno mínimo de la inversión publicitaria |
| **Dominio Web** | `https://calzadosgomez.es` | URL base de la tienda WooCommerce |
| **Telegram Chat ID** | `6018496106` | ID personal o de grupo de la agencia para recibir reportes |

---

### PASO 3: Registro de la Tienda en la Base de Datos

#### Método A (Recomendado - Desde el Dashboard):
1. Abre el Dashboard de Endtropia.
2. Haz clic en la pestaña **"Gestión Multi-Tienda"**.
3. Rellena el formulario con los datos recopilados en el Paso 2.
4. Haz clic en **"Dar de Alta Tienda en Supabase"**.

#### Método B (Directo vía SQL en Supabase):
```sql
INSERT INTO clients (
  name, 
  slug, 
  google_customer_id, 
  login_customer_id, 
  cpa_target, 
  roas_target, 
  telegram_chat_id, 
  active
) VALUES (
  'Calzados Gómez', 
  'calzados-gomez', 
  '9876543210', 
  '1460335029', 
  15.00, 
  4.00, 
  '6018496106', 
  true
);
```

---

### PASO 4: Instalación de Snippets Endtropia en el WooCommerce

En la web del cliente, instala los 3 snippets oficiales a través del plugin **Code Snippets**, **WPCode** o en `wp-content/mu-plugins/`:

#### 1. Snippet 1: `Endtropia Pixel & Consent Manager 2.5.php` (Medición y Consentimiento)
- **Función**: Consent Mode v2 nativo sin plugins de terceros (respetando GDPR/AEPD en `localStorage`), Google Ads Enhanced Conversions con hashing SHA-256 y prefijo internacional `+34`, Meta CAPI y GA4.
- **Configuración rápida**: Abre el archivo y edita las líneas 18 a 30 con los identificadores del cliente:
  ```php
  function et_px_cfg() {
      return array(
          'ga4'        => 'G-XXXXXXXXXX',          // ID de Google Analytics 4 del cliente
          'ads_id'     => 'AW-XXXXXXXXX',          // ID de Google Ads del cliente
          'ads_label'  => 'XXXXXXXXXXXXXXXXXXX',   // Etiqueta de conversión de compra
          'merchant'   => 'XXXXXXXXX',             // ID de Merchant Center (opcional)
          'meta_pixel' => 'XXXXXXXXXXXXXXX',       // ID de Píxel de Meta (opcional)
          'country'    => 'ES',
          'language'   => 'es',
          'skip_roles' => array( 'administrator' ), // Excluir administradores
      );
  }
  ```

#### 2. Snippet 2: `Endtropia Traffic & Attribution Tracker.php` (Atribución First-Party)
- **Función**: Captura Click IDs (`gclid`, `gbraid`, `wbraid`, `fbclid`), UTMs y motores IA (`chatgpt.com`, `perplexity.ai`, `claude.ai`, etc.). Asocia el origen al pedido en WooCommerce y emite un webhook asíncrono no bloqueante a n8n.
- **Configuración rápida**: Ajusta el slug de la tienda configurado en el Paso 2:
  * **Opción A (Recomendada - Cero Fricción para el Cliente):** Edita la línea 34 en el editor de Code Snippets:
    ```php
    define( 'ET_CLIENT_SLUG', 'calzados-gomez' ); // <-- Slug del cliente en Supabase
    ```
  * **Opción B (Para Desarrolladores / DevOps):** Defínelo en `wp-config.php`:
    ```php
    define( 'ET_CLIENT_SLUG', 'calzados-gomez' );
    ```

#### 3. Snippet 3: `Endtropia Fast Catalog & Sales Feed Endpoint.php` (Catálogo, Stock en Vivo y Feed de Ventas)
- **Función**: Expone endpoints REST de alto rendimiento protegidos:
  - `/wp-json/endtropia/v1/catalog-feed`: Consulta de catálogo y stock en tiempo real antes de negativizar palabras clave.
  - `/wp-json/endtropia/v1/orders-feed`: Feed de pedidos y ventas para **carga histórica inicial (backfill)** y **reconciliación nocturna de seguridad** (detectar cancelaciones, reembolsos o pedidos no recibidos por microcortes de red).
- **Configuración rápida**: Asigna la clave secreta compartida con n8n:
  * **Opción A (Recomendada - Cero Fricción para el Cliente):** Edita la línea 39 en el editor de Code Snippets:
    ```php
    define( 'ENDTROPIA_FEED_SECRET', 'clave-secreta-de-esta-tienda' );
    ```
  * **Opción B (Para Desarrolladores / DevOps):** Defínelo en `wp-config.php`:
    ```php
    define( 'ENDTROPIA_FEED_SECRET', 'clave-secreta-de-esta-tienda' );
    ```

> [!NOTE]
> **Aislamiento Multi-Tenant por Base de Datos:**
> No es necesario crear ni modificar ninguna variable de entorno en el servidor o en Vercel para añadir tiendas. Al recibir los pedidos en n8n con el `client_slug`, el sistema resuelve dinámicamente el `client_id` (UUID) en Supabase, aislando los datos de cada tienda de forma 100% autónoma.

---

### PASO 5: Activación Automática

¡Listo! No necesitas reiniciar servicios ni modificar workflows en n8n:
- El nodo **"Obtener Clientes Supabase"** consulta dinámicamente `SELECT * FROM clients WHERE active = true`.
- En la siguiente ejecución programada (diaria a las 08:00 AM) o al hacer clic en "Ejecutar Workflow", n8n iterará automáticamente sobre la nueva tienda, auditará sus campañas, extraerá sus términos de búsqueda y enviará el reporte correspondiente al chat de Telegram asignado.

---

## 🎛️ 4. Uso del Selector Multi-Tienda en el Dashboard

En la esquina superior derecha del Dashboard:
1. **Desplegable de Tiendas**: Permite conmutar instantáneamente entre todas las tiendas dadas de alta en Supabase.
2. **KPIs en Vivo**: Al seleccionar una tienda, los indicadores de Gasto, Conversiones Reales de WooCommerce, CPA Medio y Fugas se recalculan para la tienda activa.
3. **Bandeja de Recomendaciones de IA**: Muestra únicamente los términos candidatos de esa tienda, con su diagnóstico de stock en vivo (`En Stock` vs `0 productos`).
4. **Tabla de Atribución en Vivo**: Lista los pedidos recibidos por el Snippet 2 para ese cliente concreto, desglosando el primer contacto (`Google Ads`, `ChatGPT`, `Perplexity`, `Orgánico`) y el ID de clic.

---

## 🛠️ 5. Guía de Resolución de Incidencias (Troubleshooting)

### Error: `USER_PERMISSION_DENIED` en Google Ads API
- **Causa**: El cliente aún no ha aceptado la invitación de vinculación en su cuenta de Google Ads, o el ID de cliente de 10 dígitos introducido en Supabase es incorrecto.
- **Solución**: Verificar en Google Ads MCC (`1460335029`) > *Cuentas* que la subcuenta aparece vinculada y activa. Confirmar que el campo `login_customer_id` en Supabase es `1460335029`.

### Error: Pedidos aparecen como "Orgánico / Directo" en Atribución
- **Causa**: El comprador navegó en modo incógnito estricto, o realizó la compra directamente sin hacer clic en un anuncio o enlace con parámetros.
- **Solución**: En campañas de Google Ads, verificar que el **Auto-etiquetado (Auto-tagging / GCLID)** esté activado en *Configuración de la cuenta > Etiquetado automático*.

### Error: `Node 'Ads Search Terms (Fugas)' hasn't been executed` en n8n
- **Causa**: Ramas paralelas sin sincronización.
- **Solución**: Asegurarse de que el flujo sigue una cadena secuencial estricta: `Obtener Clientes` ➔ `Ads Campañas` ➔ `Ads Search Terms` ➔ `Consolidar Datos`.

---

## 🏛️ 6. Arquitectura de la Aplicación SaaS Multi-Tenant & Onboarding Autónomo (Visión de Producto y Especificación Técnica)

Esta sección define las directrices maestras para la evolución de la suite desde una herramienta interna de agencia hacia una **plataforma SaaS B2B multicliente autoservicio (Self-Serve Multi-Tenant SaaS)**.

```mermaid
flowchart TD
    subgraph UI_Tenant["Experiencia del Cliente (App SaaS)"]
        WIZ["Asistente de Onboarding 4 Pasos"]
        DASH["Panel de Control Aislado (RLS)"]
        ACTIONS["Acciones 1-Clic (Presupuestos, Negativas, Copys)"]
    end

    subgraph Core_MultiTenant["Motor Central Multi-Inquilino"]
        AUTH["Supabase Auth (JWT + Tenant ID)"]
        RESOLVER["Motor Autónomo de Resolución GAQL (Cero Fricción IDs)"]
        MUTATOR["Mutador Universal Google Ads API v26"]
        AUDIT["Log Inmutable de Auditoría & Guardrails"]
    end

    subgraph External_Integrations["Conexiones Externas"]
        GADS["Google Ads API v26 (MCC 1460335029 / OAuth)"]
        WOO["WooCommerce Store (Plugin Autónomo 1-Clic)"]
    end

    WIZ -->|1. Customer ID + 2. Store URL + 3. CPA/ROAS| AUTH
    AUTH -->|Filtro Estricto client_id| DASH
    DASH -->|Mutación Solicitada| RESOLVER
    RESOLVER -->|1. Query GAQL Dinámica de Resource Names| GADS
    RESOLVER -->|2. Inyección de IDs Reales| MUTATOR
    MUTATOR -->|Ejecución Mutate| GADS
    MUTATOR -->|Confirmación & Status APPLIED| AUDIT
    WOO -->|Webhook Pedidos con Token| Core_MultiTenant
```

### 6.1 Matriz de Responsabilidad: Qué Introduce el Cliente vs Qué Descubre el Sistema Autónomamente

El principio rector del SaaS es **cero sobrecarga técnica para el cliente**. El usuario comercial no sabe ni debe saber qué es un `campaign_budget_id`, un `ad_group_criterion_resource_name` o una consulta GAQL.

| Dimensión | Entrada Requerida del Cliente (En la App) | Resolución Autónoma del Sistema (Backend / GAQL / n8n) |
| :--- | :--- | :--- |
| **Google Ads** | **Únicamente su Customer ID (10 dígitos)**, ej: `488-405-8808`. | • Descubre el `campaign_budget` resource name de cada campaña.<br>• Mapea `campaign.id`, `ad_group.id` y `criterion_id` en tiempo real.<br>• Identifica si la cuenta es Search, Shopping o Performance Max.<br>• Inspecciona conversiones primarias y auto-tagging (GCLID). |
| **Tienda Online (WooCommerce)** | **URL de su tienda** (ej: `https://mitienda.com`). | • Genera un paquete descargable `endtropia-tracker.zip` pre-configurado con el `client_id` (UUID) embebido.<br>• O bien genera un Token de API único para pegar en los ajustes de WordPress.<br>• Autentica los webhooks entrantes y los aísla por `client_id`. |
| **Estrategia & Guardrails** | • **CPA Objetivo (€)** (ej: 15.00 €)<br>• **ROAS Mínimo** (ej: 4.0x)<br>• **Límite Máximo de Presupuesto Diario (€)** | • Calcula automáticamente la desviación de CPA y ROAS real vs objetivo.<br>• Recomienda y aplica recortes de presupuesto o escalado inteligente.<br>• Impide mutaciones accidentales que superen el tope presupuestario fijado. |
| **Mutaciones (Acciones)** | • Hace clic en **"Aprobar"**, **"Subir Presupuesto"**, **"Bloquear Fuga"** o **"Pausar"**. | • **Resolutor Dinámico GAQL:** Ejecuta `SELECT campaign.campaign_budget FROM campaign WHERE campaign.id = ...` antes de mutar presupuestos.<br>• Construye los payloads de mutación con los IDs reales de Google Ads.<br>• Registra el resultado en la base de datos y ofrece feedback en vivo en la UI. |

---

### 6.2 Modelo de Aislamiento de Base de Datos Multi-Tenant (Supabase & PostgreSQL RLS)

Para garantizar que un cliente jamás pueda ver ni modificar los datos de otra empresa, la arquitectura implementa **Row-Level Security (RLS)** a nivel de motor de base de datos en PostgreSQL.

#### 1. Estructura Jerárquica de Tenancy:
1. **`clients` (Tenants):** Entidad raíz del cliente (UUID `id`, nombre, slug, `google_customer_id`, configuración).
2. **`tenant_users` (Mapeo de Usuarios a Tenants):** Relaciona un usuario de Supabase Auth (`auth.users.id`) con uno o varios clientes (`client_id`), asignando un rol:
   - `owner`: Control total, facturación, credenciales y configuración.
   - `admin`: Gestión de campañas, presupuestos y aprobación de recomendaciones.
   - `viewer`: Solo lectura de informes, analítica y atribución.
3. **Tablas Operativas Particionadas Lógicamente por `client_id`:**
   - `orders_attribution (client_id REFERENCES clients(id))`
   - `google_ads_campaigns (client_id REFERENCES clients(id))`
   - `google_ads_bidding_keywords (client_id REFERENCES clients(id))`
   - `search_terms_audit (client_id REFERENCES clients(id))`
   - `agent_recommendations (client_id REFERENCES clients(id))`
   - `mutations_audit_log (client_id REFERENCES clients(id))`

#### 2. Políticas RLS Estrictas (Ejemplo de Producción):
```sql
-- Habilitar RLS en todas las tablas
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders_attribution ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_terms_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE mutations_audit_log ENABLE ROW LEVEL SECURITY;

-- Política: Un usuario autenticado solo puede leer datos de su propio tenant
CREATE POLICY tenant_isolation_orders ON orders_attribution
FOR ALL
TO authenticated
USING (
  client_id IN (
    SELECT tu.client_id 
    FROM tenant_users tu 
    WHERE tu.user_id = auth.uid()
  )
);

CREATE POLICY tenant_isolation_terms ON search_terms_audit
FOR ALL
TO authenticated
USING (
  client_id IN (
    SELECT tu.client_id 
    FROM tenant_users tu 
    WHERE tu.user_id = auth.uid()
  )
);
```

---

### 6.3 Asistente de Onboarding Autónomo (Flujo de la App en 4 Pasos)

La interfaz de la aplicación dispondrá de un Wizard guiado para que un nuevo usuario active su tienda en menos de 5 minutos:

#### Paso 1: Perfil de Empresa & Moneda
- **Nombre de la Tienda:** (ej. *ElectroHogar Online*).
- **Slug del Tenant:** Se genera automáticamente (ej. `electrohogar`).
- **País & Zona Horaria:** Para calibrar el Escudo Nocturno (ej. `Europe/Madrid`).
- **Moneda de Operación:** (`EUR`, `USD`, `GBP`).

#### Paso 2: Vinculación de Cuenta de Google Ads
- **Modo A (Recomendado - Vinculación con MCC de Endtropia):**
  - El cliente introduce su ID de 10 dígitos (ej: `123-456-7890`).
  - La app dispara automáticamente la API de vinculación (`CustomerClientLinkService.mutateCustomerClientLink`) desde el MCC de Endtropia (`1460335029`).
  - La interfaz muestra una animación con las instrucciones de cómo aceptar la invitación en Google Ads en 2 clics.
  - La app sondea con un ping ligero si el estado pasa a `ACTIVE`.
- **Modo B (Directo OAuth 2.0 "Sign in with Google Ads"):**
  - Botón "Conectar con Google Ads".
  - Pantalla de consentimiento estándar de Google para conceder permisos de lectura y gestión de campañas.
  - La app almacena el `refresh_token` cifrado en Supabase Vault asociado al `client_id`.

#### Paso 3: Conexión con WooCommerce (Tracking First-Party)
- **Opción Descarga Directa:**
  - La app genera al vuelo un botón **"Descargar Plugin Endtropia Tracker (.zip)"**.
  - Este archivo ZIP ya contiene embebida la constante con su `client_id` (UUID) y la URL del webhook de ingesta:
    ```php
    define( 'ENDTROPIA_CLIENT_ID', 'e7bbf27b-f3f5-4c4d-b472-17f7f2d3223a' );
    define( 'ENDTROPIA_WEBHOOK_URL', 'https://api.endtropia.com/v1/webhook/orders' );
    ```
  - El cliente solo tiene que subirlo a su WordPress (*Plugins > Añadir nuevo > Subir plugin*) y activarlo.
- **Verificación en Vivo:**
  - La app muestra un indicador: `Esperando primer evento de tracking...`.
  - En cuanto entra una visita o el usuario pulsa "Probar Conexión", el indicador cambia a `🟢 Conectado con Éxito`.

#### Paso 4: Definición de Guardrails & Algoritmos de Negocio
- **CPA Objetivo (€):** El coste máximo que el cliente está dispuesto a pagar por adquisición.
- **ROAS Mínimo Aceptable:** Ratio de retorno de la inversión.
- **Tope Diario de Presupuesto (€):** Límite máximo de gasto diario que ninguna automatización puede superar sin autorización expresa del propietario.
- **Alertas y Notificaciones:** Campo para añadir su Telegram Chat ID, número de WhatsApp o canal de Slack para recibir los diagnósticos de los subagentes.

#### Paso 5: Backfill Histórico de Ventas (Hidratación Inicial de Datos)
- **Importación en Segundo Plano con Cero Sobrecarga (0% CPU):**
  - La app pregunta al cliente: *"¿Deseas importar el histórico de ventas de los últimos 6-12 meses para disponer de analítica instantánea?"*.
  - Al aceptar, se dispara el motor de backfill (`scripts/import_woocommerce_history.py`) que lee el endpoint `/wp-json/endtropia/v1/orders-feed` del cliente en lotes de 250 pedidos con pausas automáticas de 400ms.
  - El panel de control pasa de estar vacío a mostrar miles de pedidos reales con sus métodos de pago, ticket medio, tasa de éxito y análisis antifraude sin esperar semanas para acumular datos.

---

### 6.4 El Motor de Descubrimiento Autónomo de Recursos (GAQL Discovery Engine)

Una de las mayores barreras técnicas en Google Ads API es que las operaciones de modificación (Mutate) requieren identificadores internos complejos (*Resource Names*). El usuario nunca debe verse expuesto a ellos.

```mermaid
sequenceDiagram
    autonumber
    actor Cliente as Cliente en la App
    participant UI as Dashboard Next.js
    participant API as Route Handler / API
    participant Resolver as Resolutor Dinámico (n8n / Backend)
    participant GAds as Google Ads API v26

    Cliente->>UI: Clic en "Aumentar Presupuesto a 25 €/día" (Campaign #13880548551)
    UI->>API: POST /api/campaigns/budget { campaignId: "13880548551", newBudget: 25.0 }
    API->>Resolver: Dispara Mutación con campaignId
    Note over Resolver,GAds: Fase 1: Descubrimiento Autónomo
    Resolver->>GAds: GAQL: SELECT campaign.campaign_budget FROM campaign WHERE campaign.id = 13880548551
    GAds-->>Resolver: Devuelve { campaignBudget: "customers/4884058808/campaignBudgets/8847192938" }
    Note over Resolver,GAds: Fase 2: Mutación Segura
    Resolver->>GAds: campaignBudgets:mutate { resourceName: "...", amountMicros: 25000000 }
    GAds-->>Resolver: Mutación Exitosa (200 OK)
    Resolver->>UI: Estado APPLIED + Nuevo Presupuesto 25.00 €
    UI->>Cliente: Banner Verde: "Presupuesto de campaña actualizado a 25,00 €/día"
```

#### Recursos que el Sistema Descubre Autónomamente:
1. **Presupuestos (`campaign_budget`):** Descubre el Resource Name real asociado a la campaña mediante GAQL antes de lanzar la mutación.
2. **Palabras Clave (`ad_group_criterion`):** Al pausar o reanudar una palabra clave en la UI, el sistema localiza el `criterion_id` y su `ad_group_id` automáticamente.
3. **Fugas a Negativas (`campaign_criterion` / `shared_set`):** Al bloquear una palabra o frase, el sistema determina si la cuenta utiliza una lista de exclusión compartida o inyecta el criterio a nivel campaña.
4. **Grupos de Fichas PMax (`asset_group_listing_group_filter`):** Mapea los árboles de partición de productos del Merchant Center sin requerir intervención manual.

---

### 6.5 Seguridad, Registro Inmutable de Auditoría & Human-in-the-Loop

Cualquier cambio publicitario que altere el gasto o la visibilidad de los anuncios de un cliente debe ser auditable y reversible.

#### 1. Tabla de Auditoría Inmutable (`mutations_audit_log`):
```sql
CREATE TABLE IF NOT EXISTS mutations_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id),
  action_type TEXT NOT NULL, -- 'UPDATE_BUDGET', 'PAUSE_KEYWORD', 'ADD_NEGATIVE', 'SCALE_WINNER'
  target_id TEXT NOT NULL,   -- Campaign ID, Criterion ID o Keyword
  target_name TEXT,          -- Nombre descriptivo de la campaña o término
  old_value JSONB,           -- Valor previo (ej: { amount: 10.00, status: "ENABLED" })
  new_value JSONB,           -- Valor aplicado (ej: { amount: 25.00, status: "PAUSED" })
  applied_by TEXT NOT NULL,  -- 'USER', 'AGENT_AI_AUTO', 'NIGHT_SHIELD'
  status TEXT NOT NULL,      -- 'PENDING', 'APPLIED', 'FAILED', 'REVERTED'
  google_ads_response JSONB, -- Respuesta íntegra devuelta por la API
  created_at TIMESTAMPTZ DEFAULT now()
);
```

#### 2. Mecanismo de Rollback en 24 Horas:
La interfaz de la app incluirá una pestaña **"Historial de Cambios & Auditoría"** donde cada mutación dispondrá de un botón `↩️ Deshacer Cambio`. Al pulsarlo, el backend lee el `old_value` del registro y emite una mutación inversa a Google Ads API para restaurar el estado anterior.

#### 3. Techo de Seguridad (Budget Safety Cap):
Para proteger al cliente de errores o picos de gasto:
- Ninguna acción automatizada de la IA podrá elevar el presupuesto de una campaña más de un **+30% en un intervalo de 24 horas**.
- Si el usuario solicita manualmente un incremento superior al 100% de su presupuesto diario, la interfaz requerirá una **confirmación explícita de doble paso** indicando el impacto estimado en la facturación mensual.

---

### 6.6 Gestión de Facturas de Marketplaces, Diagnóstico de Pasarelas & Configuración del P&L Anual

Para que el cliente obtenga una radiografía económica completa de su negocio (P&L Multicanal), la suite integra la gestión de costes de terceros y pasarelas de cobro:

#### 1. Registro de Facturas Mensuales de Marketplaces (`client_channel_expenses`):
- Los clientes que operen en marketplaces o canales de comparación (Idealo, Miravia, Amazon, TikTok Shop, Criteo) disponen de un botón interactivo `+ Registrar Factura de Marketplace` en la pestaña **P&L Anual & Marketplaces**.
- **Flujo de Registro (`NewInvoiceModal.tsx`):**
  1. Selección de Canal (Idealo, Miravia, Amazon, TikTok, Criteo u Otro).
  2. Selección de Año (2026, 2025) y Mes (Enero a Diciembre).
  3. Importe neto de la factura en euros (€).
  4. Número o referencia de factura contable (ej. `INV-2026-IDEALO-10`).
  5. Notas opcionales (ej. *Campaña promocional de otoño*).
- **Endpoint Backend (`/api/expenses`):**
  - Inserta o actualiza mediante upsert idempotente en `client_channel_expenses` con la restricción `on_conflict=client_id,channel_slug,period_year,period_month`.

#### 2. Cálculo Automático de Métricas Consolidadas:
- **Inversión Blended Total:** $\text{Gasto Google Ads API} + \sum \text{Facturas de Marketplaces}$.
- **MER Global (Marketing Efficiency Ratio):** $\frac{\text{Facturación WooCommerce Real}}{\text{Inversión Blended Total}}$.
- **CPA Blended:** $\frac{\text{Inversión Blended Total}}{\text{Total de Pedidos Cobrados}}$.
- **Margen Neto Puro:** Separa los canales de pago de los canales con 0 € de inversión (Orgánico / SEO, ChatGPT / IA, Tráfico Directo).

#### 3. Parámetros de Calibración de Comisiones Bancarias por Pasarela:
La suite estima automáticamente el peaje financiero que soporta el comercio en cada transacción completada:
- **Tarjetas / TPV Virtual / Redsys / Stripe:** $0,5\%$ de tasa de intercambio media.
- **Bizum:** $0,8\%$ de coste de adquirencia directa.
- **Financiación al Consumo (SeQura, Cetelem, Aplazame):** $3,0\%$ de coste financiero medio asumido por el comercio para permitir la compra a plazos.
- **Transferencia Bancaria (BACS):** $0,0\%$ de comisión financiera.

#### 4. Protocolo de Ejecución del Script de Backfill Histórico:
Cuando un nuevo cliente se conecta por primera vez, el administrador puede ejecutar de forma controlada el script de backfill:
```bash
python scripts/import_woocommerce_history.py
```
- Lee la variable `STORE_FEED_URL` con el `x-feed-secret` del cliente.
- Realiza consultas paginadas (`page=1, 2, ...` con `per_page=250`).
- Envía los pedidos hacia la tabla `orders_attribution` de Supabase usando el header administrativo `User-Agent: supabase-admin-service`.
- Valida y fusiona duplicados con `resolution=merge-duplicates` sobre `(client_id, order_id)`.


