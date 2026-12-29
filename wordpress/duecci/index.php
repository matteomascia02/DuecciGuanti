<?php
get_header();
echo '<main class="fascia pagina"><h1>' . wp_kses_post( is_search() ? 'Risultati per “' . get_search_query() . '”' : ( is_home() ? 'Notizie' : get_the_archive_title() ) ) . '</h1>';
if ( have_posts() ) {
	echo '<div class="mondo">';
	while ( have_posts() ) {
		the_post();
		echo '<article><a href="' . esc_url( get_permalink() ) . '">';
		the_post_thumbnail( 'medium_large' );
		echo '<h3>' . esc_html( get_the_title() ) . '</h3></a>';
		the_excerpt();
		echo '</article>';
	}
	echo '</div>';
	the_posts_pagination();
} else {
	echo '<p>Non abbiamo trovato niente.</p>';
	get_search_form();
}
echo '</main>';
get_footer();
