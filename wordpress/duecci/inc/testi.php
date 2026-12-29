<?php
defined( 'ABSPATH' ) || exit;

/* Tutti i testi e le foto della home: nome => [etichetta, tipo, testo di partenza].
   Tipi: t riga, a testo lungo, i immagine, u indirizzo web. Si cambiano da Aspetto > Personalizza > Home Duecci. */
function duecci_campi() {
	static $c;
	if ( $c ) {
		return $c;
	}
	$foto = get_template_directory_uri() . '/assets/foto/';
	return $c = array(
		'apertura'  => array( 'Apertura', array(
			'titolo'       => array( 'Titolo', 't', 'Guanti in pelle fatti a mano a Napoli' ),
			'sottotitolo'  => array( 'Testo', 'a', 'Tagliati e cuciti a mano da maestri guantai, in pellami scelti e finiture curate in ogni dettaglio.' ),
			'bottone'      => array( 'Bottone principale', 't', 'Acquista ora' ),
		) ),
		'tappe'     => array( 'Testi durante l’animazione', array(
			'pelle_t'  => array( 'Prima tappa, titolo', 't', 'La pelle' ),
			'pelle_p'  => array( 'Prima tappa, testo', 'a', 'Pellami morbidi selezionati, scelti con estrema cura. Dal profumo di nappa che aleggia nella manifattura nasce ogni paio.' ),
			'taglio_t' => array( 'Seconda tappa, titolo', 't', 'Il taglio' ),
			'taglio_p' => array( 'Seconda tappa, testo', 'a', 'Le forbici seguono la mano: palmo, dita, pollice. Una perfetta manifattura significa un’impeccabile vestibilità.' ),
			'cuce_t'   => array( 'Terza tappa, titolo', 't', 'La cucitura' ),
			'cuce_p'   => array( 'Terza tappa, testo', 'a', 'Tre nervature sul dorso, punto dopo punto, nella tradizione guantaia napoletana. Scorri: la macchina accelera con te.' ),
		) ),
		'negozio'   => array( 'Negozio', array(
			'negozio_t'      => array( 'Titolo', 't', 'Il negozio' ),
			'tag_donna'      => array( 'Tag prodotto per “Donna” (slug)', 't', 'donna' ),
			'tag_uomo'       => array( 'Tag prodotto per “Uomo” (slug)', 't', 'uomo' ),
			'tag_dannunzio'  => array( 'Tag prodotto per “D’Annunzio” (slug)', 't', 'gabriele-dannunzio-ispira-larte-guantaia' ),
		) ),
		'dono'      => array( 'Materiali e regalo', array(
			'mat_t'  => array( 'Primo titolo', 't', 'Materiali e finiture' ),
			'mat_p'  => array( 'Primo testo', 'a', 'Pellami morbidi selezionati, fodere confortevoli e cuciture eseguite a mano nella tradizione guantaia napoletana. Ogni paio nasce per durare, con la cura sartoriale di un accessorio fatto per la persona.' ),
			'dono_t' => array( 'Secondo titolo', 't', 'Un regalo che dura' ),
			'dono_p' => array( 'Secondo testo', 'a', 'Un paio di guanti fatti a mano a Napoli è un pensiero personale, scelto per taglia, colore e carattere. Scopri i modelli donna e uomo e trova quello giusto da regalare.' ),
		) ),
		'dannunzio' => array( 'Gabriele d’Annunzio', array(
			'cit'    => array( 'Citazione', 'a', 'Ella teneva il braccio destro abbandonato lungo la veste, reggendo nella mano il ventaglio e i guanti.' ),
			'cit_da' => array( 'Da dove viene', 't', 'Il piacere' ),
			'dan_t'  => array( 'Titolo', 't', 'Gabriele d’Annunzio ispira l’Arte Guantaia' ),
			'dan_p'  => array( 'Testo', 'a', "Da un piacevole incontro tra il presidente della Fondazione “Il Vittoriale degli Italiani” Giordano Bruno Guerri e la guantaia Simona Colonna, guida della manifattura artigiana Duecci Guanti, è nata l’idea di celebrare colui che è stato ed è maestro indiscusso in eleganza.\n\nOgni esemplare è numerato e corredato dal certificato d’autenticità. Su richiesta si può personalizzare con le iniziali." ),
			'cifre'  => array( 'Numeri (uno per riga: numero | descrizione)', 'a', "5 | modelli donna\n4 | modelli uomo\n50 | paia per ogni modello" ),
		) ),
		'eventi'    => array( 'The World of Duecci', array(
			'ev_t'   => array( 'Titolo', 't', 'The World of Duecci' ),
			'ev1_i'  => array( 'Primo riquadro, foto', 'i', $foto . 'bocelli.webp' ),
			'ev1_t'  => array( 'Primo riquadro, titolo', 't', 'Andrea Bocelli, Teatro San Carlo' ),
			'ev1_p'  => array( 'Primo riquadro, testo', 'a', 'Un ringraziamento di cuore ad Andrea e Veronica Bocelli per aver apprezzato “Venturiero” e “Piuchebella”. Per l’occasione abbiamo realizzato una versione esclusiva “Total White” del modello “Doctor Gabrile”, che il Maestro indosserà durante le sue performances.' ),
			'ev1_u'  => array( 'Primo riquadro, pagina da aprire', 'u', '/andrea-bocelli-napoli/' ),
			'ev2_i'  => array( 'Secondo riquadro, foto', 'i', $foto . 'thriller-chic.webp' ),
			'ev2_t'  => array( 'Secondo riquadro, titolo', 't', 'Lady Marina di Guardo, La Memoria dei Corpi' ),
			'ev2_p'  => array( 'Secondo riquadro, testo', 'a', 'I guanti Thriller Chic: nappa con inserti in tulle, foderati in seta, lunghi al gomito, cuciti interamente a mano.' ),
			'ev2_u'  => array( 'Secondo riquadro, pagina da aprire', 'u', '/prodotto/thriller-chic/' ),
			'ev3_i'  => array( 'Terzo riquadro, foto', 'i', $foto . 'milano.webp' ),
			'ev3_t'  => array( 'Terzo riquadro, titolo', 't', 'D’Annunzio, libri e motori' ),
			'ev3_p'  => array( 'Terzo riquadro, testo', 'a', 'Milano, 8 marzo 2018: venticinque gioielli d’epoca e, per ogni gentleman driver, un paio di guanti da guida realizzati in esclusiva dalla nostra manifattura.' ),
			'ev3_u'  => array( 'Terzo riquadro, pagina da aprire', 'u', '/dannunzio/' ),
		) ),
		'storia'    => array( 'Storia', array(
			'st_t'    => array( 'Titolo', 't', 'Quattro generazioni di guantai' ),
			'st_p'    => array( 'Testo', 'a', "Eccellenza: questo è l’imprescindibile mantra che ha sempre contraddistinto la nostra manifattura fin dalla sua nascita.\n\nNel tempo la manifattura ha collaborato con griffe internazionali come Brunello Cucinelli, Gianni Versace, Alberta Ferretti, Moschino e Dsquared2." ),
			'st_i'    => array( 'Foto', 'i', $foto . 'storia.webp' ),
			'st_anni' => array( 'Date (una per riga: anno | testo)', 'a', "Anni ’30 | Il bisnonno Antonio costruisce le fondamenta, quando il guanto è un accessorio indispensabile.\n1950 | Il timone passa al nonno Giovanni.\n1975 | Papà Antonio dà vita alla “Duecci di Antonio Colonna”: “due” per le due figlie, “cci” per la famiglia.\n2008 | Nasce la “Duecci di Simona Colonna”, nel solco della grande tradizione guantaia napoletana." ),
		) ),
		'contatti'  => array( 'Contatti e fondo pagina', array(
			'co_t'      => array( 'Titolo', 't', 'Vieni a trovarci' ),
			'indirizzo' => array( 'Indirizzo', 'a', "Duecci di Simona Colonna\nVico Tirone, 9\n80145 Napoli" ),
			'telefono'  => array( 'Telefono', 't', '+39 081 7424242' ),
			'email'     => array( 'Email', 't', 'info@duecciguanti.it' ),
			'mappa'     => array( 'Collegamento alla mappa', 'u', 'https://www.google.com/maps/search/?api=1&query=Vico+Tirone+9+80145+Napoli' ),
			'modulo'    => array( 'Codice del modulo contatti (vuoto: usa quello di Contact Form 7)', 't', '' ),
			'legale'    => array( 'Dati dell’azienda', 'a', 'Duecci di Simona Colonna, Vico Tirone 9, 80145 Napoli. P.I. 06073811215, REA NA-796577' ),
			'spedizioni' => array( 'Nota su spedizioni e pagamenti', 'a', 'Spedizione corriere 10 €. Bonifico e PayPal. Resi: contatta il negozio.' ),
			'instagram' => array( 'Instagram', 'u', 'https://www.instagram.com/dueccigloves/' ),
			'facebook'  => array( 'Facebook', 'u', 'https://facebook.com/duecciguanti' ),
			'youtube'   => array( 'YouTube', 'u', 'https://www.youtube.com/watch?v=O-sqjd3R2U4' ),
			'linkedin'  => array( 'LinkedIn', 'u', 'https://www.linkedin.com/in/simona-colonna-0329487a/' ),
		) ),
	);
}

/* Valore di un campo: quello scritto in Personalizza o quello di partenza */
function duecci( $k ) {
	static $base;
	if ( ! $base ) {
		foreach ( duecci_campi() as $s ) {
			foreach ( $s[1] as $n => $f ) {
				$base[ $n ] = $f[2];
			}
		}
	}
	return (string) get_theme_mod( "duecci_$k", isset( $base[ $k ] ) ? $base[ $k ] : '' );
}
function duecci_testo( $k ) { // paragrafi, con grassetti e collegamenti ammessi
	echo wp_kses_post( wpautop( duecci( $k ) ) );
}
function duecci_righe( $k ) { // "a | b" per riga
	$r = array();
	foreach ( preg_split( '/\R/', duecci( $k ) ) as $l ) {
		if ( trim( $l ) !== '' ) {
			$r[] = array_map( 'trim', array_pad( explode( '|', $l, 2 ), 2, '' ) );
		}
	}
	return $r;
}
function duecci_url( $u ) {
	return $u && '/' === $u[0] ? home_url( $u ) : $u;
}
