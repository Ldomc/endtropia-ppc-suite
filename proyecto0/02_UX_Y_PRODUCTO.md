# UX y Producto — Diseño Profesional (Desktop + Móvil)

## 1. Principios de Diseño (Cero Ruido Visual)

1. **Fuera textos de relleno:** nada de subtítulos obvios debajo de cada título (*"Auditoría unificada de compras, estado de cobro y pasarelas de pago"*). Si la tabla muestra pedidos y estado de pago, el título **`Pedidos`** o **`Operaciones`** basta.
2. **Móvil y Escritorio de verdad:**
   - Escritorio: tablas densas, cabeceras fijas, acciones en 1 clic, paneles laterales (*drawers*) para editar sin perder la lista.
   - Móvil: tarjetas limpias con 3 datos clave (título/ID, estado, importe/stock) + barra inferior fija para acciones principales.
3. **Visibilidad SaaS por defecto:** si una tienda no tiene activado un módulo en `/admin`, **no ve menús ni tarjetas rotas**; ve únicamente lo contratado y una sección limpia para **solicitar activación** de nuevos canales.

---

## 2. Mapa de Navegación (5 Secciones Cliente + 1 Owner)

| Sección | Ruta | Qué resuelve en 1 vistazo |
| :--- | :--- | :--- |
| **Rendimiento** | `/` | KPIs pre-agregados (`store_daily_kpis`), P&L por canal, CPA/ROAS/MER, pasarelas. |
| **Operaciones** | `/operations` | Antifraude, Trust Score y CRM de rescate en ventana caliente. |
| **Catálogo** | `/catalog` | Catálogo maestro + **1 columna `Canales`** con pills de estado (`BM`, `Pc`, `Id`, `KK`, `GS`, `Mt`, `AI`) por canal contratado; clic abre drawer con precio/stock/título/error por canal. |
| **Pedidos y Soporte** | `/orders` | Vista unificada con 4 pestañas: **Pedidos** (`OR11/OR21`, BackMarket, KMS, Shein, Temu), **Devoluciones**, **Incidencias/Mensajes** y **Stock/Reservas**. |
| **Marketplaces** | `/marketplaces` | Arriba: **Tus canales** (solo contratados). Abajo: **Amplía tus canales** con filtro por familia y solicitud de activación. |
| **Ajustes de Tienda** | `/stores` | Integración WooCommerce, descarga del plugin configurado, Telegram, comisiones por pasarela/canal y miembros/invitaciones. |
| **Admin SaaS** *(solo dueño)* | `/admin` | Gestión multi-tenant de tiendas, activación de módulos y estado `Disponible / Próximamente (gris)`. |
| **Auth & Invitaciones** | `/login`, `/signup`, `/invite/[token]` | Acceso SSR `httpOnly` y alta de miembros por invitación firmada. |

---

## 3. Cómo Integramos las URLs de Mirakl sin Duplicar Trabajo

Cada canal Mirakl tiene una **URL base rellenable** en su configuración (ej. `https://pccomponentes-prod.mirakl.net`). Aprovechando esa URL, dentro de la ficha de cada canal Mirakl y en `/orders` ofrecemos:

1. **Centralizado en la app (ahorra tiempo diario):**
   - **Pedidos** (`OR11/OR21`), **Devoluciones**, **Incidencias / Mensajes** (`M07`) y **Publicación de ofertas / errores** (`OF01/OF02/OF03`).
2. **Accesos directos inteligentes (1 clic al backoffice oficial del canal):**
   - **Contabilidad:** `Mis extractos` (`/sellerpayment/shop/shop-billing-cycles`), `Documentos contables` (`/sellerpayment/shop/accounting-documents`), `Transacciones` (`/sellerpayment/shop/transaction`).
   - **Reputación y Catálogo nativo:** `Calificaciones` (`/review/shop/ratings`) y `Gestión MCM` (`/mcm/front/inventory/list`).
   - *Ventaja:* cero mantenimiento contable en el Hub y el vendedor no tiene que buscar URLs ni marcadores de cada marketplace.

---

## 4. Diseño del Catálogo con Múltiples Canales (Sin Colapsar la Tabla)

- **Qué NO hacer:** añadir 14 columnas independientes (`idealo`, `kuantokusta`, `google`, `meta`, `openai`, `backmarket`, `pccomponentes`...) en la tabla principal.
- **Qué SÍ hacer:**
  1. Mantener la tabla principal ligera: `Producto / SKU`, `Precio base`, `Stock neto`, **`Canales`** (pills compactos solo de los canales activos en esa tienda: verde = publicado, rojo = error, gris = pausado/omitido) y `Acciones`.
  2. Añadir un **filtro rápido por canal y estado** arriba de la tabla (*"Ver solo con error en BackMarket"* o *"No publicados en Google Shopping"*).
  3. Al pulsar cualquier pill o fila, se abre el **Drawer lateral del producto** con pestañas por canal: precio calculado, override, stock de seguridad y motivo exacto si fue omitido.
