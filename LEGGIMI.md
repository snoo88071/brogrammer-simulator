# Brogrammer Simulator

Per continuare con Claude dal computer: estrai lo zip e scegli questa cartella. `CLAUDE.md` contiene tutto quello che gli serve sapere.

Per giocare apri `gioco/index.html` in un browser. Non c'è niente da installare; internet serve solo per i caratteri.

## gioco/
La versione attuale: all'inizio si gioca dentro il telefono, dopo l'acquisto del portatile dentro lo schermo del computer.

| File | Che cosa contiene |
|---|---|
| `index.html` | Pagina, schede, finestre, testo digitato e suoni |
| `aspetto.css`, `aspetto.js` | Telefono, computer, mappa, editor, passaggio dall'uno all'altro |
| `motore.js` | Regole e numeri. Non sa niente della grafica |
| `testi.js` | Tutti i testi, compresa la tua introduzione |
| `officina.js` | Il Workshop (prima si chiamava Officina), in inglese |
| `segnala.js` | Segnalazione dei bug |
| `bot.js` | Il giocatore simulato |
| `prove.js` | Prove di unità, integrazione e regressione |
| `suoni.js` | Registrazioni di tastiere (progetto kbsim, licenza MIT) |

Fuori da Claude il Workshop salva solo nel browser che usi, non nel database dell'artifact.

## prove/
`bash verifica.sh` lancia tutto; `node prova_unita.js` solo le regole. Servono Node e Python con Playwright e Pillow (`pip install playwright pillow`, poi `playwright install chromium`). Per usare un Chrome già installato: `CHROME=/percorso/di/chrome bash verifica.sh`. Pensate per Mac e Linux.

## misure/
Quanto è difficile il gioco, con giocatori simulati. Dalla cartella principale:
- `node misure/giocatori.js gioco`: bravo, distratto, chi ignora la malattia
- `node misure/fallimenti.js gioco`: quante partite finiscono in bancarotta
- `node misure/tappe.js gioco`: a che minuto arrivano le tappe

## interfacce-alternative/
I tre prototipi giocabili: telefono crepato, blocco giallo, Turbo. In `sorgenti/` ci sono i pezzi da cui sono nati.

## versioni-precedenti/
Le versioni salvate lungo la strada, dalla v6 alla v29 (la v17 è l’ultima prima del telefono).

## documenti/
- `giochi-incrementali-SKILL.md`: la skill con quello che abbiamo imparato, come risulta salvata adesso.
- `modifiche-officina.json`: le tue modifiche fatte nel Workshop, già comprese in `testi.js`.
