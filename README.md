# Duecci Guanti, anteprima nuova home (versione 2, bianco e nero)
- `index.html`, `assets/stile.css`, `assets/sito.js`: pagina, negozio di prova, animazioni allo scorrimento
- `assets/scena.js`: scena 3D (three.js r170 in `assets/vendor`)
- `assets/forme.js`, `forme-lavoro.js`: forma del guanto, calcolata in parallelo
- `assets/lente.js`: ombre morbide, sfocatura e resa fotografica. Il logo dell'apertura è nella pagina (`sorgenti/logo.py`)
- `assets/pelle-*.webp`: pelle vera fotografata in 4K (computer) e 2K (telefono); le versioni 1K servono a partire subito; `macchina-4k.webp`, `legno.webp`: macchina e tavolo; `studio.json`: luci da studio fotografico
- `assets/oro-rilievo-4k/2k.webp`: decori oro della macchina, disegnati da zero (`sorgenti/oro.py`): il grigio è l'altezza del rilievo
- `assets/macchina-computer/tavoletta/telefono.webp`: immagine della macchina di riserva, mostrata se il 3D tarda o non parte (`sorgenti/posa.mjs`). Va rifatta se cambia l'inquadratura iniziale
- Le texture leggere partono subito, quelle 4K e 8K le sostituiscono dopo l'avvio
- `assets/prodotti.json`, `assets/foto/`: prodotti e foto presi dal sito attuale
- `singer.json`, `shears.json`: copie dei .glb per il link di anteprima, su WordPress non servono
- `sorgenti/`: script usati per preparare texture, modelli e foto
Modelli 3D CC BY 4.0: "Singer 15 - Old Sewing Machine" di Pepego, "Tailor's Scissors" di shuvalov.di (Sketchfab), modificati. I loro crediti devono restare visibili sul sito.
Poly Haven, CC0 (uso commerciale libero): pelle `leather_red_02` (ricolorata), luci `studio_small_09`.
Per provarla in locale serve un server (es. `npx serve`), non basta aprire il file.

ambientCG, CC0: legno `Wood092` (tavole, `legno.webp` e `legno-rilievo.webp`).
