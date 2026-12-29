<?php
get_header();
while ( have_posts() ) {
	the_post();
	if ( duecci_elementor() ) {
		echo '<main class="pagina elementor-larga">';
		the_content();
		echo '</main>';
	} else {
		echo '<main class="fascia pagina"><h1>' . esc_html( get_the_title() ) . '</h1><div class="testo">';
		the_content();
		wp_link_pages();
		echo '</div></main>';
	}
}
get_footer();
