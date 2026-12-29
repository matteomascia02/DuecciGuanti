<div class="due"><div><h2><?php echo esc_html( duecci( 'co_t' ) ); ?></h2>
<address><?php echo nl2br( esc_html( duecci( 'indirizzo' ) ) ); ?></address>
<p><a href="tel:<?php echo esc_attr( preg_replace( '/[^+\d]/', '', duecci( 'telefono' ) ) ); ?>"><?php echo esc_html( duecci( 'telefono' ) ); ?></a><br><a href="mailto:<?php echo esc_attr( antispambot( duecci( 'email' ) ) ); ?>"><?php echo esc_html( antispambot( duecci( 'email' ) ) ); ?></a></p>
<?php if ( duecci( 'mappa' ) ) : ?><p><a href="<?php echo esc_url( duecci( 'mappa' ) ); ?>">Apri la mappa</a></p><?php endif; ?></div>
<?php duecci_modulo(); ?></div>
