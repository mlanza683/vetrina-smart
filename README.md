# VetrinaSmart

Prototipo italiano per onicotecniche ed estetiste che vogliono mostrare trattamenti, prezzi e durata in una vetrina mobile, con contatto WhatsApp. Inizia dalla [verifica di mercato e dal piano MVP](MVP.md).

## Avvio locale con Docker e MySQL

Richiede Docker con Compose. Apri un terminale in questa cartella ed esegui:

```sh
docker compose up --build
```

Apri [localhost:8000](http://localhost:8000). Crea un account con dati di prova, scegli **Carica esempio**, personalizza il listino e seleziona **Attiva vetrina locale**. Da **Link e QR locali** puoi aprire la vetrina senza login. Il QR codifica lo stesso indirizzo locale, raggiungibile da questo computer. Bozze, utenti e versione attiva restano nel volume MySQL. Usa `docker compose down` per fermare l'app mantenendo i dati.

## Avvio locale con SQLite

Richiede PHP 8.4.1+ con PDO SQLite, Composer 2 e Node.js 22.12+.

```sh
composer install
npm ci
npm run build
cp -n .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate
php artisan serve --host=127.0.0.1 --port=8000
```

Genera la chiave al primo avvio. Apri [127.0.0.1:8000](http://127.0.0.1:8000).

## Struttura

- `resources/js/app.jsx` contiene registrazione, accesso, editor, anteprima e pagina vetrina in React.
- `resources/css/app.css` contiene Tailwind e gli stili dei temi.
- `routes/web.php` e `app/Http/Controllers/StudioController.php` gestiscono sessioni, validazione e salvataggio.
- `database/migrations` crea utenti, sessioni e vetrine. Ogni account può gestire una vetrina. L'indirizzo deve essere univoco. La versione attiva è una copia del listino al momento dell'attivazione, così il salvataggio della bozza non cambia la pagina dei visitatori.
- `compose.yaml` configura applicazione e MySQL con accesso da loopback.

Il prototipo è predisposto per uso locale. Pagamenti, dominio e accesso via Internet richiedono una decisione successiva.

## Verifica eseguita

Compilazione frontend, migrazioni e flusso HTTP collaudati con SQLite e con Docker e MySQL 8.4. Il flusso verifica registrazione, accesso, uscita, bozza invisibile ai visitatori, attivazione, aggiornamento e rifiuto di un indirizzo già assegnato.

## Landing dimostrative

Dalla presentazione, apri **Esplora le landing di esempio**. Workshop di ceramica, personal trainer e parrucchiere condividono la stessa struttura. Dati e attività sono fittizi. Il pulsante di prova mostra una conferma locale senza raccogliere dati.

## Recupero password in locale

Da **Accedi**, scegli **Password dimenticata?**. Dopo aver inviato la richiesta, apri la [casella di prova Mailpit](http://127.0.0.1:8125) per leggere il messaggio e seguire il link. Docker instrada le email verso quella casella locale. Con SQLite e le impostazioni di esempio, il messaggio viene scritto in `storage/logs/laravel.log`.

Nell’area riservata puoi cambiare palette, aggiungere informazioni e caricare un logo o una copertina. Foto e logo fanno parte della bozza e vengono inclusi nella vetrina dopo l’attivazione locale. **Piano e pagamenti** indica lo stato del piano demo. Il checkout è previsto per una fase successiva.

All’inizio dell’editor puoi scegliere il tipo di attività. **Personal trainer** permette di presentarsi, aggiungere percorsi con prezzo e durata facoltativi e personalizzare il pulsante di consulenza. Su una vetrina attivata, il pulsante usa il link di calendario o il numero WhatsApp inserito. Se mancano entrambi, mostra una conferma simulata in locale.

Le palette cambiano in base al tipo di attività. Quando cambi categoria, l’editor propone la prima palette della nuova categoria nell’anteprima. Una vetrina già attivata riflette il cambio solo dopo una nuova attivazione locale.

Ogni servizio, trattamento, corso o percorso può avere una foto facoltativa. Il file viene ottimizzato nel browser e la foto diventa visibile nella vetrina dopo l’attivazione locale.

## Demo online

[Apri la demo interattiva](https://mlanza683.github.io/vetrina-smart-demo/).
La demo riusa la presentazione, l’editor e l’anteprima React del prototipo, oltre alle tre vetrine di esempio. La demo mantiene la schermata di accesso del prototipo con dati fittizi. Accesso e recupero sono simulati. Le modifiche e le anteprime si salvano solo nel browser. Account reali, email di recupero e vetrine condivisibili richiedono l’applicazione Laravel avviata in locale.

Per ricompilare la demo statica, esegui `npm ci` e `npm run build:demo`. Il risultato è in `demo-dist/`.
