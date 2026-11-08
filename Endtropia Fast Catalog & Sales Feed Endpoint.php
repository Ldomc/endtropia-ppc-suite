/**
 * Plugin Name: Endtropia Fast Catalog & Sales Feed Endpoint
 * Description: Endpoint REST ultraligero y optimizado oficial de Endtropia para feeds de catálogo, validación de stock en tiempo real, feed de ventas/pedidos y reconciliación con Supabase / n8n / Marketplaces.
 * Author: Endtropia
 * Version: 2.7
 * Author URI: https://endtropia.com
 * License: GPL v2 or later
 *
 * CHANGELOG v2.7:
 *   - orders-feed: Añadidos campos payment_method y payment_method_title para analítica de pasarelas.
 *   - orders-feed: Añadidos campos de facturación en claro (customer_name, customer_email, customer_phone,
 *     customer_dni, customer_address, customer_postcode, customer_ip, days_to_purchase).
 * CHANGELOG v2.6 (fix CPU):
 *   - catalog-feed: Añadida paginación obligatoria (page/per_page) con máx 250 por página.
 *     Sin paginación, devolvía TODOS los productos en una sola petición → OOM + CPU 100%.
 *   - catalog-feed: Eliminado OR meta_key LIKE '\_ean%' que anulaba índices.
 *     Ahora se incluye '_ean' como meta_key fijo en la lista.
 *   - catalog-feed: Sustituido get_permalink() en loop por construcción directa de URL
 *     con post_name (evita N queries extra por producto).
 *   - catalog-feed: Sustituido wp_get_attachment_image_url() en loop por batch SQL
 *     que resuelve todas las URLs de imagen en una sola query.
 * 
 * Rutas registradas:
 * 1. GET /wp-json/endtropia/v1/catalog-feed
 * 2. GET /wp-json/endtropia/v1/categories
 * 3. GET /wp-json/endtropia/v1/social-content-feed
 * 4. GET /wp-json/endtropia/v1/orders-feed
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

// ⚙️ CONFIGURACIÓN DE LA TIENDA (ENDTROPIA MULTI-STORE)
// ────────────────────────────────────────────────────────────
// Opción A (Recomendada - Cero Fricción): Modifica la clave aquí mismo en el snippet.
// Opción B (Avanzada / DevOps): Defínela en wp-config.php (tendrá prioridad automática).
if ( ! defined( 'ENDTROPIA_FEED_SECRET' ) ) {
    define( 'ENDTROPIA_FEED_SECRET', 'Rf3vi6iIpMxC2OQCdLrujxbRAYpixS' ); // <-- Token asignado en n8n
}

/* ==========================================================================
   1. ENDPOINT: FEED DE CATÁLOGO Y STOCK ENDTROPIA
   ========================================================================== */

add_action( 'rest_api_init', function () {
    register_rest_route( 'endtropia/v1', '/catalog-feed', [
        'methods'             => 'GET',
        'callback'            => 'endtropia_get_products_feed',
        'permission_callback' => 'endtropia_feed_permissions_check',
    ] );
} );

function endtropia_feed_permissions_check( WP_REST_Request $request ) {
    if ( ! defined( 'ENDTROPIA_FEED_SECRET' ) || empty( ENDTROPIA_FEED_SECRET ) ) {
        return new WP_Error( 'rest_forbidden', 'ENDTROPIA_FEED_SECRET no está definido en el snippet ni en wp-config.php.', [ 'status' => 403 ] );
    }

    $token = $request->get_header( 'x-feed-secret' );
    if ( ! $token ) {
        $auth = $request->get_header( 'authorization' );
        if ( $auth && preg_match( '/Bearer\s+(.*)$/i', $auth, $matches ) ) {
            $token = trim( $matches[1] );
        }
    }
    if ( ! $token ) {
        $token = $request->get_param( 'secret' );
    }

    if ( ! $token || ! hash_equals( (string) ENDTROPIA_FEED_SECRET, (string) $token ) ) {
        return new WP_Error( 'rest_forbidden', 'Token de autorización inválido o ausente.', [ 'status' => 401 ] );
    }

    return true;
}

function endtropia_get_products_feed( WP_REST_Request $request ) {
    global $wpdb;

    $modified_after  = $request->get_param( 'modified_after' );
    $category_filter = $request->get_param( 'categories' );
    $in_stock_only   = $request->get_param( 'in_stock_only' );

    // ──────────────────────────────────────────────────────────
    // FIX v2.6: Paginación obligatoria. Máximo 250 por página.
    // Antes: sin LIMIT → cargaba miles de productos → CPU 100%.
    // ──────────────────────────────────────────────────────────
    $per_page = is_numeric( $request->get_param( 'per_page' ) ) ? (int) $request->get_param( 'per_page' ) : 100;
    if ( $per_page <= 0 ) $per_page = 100;
    if ( $per_page > 250 ) $per_page = 250;

    $page = is_numeric( $request->get_param( 'page' ) ) ? (int) $request->get_param( 'page' ) : 1;
    if ( $page <= 0 ) $page = 1;

    $offset = ( $page - 1 ) * $per_page;

    $sql_where = "WHERE p.post_type = 'product' AND p.post_status = 'publish'";

    if ( ! empty( $modified_after ) ) {
        $timestamp = strtotime( $modified_after );
        if ( $timestamp ) {
            $formatted_date = gmdate( 'Y-m-d H:i:s', $timestamp );
            $sql_where .= $wpdb->prepare( " AND p.post_modified_gmt >= %s", $formatted_date );
        }
    }

    // Query con paginación
    $query = "
        SELECT 
            p.ID,
            p.post_title,
            p.post_content,
            p.post_excerpt,
            p.post_name,
            p.post_modified_gmt,
            lookup.sku,
            lookup.max_price as regular_price,
            lookup.min_price as sale_price,
            lookup.stock_quantity,
            lookup.stock_status
        FROM {$wpdb->posts} p
        LEFT JOIN {$wpdb->prefix}wc_product_meta_lookup lookup ON p.ID = lookup.product_id
        {$sql_where}
        ORDER BY p.ID DESC
        LIMIT {$per_page} OFFSET {$offset}
    ";

    $posts = $wpdb->get_results( $query );

    if ( empty( $posts ) ) {
        return rest_ensure_response( [] );
    }

    // Contar total para cabeceras de paginación
    $count_query = "SELECT COUNT(*) FROM {$wpdb->posts} p LEFT JOIN {$wpdb->prefix}wc_product_meta_lookup lookup ON p.ID = lookup.product_id {$sql_where}";
    $total_items = (int) $wpdb->get_var( $count_query );
    $total_pages = ceil( $total_items / $per_page );

    $product_ids     = wp_list_pluck( $posts, 'ID' );
    $ids_placeholder = implode( ',', array_map( 'intval', $product_ids ) );

    // ──────────────────────────────────────────────────────────
    // FIX v2.6: Añadido '_ean' como clave fija en lugar de
    // OR meta_key LIKE '\_ean%' que anulaba el uso de índices.
    // ──────────────────────────────────────────────────────────
    $meta_keys = [
        '_thumbnail_id',
        '_weight',
        'id_wallapop',
        'publish_rrss',
        'global_unique_id',
        '_alg_ean',
        '_ean',
    ];
    $meta_keys_sql = "'" . implode( "','", array_map( 'esc_sql', $meta_keys ) ) . "'";

    $raw_meta = $wpdb->get_results( "
        SELECT post_id, meta_key, meta_value 
        FROM {$wpdb->postmeta} 
        WHERE post_id IN ({$ids_placeholder}) 
          AND meta_key IN ({$meta_keys_sql})
    " );

    $meta_map = [];
    foreach ( $raw_meta as $m ) {
        $meta_map[ $m->post_id ][ $m->meta_key ] = $m->meta_value;
    }

    $tax_query = $wpdb->get_results( "
        SELECT tr.object_id, tt.taxonomy, t.name, t.slug, t.term_id
        FROM {$wpdb->term_relationships} tr
        INNER JOIN {$wpdb->term_taxonomy} tt ON tr.term_taxonomy_id = tt.term_taxonomy_id
        INNER JOIN {$wpdb->terms} t ON tt.term_id = t.term_id
        WHERE tr.object_id IN ({$ids_placeholder})
    " );

    $terms_map = [];
    foreach ( $tax_query as $row ) {
        $terms_map[ $row->object_id ][ $row->taxonomy ][] = [
            'id'   => (int) $row->term_id,
            'name' => $row->name,
            'slug' => $row->slug,
        ];
    }

    $attr_meta_query = $wpdb->get_results( "
        SELECT post_id, meta_value 
        FROM {$wpdb->postmeta} 
        WHERE post_id IN ({$ids_placeholder}) AND meta_key = '_product_attributes'
    " );
    $custom_attrs_map = [];
    foreach ( $attr_meta_query as $attr_row ) {
        $unserialized = maybe_unserialize( $attr_row->meta_value );
        if ( is_array( $unserialized ) ) {
            $custom_attrs_map[ $attr_row->post_id ] = $unserialized;
        }
    }

    // ──────────────────────────────────────────────────────────
    // FIX v2.6: Resolver URLs de imagen en batch (1 query)
    // en lugar de wp_get_attachment_image_url() en loop (N queries).
    // ──────────────────────────────────────────────────────────
    $thumb_ids = [];
    foreach ( $meta_map as $pid => $meta ) {
        if ( ! empty( $meta['_thumbnail_id'] ) ) {
            $thumb_ids[] = (int) $meta['_thumbnail_id'];
        }
    }
    $image_urls = [];
    if ( ! empty( $thumb_ids ) ) {
        $thumb_placeholder = implode( ',', array_unique( $thumb_ids ) );
        $image_rows = $wpdb->get_results( "
            SELECT p.ID, pm.meta_value AS file_path
            FROM {$wpdb->posts} p
            INNER JOIN {$wpdb->postmeta} pm ON p.ID = pm.post_id AND pm.meta_key = '_wp_attached_file'
            WHERE p.ID IN ({$thumb_placeholder})
        " );
        $upload_dir = wp_get_upload_dir();
        $base_url   = trailingslashit( $upload_dir['baseurl'] );
        foreach ( $image_rows as $ir ) {
            $image_urls[ (int) $ir->ID ] = $base_url . $ir->file_path;
        }
    }

    // ──────────────────────────────────────────────────────────
    // FIX v2.6: Construir permalink sin llamar a get_permalink()
    // (ahorra 1 query por producto). Usa site_url + post_name.
    // ──────────────────────────────────────────────────────────
    $site_url = trailingslashit( get_site_url() );
    // Detectar si la tienda usa /producto/ o /product/ como base
    $product_base = 'producto'; // ajustar si la tienda usa otro slug base
    $permalinks   = get_option( 'woocommerce_permalinks' );
    if ( ! empty( $permalinks['product_base'] ) ) {
        $product_base = trim( $permalinks['product_base'], '/' );
    }

    $results = [];

    foreach ( $posts as $p ) {
        $id           = (int) $p->ID;
        $meta         = isset( $meta_map[ $id ] ) ? $meta_map[ $id ] : [];
        $terms        = isset( $terms_map[ $id ] ) ? $terms_map[ $id ] : [];
        $custom_attrs = isset( $custom_attrs_map[ $id ] ) ? $custom_attrs_map[ $id ] : [];

        $categories = isset( $terms['product_cat'] ) ? $terms['product_cat'] : [];

        if ( ! empty( $category_filter ) ) {
            $cat_ids = explode( ',', $category_filter );
            $has_cat = false;
            foreach ( $categories as $cat ) {
                if ( in_array( (string) $cat['id'], $cat_ids, true ) || in_array( $cat['slug'], $cat_ids, true ) ) {
                    $has_cat = true;
                    break;
                }
            }
            if ( ! $has_cat ) continue;
        }

        $stock = ( $p->stock_quantity !== null && $p->stock_quantity !== '' ) ? (int) $p->stock_quantity : 0;
        if ( ( $in_stock_only === '1' || $in_stock_only === 'true' ) && $stock <= 0 ) {
            continue;
        }

        $reg_price   = $p->regular_price ? number_format( (float) $p->regular_price, 2, '.', '' ) : '';
        $sale_price  = $p->sale_price ? number_format( (float) $p->sale_price, 2, '.', '' ) : '';
        $final_price = ( $sale_price !== '' && (float) $sale_price > 0 ) ? $sale_price : $reg_price;

        $ean_alg     = isset( $meta['_alg_ean'] ) ? $meta['_alg_ean'] : '';
        $ean_base    = isset( $meta['_ean'] ) ? $meta['_ean'] : '';
        $ean_global  = isset( $meta['global_unique_id'] ) ? $meta['global_unique_id'] : '';
        $ean_default = $ean_alg ?: ( $ean_base ?: $ean_global );

        $all_eans = [];
        if ( ! empty( $ean_alg ) )    $all_eans['alg_ean'] = $ean_alg;
        if ( ! empty( $ean_base ) )   $all_eans['ean']     = $ean_base;
        if ( ! empty( $ean_global ) ) $all_eans['gtin']    = $ean_global;
        if ( ! empty( $ean_default ) && ! isset( $all_eans['ean'] ) ) {
            $all_eans['ean'] = $ean_default;
        }

        $estado = '';
        if ( ! empty( $terms['pa_estado'] ) ) {
            $estado = $terms['pa_estado'][0]['name'];
        } elseif ( isset( $custom_attrs['pa_estado']['value'] ) ) {
            $estado = $custom_attrs['pa_estado']['value'];
        }

        $regimen = '';
        if ( ! empty( $terms['pa_regimen'] ) ) {
            $regimen = $terms['pa_regimen'][0]['name'];
        } elseif ( isset( $custom_attrs['pa_regimen']['value'] ) ) {
            $regimen = $custom_attrs['pa_regimen']['value'];
        }
        $vat_type = ( strtoupper( $regimen ) === 'REBU' ) ? '0' : '21';

        $brand = '';
        if ( ! empty( $terms['pa_marca'] ) ) {
            $brand = $terms['pa_marca'][0]['name'];
        } elseif ( ! empty( $terms['product_brand'] ) ) {
            $brand = $terms['product_brand'][0]['name'];
        }

        $get_attr = function( $slug ) use ( $terms, $custom_attrs ) {
            if ( ! empty( $terms[ $slug ] ) ) {
                return $terms[ $slug ][0]['name'];
            }
            if ( isset( $custom_attrs[ $slug ]['value'] ) ) {
                return $custom_attrs[ $slug ]['value'];
            }
            return '';
        };

        $color          = $get_attr( 'pa_color' );
        $almacenamiento = $get_attr( 'pa_almacenamiento' );
        $ram            = $get_attr( 'pa_ram' );
        $pantalla       = $get_attr( 'pa_pantalla' );

        $attributes = [];
        if ( ! empty( $custom_attrs ) && is_array( $custom_attrs ) ) {
            foreach ( $custom_attrs as $attr_key => $attr_data ) {
                $is_taxonomy = ! empty( $attr_data['is_taxonomy'] );
                $value       = '';

                if ( $is_taxonomy ) {
                    if ( ! empty( $terms[ $attr_key ] ) ) {
                        $names = wp_list_pluck( $terms[ $attr_key ], 'name' );
                        $value = implode( ' + ', $names );
                    }
                } else {
                    $raw_value = isset( $attr_data['value'] ) ? $attr_data['value'] : '';
                    $parts     = array_map( 'trim', explode( '|', $raw_value ) );
                    $parts     = array_filter( $parts, fn( $v ) => $v !== '' );
                    $value     = implode( ' + ', $parts );
                }

                if ( $value === '' ) continue;

                $clean_key = strpos( $attr_key, 'pa_' ) === 0 ? substr( $attr_key, 3 ) : $attr_key;
                $clean_key = sanitize_title( $clean_key );
                $attributes[ $clean_key ] = $value;
            }
        }

        // FIX v2.6: URL de imagen desde batch, no llamada individual
        $image_id   = isset( $meta['_thumbnail_id'] ) ? (int) $meta['_thumbnail_id'] : 0;
        $image_link = isset( $image_urls[ $image_id ] ) ? $image_urls[ $image_id ] : '';

        // FIX v2.6: Permalink construido directamente sin get_permalink()
        $link = $site_url . $product_base . '/' . $p->post_name . '/';

        $results[] = [
            'id'                => $id,
            'sku'               => $p->sku ?: (string) $id,
            'title'             => $p->post_title,
            'name'              => $p->post_title,
            'link'              => $link,
            'image_link'        => $image_link ?: '',
            'description'       => wp_strip_all_tags( $p->post_content ?: $p->post_excerpt ),
            'short_description' => wp_strip_all_tags( $p->post_excerpt ),
            'regular_price'     => $reg_price,
            'sale_price'        => $sale_price,
            'price'             => $final_price,
            'stock'             => $stock,
            'stock_quantity'    => $stock,
            'stock_status'      => $p->stock_status,
            'weight'            => isset( $meta['_weight'] ) ? $meta['_weight'] : '',
            'categories'        => $categories,
            'brand'             => $brand,
            'state'             => $estado ?: 'Nuevo',
            'pa_estado'         => $estado ?: 'Nuevo',
            'regimen'           => $regimen,
            'vat_type'          => $vat_type,
            'ean'               => $ean_default,
            'eans'              => $all_eans,
            'pa_color'          => $color,
            'pa_almacenamiento' => $almacenamiento,
            'pa_ram'            => $ram,
            'pa_pantalla'       => $pantalla,
            'attributes'        => $attributes,
            'modified_gmt'      => $p->post_modified_gmt,
        ];
    }

    // FIX v2.6: Cabeceras de paginación para que el cliente sepa cuántas páginas hay
    $response = rest_ensure_response( $results );
    $response->header( 'X-WP-Total', (string) $total_items );
    $response->header( 'X-WP-TotalPages', (string) $total_pages );
    return $response;
}

/* ==========================================================================
   2. ENDPOINT: ÁRBOL DE CATEGORÍAS ENDTROPIA
   ========================================================================== */

add_action( 'rest_api_init', function () {
    register_rest_route( 'endtropia/v1', '/categories', [
        'methods'             => 'GET',
        'callback'            => 'endtropia_get_categories',
        'permission_callback' => 'endtropia_feed_permissions_check',
    ] );
} );

function endtropia_get_categories() {
    $terms = get_terms( [
        'taxonomy'   => 'product_cat',
        'hide_empty' => false,
        'number'     => 0,
    ] );

    if ( is_wp_error( $terms ) ) {
        return new WP_Error( 'error_categories', 'Error al obtener categorías', [ 'status' => 500 ] );
    }

    return rest_ensure_response( $terms );
}

/* ==========================================================================
   3. ENDPOINT: FEED DE CONTENIDO Y AUTOMATIZACIÓN (n8n Ready)
   ========================================================================== */

add_action( 'rest_api_init', function () {
    register_rest_route( 'endtropia/v1', '/social-content-feed', [
        'methods'             => 'GET',
        'callback'            => 'endtropia_get_social_feed',
        'permission_callback' => 'endtropia_feed_permissions_check',
    ] );
} );

function endtropia_get_social_feed( WP_REST_Request $request ) {
    global $wpdb;

    $modified_after  = $request->get_param( 'modified_after' );
    $category_filter = $request->get_param( 'categories' );
    $brand_filter    = $request->get_param( 'brand' );
    $in_stock_only   = $request->get_param( 'instock' );

    $limit = is_numeric( $request->get_param( 'limit' ) ) ? (int) $request->get_param( 'limit' ) : 25;
    if ( $limit <= 0 ) $limit = 25;
    if ( $limit > 100 ) $limit = 100;

    $sql_where = "WHERE p.post_type = 'product' AND p.post_status = 'publish'";

    if ( ! empty( $modified_after ) ) {
        $timestamp = strtotime( $modified_after );
        if ( $timestamp ) {
            $formatted_date = gmdate( 'Y-m-d H:i:s', $timestamp );
            $sql_where .= $wpdb->prepare( " AND p.post_modified_gmt >= %s", $formatted_date );
        }
    }

    $query = "
        SELECT
            p.ID,
            p.post_title,
            p.post_content,
            p.post_excerpt,
            p.post_name,
            p.post_modified_gmt,
            lookup.sku,
            lookup.max_price as regular_price,
            lookup.min_price as sale_price,
            lookup.stock_quantity,
            lookup.stock_status
        FROM {$wpdb->posts} p
        LEFT JOIN {$wpdb->prefix}wc_product_meta_lookup lookup ON p.ID = lookup.product_id
        {$sql_where}
        ORDER BY p.ID DESC
        LIMIT {$limit}
    ";

    $posts = $wpdb->get_results( $query );

    if ( empty( $posts ) ) {
        return rest_ensure_response( [] );
    }

    $product_ids     = wp_list_pluck( $posts, 'ID' );
    $ids_placeholder = implode( ',', array_map( 'intval', $product_ids ) );

    $meta_keys = [ '_thumbnail_id', '_weight' ];
    $meta_keys_sql = "'" . implode( "','", array_map( 'esc_sql', $meta_keys ) ) . "'";

    $raw_meta = $wpdb->get_results( "
        SELECT post_id, meta_key, meta_value
        FROM {$wpdb->postmeta}
        WHERE post_id IN ({$ids_placeholder})
          AND meta_key IN ({$meta_keys_sql})
    " );

    $meta_map = [];
    foreach ( $raw_meta as $m ) {
        $meta_map[ $m->post_id ][ $m->meta_key ] = $m->meta_value;
    }

    // FIX v2.6: Batch de URLs de imagen
    $thumb_ids = [];
    foreach ( $meta_map as $pid => $meta ) {
        if ( ! empty( $meta['_thumbnail_id'] ) ) {
            $thumb_ids[] = (int) $meta['_thumbnail_id'];
        }
    }
    $image_urls = [];
    if ( ! empty( $thumb_ids ) ) {
        $thumb_placeholder = implode( ',', array_unique( $thumb_ids ) );
        $image_rows = $wpdb->get_results( "
            SELECT p.ID, pm.meta_value AS file_path
            FROM {$wpdb->posts} p
            INNER JOIN {$wpdb->postmeta} pm ON p.ID = pm.post_id AND pm.meta_key = '_wp_attached_file'
            WHERE p.ID IN ({$thumb_placeholder})
        " );
        $upload_dir = wp_get_upload_dir();
        $base_url   = trailingslashit( $upload_dir['baseurl'] );
        foreach ( $image_rows as $ir ) {
            $image_urls[ (int) $ir->ID ] = $base_url . $ir->file_path;
        }
    }

    $site_url     = trailingslashit( get_site_url() );
    $permalinks   = get_option( 'woocommerce_permalinks' );
    $product_base = ! empty( $permalinks['product_base'] ) ? trim( $permalinks['product_base'], '/' ) : 'producto';

    $results = [];

    foreach ( $posts as $p ) {
        $id         = (int) $p->ID;
        $meta       = isset( $meta_map[ $id ] ) ? $meta_map[ $id ] : [];
        $stock      = ( $p->stock_quantity !== null && $p->stock_quantity !== '' ) ? (int) $p->stock_quantity : 0;
        $image_id   = isset( $meta['_thumbnail_id'] ) ? (int) $meta['_thumbnail_id'] : 0;
        $image_link = isset( $image_urls[ $image_id ] ) ? $image_urls[ $image_id ] : '';
        $link       = $site_url . $product_base . '/' . $p->post_name . '/';

        $results[] = [
            'id'             => $id,
            'title'          => $p->post_title,
            'link'           => $link,
            'image'          => $image_link,
            'price'          => $p->sale_price ?: $p->regular_price,
            'regular_price'  => $p->regular_price,
            'sale_price'     => $p->sale_price,
            'stock_quantity' => $stock,
            'stock_status'   => $p->stock_status,
            'excerpt'        => wp_strip_all_tags( $p->post_excerpt ),
        ];
    }

    return rest_ensure_response( $results );
}

/* ==========================================================================
   4. ENDPOINT: FEED DE VENTAS Y RECONCILIACIÓN DE PEDIDOS (n8n & Supabase)
   ========================================================================== */

add_action( 'rest_api_init', function () {
    register_rest_route( 'endtropia/v1', '/orders-feed', [
        'methods'             => 'GET',
        'callback'            => 'endtropia_get_orders_feed',
        'permission_callback' => 'endtropia_feed_permissions_check',
    ] );
} );

function endtropia_get_orders_feed( WP_REST_Request $request ) {
    if ( ! function_exists( 'wc_get_orders' ) ) {
        return new WP_Error( 'wc_missing', 'WooCommerce no está activo', [ 'status' => 500 ] );
    }

    $limit          = is_numeric( $request->get_param( 'limit' ) ) ? (int) $request->get_param( 'limit' ) : 50;
    if ( $limit <= 0 ) $limit = 50;
    if ( $limit > 250 ) $limit = 250;

    $page           = is_numeric( $request->get_param( 'page' ) ) ? (int) $request->get_param( 'page' ) : 1;
    if ( $page <= 0 ) $page = 1;

    $status_param   = $request->get_param( 'status' );
    $status         = ! empty( $status_param ) ? array_map( 'trim', explode( ',', $status_param ) ) : 'any';

    $created_after  = $request->get_param( 'created_after' );
    $modified_after = $request->get_param( 'modified_after' );

    $query_args = [
        'limit'    => $limit,
        'page'     => $page,
        'status'   => $status,
        'orderby'  => 'date_modified',
        'order'    => 'DESC',
        'paginate' => true,
    ];

    if ( ! empty( $created_after ) ) {
        $query_args['date_created'] = '>=' . $created_after;
    }
    if ( ! empty( $modified_after ) ) {
        $query_args['date_modified'] = '>=' . $modified_after;
    }

    $results = wc_get_orders( $query_args );
    $orders  = $results->orders ?? [];
    $total   = $results->total ?? 0;
    $pages   = $results->max_num_pages ?? 1;

    $data = [];
    foreach ( $orders as $order ) {
        if ( ! ( $order instanceof WC_Order ) ) continue;

        $order_id = $order->get_id();

        $first_platform = $order->get_meta( '_et_first_platform' ) ?: ( $order->get_meta( '_ot_first_platform' ) ?: '' );
        $first_detail   = $order->get_meta( '_et_first_detail' ) ?: ( $order->get_meta( '_ot_first_detail' ) ?: '' );
        $last_platform  = $order->get_meta( '_et_last_platform' ) ?: ( $order->get_meta( '_ot_last_platform' ) ?: '' );
        $click_id       = $order->get_meta( '_et_click_id' ) ?: ( $order->get_meta( '_ot_click_id' ) ?: '' );
        $click_id_type  = $order->get_meta( '_et_click_id_type' ) ?: ( $order->get_meta( '_ot_click_id_type' ) ?: '' );
        $utm_source     = $order->get_meta( '_et_utm_source' ) ?: ( $order->get_meta( '_ot_utm_source' ) ?: '' );
        $utm_campaign   = $order->get_meta( '_et_utm_campaign' ) ?: ( $order->get_meta( '_ot_utm_campaign' ) ?: '' );
        $landing_page   = $order->get_meta( '_et_landing_page' ) ?: ( $order->get_meta( '_ot_landing_page' ) ?: '' );
        $device_type    = $order->get_meta( '_et_device_type' ) ?: ( $order->get_meta( '_ot_device_type' ) ?: '' );
        $days_to_purchase = $order->get_meta( '_et_days_to_purchase' );

        $dni = $order->get_meta( '_billing_dni' ) 
            ?: $order->get_meta( '_billing_nif' ) 
            ?: $order->get_meta( '_billing_cif' ) 
            ?: $order->get_meta( 'billing_dni' ) 
            ?: $order->get_meta( 'nif' ) 
            ?: '';

        $name = trim( $order->get_billing_first_name() . ' ' . $order->get_billing_last_name() );
        $address = trim( $order->get_billing_address_1() . ' ' . $order->get_billing_address_2() );
        $customer_ip = $order->get_customer_ip_address() ?: '';

        $data[] = [
            'order_id'             => $order_id,
            'order_number'         => $order->get_order_number(),
            'status'               => $order->get_status(),
            'revenue'              => (float) $order->get_total(),
            'currency'             => $order->get_currency(),
            'customer_id'          => $order->get_customer_id() ?: null,
            'date_created'         => $order->get_date_created() ? $order->get_date_created()->date( 'c' ) : null,
            'date_modified'        => $order->get_date_modified() ? $order->get_date_modified()->date( 'c' ) : null,
            'item_count'           => $order->get_item_count(),
            'first_platform'       => $first_platform ?: 'Orgánico / Directo',
            'first_detail'         => $first_detail,
            'last_platform'        => $last_platform ?: $first_platform,
            'click_id'             => $click_id,
            'click_id_type'        => $click_id_type,
            'utm_source'           => $utm_source,
            'utm_campaign'         => $utm_campaign,
            'landing_page'         => $landing_page,
            'device_type'          => $device_type,
            'days_to_purchase'     => is_numeric( $days_to_purchase ) ? (float) $days_to_purchase : 0,
            // Pasarelas & Métodos de Pago
            'payment_method'       => $order->get_payment_method() ?: '',
            'payment_method_title' => $order->get_payment_method_title() ?: '',
            // Identidad & Prevención Antifraude
            'customer_name'        => $name,
            'customer_email'       => $order->get_billing_email() ?: '',
            'customer_phone'       => $order->get_billing_phone() ?: '',
            'customer_dni'         => $dni,
            'customer_address'     => $address,
            'customer_postcode'    => $order->get_billing_postcode() ?: '',
            'customer_ip'          => $customer_ip,
        ];
    }

    $response = rest_ensure_response( $data );
    $response->header( 'X-WP-Total', (string) $total );
    $response->header( 'X-WP-TotalPages', (string) $pages );
    return $response;
}

