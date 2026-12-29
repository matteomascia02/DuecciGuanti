<?php
defined( 'ABSPATH' ) || exit;

define( 'DUECCI_VER', wp_get_theme( 'duecci' )->get( 'Version' ) ?: '1.0.0' );

require __DIR__ . '/inc/testi.php';
require __DIR__ . '/inc/personalizza.php';
if ( class_exists( 'WooCommerce' ) ) {
	require __DIR__ . '/inc/negozio.php';
}

add_action( 'after_setup_theme', function () {
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'align-wide' );
	add_theme_support( 'automatic-feed-links' );
	add_theme_support( 'html5', array( 'search-form', 'gallery', 'caption', 'style', 'script' ) );
	add_theme_support( 'woocommerce', array( 'thumbnail_image_width' => 600, 'single_image_width' => 1000 ) );
	add_theme_support( 'wc-product-gallery-zoom' );
	add_theme_support( 'wc-product-gallery-lightbox' );
	add_theme_support( 'wc-product-gallery-slider' );
	register_nav_menus( array( 'principale' => 'Menu in alto', 'piede' => 'Collegamenti in fondo' ) );
} );

add_action( 'wp_enqueue_scripts', function () {
	$u = get_template_directory_uri();
	wp_enqueue_style( 'duecci', "$u/css/stile.css", array(), DUECCI_VER );
	wp_enqueue_style( 'duecci-pagine', "$u/css/pagine.css", array( 'duecci' ), DUECCI_VER );
	wp_enqueue_script( 'duecci', "$u/js/tema.js", array(), DUECCI_VER, array( 'in_footer' => true, 'strategy' => 'defer' ) );
}, 20 );

/* Home: i file della scena 3D partono subito, prima del resto */
add_action( 'wp_head', function () {
	if ( ! is_front_page() ) {
		return;
	}
	$b = get_template_directory_uri() . '/assets/';
	foreach ( array( 'scena.js', 'lente.js', 'forme.js', 'vendor/three.module.min.js', 'vendor/loaders/GLTFLoader.js', 'vendor/loaders/RGBELoader.js', 'vendor/utils/BufferGeometryUtils.js' ) as $f ) {
		printf( '<link rel="modulepreload" href="%s">' . "\n", esc_url( $b . $f ) );
	}
	printf(
		"<script data-no-optimize=\"1\" data-cfasync=\"false\">duecciBase=%s;duecciEst='.glb';duecciPrima={};for(const f of['singer.glb','shears.glb','studio.json','pelle-normale-1k.webp','pelle-colore-1k.webp','pelle-ruvida-1k.webp','legno.webp','oro-rilievo-2k.webp','legno-rilievo.webp'])(duecciPrima[f]=fetch(duecciBase+f)).catch(()=>{})</script>\n<noscript><style>#apri{display:none}</style></noscript>\n",
		wp_json_encode( $b )
	);
}, 2 );
add_action( 'wp_footer', function () {
	if ( is_front_page() ) {
		printf( '<script type="module" data-no-optimize="1" data-cfasync="false" src="%s"></script>' . "\n", esc_url( get_template_directory_uri() . '/assets/apertura.js?ver=' . DUECCI_VER ) );
	}
}, 30 );

add_action( 'wp_head', function () {
	foreach ( array( 'bodoni', 'instrument' ) as $f ) {
		printf( '<link rel="preload" as="font" type="font/woff2" crossorigin href="%s">' . "\n", esc_url( get_template_directory_uri() . "/font/$f.woff2" ) );
	}
	if ( ! has_site_icon() ) {
		echo "<link rel=\"icon\" href=\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32'/%3E%3Ctext x='16' y='24' font-family='Didot,serif' font-size='24' text-anchor='middle' fill='%23fff'%3ED%3C/text%3E%3C/svg%3E\">\n";
	}
}, 1 );

/* Pagina fatta con Elementor: la lasciamo a tutta larghezza, il titolo lo mette lei */
function duecci_elementor( $id = 0 ) {
	return 'builder' === get_post_meta( $id ?: get_the_ID(), '_elementor_edit_mode', true ) && did_action( 'elementor/loaded' );
}

/* Collegamento a una pagina per slug, solo se esiste ed è pubblica */
function duecci_pagina( $slug ) {
	$p = get_page_by_path( $slug );
	return $p && 'publish' === $p->post_status ? get_permalink( $p ) : '';
}

/* Menu di partenza, finché non se ne sceglie uno in Aspetto > Menu */
function duecci_menu_base() {
	$h = is_front_page() ? '' : home_url( '/' );
	$v = array( "$h#storia" => 'Storia' );
	if ( class_exists( 'WooCommerce' ) ) {
		foreach ( array( 'donna' => 'Donna', 'uomo' => 'Uomo' ) as $k => $n ) {
			$l = duecci_link_linea( $k );
			if ( $l ) {
				$v[ $l ] = $n;
			}
		}
		$v[ wc_get_page_permalink( 'shop' ) ] = 'Negozio';
	}
	$v += array( "$h#dannunzio" => 'D’Annunzio', "$h#eventi" => 'Eventi', "$h#contatti" => 'Contatti' );
	echo '<ul>';
	foreach ( $v as $l => $n ) {
		printf( '<li><a href="%s">%s</a></li>', esc_url( $l ), esc_html( $n ) );
	}
	echo '</ul>';
}

/* Modulo contatti: quello scelto in Personalizza, altrimenti il primo di Contact Form 7 */
function duecci_modulo() {
	$s = trim( duecci( 'modulo' ) );
	if ( ! $s && shortcode_exists( 'contact-form-7' ) ) {
		$f = get_posts( array( 'post_type' => 'wpcf7_contact_form', 'numberposts' => 1, 'orderby' => 'ID', 'order' => 'ASC' ) );
		if ( $f ) {
			$s = '[contact-form-7 id="' . $f[0]->ID . '"]';
		}
	}
	if ( $s ) {
		echo '<div class="modulo">' . do_shortcode( $s ) . '</div>';
	} elseif ( current_user_can( 'edit_theme_options' ) ) {
		echo '<p>Attiva Contact Form 7 e crea un modulo: comparirà qui. Questo avviso lo vedi solo tu.</p>';
	}
}
