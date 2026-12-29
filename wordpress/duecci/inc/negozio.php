<?php
defined( 'ABSPATH' ) || exit;

/* ---------- linee: donna, uomo, D'Annunzio (sono i tag prodotto del sito) ---------- */
function duecci_linee() {
	static $l;
	if ( null === $l ) {
		$l = array();
		foreach ( array( 'donna' => 'Donna', 'uomo' => 'Uomo', 'dannunzio' => 'D’Annunzio' ) as $k => $n ) {
			$t = get_term_by( 'slug', duecci( "tag_$k" ), 'product_tag' );
			if ( $t ) {
				$l[ $k ] = array( 'nome' => $n, 'id' => $t->term_id, 'link' => get_term_link( $t ) );
			}
		}
	}
	return $l;
}
function duecci_link_linea( $k ) {
	$l = duecci_linee();
	return isset( $l[ $k ] ) ? $l[ $k ]['link'] : '';
}

/* ---------- scheda nella griglia ---------- */
function duecci_carta( $p ) {
	$g = array();
	foreach ( duecci_linee() as $k => $l ) {
		if ( in_array( $l['id'], $p->get_tag_ids(), true ) ) {
			$g[] = $k;
		}
	}
	printf(
		'<a class="pr" href="%s" data-g="%s"><div class="f">%s</div><span><b>%s</b><i>%s</i></span><em></em></a>',
		esc_url( $p->get_permalink() ),
		esc_attr( implode( ' ', $g ) ),
		$p->get_image( 'woocommerce_thumbnail', array( 'loading' => 'lazy' ) ), // phpcs:ignore
		esc_html( $p->get_name() ),
		wp_kses_post( $p->is_in_stock() ? $p->get_price_html() : 'Esaurito' )
	);
}
function duecci_prodotti( $linea = '' ) {
	$a = array( 'status' => 'publish', 'visibility' => 'catalog', 'limit' => 200, 'orderby' => 'menu_order', 'order' => 'ASC' );
	if ( $linea ) {
		$a['tag'] = array( duecci( "tag_$linea" ) );
	}
	return wc_get_products( $a );
}

/* ---------- pagine del negozio ---------- */
remove_action( 'woocommerce_before_main_content', 'woocommerce_output_content_wrapper', 10 );
remove_action( 'woocommerce_after_main_content', 'woocommerce_output_content_wrapper_end', 10 );
remove_action( 'woocommerce_before_main_content', 'woocommerce_breadcrumb', 20 );
remove_action( 'woocommerce_sidebar', 'woocommerce_get_sidebar', 10 );
add_action( 'woocommerce_before_main_content', function () { echo '<main class="fascia pagina negozio">'; }, 10 );
add_action( 'woocommerce_after_main_content', function () { echo '</main>'; }, 10 );

remove_action( 'woocommerce_before_shop_loop', 'woocommerce_result_count', 20 );
add_action( 'woocommerce_before_shop_loop', function () {
	$q = get_queried_object();
	$ora = $q instanceof WP_Term ? $q->term_id : 0;
	echo '<nav class="linee" aria-label="Linee">';
	printf( '<a href="%s"%s>Tutti</a>', esc_url( wc_get_page_permalink( 'shop' ) ), $ora ? '' : ' aria-current="page"' );
	foreach ( duecci_linee() as $l ) {
		printf( '<a href="%s"%s>%s</a>', esc_url( $l['link'] ), $ora === $l['id'] ? ' aria-current="page"' : '', esc_html( $l['nome'] ) );
	}
	echo '</nav>';
}, 15 );
add_filter( 'loop_shop_per_page', function () { return 40; }, 20 );
add_filter( 'loop_shop_columns', function () { return 4; } );

/* nella griglia del negozio la stessa scheda della home */
foreach ( array(
	array( 'before_shop_loop_item', 'woocommerce_template_loop_product_link_open', 10 ),
	array( 'before_shop_loop_item_title', 'woocommerce_show_product_loop_sale_flash', 10 ),
	array( 'before_shop_loop_item_title', 'woocommerce_template_loop_product_thumbnail', 10 ),
	array( 'shop_loop_item_title', 'woocommerce_template_loop_product_title', 10 ),
	array( 'after_shop_loop_item_title', 'woocommerce_template_loop_rating', 5 ),
	array( 'after_shop_loop_item_title', 'woocommerce_template_loop_price', 10 ),
	array( 'after_shop_loop_item', 'woocommerce_template_loop_product_link_close', 5 ),
	array( 'after_shop_loop_item', 'woocommerce_template_loop_add_to_cart', 10 ),
) as $h ) {
	remove_action( 'woocommerce_' . $h[0], $h[1], $h[2] );
}
add_action( 'woocommerce_before_shop_loop_item', function () {
	global $product;
	duecci_carta( $product );
} );

/* scheda prodotto */
remove_action( 'woocommerce_after_single_product_summary', 'woocommerce_upsell_display', 15 );
add_filter( 'woocommerce_output_related_products_args', function ( $a ) { return array( 'posts_per_page' => 4, 'columns' => 4 ) + $a; } );
add_filter( 'woocommerce_product_tabs', function ( $t ) { unset( $t['additional_information'] ); return $t; }, 20 ); // taglie e colori si scelgono già sopra
remove_action( 'woocommerce_single_product_summary', 'woocommerce_template_single_meta', 40 ); // i tag sono già nel menu
/* alcune descrizioni hanno pezzi di codice rimasti dal vecchio editor: teniamo solo il testo */
function duecci_ripulisci( $h ) {
	if ( strpos( $h, 'elementor-' ) === false ) {
		return $h;
	}
	$h = preg_replace( '/<div class="elementor-[^>]*?(?=<p|<ul|<h\d|>)>?/', '', $h );
	return wp_kses( str_replace( '</div>', '', $h ), array( 'p' => array(), 'br' => array(), 'strong' => array(), 'b' => array(), 'em' => array(), 'ul' => array(), 'li' => array(), 'a' => array( 'href' => array() ) ) );
}
add_filter( 'woocommerce_short_description', 'duecci_ripulisci', 5 );
/* "Conosci la tua taglia?" e le tabelle colore: da bottoni a collegamenti semplici */
add_filter( 'woocommerce_short_description', function ( $h ) {
	return preg_replace( '#(<a\b[^>]*>)\s*<button[^>]*>(.*?)</button>\s*</a>#is', '$1$2</a>', $h );
}, 4 );
add_filter( 'the_content', function ( $h ) { return is_product() && in_the_loop() ? duecci_ripulisci( $h ) : $h; }, 5 );

/* ---------- carrello laterale, sempre aggiornato ---------- */
add_action( 'wp_enqueue_scripts', function () { wp_enqueue_script( 'wc-cart-fragments' ); }, 30 );
function duecci_conta() {
	return '<b id="conta">' . ( WC()->cart ? (int) WC()->cart->get_cart_contents_count() : 0 ) . '</b>';
}
add_filter( 'woocommerce_add_to_cart_fragments', function ( $f ) {
	$f['#conta'] = duecci_conta();
	return $f;
} );
add_action( 'wp_footer', function () {
	if ( is_cart() || is_checkout() ) {
		return;
	}
	echo '<dialog id="carrello" aria-labelledby="k-t"><h2 id="k-t">Carrello</h2><div class="widget_shopping_cart_content">';
	woocommerce_mini_cart();
	echo '</div><button class="x" type="button" aria-label="Chiudi">×</button></dialog>';
}, 5 );
