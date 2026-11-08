/**
 * Plugin Name: Endtropia Traffic & Attribution Tracker
 * Description: Sistema first-party oficial de Endtropia para atribución de tráfico y pedidos en WooCommerce. Captura Click IDs (Google Ads gclid/gbraid/wbraid, Meta fbclid, TikTok, etc.), UTMs, motores de búsqueda tradicionales e Inteligencia Artificial (ChatGPT, Perplexity, Claude, Gemini, DeepSeek, Copilot). Webhook asíncrono no bloqueante a n8n y Supabase.
 * Author: Endtropia
 * Version: 2.7
 * Author URI: https://endtropia.com
 * License: GPL v2 or later
 *
 * CHANGELOG v2.7:
 *   - Captura dinámica de pasarelas y métodos de pago (payment_method y payment_method_title)
 *     para analítica de tasa de rechazo, aprobaciones y rescate comercial (Bizum, Redsys, Financieras).
 * CHANGELOG v2.6 (fix CPU 100%):
 *   - capturar_origen() ya NO fuerza sesión WC a visitantes sin parámetros de tracking.
 *     Solo abre sesión cuando hay click_id, UTM o referer externo identificable.
 *     Tráfico "Directo" (sin referer, sin UTM) se captura solo en checkout.
 *   - Se añade detección de bots para no abrir sesiones a crawlers.
 *   - Sesión reducida de 10 días a 2 días (48h) — suficiente para atribución y no infla la BBDD.
 *   - El filtro wc_session_expiration solo se aplica cuando la sesión ya existe (no la fuerza).
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( defined( 'ENDTROPIA_TR_LOADED' ) ) {
    return;
}
define( 'ENDTROPIA_TR_LOADED', true );

// ────────────────────────────────────────────────────────────
// ⚙️ CONFIGURACIÓN DE LA TIENDA (ENDTROPIA MULTI-STORE)
// ────────────────────────────────────────────────────────────
if ( ! defined( 'ET_CLIENT_SLUG' ) ) {
    define( 'ET_CLIENT_SLUG', 'movilines' );
}

if ( ! defined( 'ET_N8N_WEBHOOK_URL' ) ) {
    define( 'ET_N8N_WEBHOOK_URL', 'https://test.drxo.es/webhook/148e2784-Traking-410e-Origen-602ba17c6fda' );
}

if ( ! defined( 'ET_TR_VERSION' ) ) {
    define( 'ET_TR_VERSION', '2.7' );
}

if ( ! class_exists( 'Endtropia_Traffic_Tracker' ) ) {
class Endtropia_Traffic_Tracker {

    public static function init() {
        // ──────────────────────────────────────────────────────────
        // FIX v2.6: Solo extender sesión si YA existe una sesión activa.
        // Antes: se aplicaba a todas las peticiones → forzaba sesión a bots/anónimos.
        // ──────────────────────────────────────────────────────────
        add_filter( 'wc_session_expiration', [ __CLASS__, 'extender_sesion_expiracion' ] );
        add_filter( 'wc_session_expiring',   [ __CLASS__, 'extender_sesion_limite' ] );
        
        // Capturar origen SOLO cuando hay señales de tracking
        add_action( 'init', [ __CLASS__, 'capturar_origen' ], 99 );
        
        // Guardar origen en el pedido al hacer checkout y disparar Webhook a n8n
        add_action( 'woocommerce_checkout_order_created', [ __CLASS__, 'guardar_en_pedido' ], 10, 1 );
        
        // Sincronizar cambios de estado con n8n
        add_action( 'woocommerce_order_status_changed', [ __CLASS__, 'sync_estado' ], 10, 4 );
        
        // Panel de información en el Admin de WooCommerce (HPOS + Clásico)
        add_action( 'add_meta_boxes', [ __CLASS__, 'registrar_meta_box' ] );
        add_filter( 'manage_edit-shop_order_columns',            [ __CLASS__, 'add_order_column' ], 20 );
        add_filter( 'woocommerce_shop_order_list_table_columns', [ __CLASS__, 'add_order_column' ], 20 );
        add_action( 'manage_shop_order_posts_custom_column',     [ __CLASS__, 'render_order_column_classic' ], 10, 2 );
        add_action( 'woocommerce_shop_order_list_table_custom_column', [ __CLASS__, 'render_order_column_hpos' ], 10, 2 );
    }

    // ──────────────────────────────────────────────────────────
    // FIX v2.6: Reducido de 10 días a 2 días.
    // 10 días generaba acumulación masiva de sesiones en la BBDD.
    // 2 días (48h) es suficiente para la ventana de atribución
    // de la mayoría de campañas de pago.
    // ──────────────────────────────────────────────────────────
    public static function extender_sesion_expiracion( $expiration ) {
        return 2 * DAY_IN_SECONDS;
    }

    public static function extender_sesion_limite( $expiring ) {
        return ( 2 * DAY_IN_SECONDS ) - HOUR_IN_SECONDS;
    }

    // ──────────────────────────────────────────────────────────
    // FIX v2.6: Detectar bots para no abrirles sesión
    // ──────────────────────────────────────────────────────────
    private static function es_bot() {
        $ua = $_SERVER['HTTP_USER_AGENT'] ?? '';
        if ( empty( $ua ) ) return true; // Sin user-agent = probablemente bot
        return (bool) preg_match( '/bot|crawl|spider|slurp|facebookexternalhit|Mediapartners|Googlebot|Bingbot|AdsBot|AhrefsBot|SemrushBot|DotBot|YandexBot|Baiduspider|PetalBot|MJ12bot|GPTBot|ClaudeBot|anthropic|PerplexityBot|ia_archiver|curl|wget|python|java|php|HeadlessChrome/i', $ua );
    }

    // ──────────────────────────────────────────────────────────
    // FIX v2.6: Comprobar si hay señales de tracking reales
    // antes de forzar sesión. Sin señales = no abrir sesión.
    // ──────────────────────────────────────────────────────────
    private static function tiene_senales_tracking() {
        $plataformas = self::plataformas();

        // 1. ¿Tiene algún click ID?
        foreach ( $plataformas['click_ids'] as $param => $nombre ) {
            if ( ! empty( $_GET[ $param ] ) ) {
                return true;
            }
        }

        // 2. ¿Tiene UTMs?
        if ( ! empty( $_GET['utm_source'] ) ) {
            return true;
        }

        // 3. ¿Tiene referer externo?
        if ( ! empty( $_SERVER['HTTP_REFERER'] ) ) {
            $ref_host = wp_parse_url( esc_url_raw( $_SERVER['HTTP_REFERER'] ), PHP_URL_HOST );
            if ( ! empty( $ref_host ) ) {
                $ref_clean = preg_replace( '/^(www\.|m\.|l\.|lm\.|mobile\.)/', '', strtolower( $ref_host ) );
                $our_host  = wp_parse_url( home_url(), PHP_URL_HOST );
                $our_clean = preg_replace( '/^(www\.|m\.)/', '', strtolower( $our_host ?: '' ) );
                // Solo si viene de un dominio DIFERENTE al nuestro
                if ( $ref_clean !== $our_clean ) {
                    return true;
                }
            }
        }

        return false;
    }

    public static function plataformas() {
        return [
            // Click IDs (campañas de pago)
            'click_ids' => [
                'gclid'     => 'Google Ads',
                'gbraid'    => 'Google Ads',
                'wbraid'    => 'Google Ads',
                'fbclid'    => 'Meta Ads',
                'msclkid'   => 'Microsoft Ads',
                'ttclid'    => 'TikTok Ads',
                'li_fat_id' => 'LinkedIn Ads',
                'epik'      => 'Pinterest Ads',
                'twclid'    => 'Twitter/X Ads',
                'sccid'     => 'Snapchat Ads',
            ],
            // Inteligencia Artificial & Motores Generativos (GEO)
            'ai_engines' => [
                'chatgpt.com'           => 'ChatGPT',
                'chat.openai.com'       => 'ChatGPT',
                'openai.com'            => 'ChatGPT',
                'perplexity.ai'         => 'Perplexity AI',
                'claude.ai'             => 'Claude AI',
                'gemini.google.com'     => 'Google Gemini',
                'copilot.microsoft.com' => 'Microsoft Copilot',
                'deepseek.com'          => 'DeepSeek',
                'chat.deepseek.com'     => 'DeepSeek',
                'you.com'              => 'You.com AI',
            ],
            // Comparadores y Marketplaces
            'marketplaces' => [
                'idealo'         => 'Idealo',
                'amazon'         => 'Amazon',
                'pccomponentes'  => 'PcComponentes',
                'mediamarkt'     => 'MediaMarkt',
                'pixmania'       => 'Pixmania',
                'carrefour'      => 'Carrefour',
                'backmarket'     => 'Back Market',
                'ebay'           => 'eBay',
                'fnac'           => 'Fnac',
                'elcorteingles'  => 'El Corte Inglés',
                'aliexpress'     => 'AliExpress',
                'manomano'       => 'ManoMano',
                'leroymerlin'    => 'Leroy Merlin',
                'kelkoo'         => 'Kelkoo',
                'shopmania'      => 'ShopMania',
                'twenga'         => 'Twenga',
                'billiger'       => 'Billiger',
                'pricerunner'    => 'PriceRunner',
                'trovaprezzi'    => 'Trovaprezzi',
                'shopping'       => 'Google Shopping',
            ],
            // Buscadores orgánicos tradicionales
            'search_engines' => [
                'google'     => 'Google Orgánico',
                'bing'       => 'Bing Orgánico',
                'yahoo'      => 'Yahoo',
                'duckduckgo' => 'DuckDuckGo',
                'ecosia'     => 'Ecosia',
                'yandex'     => 'Yandex',
                'baidu'      => 'Baidu',
            ],
            // Redes sociales orgánicas
            'social' => [
                'facebook.com'     => 'Facebook Orgánico',
                'instagram.com'    => 'Instagram Orgánico',
                't.co'             => 'Twitter/X Orgánico',
                'x.com'            => 'Twitter/X Orgánico',
                'linkedin.com'     => 'LinkedIn Orgánico',
                'pinterest.com'    => 'Pinterest Orgánico',
                'tiktok.com'       => 'TikTok Orgánico',
                'youtube.com'      => 'YouTube',
                'reddit.com'       => 'Reddit',
                'web.whatsapp.com' => 'WhatsApp',
                'wa.me'            => 'WhatsApp',
                't.me'             => 'Telegram',
            ],
        ];
    }

    public static function colores() {
        return [
            // Ads
            'Google Ads'         => '#4285F4',
            'Meta Ads'           => '#0081FB',
            'Microsoft Ads'      => '#00809D',
            'TikTok Ads'         => '#121212',
            'LinkedIn Ads'       => '#0A66C2',
            'Pinterest Ads'      => '#E60023',
            'Twitter/X Ads'      => '#1DA1F2',
            'Snapchat Ads'       => '#C4A700',
            // IA
            'ChatGPT'            => '#10A37F',
            'Perplexity AI'      => '#20808D',
            'Claude AI'          => '#D97706',
            'Google Gemini'      => '#8E75FF',
            'Microsoft Copilot'  => '#0078D4',
            'DeepSeek'           => '#1E40AF',
            'You.com AI'         => '#6366F1',
            // Marketplaces
            'Idealo'             => '#1A3F7A',
            'Amazon'             => '#FF9900',
            'PcComponentes'      => '#F67600',
            'MediaMarkt'         => '#DF0000',
            'Pixmania'           => '#0072CE',
            'Carrefour'          => '#004E9F',
            'Back Market'        => '#00C853',
            'eBay'               => '#E53238',
            'Fnac'               => '#E1A630',
            'El Corte Inglés'    => '#00843D',
            'AliExpress'         => '#FF4747',
            'ManoMano'           => '#00B0F0',
            'Leroy Merlin'       => '#78BE20',
            'Kelkoo'             => '#F05A22',
            'ShopMania'          => '#3B82F6',
            'Twenga'             => '#FF6B35',
            'Billiger'           => '#0066CC',
            'PriceRunner'        => '#E10075',
            'Trovaprezzi'        => '#FF8C00',
            'Google Shopping'    => '#4285F4',
            // Orgánico
            'Google Orgánico'    => '#34A853',
            'Bing Orgánico'      => '#008373',
            'Yahoo'              => '#720E9E',
            'DuckDuckGo'         => '#DE5833',
            'Ecosia'             => '#3DB157',
            'Yandex'             => '#FF0000',
            'Baidu'              => '#2319DC',
            // Redes Sociales
            'Facebook Orgánico'  => '#1877F2',
            'Instagram Orgánico' => '#E4405F',
            'Twitter/X Orgánico' => '#1DA1F2',
            'LinkedIn Orgánico'  => '#0A66C2',
            'Pinterest Orgánico' => '#E60023',
            'TikTok Orgánico'    => '#121212',
            'YouTube'            => '#FF0000',
            'Reddit'             => '#FF4500',
            'WhatsApp'           => '#25D366',
            'Telegram'           => '#2AABEE',
            'Newsletter'         => '#9B59B6',
            'Referral'           => '#F39C12',
            'Directo'            => '#95A5A6',
            'Orgánico / Directo' => '#95A5A6',
        ];
    }

    // ──────────────────────────────────────────────────────────
    // FIX v2.6 — FUNCIÓN PRINCIPAL CORREGIDA
    //
    // ANTES: Se forzaba sesión a TODOS los visitantes (incluidos bots,
    //        crawlers y tráfico directo sin parámetros).
    //        → Invalidaba toda la caché → CPU 100%.
    //
    // AHORA: Solo abre/escribe sesión WC cuando hay señales de tracking
    //        reales (click_id, UTM o referer externo). El tráfico
    //        "Directo" se registra solo en checkout (guardar_en_pedido).
    // ──────────────────────────────────────────────────────────
    public static function capturar_origen() {
        if ( is_admin() || wp_doing_ajax() || wp_doing_cron() ) return;
        if ( ! function_exists( 'WC' ) || ! WC()->session )    return;

        // FIX v2.6: No procesar bots
        if ( self::es_bot() ) return;

        // FIX v2.6: No forzar sesión si no hay señales de tracking
        if ( ! self::tiene_senales_tracking() ) return;

        $origen = self::detectar_origen();
        if ( empty( $origen['platform'] ) || $origen['platform'] === 'Directo' ) return;

        try {
            WC()->session->set_customer_session_cookie( true );
        } catch ( Exception $e ) {
            return;
        }

        // First Touch (se fija una sola vez en la primera visita)
        if ( ! WC()->session->get( 'et_first_platform' ) ) {
            WC()->session->set( 'et_first_platform',  $origen['platform'] );
            WC()->session->set( 'et_first_detail',    $origen['detail'] );
            WC()->session->set( 'et_first_touch_at',  current_time( 'c' ) );
            WC()->session->set( 'et_landing_page',    $origen['landing_page'] );
            WC()->session->set( 'et_device_type',     $origen['device_type'] );
            WC()->session->set( 'et_utm_source',      $origen['utm_source'] );
            WC()->session->set( 'et_utm_medium',      $origen['utm_medium'] );
            WC()->session->set( 'et_utm_campaign',    $origen['utm_campaign'] );
            WC()->session->set( 'et_utm_content',     $origen['utm_content'] );
            WC()->session->set( 'et_utm_term',        $origen['utm_term'] );
            WC()->session->set( 'et_click_id',        $origen['click_id'] );
            WC()->session->set( 'et_click_id_type',   $origen['click_id_type'] );
        }

        // Last Touch (se actualiza en cada visita del usuario)
        WC()->session->set( 'et_last_platform', $origen['platform'] );
        WC()->session->set( 'et_last_detail',   $origen['detail'] );
    }

    public static function detectar_origen() {
        $platform      = '';
        $detail        = '';
        $click_id      = '';
        $click_id_type = '';
        $plataformas   = self::plataformas();
        $utm_source    = self::sanitize_max( $_GET['utm_source']   ?? '' );
        $utm_medium    = self::sanitize_max( $_GET['utm_medium']   ?? '' );
        $utm_campaign  = self::sanitize_max( $_GET['utm_campaign'] ?? '' );
        $utm_content   = self::sanitize_max( $_GET['utm_content']  ?? '' );
        $utm_term      = self::sanitize_max( $_GET['utm_term']     ?? '' );
        $landing_page  = self::get_landing_page();
        $device_type   = self::detectar_dispositivo();

        // 1. Detección por Click IDs (Campañas de pago tienen máxima prioridad)
        foreach ( $plataformas['click_ids'] as $param => $nombre ) {
            if ( ! empty( $_GET[ $param ] ) ) {
                $platform      = $nombre;
                $click_id      = self::sanitize_max( $_GET[ $param ], 512 );
                $click_id_type = $param;
                $detail        = $param . ': ' . substr( $click_id, 0, 32 ) . '…';
                break;
            }
        }

        // 2. Detección por UTMs
        if ( empty( $platform ) && ! empty( $utm_source ) ) {
            $source_lower = strtolower( $utm_source );
            $medium_lower = strtolower( $utm_medium );

            // ¿Viene de IA etiquetado por UTM?
            foreach ( $plataformas['ai_engines'] as $key => $nombre ) {
                if ( strpos( $source_lower, str_replace( ['.com','.ai'], '', $key ) ) !== false ) {
                    $platform = $nombre;
                    $detail   = 'IA / Prompt: ' . ( $utm_campaign ?: 'Tráfico asistido' );
                    break;
                }
            }

            if ( empty( $platform ) ) {
                foreach ( $plataformas['marketplaces'] as $key => $nombre ) {
                    if ( strpos( $source_lower, $key ) !== false ) {
                        $platform = $nombre;
                        $detail   = 'Campaña: ' . ( $utm_campaign ?: 'No especificada' );
                        break;
                    }
                }
            }

            if ( empty( $platform ) && in_array( $medium_lower, [ 'email', 'newsletter', 'mail' ], true ) ) {
                $platform = 'Newsletter';
                $detail   = 'Campaña: ' . ( $utm_campaign ?: 'No especificada' );
            }

            if ( empty( $platform ) ) {
                $platform = ucfirst( $source_lower );
                $detail   = 'Campaña: ' . ( $utm_campaign ?: 'No especificada' );
            }
        }

        // 3. Detección por HTTP_REFERER
        if ( empty( $platform ) && ! empty( $_SERVER['HTTP_REFERER'] ) ) {
            $referer  = esc_url_raw( $_SERVER['HTTP_REFERER'] );
            $ref_host = wp_parse_url( $referer, PHP_URL_HOST );
            if ( ! empty( $ref_host ) ) {
                $ref_clean = preg_replace( '/^(www\.|m\.|l\.|lm\.|mobile\.)/', '', strtolower( $ref_host ) );
                $our_host  = wp_parse_url( home_url(), PHP_URL_HOST );
                $our_clean = preg_replace( '/^(www\.|m\.)/', '', strtolower( $our_host ?: '' ) );
                
                // Ignorar tráfico interno
                if ( $ref_clean === $our_clean ) {
                    return [
                        'platform'      => '', 'detail' => '', 'landing_page' => $landing_page,
                        'device_type'   => $device_type, 'utm_source' => '', 'utm_medium' => '',
                        'utm_campaign'  => '', 'utm_content' => '', 'utm_term' => '',
                        'click_id'      => '', 'click_id_type' => ''
                    ];
                }

                // A. ¿Buscador de Inteligencia Artificial (ChatGPT, Perplexity, etc.)?
                foreach ( $plataformas['ai_engines'] as $domain => $nombre ) {
                    if ( $ref_clean === $domain || self::str_ends_with( $ref_clean, '.' . $domain ) ) {
                        $platform = $nombre;
                        $detail   = 'Búsqueda / Recomendación IA';
                        break;
                    }
                }

                // B. ¿Red social orgánica?
                if ( empty( $platform ) ) {
                    foreach ( $plataformas['social'] as $domain => $nombre ) {
                        if ( $ref_clean === $domain || self::str_ends_with( $ref_clean, '.' . $domain ) ) {
                            $platform = $nombre;
                            $detail   = 'Tráfico orgánico';
                            break;
                        }
                    }
                }

                // C. ¿Marketplace por referer?
                if ( empty( $platform ) ) {
                    foreach ( $plataformas['marketplaces'] as $key => $nombre ) {
                        if ( strpos( $ref_clean, $key ) !== false ) {
                            $platform = $nombre . ' (Referer)';
                            $detail   = 'Tráfico desde ' . $nombre;
                            break;
                        }
                    }
                }

                // D. ¿Buscador tradicional?
                if ( empty( $platform ) ) {
                    foreach ( $plataformas['search_engines'] as $key => $nombre ) {
                        if ( strpos( $ref_clean, $key . '.' ) === 0 || strpos( $ref_clean, '.' . $key . '.' ) !== false ) {
                            $platform = $nombre;
                            $detail   = 'Búsqueda orgánica';
                            break;
                        }
                    }
                }

                // E. Referral general
                if ( empty( $platform ) ) {
                    $platform = 'Referral';
                    $detail   = 'Desde: ' . $ref_clean;
                }
            }
        }

        // 4. Tráfico Directo — ya NO fuerza sesión (se captura solo en checkout)
        if ( empty( $platform ) ) {
            $platform = 'Directo';
            $detail   = 'Sin referer ni parámetros';
        }

        return [
            'platform'      => $platform,
            'detail'        => $detail,
            'landing_page'  => $landing_page,
            'device_type'   => $device_type,
            'utm_source'    => $utm_source,
            'utm_medium'    => $utm_medium,
            'utm_campaign'  => $utm_campaign,
            'utm_content'   => $utm_content,
            'utm_term'      => $utm_term,
            'click_id'      => $click_id,
            'click_id_type' => $click_id_type,
        ];
    }

    public static function guardar_en_pedido( $order ) {
        if ( ! $order || ! function_exists( 'WC' ) ) return;

        $first_platform   = '';
        $first_detail     = '';
        $last_platform    = '';
        $last_detail      = '';
        $landing_page     = '';
        $device_type      = '';
        $utm_source       = '';
        $utm_medium       = '';
        $utm_campaign     = '';
        $utm_content      = '';
        $utm_term         = '';
        $click_id         = '';
        $click_id_type    = '';
        $first_touch_at   = '';
        $days_to_purchase = null;

        if ( WC()->session ) {
            $first_platform = WC()->session->get( 'et_first_platform' ) ?: '';
            $first_detail   = WC()->session->get( 'et_first_detail' )   ?: '';
            $last_platform  = WC()->session->get( 'et_last_platform' )  ?: '';
            $last_detail    = WC()->session->get( 'et_last_detail' )    ?: '';
            $landing_page   = WC()->session->get( 'et_landing_page' )   ?: '';
            $device_type    = WC()->session->get( 'et_device_type' )    ?: '';
            $utm_source     = WC()->session->get( 'et_utm_source' )     ?: '';
            $utm_medium     = WC()->session->get( 'et_utm_medium' )     ?: '';
            $utm_campaign   = WC()->session->get( 'et_utm_campaign' )   ?: '';
            $utm_content    = WC()->session->get( 'et_utm_content' )    ?: '';
            $utm_term       = WC()->session->get( 'et_utm_term' )       ?: '';
            $click_id       = WC()->session->get( 'et_click_id' )       ?: '';
            $click_id_type  = WC()->session->get( 'et_click_id_type' )  ?: '';
            $first_touch_at = WC()->session->get( 'et_first_touch_at' ) ?: '';

            if ( ! empty( $first_touch_at ) ) {
                $diff = time() - strtotime( $first_touch_at );
                $days_to_purchase = $diff > 0 ? round( $diff / DAY_IN_SECONDS, 1 ) : 0;
            }
        }

        if ( empty( $first_platform ) ) {
            $origen           = self::detectar_origen();
            $first_platform   = $origen['platform'];
            $first_detail     = $origen['detail'];
            $last_platform    = $origen['platform'];
            $last_detail      = $origen['detail'];
            $landing_page     = $origen['landing_page'];
            $device_type      = $origen['device_type'];
            $utm_source       = $origen['utm_source'];
            $utm_medium       = $origen['utm_medium'];
            $utm_campaign     = $origen['utm_campaign'];
            $utm_content      = $origen['utm_content'];
            $utm_term         = $origen['utm_term'];
            $click_id         = $origen['click_id'];
            $click_id_type    = $origen['click_id_type'];
            $first_touch_at   = current_time( 'c' );
            $days_to_purchase = 0;
        }

        if ( empty( $first_platform ) ) {
            $first_platform = 'Orgánico / Directo';
            $first_detail   = 'No se detectaron parámetros';
        }
        if ( empty( $last_platform ) ) {
            $last_platform  = $first_platform;
            $last_detail    = $first_detail;
        }

        // Metadatos con prefijo oficial de Endtropia
        $order->update_meta_data( '_et_client_slug',      ET_CLIENT_SLUG );
        $order->update_meta_data( '_et_first_platform',   sanitize_text_field( $first_platform ) );
        $order->update_meta_data( '_et_first_detail',     sanitize_text_field( $first_detail ) );
        $order->update_meta_data( '_et_last_platform',    sanitize_text_field( $last_platform ) );
        $order->update_meta_data( '_et_last_detail',      sanitize_text_field( $last_detail ) );
        $order->update_meta_data( '_et_landing_page',     sanitize_text_field( $landing_page ) );
        $order->update_meta_data( '_et_device_type',      sanitize_text_field( $device_type ) );
        $order->update_meta_data( '_et_days_to_purchase', $days_to_purchase );
        $order->update_meta_data( '_et_click_id',         sanitize_text_field( $click_id ) );
        $order->update_meta_data( '_et_click_id_type',    sanitize_text_field( $click_id_type ) );
        $order->update_meta_data( '_et_utm_source',       sanitize_text_field( $utm_source ) );
        $order->update_meta_data( '_et_utm_medium',       sanitize_text_field( $utm_medium ) );
        $order->update_meta_data( '_et_utm_campaign',     sanitize_text_field( $utm_campaign ) );
        $order->update_meta_data( '_et_utm_content',      sanitize_text_field( $utm_content ) );
        $order->update_meta_data( '_et_utm_term',         sanitize_text_field( $utm_term ) );
        $order->update_meta_data( '_et_payment_method',       sanitize_text_field( $order->get_payment_method() ?: '' ) );
        $order->update_meta_data( '_et_payment_method_title', sanitize_text_field( $order->get_payment_method_title() ?: '' ) );
        $order->update_meta_data( '_et_version',          ET_TR_VERSION );

        // Compatibilidad retroactiva
        $order->update_meta_data( '_ot_client_slug',      ET_CLIENT_SLUG );
        $order->update_meta_data( '_ot_first_platform',   sanitize_text_field( $first_platform ) );
        $order->update_meta_data( '_ot_click_id',         sanitize_text_field( $click_id ) );
        $order->update_meta_data( '_ot_click_id_type',    sanitize_text_field( $click_id_type ) );
        $order->save();

        self::enviar_a_webhook( $order, [
            'client_slug'      => ET_CLIENT_SLUG,
            'first_platform'   => $first_platform,
            'first_detail'     => $first_detail,
            'last_platform'    => $last_platform,
            'last_detail'      => $last_detail,
            'landing_page'     => $landing_page,
            'device_type'      => $device_type,
            'utm_source'       => $utm_source,
            'utm_medium'       => $utm_medium,
            'utm_campaign'     => $utm_campaign,
            'utm_content'      => $utm_content,
            'utm_term'         => $utm_term,
            'click_id'         => $click_id,
            'click_id_type'    => $click_id_type,
            'first_touch_at'   => $first_touch_at,
            'days_to_purchase' => $days_to_purchase,
        ] );
    }

    public static function sync_estado( $order_id, $old_status, $new_status, $order ) {
        if ( ! $order_id || ! $new_status ) return;
        $order_obj = $order instanceof WC_Order ? $order : wc_get_order( $order_id );
        if ( ! $order_obj ) return;
        $revenue   = (float) $order_obj->get_total();
        $currency  = $order_obj->get_currency();

        $dni = $order_obj->get_meta( '_billing_dni' ) 
            ?: $order_obj->get_meta( '_billing_nif' ) 
            ?: $order_obj->get_meta( '_billing_cif' ) 
            ?: $order_obj->get_meta( 'billing_dni' ) 
            ?: $order_obj->get_meta( 'nif' ) 
            ?: '';

        $name = trim( $order_obj->get_billing_first_name() . ' ' . $order_obj->get_billing_last_name() );

        $patch_data = [
            'client_slug' => ET_CLIENT_SLUG,
            'estado'      => sanitize_text_field( $new_status ),
            'revenue'     => $revenue,
            'moneda'      => $currency,
        ];

        if ( ! empty( $name ) ) $patch_data['customer_name'] = $name;
        if ( ! empty( $order_obj->get_billing_email() ) ) $patch_data['customer_email'] = sanitize_email( $order_obj->get_billing_email() );
        if ( ! empty( $order_obj->get_billing_phone() ) ) $patch_data['customer_phone'] = sanitize_text_field( $order_obj->get_billing_phone() );
        if ( ! empty( $dni ) ) $patch_data['customer_dni'] = sanitize_text_field( $dni );
        if ( ! empty( $order_obj->get_billing_address_1() ) ) {
            $patch_data['customer_address']  = sanitize_text_field( trim( $order_obj->get_billing_address_1() . ' ' . $order_obj->get_billing_address_2() ) );
            $patch_data['customer_city']     = sanitize_text_field( $order_obj->get_billing_city() );
            $patch_data['customer_postcode'] = sanitize_text_field( $order_obj->get_billing_postcode() );
        }

        $pm_id    = $order_obj->get_payment_method();
        $pm_title = $order_obj->get_payment_method_title();
        if ( ! empty( $pm_id ) ) {
            $patch_data['payment_method'] = sanitize_text_field( $pm_id );
        }
        if ( ! empty( $pm_title ) ) {
            $patch_data['payment_method_title'] = sanitize_text_field( $pm_title );
        }

        self::patch_a_webhook( $order_id, $patch_data );
    }

    public static function enviar_a_webhook( $order, $tracking_data ) {
        if ( empty( ET_N8N_WEBHOOK_URL ) || ! $order ) return;

        // Detección de DNI/NIF/CIF en metadatos estándar de WooCommerce en España
        $dni = $order->get_meta( '_billing_dni' ) 
            ?: $order->get_meta( '_billing_nif' ) 
            ?: $order->get_meta( '_billing_cif' ) 
            ?: $order->get_meta( 'billing_dni' ) 
            ?: $order->get_meta( 'nif' ) 
            ?: '';

        $customer_ip = $order->get_customer_ip_address() ?: ( $_SERVER['REMOTE_ADDR'] ?? '' );

        $payload = array_merge(
            [
                'event'             => 'conversion_insert',
                'client_slug'       => ET_CLIENT_SLUG,
                'order_id'          => $order->get_id(),
                'user_id'           => $order->get_customer_id() ?: null,
                'revenue'           => (float) $order->get_total(),
                'moneda'            => $order->get_currency(),
                'estado'            => $order->get_status(),
                // Identidad real y Prevención de Fraude (Sin anonimizar)
                'customer_name'     => trim( $order->get_billing_first_name() . ' ' . $order->get_billing_last_name() ),
                'customer_email'    => sanitize_email( $order->get_billing_email() ),
                'customer_phone'    => sanitize_text_field( $order->get_billing_phone() ),
                'customer_dni'      => sanitize_text_field( $dni ),
                'customer_address'  => sanitize_text_field( trim( $order->get_billing_address_1() . ' ' . $order->get_billing_address_2() ) ),
                'customer_city'     => sanitize_text_field( $order->get_billing_city() ),
                'customer_postcode' => sanitize_text_field( $order->get_billing_postcode() ),
                'customer_ip'       => sanitize_text_field( $customer_ip ),
                // Pasarelas y Métodos de Pago
                'payment_method'       => sanitize_text_field( $order->get_payment_method() ?: '' ),
                'payment_method_title' => sanitize_text_field( $order->get_payment_method_title() ?: '' ),
            ],
            array_map( 'sanitize_text_field', array_filter( $tracking_data, 'is_string' ) ),
            [
                'days_to_purchase' => $tracking_data['days_to_purchase'],
            ]
        );

        wp_remote_post(
            ET_N8N_WEBHOOK_URL,
            [
                'method'   => 'POST',
                'headers'  => [ 'Content-Type' => 'application/json; charset=utf-8' ],
                'body'     => wp_json_encode( $payload ),
                'blocking' => false,
                'timeout'  => 5,
            ]
        );
    }

    public static function patch_a_webhook( $order_id, $data ) {
        if ( empty( ET_N8N_WEBHOOK_URL ) || ! $order_id || empty( $data ) ) return;

        $payload = array_merge(
            [
                'event'       => 'conversion_update',
                'client_slug' => ET_CLIENT_SLUG,
                'order_id'    => intval( $order_id ),
            ],
            array_map( 'sanitize_text_field', $data )
        );

        wp_remote_post(
            ET_N8N_WEBHOOK_URL,
            [
                'method'   => 'POST',
                'headers'  => [ 'Content-Type' => 'application/json; charset=utf-8' ],
                'body'     => wp_json_encode( $payload ),
                'blocking' => false,
                'timeout'  => 5,
            ]
        );
    }

    public static function registrar_meta_box() {
        $screens = [ 'shop_order', 'woocommerce_page_wc-orders' ];
        foreach ( $screens as $screen ) {
            add_meta_box(
                'et_origen_conversion',
                '📊 Endtropia: Atribución de Origen',
                [ __CLASS__, 'render_meta_box' ],
                $screen,
                'side',
                'high'
            );
        }
    }

    public static function render_meta_box( $post_or_order ) {
        $order = ( $post_or_order instanceof WC_Order ) ? $post_or_order : wc_get_order( $post_or_order->ID );
        if ( ! $order ) return;

        $first_platform   = $order->get_meta( '_et_first_platform' ) ?: $order->get_meta( '_ot_first_platform' );
        $first_detail     = $order->get_meta( '_et_first_detail' ) ?: $order->get_meta( '_ot_first_detail' );
        $last_platform    = $order->get_meta( '_et_last_platform' ) ?: $order->get_meta( '_ot_last_platform' );
        $last_detail      = $order->get_meta( '_et_last_detail' ) ?: $order->get_meta( '_ot_last_detail' );
        $landing_page     = $order->get_meta( '_et_landing_page' ) ?: $order->get_meta( '_ot_landing_page' );
        $device_type      = $order->get_meta( '_et_device_type' ) ?: $order->get_meta( '_ot_device_type' );
        $days_to_purchase = $order->get_meta( '_et_days_to_purchase' );

        if ( empty( $first_platform ) ) {
            echo '<p style="color:#999;font-size:12px;">Sin datos de origen registrados para este pedido.</p>';
            return;
        }

        $colores = self::colores();
        $color_first = $colores[ $first_platform ] ?? '#555555';

        echo '<div style="margin-bottom:12px;">';
        echo '<p style="margin:0 0 4px;font-size:11px;color:#666;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;">Primer contacto</p>';
        echo '<span style="display:inline-block;background:' . esc_attr( $color_first ) . ';color:#fff;padding:4px 10px;border-radius:4px;font-size:13px;font-weight:600;">' . esc_html( $first_platform ) . '</span>';
        if ( ! empty( $first_detail ) ) {
            echo '<br><code style="font-size:10px;color:#888;margin-top:3px;display:inline-block;word-break:break-all;">' . esc_html( $first_detail ) . '</code>';
        }
        echo '</div>';

        if ( ! empty( $last_platform ) && $last_platform !== $first_platform ) {
            $color_last = $colores[ $last_platform ] ?? '#555555';
            echo '<div style="margin-bottom:12px;">';
            echo '<p style="margin:0 0 4px;font-size:11px;color:#666;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;">Último contacto</p>';
            echo '<span style="display:inline-block;background:' . esc_attr( $color_last ) . ';color:#fff;padding:4px 10px;border-radius:4px;font-size:13px;font-weight:600;">' . esc_html( $last_platform ) . '</span>';
            if ( ! empty( $last_detail ) ) {
                echo '<br><code style="font-size:10px;color:#888;margin-top:3px;display:inline-block;word-break:break-all;">' . esc_html( $last_detail ) . '</code>';
            }
            echo '</div>';
        }

        echo '<div style="border-top:1px solid #eee;padding-top:8px;margin-top:4px;">';
        if ( ! empty( $landing_page ) ) {
            echo '<p style="margin:4px 0;font-size:11px;"><span style="color:#666;">📄 Landing:</span> <code style="font-size:10px;">' . esc_html( $landing_page ) . '</code></p>';
        }
        if ( ! empty( $device_type ) ) {
            $icons = [ 'mobile' => '📱', 'tablet' => '📟', 'desktop' => '💻' ];
            echo '<p style="margin:4px 0;font-size:11px;"><span style="color:#666;">' . ( $icons[ $device_type ] ?? '🖥️' ) . ' Dispositivo:</span> ' . esc_html( ucfirst( $device_type ) ) . '</p>';
        }
        if ( $days_to_purchase !== null && $days_to_purchase !== '' ) {
            echo '<p style="margin:4px 0;font-size:11px;"><span style="color:#666;">⏱️ Ventana:</span> ' . ( $days_to_purchase < 1 ? 'Misma sesión' : esc_html( $days_to_purchase ) . ' días' ) . '</p>';
        }
        echo '<div style="margin-top:8px;text-align:right;"><span style="font-size:9px;color:#aaa;text-transform:uppercase;">Endtropia Suite v' . esc_html( ET_TR_VERSION ) . '</span></div>';
        echo '</div>';
    }

    public static function add_order_column( $columns ) {
        $new = [];
        foreach ( $columns as $k => $v ) {
            $new[ $k ] = $v;
            if ( $k === 'order_status' ) {
                $new['et_origen'] = '📊 Origen';
            }
        }
        return isset( $new['et_origen'] ) ? $new : array_merge( $columns, [ 'et_origen' => '📊 Origen' ] );
    }

    public static function render_order_column_classic( $column, $post_id ) {
        if ( $column !== 'et_origen' ) return;
        $order = wc_get_order( $post_id );
        if ( $order ) self::render_column_badge( $order );
    }

    public static function render_order_column_hpos( $column, $order ) {
        if ( $column !== 'et_origen' ) return;
        if ( $order ) self::render_column_badge( $order );
    }

    public static function render_column_badge( $order ) {
        $platform = $order->get_meta( '_et_first_platform' ) ?: $order->get_meta( '_ot_first_platform' );
        if ( empty( $platform ) ) {
            echo '<span style="color:#ddd;">—</span>';
            return;
        }
        $colores = self::colores();
        $color   = $colores[ $platform ] ?? '#555555';
        echo '<span style="display:inline-block;background:' . esc_attr( $color ) . ';color:#fff;padding:2px 8px;border-radius:3px;font-size:11px;white-space:nowrap;font-weight:600;">' . esc_html( $platform ) . '</span>';
    }

    public static function sanitize_max( $value, $max = 256 ) {
        return ( empty( $value ) || ! is_string( $value ) ) ? '' : sanitize_text_field( substr( $value, 0, $max ) );
    }

    public static function get_landing_page() {
        $uri  = $_SERVER['REQUEST_URI'] ?? '/';
        $path = wp_parse_url( $uri, PHP_URL_PATH );
        return self::sanitize_max( $path ?: '/', 500 );
    }

    public static function detectar_dispositivo() {
        $ua = $_SERVER['HTTP_USER_AGENT'] ?? '';
        if ( preg_match( '/iPad|Tablet|PlayBook|Silk|Kindle|(Android(?!.*Mobile))/i', $ua ) ) return 'tablet';
        if ( preg_match( '/Mobile|iPhone|iPod|Android|BlackBerry|Opera Mini|Opera Mobi|IEMobile|webOS/i', $ua ) ) return 'mobile';
        return 'desktop';
    }

    public static function str_ends_with( $haystack, $needle ) {
        return $needle === '' || substr( $haystack, -strlen( $needle ) ) === $needle;
    }
}

Endtropia_Traffic_Tracker::init();
}

