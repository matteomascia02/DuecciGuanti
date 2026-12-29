</div>
<footer class="fascia nero">
	<p class="logo" role="img" aria-label="Duecci Guanti"></p>
	<?php duecci_testo( 'legale' ); duecci_testo( 'spedizioni' ); ?>
	<p class="link"><?php
	foreach ( array( 'instagram' => 'Instagram', 'facebook' => 'Facebook', 'youtube' => 'YouTube', 'linkedin' => 'LinkedIn' ) as $k => $n ) {
		if ( duecci( $k ) ) {
			printf( '<a href="%s" rel="noopener">%s</a>', esc_url( duecci( $k ) ), esc_html( $n ) );
		}
	}
	if ( ! has_nav_menu( 'piede' ) ) {
		foreach ( array( 'termini-e-condizioni-di-vendita-generali' => 'Condizioni di vendita', 'privacy-policy' => 'Privacy Policy', 'cookie-policy' => 'Cookie Policy' ) as $s => $n ) {
			$u = duecci_pagina( $s );
			if ( $u ) {
				printf( '<a href="%s">%s</a>', esc_url( $u ), esc_html( $n ) );
			}
		}
	}
	?></p>
	<?php
	wp_nav_menu( array( 'theme_location' => 'piede', 'container' => false, 'depth' => 1, 'menu_class' => 'link', 'fallback_cb' => false ) );
	if ( shortcode_exists( 'language-switcher' ) ) {
		echo '<div class="lingue">' . do_shortcode( '[language-switcher]' ) . '</div>';
	}
	?>
	<details><summary>Crediti 3D</summary><p>“Singer 15 - Old Sewing Machine” di <a href="https://sketchfab.com/3d-models/singer-15-old-sewing-machine-65e18a7f558c42b28cf090858071b744">Pepego</a> e “Tailor's Scissors” di <a href="https://sketchfab.com/3d-models/tailors-scissors-2318ed5e22a2420a9ddaa914333f8fbf">shuvalov.di</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, modificati. Foto della pelle e luci da studio: Poly Haven; legno: ambientCG; entrambi CC0.</p></details>
</footer>
<?php wp_footer(); ?>
</body>
</html>
