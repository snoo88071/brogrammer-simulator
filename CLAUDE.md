# Brogrammer Simulator: passaggio di consegne

Gioco incrementale satirico (tipo Kittens Game) sulla vita del programmatore americano. L'utente è italiano: **in chat si risponde in italiano**, breve. **Tutto ciò che sta nel gioco e nel Workshop è in inglese**, pubblico USA.

## Dove vive
- Artifact: https://claude.ai/artifact/HCxK2Jj6zCDqn1U4pNYa5K (slug `833d7c89-f5fa-4626-909e-c31116071866`, privato). I file di `gioco/` sono quelli serviti, con gli stessi nomi.
- Per aggiornarlo servono gli strumenti Artifact di Claude: leggi la versione attuale, poi manda solo i file cambiati.
- **Prima di toccare il gioco** leggi nel suo database `config/current` (campo `json`: `{n: numeri, t: testi, add: cose nuove}`) e la collezione `bugs`. Sono le modifiche fatte dall'utente nel Workshop: le sue scelte vincono, e vanno portate in `testi.js` e `motore.js`. Quelle fino alla versione 216 ci sono già (`documenti/modifiche-officina.json`).
- Se apri `gioco/index.html` da disco il Workshop salva solo in quel browser: per passare le modifiche si copia il testo da Workshop > Save data.

## Come si lavora
- L'utente ricomincia da zero a ogni giro: niente migrazioni dei salvataggi, basta dirglielo se uno vecchio non va.
- Carta bianca sul design. Decidi, spiega in breve, fai giocare. Se chiede di discutere prima, si discute prima.
- Ogni correzione porta una prova nuova in `gioco/prove.js` (gruppo Regressions, con la data) o in `prove/`.
- Prima di consegnare: `bash prove/verifica.sh` deve dire TUTTO A POSTO (circa 15 minuti). Solo le regole: `node prove/prova_unita.js` (circa 1 minuto).
- Il difficile si misura, non si indovina: `misure/`.
- Aggiorna `VER` in `index.html` a ogni versione.

## Correzione dei testi
Quando leggi testi scritti dall'utente nel Workshop, **correggi da solo grammatica, ortografia, articoli e maiuscole**, senza chiedere. Alla fine elenca in breve cosa hai corretto.
- Non riscrivere: battuta, tono, ritmo, parolacce e lunghezza restano suoi. Se una frase è solo strana, lasciala.
- Inglese americano: canceling, period, fall. Virgolette curve. Niente spazi in fondo.
- Correggi in due posti: `testi.js` e `config/current` nel database, che altrimenti vince e riporta l'errore. Rileggi il documento, cambia solo quei testi e aggiorna `ts` (millisecondi di adesso) dentro e fuori da `json`.
- Errori voluti, da non toccare: le frasi del professore nei tutorial ("discuss about C++", "Is called internal pointer variable") e chi le ripete; "H*llo world" e le righe di codice senza E; "is he ok?" e simili nelle recensioni.

## Regole del gioco da non rompere
- Il tempo passa solo con le azioni. Sempre giorni interi.
- Una novità alla volta, dalla fila (`queue`, `reveal`). Eccezioni: ciò che nasce da un acquisto (portatile > Skills) e la roba per il maltempo, che segue il calendario.
- La soluzione si vede prima del problema. Il diario racconta fatti già successi.
- Clic infinito e libero. Ogni pulsante porta i suoi numeri, e devono essere veri.
- Sullo sfondo colorato solo titoli. Le descrizioni delle cose da comprare sono sempre visibili; a fisarmonica solo quelle possedute.
- Finestre: prima parla lui (testo digitato, con suoni di tastiera), poi se ne va e arrivano le informazioni con un altro carattere. Se il testo è vuoto, solo informazioni.
- Niente nomi di aziende vere, nemmeno nei testi dell'utente: si usa la parodia scelta dall'utente (Airbnb > EarthBnB, WordPress > LetterPush) o il nome generico con il suo articolo (Tinder > a dating app). C'è una prova che lo controlla.
- La battuta della E: le prime 8 righe di codice sono senza E, poi "found an E on a website".
- Per ora si costruisce solo la parte iniziale, fino alla LLC.
- Difficile ma non impossibile: deve punire chi non pensa, non chi è lento.

## Numeri attuali
- 45 giorni al mese, si comincia a **marzo**. Un tocco = 1/8 di giorno.
- Riposo: 8 energia al giorno; ogni giorno di riposo toglie 0,25 al massimo (pavimento 60). Gli arredi valgono 0,6 x radice del prezzo.
- Affitto `min(40 + 3.5*m, 66 + 0.9*done + 35*piva)`, mora 10%, bancarotta al terzo mese saltato, arretrati a rate.
- Stagioni: autunno sanità persa x1,4; inverno consegne +15% e riscaldamento 12 $; estate energia per pedalata +25%; primavera solo malattie.
- Malattie (`ILL` in `motore.js`): cold, flu, pneu, hypo, dehy, con probabilità % per mese. Si tira a ogni pedalata, mai in casa. x2 da stanco, x1,5 con poca sanità. Fuori peggiora, a letto passa, a 100 arriva l'ambulanza.
- Roba contro il maltempo: `vitc`, `jack`, `therm`, `bottle` (`out:1`), togliono il 20-35%.
- Ospedale solo con energia 0, sanità 0 o malattia 100. Senza assicurazione circa 80.000 $ e bancarotta (dopo la partita IVA si perde il contorno, non la partita). Con: 70 $, e il medico a 25 $.
- Tutorial hell: +20 per video, si cura solo scrivendo codice. Recensioni da 0,5 a 5 stelle, permanenti: paga x (1 + (media - 3) x 0,15).

## File
Vedi `LEGGIMI.md`. Nomi interni in italiano o abbreviati (`pat` = sanità, `slp` = energia, `piva` = lavoro in proprio, `srl` = LLC): non si vedono nel gioco.

## Idee aperte
- La skill `giochi-incrementali` (copia in `documenti/`) è ferma a una versione vecchia del gioco: lezioni da aggiungere quando l'utente vuole. Per esempio: un debito da saldare tutto insieme è una trappola; provare con un giocatore bravo e uno mediocre; le aree da toccare devono restare ferme.
