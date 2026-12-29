<?php
// La pagina "Contatti" usa gli stessi dati e lo stesso modulo della home.
get_header();
echo '<main class="fascia pagina"><h1>' . esc_html( get_the_title() ) . '</h1>';
get_template_part( 'parti/contatti' );
echo '</main>';
get_footer();
