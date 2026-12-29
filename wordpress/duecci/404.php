<?php
get_header();
?>
<main class="fascia pagina"><h1>Questa pagina non c’è</h1><p>Forse è stata spostata. Da qui puoi ripartire:</p>
<p class="tasti"><a class="t pieno" href="<?php echo esc_url( home_url( '/' ) ); ?>">Pagina iniziale</a><?php if ( function_exists( 'wc_get_page_permalink' ) ) : ?><a class="t" href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>">Negozio</a><?php endif; ?></p></main>
<?php
get_footer();
