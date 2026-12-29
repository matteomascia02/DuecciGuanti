<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width,initial-scale=1">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php
wp_body_open();
if ( is_front_page() ) {
	get_template_part( 'parti/logo-apertura' );
}
?>
<a class="salta" href="#contenuto">Vai al contenuto</a>
<header id="testa"<?php echo is_front_page() ? '' : ' class="chiara"'; ?>>
	<a class="logo" href="<?php echo esc_url( home_url( '/' ) ); ?>" aria-label="Duecci Guanti, pagina iniziale"></a>
	<nav id="menu" aria-label="Principale"><?php wp_nav_menu( array( 'theme_location' => 'principale', 'container' => false, 'depth' => 2, 'items_wrap' => '<ul>%3$s</ul>', 'fallback_cb' => 'duecci_menu_base' ) ); ?></nav>
	<?php if ( function_exists( 'duecci_conta' ) ) : ?>
	<a id="apriCarrello" href="<?php echo esc_url( wc_get_cart_url() ); ?>">Carrello <?php echo duecci_conta(); // phpcs:ignore ?></a>
	<?php endif; ?>
	<button id="apriMenu" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
</header>
<div id="contenuto">
