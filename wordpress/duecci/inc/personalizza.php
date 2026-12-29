<?php
defined( 'ABSPATH' ) || exit;

add_action( 'customize_register', function ( $c ) {
	$c->add_panel( 'duecci', array( 'title' => 'Home Duecci', 'description' => 'Testi e foto della pagina iniziale. L’animazione 3D non si tocca da qui.', 'priority' => 20 ) );
	foreach ( duecci_campi() as $s => $x ) {
		$c->add_section( "duecci_$s", array( 'title' => $x[0], 'panel' => 'duecci' ) );
		foreach ( $x[1] as $k => $f ) {
			list( $nome, $tipo, $base ) = $f;
			$id = "duecci_$k";
			$c->add_setting( $id, array(
				'default'           => $base,
				'sanitize_callback' => 'a' === $tipo ? 'wp_kses_post' : ( 'i' === $tipo ? 'esc_url_raw' : ( 'u' === $tipo ? 'duecci_pulisci_url' : 'sanitize_text_field' ) ),
			) );
			$a = array( 'label' => $nome, 'section' => "duecci_$s" );
			if ( 'i' === $tipo ) {
				$c->add_control( new WP_Customize_Image_Control( $c, $id, $a ) );
			} else {
				$c->add_control( $id, $a + array( 'type' => 'a' === $tipo ? 'textarea' : 'text' ) );
			}
		}
	}
} );
function duecci_pulisci_url( $v ) {
	$v = trim( $v );
	return $v && '/' === $v[0] ? sanitize_text_field( $v ) : esc_url_raw( $v );
}
