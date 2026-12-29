<?php
get_header();
$shop = function_exists( 'duecci_linee' );
?>
<main>
<section id="home" class="film"><div class="palco">
	<canvas id="scena" aria-label="Animazione 3D: una macchina da cucire d’epoca cuce un guanto in pelle con filo chiaro"></canvas>
	<div class="eroe"><h1><?php echo esc_html( duecci( 'titolo' ) ); ?></h1><?php duecci_testo( 'sottotitolo' ); ?>
		<div class="tasti"><?php if ( $shop ) : ?><a class="t pieno" href="#negozio" data-f="tutti"><?php echo esc_html( duecci( 'bottone' ) ); ?></a><?php
		foreach ( array( 'donna', 'uomo' ) as $k ) {
			$l = duecci_linee();
			if ( isset( $l[ $k ] ) ) {
				printf( '<a class="t" href="#negozio" data-f="%s">%s</a>', esc_attr( $k ), esc_html( $l[ $k ]['nome'] ) );
			}
		}
		endif; ?></div><p id="carica" role="status"></p></div>
	<?php
	foreach ( array( 'pelle' => array( '.17', '.33' ), 'taglio' => array( '.36', '.54' ), 'cuce' => array( '.61', '.81' ) ) as $k => $q ) {
		echo '<article class="tappa" data-a="' . esc_attr( $q[0] ) . '" data-b="' . esc_attr( $q[1] ) . '"><h2>' . esc_html( duecci( "{$k}_t" ) ) . '</h2>';
		duecci_testo( "{$k}_p" );
		echo '</article>';
	}
	?>
</div></section>

<?php if ( $shop ) : $prodotti = duecci_prodotti(); ?>
<section id="negozio" class="fascia"><div class="cap"><h2><?php echo esc_html( duecci( 'negozio_t' ) ); ?></h2>
	<div id="filtri" role="group" aria-label="Filtra i guanti"><button type="button" data-f="tutti" aria-pressed="true">Tutti</button><?php
	foreach ( duecci_linee() as $k => $l ) {
		printf( '<button type="button" data-f="%s" aria-pressed="false">%s</button>', esc_attr( $k ), esc_html( $l['nome'] ) );
	}
	?></div></div>
	<div id="griglia"><?php array_map( 'duecci_carta', $prodotti ); ?></div>
	<button id="altri" class="t scuro" type="button" hidden></button></section>
<?php endif; ?>

<section class="dono fascia"><div><h2><?php echo esc_html( duecci( 'mat_t' ) ); ?></h2><?php duecci_testo( 'mat_p' ); ?></div><div><h2><?php echo esc_html( duecci( 'dono_t' ) ); ?></h2><?php duecci_testo( 'dono_p' ); ?></div></section>

<section id="dannunzio" class="fascia"><div class="due"><div><blockquote><?php echo esc_html( duecci( 'cit' ) ); ?><cite><?php echo esc_html( duecci( 'cit_da' ) ); ?></cite></blockquote></div><div><h2><?php echo esc_html( duecci( 'dan_t' ) ); ?></h2><?php duecci_testo( 'dan_p' ); ?></div></div>
<dl class="cifre"><?php foreach ( duecci_righe( 'cifre' ) as $r ) { printf( '<div><dt>%s</dt><dd>%s</dd></div>', esc_html( $r[1] ), esc_html( $r[0] ) ); } ?></dl>
<?php if ( $shop && duecci_link_linea( 'dannunzio' ) ) : ?>
<div class="nastro" tabindex="0" aria-label="Modelli della collezione"><?php array_map( 'duecci_carta', duecci_prodotti( 'dannunzio' ) ); ?></div><a class="t" href="<?php echo esc_url( duecci_link_linea( 'dannunzio' ) ); ?>">Vedi la collezione nel negozio</a>
<?php endif; ?></section>

<section id="eventi" class="fascia"><h2><?php echo esc_html( duecci( 'ev_t' ) ); ?></h2><div class="mondo"><?php
for ( $i = 1; $i < 4; $i++ ) {
	if ( ! duecci( "ev{$i}_t" ) ) {
		continue;
	}
	echo '<article>';
	if ( duecci( "ev{$i}_i" ) ) {
		printf( '<img src="%s" alt="" loading="lazy">', esc_url( duecci( "ev{$i}_i" ) ) );
	}
	echo '<h3>' . esc_html( duecci( "ev{$i}_t" ) ) . '</h3>';
	duecci_testo( "ev{$i}_p" );
	if ( duecci( "ev{$i}_u" ) ) {
		printf( '<a class="t" href="%s" aria-label="%s">Scopri</a>', esc_url( duecci_url( duecci( "ev{$i}_u" ) ) ), esc_attr( 'Scopri: ' . duecci( "ev{$i}_t" ) ) );
	}
	echo '</article>';
}
?></div></section>

<section id="storia" class="fascia grigio"><div class="due"><div><h2><?php echo esc_html( duecci( 'st_t' ) ); ?></h2><?php duecci_testo( 'st_p' ); ?><?php if ( duecci( 'st_i' ) ) : ?><img src="<?php echo esc_url( duecci( 'st_i' ) ); ?>" alt="" loading="lazy"><?php endif; ?></div>
<div class="linea"><svg viewBox="0 0 60 1000" preserveAspectRatio="none" aria-hidden="true"><path id="filo" pathLength="1000" d="M30 0C-10 120 70 200 30 330S-8 560 30 660S66 880 30 1000"/></svg><ol><?php foreach ( duecci_righe( 'st_anni' ) as $r ) { printf( '<li><b>%s</b>%s</li>', esc_html( $r[0] ), esc_html( $r[1] ) ); } ?></ol></div></div></section>

<section id="contatti" class="fascia"><?php get_template_part( 'parti/contatti' ); ?></section>
</main>
<?php
get_footer();
