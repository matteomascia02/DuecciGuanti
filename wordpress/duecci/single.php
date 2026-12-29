<?php
get_header();
while ( have_posts() ) {
	the_post();
	echo '<main class="fascia pagina"><h1>' . esc_html( get_the_title() ) . '</h1><p class="data">' . esc_html( get_the_date() ) . '</p><div class="testo">';
	the_post_thumbnail( 'large' );
	the_content();
	wp_link_pages();
	echo '</div>';
	if ( comments_open() || get_comments_number() ) {
		comments_template();
	}
	echo '</main>';
}
get_footer();
