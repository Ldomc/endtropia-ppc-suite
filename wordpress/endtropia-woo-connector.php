<?php
/**
 * Plugin Name: Endtropia Hub WooCommerce Connector
 * Description: Tracking first-party (cero overhead en caché/bots, TTL 48h), webhook no bloqueante y feed paginado /orders-feed para Endtropia Hub.
 * Version: 3.1.0
 * Author: Endtropia
 *
 * Configurar en wp-config.php (jamás hardcodear secretos en el snippet):
 *   define('ET_STORE_SLUG', 'movilines'); // o 'zomvy'
 *   define('ET_WEBHOOK_URL', 'https://tu-n8n-o-endtropia-hub/api/ingest/orders');
 *   define('ET_WEBHOOK_SECRET', 'secreto-de-store_integrations');
 *   define('ET_FEED_SECRET', 'secreto-del-feed-woo');
 */

if (!defined('ABSPATH')) {
    exit;
}

if (defined('ENDTROPIA_HUB_CONNECTOR_LOADED')) {
    return;
}
define('ENDTROPIA_HUB_CONNECTOR_LOADED', true);

class Endtropia_Hub_Connector {
    public static function init() {
        add_filter('wc_session_expiration', [__CLASS__, 'session_expiration']);
        add_filter('wc_session_expiring', [__CLASS__, 'session_expiring']);
        add_action('init', [__CLASS__, 'capture_origin'], 99);
        add_action('woocommerce_checkout_order_created', [__CLASS__, 'on_order_created'], 10, 1);
        add_action('woocommerce_order_status_changed', [__CLASS__, 'on_status_changed'], 10, 4);
        add_action('rest_api_init', [__CLASS__, 'register_routes']);
    }

    public static function session_expiration() {
        return 2 * DAY_IN_SECONDS;
    }

    public static function session_expiring() {
        return (2 * DAY_IN_SECONDS) - HOUR_IN_SECONDS;
    }

    private static function is_bot() {
        $ua = $_SERVER['HTTP_USER_AGENT'] ?? '';
        if (empty($ua)) return true;
        return (bool) preg_match('/bot|crawl|spider|slurp|Googlebot|Bingbot|AhrefsBot|SemrushBot|GPTBot|ClaudeBot|PerplexityBot|curl|wget|python|HeadlessChrome/i', $ua);
    }

    private static function has_tracking_signals() {
        foreach (['fbclid', 'msclkid', 'ttclid', 'gclid', 'gbraid', 'wbraid', 'utm_source'] as $param) {
            if (!empty($_GET[$param])) return true;
        }
        if (!empty($_SERVER['HTTP_REFERER'])) {
            $ref_host = wp_parse_url(esc_url_raw($_SERVER['HTTP_REFERER']), PHP_URL_HOST);
            $our_host = wp_parse_url(home_url(), PHP_URL_HOST);
            if ($ref_host && $our_host && strtolower(preg_replace('/^www\./', '', $ref_host)) !== strtolower(preg_replace('/^www\./', '', $our_host))) {
                return true;
            }
        }
        return false;
    }

    private static function detect_origin() {
        $utm_source   = sanitize_text_field(substr((string) ($_GET['utm_source'] ?? ''), 0, 128));
        $utm_medium   = sanitize_text_field(substr((string) ($_GET['utm_medium'] ?? ''), 0, 128));
        $utm_campaign = sanitize_text_field(substr((string) ($_GET['utm_campaign'] ?? ''), 0, 128));
        $platform     = '';
        $detail       = '';
        $click_id     = '';
        $click_id_type = '';

        if (!empty($_GET['gclid'])) {
            $click_id = sanitize_text_field(substr((string) $_GET['gclid'], 0, 160));
            $click_id_type = 'gclid';
        } elseif (!empty($_GET['gbraid'])) {
            $click_id = sanitize_text_field(substr((string) $_GET['gbraid'], 0, 160));
            $click_id_type = 'gbraid';
        } elseif (!empty($_GET['wbraid'])) {
            $click_id = sanitize_text_field(substr((string) $_GET['wbraid'], 0, 160));
            $click_id_type = 'wbraid';
        } elseif (!empty($_GET['fbclid'])) {
            $click_id = sanitize_text_field(substr((string) $_GET['fbclid'], 0, 160));
            $click_id_type = 'fbclid';
        } elseif (!empty($_GET['ttclid'])) {
            $click_id = sanitize_text_field(substr((string) $_GET['ttclid'], 0, 160));
            $click_id_type = 'ttclid';
        } elseif (!empty($_GET['msclkid'])) {
            $click_id = sanitize_text_field(substr((string) $_GET['msclkid'], 0, 160));
            $click_id_type = 'msclkid';
        }

        $marketplaces = [
            'idealo' => 'Idealo', 'pccomponentes' => 'PcComponentes', 'mediamarkt' => 'MediaMarkt',
            'kuantokusta' => 'KuantoKusta', 'miravia' => 'Miravia', 'amazon' => 'Amazon',
            'carrefour' => 'Carrefour', 'fnac' => 'Fnac', 'backmarket' => 'Back Market',
        ];
        $ai_engines = [
            'chatgpt.com' => 'ChatGPT', 'openai.com' => 'ChatGPT', 'perplexity.ai' => 'Perplexity AI',
            'claude.ai' => 'Claude AI', 'gemini.google.com' => 'Google Gemini', 'deepseek.com' => 'DeepSeek',
        ];

        if ($utm_source !== '') {
            $lower = strtolower($utm_source);
            $medium_lower = strtolower($utm_medium);
            foreach ($marketplaces as $k => $label) {
                if (strpos($lower, $k) !== false) { $platform = $label; break; }
            }
            if ($platform === '' && strpos($lower, 'google') !== false && (in_array($medium_lower, ['cpc', 'ppc', 'paid', 'paidsearch', 'shopping', 'pmax'], true) || in_array($click_id_type, ['gclid', 'gbraid', 'wbraid'], true))) {
                $platform = 'Google Ads';
            } elseif ($platform === '' && (in_array($lower, ['fb', 'ig', 'meta', 'facebook', 'instagram'], true) || strpos($lower, 'facebook') !== false || strpos($lower, 'instagram') !== false)) {
                $platform = 'Meta Ads';
            } elseif ($platform === '' && strpos($lower, 'tiktok') !== false) {
                $platform = 'TikTok Ads';
            } elseif ($platform === '' && (strpos($lower, 'bing') !== false || strpos($lower, 'microsoft') !== false)) {
                $platform = 'Microsoft Ads';
            }
            if ($platform === '') $platform = ucfirst($lower);
            $detail = $utm_campaign ? 'Campaña: ' . $utm_campaign : 'UTM: ' . $utm_source;
        } elseif ($click_id !== '') {
            if (in_array($click_id_type, ['gclid', 'gbraid', 'wbraid'], true)) {
                $platform = 'Google Ads';
            } elseif ($click_id_type === 'fbclid') {
                $platform = 'Meta Ads';
            } elseif ($click_id_type === 'ttclid') {
                $platform = 'TikTok Ads';
            } elseif ($click_id_type === 'msclkid') {
                $platform = 'Microsoft Ads';
            }
            $detail = 'Click ID: ' . $click_id_type;
        } elseif (!empty($_SERVER['HTTP_REFERER'])) {
            $host = strtolower(preg_replace('/^(www\.|m\.)/', '', (string) wp_parse_url(esc_url_raw($_SERVER['HTTP_REFERER']), PHP_URL_HOST)));
            foreach ($ai_engines as $domain => $label) {
                if ($host === $domain || substr($host, -strlen('.' . $domain)) === '.' . $domain) { $platform = $label; break; }
            }
            if ($platform === '') {
                foreach ($marketplaces as $k => $label) {
                    if (strpos($host, $k) !== false) { $platform = $label; break; }
                }
            }
            if ($platform === '' && strpos($host, 'google.') === 0) $platform = 'Google Orgánico';
            if ($platform === '' && $host !== '') { $platform = 'Referral'; $detail = $host; }
        }

        if ($platform === '') $platform = 'Directo';

        $ua = $_SERVER['HTTP_USER_AGENT'] ?? '';
        $device = 'desktop';
        if (preg_match('/iPad|Tablet/i', $ua)) {
            $device = 'tablet';
        } elseif (preg_match('/Mobile|iPhone|Android|webOS|BlackBerry|IEMobile|Opera Mini/i', $ua)) {
            $device = 'mobile';
        }

        return [
            'platform'      => $platform,
            'detail'        => $detail,
            'click_id'      => $click_id,
            'click_id_type' => $click_id_type,
            'landing_page'  => sanitize_text_field(substr((string) wp_parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH), 0, 250)),
            'device_type'   => $device,
            'utm_source'    => $utm_source,
            'utm_medium'    => $utm_medium,
            'utm_campaign'  => $utm_campaign,
        ];
    }

    public static function capture_origin() {
        if (is_admin() || wp_doing_ajax() || wp_doing_cron()) return;
        if (!function_exists('WC') || !WC()->session) return;
        if (self::is_bot() || !self::has_tracking_signals()) return;

        $origin = self::detect_origin();
        if ($origin['platform'] === 'Directo') return;

        try { WC()->session->set_customer_session_cookie(true); } catch (Exception $e) { return; }

        if (!WC()->session->get('et_first_platform')) {
            WC()->session->set('et_first_platform', $origin['platform']);
            WC()->session->set('et_first_detail', $origin['detail']);
            WC()->session->set('et_first_touch_at', current_time('c'));
            WC()->session->set('et_landing_page', $origin['landing_page']);
            WC()->session->set('et_device_type', $origin['device_type']);
            WC()->session->set('et_utm_source', $origin['utm_source']);
            WC()->session->set('et_utm_medium', $origin['utm_medium']);
            WC()->session->set('et_utm_campaign', $origin['utm_campaign']);
            if (!empty($origin['click_id'])) {
                WC()->session->set('et_click_id', $origin['click_id']);
                WC()->session->set('et_click_id_type', $origin['click_id_type']);
            }
        }
        WC()->session->set('et_last_platform', $origin['platform']);
        WC()->session->set('et_last_detail', $origin['detail']);
        if (!empty($origin['click_id'])) {
            WC()->session->set('et_last_click_id', $origin['click_id']);
            WC()->session->set('et_last_click_id_type', $origin['click_id_type']);
            if (!WC()->session->get('et_click_id')) {
                WC()->session->set('et_click_id', $origin['click_id']);
                WC()->session->set('et_click_id_type', $origin['click_id_type']);
            }
        }
    }

    private static function extract_dni($order) {
        foreach (['_billing_dni', '_billing_nif', '_billing_cif', 'billing_dni', 'nif'] as $key) {
            $val = $order->get_meta($key);
            if (!empty($val)) return sanitize_text_field((string) $val);
        }
        return '';
    }

    private static function post_webhook($payload) {
        if (!defined('ET_WEBHOOK_URL') || empty(ET_WEBHOOK_URL) || !defined('ET_WEBHOOK_SECRET') || empty(ET_WEBHOOK_SECRET)) return;
        $headers = [
            'Content-Type'     => 'application/json; charset=utf-8',
            'x-webhook-secret' => ET_WEBHOOK_SECRET,
        ];
        $res = wp_remote_post(ET_WEBHOOK_URL, [
            'method'      => 'POST',
            'headers'     => $headers,
            'body'        => wp_json_encode($payload),
            'blocking'    => false,
            'timeout'     => 5,
            'redirection' => 0,
            'sslverify'   => true,
        ]);
        if (is_wp_error($res) && function_exists('wc_get_logger')) {
            wc_get_logger()->error(
                'Fallo enviando webhook a Endtropia Hub: ' . $res->get_error_message(),
                ['source' => 'endtropia-connector']
            );
        }
    }

    public static function on_order_created($order) {
        if (!($order instanceof WC_Order) || !defined('ET_STORE_SLUG')) return;
        $session = function_exists('WC') ? WC()->session : null;
        $detected = self::detect_origin();
        $first = ($session ? $session->get('et_first_platform') : '') ?: $detected['platform'];
        $first_detail = ($session ? (string) $session->get('et_first_detail') : '') ?: $detected['detail'];
        $last  = ($session ? $session->get('et_last_platform') : '') ?: $first;
        $last_detail = ($session ? (string) $session->get('et_last_detail') : '') ?: $first_detail;
        $first_at = $session ? (string) $session->get('et_first_touch_at') : '';
        $days = $first_at ? round(max(0, time() - strtotime($first_at)) / DAY_IN_SECONDS, 1) : 0;
        $device = ($session ? (string) $session->get('et_device_type') : '');
        if (empty($device)) {
            $ua = $_SERVER['HTTP_USER_AGENT'] ?? '';
            if (preg_match('/iPad|Tablet/i', $ua)) {
                $device = 'tablet';
            } elseif (preg_match('/Mobile|iPhone|Android|webOS|BlackBerry|IEMobile|Opera Mini/i', $ua)) {
                $device = 'mobile';
            } else {
                $device = 'desktop';
            }
        }

        $click_id = ($session ? (string) $session->get('et_last_click_id') : '')
            ?: ($session ? (string) $session->get('et_click_id') : '')
            ?: ($detected['click_id'] ?? '');
        $click_id_type = ($session ? (string) $session->get('et_last_click_id_type') : '')
            ?: ($session ? (string) $session->get('et_click_id_type') : '')
            ?: ($detected['click_id_type'] ?? '');

        $order->update_meta_data('_et_first_platform', sanitize_text_field($first));
        $order->update_meta_data('_et_first_detail', sanitize_text_field($first_detail));
        $order->update_meta_data('_et_last_platform', sanitize_text_field($last));
        $order->update_meta_data('_et_last_detail', sanitize_text_field($last_detail));
        $order->update_meta_data('_et_days_to_purchase', $days);
        $order->update_meta_data('_et_device_type', sanitize_text_field($device));
        if ($click_id !== '') {
            $order->update_meta_data('_et_click_id', sanitize_text_field($click_id));
            $order->update_meta_data('_et_click_id_type', sanitize_text_field($click_id_type));
        }
        $order->save();

        self::post_webhook([
            'event'                => 'conversion_insert',
            'client_slug'          => ET_STORE_SLUG,
            'order_id'             => $order->get_id(),
            'user_id'              => $order->get_customer_id() ?: null,
            'revenue'              => (float) $order->get_total(),
            'moneda'               => $order->get_currency(),
            'estado'               => $order->get_status(),
            'first_platform'       => $first,
            'first_detail'         => $first_detail,
            'last_platform'        => $last,
            'last_detail'          => $last_detail,
            'landing_page'         => $session ? (string) $session->get('et_landing_page') : '',
            'device_type'          => $device,
            'utm_source'           => $session ? (string) $session->get('et_utm_source') : '',
            'utm_medium'           => $session ? (string) $session->get('et_utm_medium') : '',
            'utm_campaign'         => $session ? (string) $session->get('et_utm_campaign') : '',
            'click_id'             => $click_id ?: null,
            'click_id_type'        => $click_id_type ?: null,
            'first_touch_at'       => $first_at,
            'days_to_purchase'     => $days,
            'payment_method'       => $order->get_payment_method() ?: '',
            'payment_method_title' => $order->get_payment_method_title() ?: '',
            'customer_name'        => trim($order->get_billing_first_name() . ' ' . $order->get_billing_last_name()),
            'customer_email'       => sanitize_email($order->get_billing_email()),
            'customer_phone'       => sanitize_text_field($order->get_billing_phone()),
            'customer_dni'         => self::extract_dni($order),
            'customer_address'     => trim($order->get_billing_address_1() . ' ' . $order->get_billing_address_2()),
            'customer_city'        => sanitize_text_field($order->get_billing_city()),
            'customer_postcode'    => sanitize_text_field($order->get_billing_postcode()),
            'customer_ip'          => $order->get_customer_ip_address() ?: ($_SERVER['REMOTE_ADDR'] ?? ''),
        ]);
    }

    public static function on_status_changed($order_id, $old_status, $new_status, $order) {
        if (!defined('ET_STORE_SLUG')) return;
        $order_obj = $order instanceof WC_Order ? $order : wc_get_order($order_id);
        if (!$order_obj) return;

        $click_id = $order_obj->get_meta('_et_click_id') ?: ($order_obj->get_meta('_ot_click_id') ?: '');
        $click_id_type = $order_obj->get_meta('_et_click_id_type') ?: ($order_obj->get_meta('_ot_click_id_type') ?: '');

        self::post_webhook([
            'event'                => 'conversion_update',
            'client_slug'          => ET_STORE_SLUG,
            'order_id'             => (int) $order_id,
            'estado'               => sanitize_text_field((string) $new_status),
            'revenue'              => (float) $order_obj->get_total(),
            'moneda'               => $order_obj->get_currency(),
            'click_id'             => $click_id ?: null,
            'click_id_type'        => $click_id_type ?: null,
            'payment_method'       => $order_obj->get_payment_method() ?: '',
            'payment_method_title' => $order_obj->get_payment_method_title() ?: '',
            'customer_name'        => trim($order_obj->get_billing_first_name() . ' ' . $order_obj->get_billing_last_name()),
            'customer_email'       => sanitize_email($order_obj->get_billing_email()),
            'customer_phone'       => sanitize_text_field($order_obj->get_billing_phone()),
            'customer_dni'         => self::extract_dni($order_obj),
            'customer_address'     => trim($order_obj->get_billing_address_1() . ' ' . $order_obj->get_billing_address_2()),
            'customer_city'        => sanitize_text_field($order_obj->get_billing_city()),
            'customer_postcode'    => sanitize_text_field($order_obj->get_billing_postcode()),
        ]);
    }

    public static function register_routes() {
        register_rest_route('endtropia/v1', '/orders-feed', [
            'methods'             => 'GET',
            'callback'            => [__CLASS__, 'orders_feed'],
            'permission_callback' => [__CLASS__, 'check_feed_secret'],
        ]);
    }

    public static function check_feed_secret(WP_REST_Request $request) {
        if (!defined('ET_FEED_SECRET') || empty(ET_FEED_SECRET)) {
            return new WP_Error('rest_forbidden', 'ET_FEED_SECRET no configurado.', ['status' => 403]);
        }
        $token = $request->get_header('x-feed-secret');
        if (!$token || !hash_equals((string) ET_FEED_SECRET, (string) $token)) {
            return new WP_Error('rest_forbidden', 'Token inválido.', ['status' => 401]);
        }
        return true;
    }

    public static function orders_feed(WP_REST_Request $request) {
        if (!function_exists('wc_get_orders')) {
            return new WP_Error('wc_missing', 'WooCommerce inactivo.', ['status' => 500]);
        }
        $limit = min(250, max(1, (int) ($request->get_param('limit') ?: 100)));
        $page  = max(1, (int) ($request->get_param('page') ?: 1));
        $args  = ['limit' => $limit, 'page' => $page, 'status' => 'any', 'orderby' => 'date_created', 'order' => 'DESC', 'paginate' => true];
        if ($after = $request->get_param('created_after')) {
            $clean_after = sanitize_text_field((string) $after);
            if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $clean_after)) {
                $args['date_created'] = '>=' . $clean_after;
            }
        }

        $res  = wc_get_orders($args);
        $data = [];
        foreach (($res->orders ?? []) as $order) {
            if (!($order instanceof WC_Order)) continue;
            $first = $order->get_meta('_et_first_platform') ?: ($order->get_meta('_ot_first_platform') ?: 'Directo');
            $first_detail = $order->get_meta('_et_first_detail') ?: ($order->get_meta('_ot_first_detail') ?: '');
            $last = $order->get_meta('_et_last_platform') ?: $first;
            $last_detail = $order->get_meta('_et_last_detail') ?: ($order->get_meta('_ot_last_detail') ?: $first_detail);
            $click_id = $order->get_meta('_et_click_id') ?: ($order->get_meta('_ot_click_id') ?: '');
            $click_id_type = $order->get_meta('_et_click_id_type') ?: ($order->get_meta('_ot_click_id_type') ?: '');
            $device = $order->get_meta('_et_device_type') ?: ($order->get_meta('_ot_device_type') ?: '');
            if (empty($device) && method_exists($order, 'get_customer_user_agent')) {
                $ua = (string) $order->get_customer_user_agent();
                if (!empty($ua)) {
                    if (preg_match('/iPad|Tablet/i', $ua)) {
                        $device = 'tablet';
                    } elseif (preg_match('/Mobile|iPhone|Android|webOS|BlackBerry|IEMobile|Opera Mini/i', $ua)) {
                        $device = 'mobile';
                    } else {
                        $device = 'desktop';
                    }
                }
            }
            $data[] = [
                'order_id'             => $order->get_id(),
                'status'               => $order->get_status(),
                'revenue'              => (float) $order->get_total(),
                'currency'             => $order->get_currency(),
                'date_created'         => $order->get_date_created() ? $order->get_date_created()->date('c') : null,
                'first_platform'       => $first,
                'first_detail'         => $first_detail,
                'last_platform'        => $last,
                'last_detail'          => $last_detail,
                'days_to_purchase'     => (float) ($order->get_meta('_et_days_to_purchase') ?: 0),
                'device_type'          => $device,
                'click_id'             => $click_id ?: null,
                'click_id_type'        => $click_id_type ?: null,
                'payment_method'       => $order->get_payment_method() ?: '',
                'payment_method_title' => $order->get_payment_method_title() ?: '',
                'customer_name'        => trim($order->get_billing_first_name() . ' ' . $order->get_billing_last_name()),
                'customer_email'       => $order->get_billing_email() ?: '',
                'customer_phone'       => $order->get_billing_phone() ?: '',
                'customer_dni'         => self::extract_dni($order),
                'customer_address'     => trim($order->get_billing_address_1() . ' ' . $order->get_billing_address_2()),
                'customer_city'        => $order->get_billing_city() ?: '',
                'customer_postcode'    => $order->get_billing_postcode() ?: '',
                'customer_ip'          => $order->get_customer_ip_address() ?: '',
            ];
        }
        $response = rest_ensure_response($data);
        $response->header('Cache-Control', 'no-store, private');
        $response->header('X-WP-Total', (string) ($res->total ?? 0));
        $response->header('X-WP-TotalPages', (string) ($res->max_num_pages ?? 1));
        return $response;
    }
}

Endtropia_Hub_Connector::init();
