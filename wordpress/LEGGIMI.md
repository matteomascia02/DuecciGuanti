# Tema WordPress "Duecci Guanti"

`python3 wordpress/costruisci.py` prende animazione, stile e immagini dalla demo e crea `duecci.zip`, da caricare in Aspetto > Temi > Aggiungi nuovo > Carica tema. Prima sempre su una copia di prova del sito, mai direttamente su quello vero.

## Cosa resta in WordPress
Prodotti, ordini, clienti, pagamenti, spedizioni e pagine non cambiano: il tema tocca solo la grafica. Le linee Donna, Uomo e D'Annunzio sono i tag prodotto già presenti nel negozio.

## Dove si modifica
- Testi e foto della home: Aspetto > Personalizza > Home Duecci
- Prodotti, prezzi, foto: Prodotti, come sempre
- Menu: Aspetto > Menu (posizioni "Menu in alto" e "Collegamenti in fondo")
- Modulo contatti: Contatti (Contact Form 7)
- Animazione 3D: nel codice della demo (`assets/scena.js`), poi si ricostruisce il tema

## Da provare sulla copia di prova
- Pagine fatte con Elementor e pagine del vecchio Themify Builder (home e contatti sono già sostituite dal tema)
- TranslatePress (inglese), pagamento PayPal, email degli ordini, plugin di cache

## Provato
WordPress 7.2, WooCommerce 11.4.2, Contact Form 7 6.2.7, PHP 8.3: home, filtri, scheda prodotto, carrello laterale, carrello, cassa e un ordine con bonifico.
