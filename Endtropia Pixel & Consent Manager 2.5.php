/**
 * Plugin Name: Endtropia Pixel & Consent Manager
 * Description: Sistema ultraligero de píxeles y consentimiento oficial de Endtropia. Google Ads Enhanced Conversions (+34 format), Consent Mode v2 nativo sin plugins, Meta CAPI y GA4.
 * Author: Endtropia
 * Version: 2.5
 * Author URI: https://endtropia.com
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/* ------------------------------------------------------------------ */
/* 1. CONFIGURACIÓN DE LA TIENDA                                       */
/* ------------------------------------------------------------------ */
function et_px_cfg() {
	return array(
		'ga4'        => 'G-SPWSZTWCNB',
		'ads_id'     => 'AW-943886199',
		'ads_label'  => 'f-tlCMKCj8cCEPeeisID',
		'merchant'   => '213588025',
		'meta_pixel' => '988407958919342',
		'meta_test'  => '',                    // dejar vacío en producción
		'uet'        => '134596197',
		'country'    => 'ES',
		'language'   => 'es',
		'skip_roles' => array( 'administrator' ), // no medir visitas de administradores
	);
}

/* ------------------------------------------------------------------ */
/* 2. HELPERS                                                          */
/* ------------------------------------------------------------------ */
function et_px_skip() {
	$c = et_px_cfg();
	if ( ! is_user_logged_in() || empty( $c['skip_roles'] ) ) {
		return false;
	}
	$u = wp_get_current_user();
	return (bool) array_intersect( $c['skip_roles'], (array) $u->roles );
}

function et_px_print( $js ) {
	if ( '' !== $js ) {
		echo '<script>' . $js . '</script>' . "\n";
	}
}

function et_px_json( $data ) {
	return wp_json_encode( $data, JSON_UNESCAPED_UNICODE );
}

function et_px_item( $product, $qty = 1, $price = null ) {
	$base  = $product->get_parent_id() ? $product->get_parent_id() : $product->get_id();
	$cats  = wp_get_post_terms( $base, 'product_cat', array( 'fields' => 'names' ) );
	$price = null === $price ? (float) wc_get_price_excluding_tax( $product ) : (float) $price;
	return array(
		'id'       => (string) apply_filters( 'et_px_product_id', $product->get_id(), $product ),
		'name'     => $product->get_name(),
		'category' => is_wp_error( $cats ) || empty( $cats ) ? '' : $cats[0],
		'price'    => round( $price, 2 ),
		'quantity' => (int) $qty,
	);
}

function et_px_order() {
	static $found = false;
	if ( false !== $found ) {
		return $found;
	}
	$found = null;
	if ( function_exists( 'is_order_received_page' ) && is_order_received_page() ) {
		$id    = absint( get_query_var( 'order-received' ) );
		$order = $id ? wc_get_order( $id ) : null;
		$key   = isset( $_GET['key'] ) ? wc_clean( wp_unslash( $_GET['key'] ) ) : '';
		if ( $order && $key && hash_equals( $order->get_order_key(), $key ) && ! $order->has_status( 'failed' ) ) {
			$found = $order;
		}
	}
	return $found;
}

function et_px_order_data( $order ) {
	$items = array();
	$ids   = array();
	$cont  = array();
	foreach ( $order->get_items() as $oi ) {
		$p = $oi->get_product();
		if ( ! $p ) {
			continue;
		}
		$it      = et_px_item( $p, $oi->get_quantity(), $order->get_item_subtotal( $oi, false, true ) );
		$ids[]   = $it['id'];
		$cont[]  = array( 'id' => $it['id'], 'quantity' => $it['quantity'], 'item_price' => $it['price'] );
		$items[] = array( 'item_id' => $it['id'], 'item_name' => $it['name'], 'item_category' => $it['category'], 'price' => $it['price'], 'quantity' => $it['quantity'] );
	}
	return array(
		'items'    => $items,
		'ids'      => $ids,
		'contents' => $cont,
		'value'    => round( (float) $order->get_subtotal(), 2 ),
		'currency' => $order->get_currency(),
		'oid'      => (string) $order->get_order_number(),
		'tax'      => (float) $order->get_total_tax(),
		'shipping' => (float) $order->get_shipping_total(),
	);
}

function et_px_sha( $v ) {
	$v = strtolower( trim( (string) $v ) );
	return '' === $v ? '' : hash( 'sha256', $v );
}

function et_px_clean_phone( $phone, $country = 'ES' ) {
	$clean = preg_replace( '/\D/', '', (string) $phone );
	if ( empty( $clean ) ) return '';
	if ( 9 === strlen( $clean ) && 'ES' === $country ) {
		return '+34' . $clean;
	}
	if ( '+' !== substr( trim( (string) $phone ), 0, 1 ) ) {
		return '+' . $clean;
	}
	return '+' . $clean;
}

/* ------------------------------------------------------------------ */
/* 3. <head>: etiquetas base + Consent Mode v2 Nativo                  */
/* ------------------------------------------------------------------ */
add_action( 'wp_head', function () {
	if ( is_admin() || et_px_skip() ) {
		return;
	}
	$c     = et_px_cfg();
	$uid   = is_user_logged_in() ? (string) get_current_user_id() : '';
	$gcfg  = $uid ? array( 'user_id' => $uid ) : new stdClass();
	$order = et_px_order();

	$adv = array();
	if ( $order ) {
		$adv = array_filter( array(
			'em'      => trim( strtolower( $order->get_billing_email() ) ),
			'ph'      => et_px_clean_phone( $order->get_billing_phone(), $order->get_billing_country() ),
			'fn'      => trim( strtolower( $order->get_billing_first_name() ) ),
			'ln'      => trim( strtolower( $order->get_billing_last_name() ) ),
			'ct'      => trim( strtolower( $order->get_billing_city() ) ),
			'zp'      => trim( $order->get_billing_postcode() ),
			'country' => trim( strtolower( $order->get_billing_country() ) ),
		) );
	} elseif ( $uid ) {
		$adv = array( 'external_id' => $uid );
	}
	$adv = empty( $adv ) ? new stdClass() : $adv;

	$js  = "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}";
	// Consent Mode v2 por defecto en denied (sin depender de plugins)
	$js .= "gtag('consent','default',{'ad_storage':'denied','ad_user_data':'denied','ad_personalization':'denied','analytics_storage':'denied','wait_for_update':500});";
	$js .= "gtag('set','ads_data_redaction',true);gtag('set','url_passthrough',true);";
	$js .= "window.uetq=window.uetq||[];uetq.push('consent','default',{'ad_storage':'denied'});";
	$js .= "gtag('js',new Date());";
	$js .= "gtag('config'," . et_px_json( $c['ga4'] ) . "," . et_px_json( $gcfg ) . ");";
	$js .= "gtag('config'," . et_px_json( $c['ads_id'] ) . ");";
	$js .= "(function(){var s=document.createElement('script');s.async=1;s.src='https://www.googletagmanager.com/gtag/js?id=" . esc_js( $c['ga4'] ) . "';document.head.appendChild(s);})();";

	// Meta Pixel
	$js .= "!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};" .
		"if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;" .
		"s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');";
	$js .= "fbq('consent','revoke');";
	$js .= "fbq('init'," . et_px_json( $c['meta_pixel'] ) . "," . et_px_json( $adv ) . ");fbq('track','PageView');";

	// Microsoft UET
	$js .= "(function(w,d,t,r,u){var f,n,i;w[u]=w[u]||[],f=function(){var o={ti:" . et_px_json( $c['uet'] ) . ",enableAutoSpaTracking:true};" .
		"o.q=w[u],w[u]=new UET(o),w[u].push('pageLoad')},n=d.createElement(t),n.src=r,n.async=1," .
		"n.onload=n.onreadystatechange=function(){var s=this.readyState;s&&s!=='loaded'&&s!=='complete'||(f(),n.onload=n.onreadystatechange=null)}," .
		"i=d.getElementsByTagName(t)[0],i.parentNode.insertBefore(n,i)})(window,document,'script','//bat.bing.com/bat.js','uetq');";

	// Sistema de actualización de consentimiento nativo mediante localStorage
	$js .= "(function(){" .
		"function applyConsent(granted){" .
		"  var status = granted ? 'granted' : 'denied';" .
		"  gtag('consent','update',{'ad_storage':status,'ad_user_data':status,'ad_personalization':status,'analytics_storage':status});" .
		"  uetq.push('consent','update',{'ad_storage':status});" .
		"  if(window.fbq) fbq('consent', granted ? 'grant' : 'revoke');" .
		"}" .
		"window.etApplyConsent = applyConsent;" .
		"var saved = localStorage.getItem('et_consent');" .
		"if(saved === 'granted'){ applyConsent(true); }" .
		"else if(saved === 'denied'){ applyConsent(false); }" .
		"})();";

	et_px_print( $js );
}, 1 );

/* ------------------------------------------------------------------ */
/* 4. Carrito sin AJAX (cookie temporal de 5 min)                      */
/* ------------------------------------------------------------------ */
add_action( 'woocommerce_add_to_cart', function ( $key, $product_id, $qty, $variation_id ) {
	if ( wp_doing_ajax() || headers_sent() ) {
		return;
	}
	$prev = isset( $_COOKIE['et_px_atc'] ) ? json_decode( wp_unslash( $_COOKIE['et_px_atc'] ), true ) : array();
	$prev = is_array( $prev ) ? $prev : array();
	$prev[] = array( 'id' => (int) ( $variation_id ? $variation_id : $product_id ), 'qty' => (int) $qty );
	setcookie( 'et_px_atc', wp_json_encode( array_slice( $prev, -10 ) ), time() + 300, '/', '', is_ssl(), false );
}, 10, 4 );

/* ------------------------------------------------------------------ */
/* 5. Footer: eventos ecommerce + Micro-Banner Nativo                  */
/* ------------------------------------------------------------------ */
add_action( 'wp_footer', function () {
	if ( is_admin() || et_px_skip() || ! function_exists( 'WC' ) ) {
		return;
	}
	$c   = et_px_cfg();
	$cur = get_woocommerce_currency();
	$js  = '';

	// Mapa de productos
	$map = array();
	global $wp_query;
	if ( $wp_query && ! empty( $wp_query->posts ) ) {
		foreach ( $wp_query->posts as $post ) {
			if ( 'product' === $post->post_type ) {
				$p = wc_get_product( $post );
				if ( $p ) {
					$map[ $p->get_id() ] = et_px_item( $p );
				}
			}
		}
	}
	$js .= "window.etPx={products:" . et_px_json( empty( $map ) ? new stdClass() : $map ) . ",cur:" . et_px_json( $cur ) . "};" .
		"if(window.jQuery){jQuery(document.body).on('added_to_cart',function(e,fr,h,btn){if(!btn)return;" .
		"var id=btn.data('product_id'),q=parseInt(btn.data('quantity')||1,10),it=Object.assign({id:String(id)},etPx.products[id]||{});" .
		"var v=(it.price||0)*q;" .
		"if(typeof gtag==='function')gtag('event','add_to_cart',{currency:etPx.cur,value:v,items:[{item_id:it.id,item_name:it.name,item_category:it.category,price:it.price,quantity:q}]});" .
		"if(typeof fbq==='function')fbq('track','AddToCart',{content_ids:[it.id],content_type:'product',content_name:it.name,value:v,currency:etPx.cur});" .
		"if(window.uetq)uetq.push('event','add_to_cart',{revenue_value:v,currency:etPx.cur});});}";

	// Productos sin AJAX
	if ( ! empty( $_COOKIE['et_px_atc'] ) ) {
		$queue = json_decode( wp_unslash( $_COOKIE['et_px_atc'] ), true );
		if ( is_array( $queue ) ) {
			foreach ( $queue as $q ) {
				$p = wc_get_product( absint( isset( $q['id'] ) ? $q['id'] : 0 ) );
				if ( ! $p ) continue;
				$it  = et_px_item( $p, absint( isset( $q['qty'] ) ? $q['qty'] : 1 ) );
				$val = $it['price'] * $it['quantity'];
				$js .= "gtag('event','add_to_cart',{currency:" . et_px_json( $cur ) . ",value:$val,items:[" . et_px_json( array(
					'item_id' => $it['id'], 'item_name' => $it['name'], 'item_category' => $it['category'], 'price' => $it['price'], 'quantity' => $it['quantity'],
				) ) . "]});" .
				"fbq('track','AddToCart',{content_ids:[" . et_px_json( $it['id'] ) . "],content_type:'product',content_name:" . et_px_json( $it['name'] ) . ",value:$val,currency:" . et_px_json( $cur ) . "});" .
				"uetq.push('event','add_to_cart',{revenue_value:$val,currency:" . et_px_json( $cur ) . "});";
			}
		}
		$js .= "document.cookie='et_px_atc=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';";
	}

	// view_item
	if ( is_product() ) {
		$p = wc_get_product( get_queried_object_id() );
		if ( $p ) {
			$it  = et_px_item( $p );
			$js .= "gtag('event','view_item',{currency:" . et_px_json( $cur ) . ",value:{$it['price']},items:[" . et_px_json( array(
				'item_id' => $it['id'], 'item_name' => $it['name'], 'item_category' => $it['category'], 'price' => $it['price'],
			) ) . "]});" .
			"fbq('track','ViewContent',{content_ids:[" . et_px_json( $it['id'] ) . "],content_type:'product',content_name:" . et_px_json( $it['name'] ) . ",value:{$it['price']},currency:" . et_px_json( $cur ) . "});";
		}
	}

	// begin_checkout
	if ( is_checkout() && ! is_order_received_page() && WC()->cart && ! WC()->cart->is_empty() ) {
		$items = array();
		$ids   = array();
		foreach ( WC()->cart->get_cart() as $ci ) {
			$it      = et_px_item( $ci['data'], $ci['quantity'] );
			$ids[]   = $it['id'];
			$items[] = array( 'item_id' => $it['id'], 'item_name' => $it['name'], 'item_category' => $it['category'], 'price' => $it['price'], 'quantity' => $it['quantity'] );
		}
		$val = round( (float) WC()->cart->get_subtotal(), 2 );
		$js .= "gtag('event','begin_checkout',{currency:" . et_px_json( $cur ) . ",value:$val,items:" . et_px_json( $items ) . "});" .
			"fbq('track','InitiateCheckout',{content_ids:" . et_px_json( $ids ) . ",content_type:'product',num_items:" . count( $ids ) . ",value:$val,currency:" . et_px_json( $cur ) . "});" .
			"uetq.push('event','begin_checkout',{revenue_value:$val,currency:" . et_px_json( $cur ) . "});";
	}

	// purchase
	$order = et_px_order();
	if ( $order ) {
		$pre = $js;
		$js  = '';
		$d   = et_px_order_data( $order );
		$eid = 'purchase_' . $order->get_id();

		// Enhanced Conversions con formato internacional E.164 (+34)
		$phone_e164 = et_px_clean_phone( $order->get_billing_phone(), $order->get_billing_country() );
		$ud = array_filter( array(
			'email'        => trim( strtolower( $order->get_billing_email() ) ),
			'phone_number' => $phone_e164,
			'address'      => array_filter( array(
				'first_name'  => trim( strtolower( $order->get_billing_first_name() ) ),
				'last_name'   => trim( strtolower( $order->get_billing_last_name() ) ),
				'street'      => trim( strtolower( $order->get_billing_address_1() ) ),
				'city'        => trim( strtolower( $order->get_billing_city() ) ),
				'postal_code' => trim( $order->get_billing_postcode() ),
				'country'     => trim( strtolower( $order->get_billing_country() ) ),
			) ),
		) );
		$js .= "gtag('set','user_data'," . et_px_json( $ud ) . ");";

		// Google Ads
		$js .= "gtag('event','conversion'," . et_px_json( array(
			'send_to'          => $c['ads_id'] . '/' . $c['ads_label'],
			'value'            => $d['value'],
			'currency'         => $d['currency'],
			'transaction_id'   => $d['oid'],
			'aw_merchant_id'   => $c['merchant'],
			'aw_feed_country'  => $c['country'],
			'aw_feed_language' => $c['language'],
			'items'            => array_map( function ( $i ) {
				return array( 'id' => $i['item_id'], 'quantity' => $i['quantity'], 'price' => $i['price'] );
			}, $d['items'] ),
		) ) . ");";

		// GA4
		$js .= "gtag('event','purchase'," . et_px_json( array(
			'send_to'        => $c['ga4'],
			'transaction_id' => $d['oid'],
			'value'          => $d['value'],
			'currency'       => $d['currency'],
			'tax'            => $d['tax'],
			'shipping'       => $d['shipping'],
			'items'          => $d['items'],
		) ) . ");";

		// Meta
		$js .= "fbq('track','Purchase'," . et_px_json( array(
			'content_ids'  => $d['ids'],
			'content_type' => 'product',
			'contents'     => $d['contents'],
			'num_items'    => count( $d['ids'] ),
			'value'        => $d['value'],
			'currency'     => $d['currency'],
		) ) . "," . et_px_json( array( 'eventID' => $eid ) ) . ");";

		// Microsoft UET
		$js .= "uetq.push('event','purchase',{revenue_value:{$d['value']},currency:" . et_px_json( $d['currency'] ) . "});";

		// Meta CAPI
		$dt = $order->get_date_created();
		if ( $dt && ( time() - $dt->getTimestamp() ) < HOUR_IN_SECONDS ) {
			et_px_capi_purchase( $order, $eid, $d );
		}

		$js = $pre . "var dup=false,k='etpx_" . (int) $order->get_id() . "';try{dup=!!localStorage.getItem(k);localStorage.setItem(k,'1');}catch(e){}if(!dup){" . $js . "}";
	}

	et_px_print( $js );

	// Micro-banner de consentimiento nativo
	?>
	<div id="et-consent-banner" style="display:none;position:fixed;bottom:20px;right:20px;max-width:360px;background:#0f172a;color:#f8fafc;padding:16px;border-radius:12px;box-shadow:0 10px 25px -5px rgba(0,0,0,0.4);border:1px solid #1e293b;z-index:999999;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13px;line-height:1.4;">
		<p style="margin:0 0 12px;color:#cbd5e1;">Utilizamos cookies analíticas y publicitarias para mejorar tu experiencia de compra.</p>
		<div style="display:flex;gap:8px;justify-content:flex-end;">
			<button onclick="etSetConsent(false)" style="background:transparent;border:1px solid #334155;color:#cbd5e1;padding:6px 12px;border-radius:6px;cursor:pointer;font-size:12px;">Rechazar</button>
			<button onclick="etSetConsent(true)" style="background:#2563eb;border:none;color:#fff;padding:6px 14px;border-radius:6px;cursor:pointer;font-weight:600;font-size:12px;">Aceptar</button>
		</div>
	</div>
	<script>
	(function(){
		var b = document.getElementById('et-consent-banner');
		if(!localStorage.getItem('et_consent')){
			b.style.display = 'block';
		}
		window.etSetConsent = function(granted){
			localStorage.setItem('et_consent', granted ? 'granted' : 'denied');
			b.style.display = 'none';
			if(window.etApplyConsent) window.etApplyConsent(granted);
		};
	})();
	</script>
	<?php
}, 99 );

/* ------------------------------------------------------------------ */
/* 6. Meta CAPI                                                        */
/* ------------------------------------------------------------------ */
function et_px_capi_purchase( $order, $event_id, $d ) {
	if ( ! defined( 'ET_PX_META_TOKEN' ) || ! ET_PX_META_TOKEN ) {
		return;
	}
	$c     = et_px_cfg();
	$phone = preg_replace( '/\D/', '', $order->get_billing_phone() );
	if ( 9 === strlen( $phone ) && 'ES' === $order->get_billing_country() ) {
		$phone = '34' . $phone;
	}

	$ip  = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
	$ua  = isset( $_SERVER['HTTP_USER_AGENT'] ) ? sanitize_text_field( wp_unslash( $_SERVER['HTTP_USER_AGENT'] ) ) : '';
	$fbp = isset( $_COOKIE['_fbp'] ) ? sanitize_text_field( wp_unslash( $_COOKIE['_fbp'] ) ) : '';
	$fbc = isset( $_COOKIE['_fbc'] ) ? sanitize_text_field( wp_unslash( $_COOKIE['_fbc'] ) ) : '';

	$user = array_filter( array(
		'em'                => array( et_px_sha( $order->get_billing_email() ) ),
		'ph'                => $phone ? array( et_px_sha( $phone ) ) : '',
		'fn'                => array( et_px_sha( $order->get_billing_first_name() ) ),
		'ln'                => array( et_px_sha( $order->get_billing_last_name() ) ),
		'ct'                => array( et_px_sha( $order->get_billing_city() ) ),
		'zp'                => array( et_px_sha( $order->get_billing_postcode() ) ),
		'country'           => array( et_px_sha( $order->get_billing_country() ) ),
		'client_ip_address' => $ip,
		'client_user_agent' => $ua,
		'fbp'               => $fbp,
		'fbc'               => $fbc,
	) );

	$body = array(
		'data' => array( array(
			'event_name'       => 'Purchase',
			'event_time'       => time(),
			'event_id'         => $event_id,
			'action_source'    => 'website',
			'event_source_url' => $order->get_checkout_order_received_url(),
			'user_data'        => $user,
			'custom_data'      => array(
				'currency'     => $d['currency'],
				'value'        => $d['value'],
				'content_type' => 'product',
				'contents'     => $d['contents'],
				'num_items'    => count( $d['contents'] ),
				'order_id'     => $d['oid'],
			),
		) ),
	);
	if ( $c['meta_test'] ) {
		$body['test_event_code'] = $c['meta_test'];
	}

	wp_remote_post(
		'https://graph.facebook.com/v21.0/' . $c['meta_pixel'] . '/events?access_token=' . rawurlencode( ET_PX_META_TOKEN ),
		array( 'timeout' => 5, 'blocking' => false, 'headers' => array( 'Content-Type' => 'application/json' ), 'body' => wp_json_encode( $body ) )
	);
}

