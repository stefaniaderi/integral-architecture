# Integral Architecture – Studio Spazio Graz

Sito Jekyll, compatibile con GitHub Pages: non usa plugin esterni.

## Struttura

```
_posts/                 post normali (nome file: AAAA-MM-GG-titolo.md)
_semestri/              un file per semestre (es. ws-2025-26.md)
_progetti/<semestre>/   progetti degli studenti, una cartella per semestre
_data/navigation.yml    voci del menu
_data/footer.yml        colonne del footer (i contatti vengono da contact.md)
contact.md              orari, email, telefono, indirizzo: pagina Contact + footer
_data/labels.yml        testi fissi (Date, Type, ...) per tradurre il sito
_config.yml             titolo, scritte dell'header, baseurl
assets/img/             immagini
assets/fonts/           file di NB Akademie (vedi LEGGIMI.txt)
```

## Le immagini e la griglia

In home **ogni immagine** di ogni post e di ogni semestre è una cella della griglia,
con sotto il titolo e il link alla pagina. La griglia ha 8 colonne. `span` dice quante
colonne occupa l'immagine (da 1 a 8). L'altezza segue le proporzioni della foto e le
celle si incastrano a muratura.

```yaml
images:
  - src: /assets/img/lisbona-1.jpg
    span: 4
  - src: /assets/img/lisbona-2.jpg
    span: 2
    alt: Testo alternativo (facoltativo)
    caption: Didascalia (facoltativa, solo nella pagina del post)
```

Le stesse immagini, con gli stessi `span`, compaiono anche nella pagina del post.
Sui tablet la griglia passa a 4 colonne (gli span si dimezzano), sui telefoni a 1.

## Nuovo post

`_posts/2026-01-15-titolo.md`:

```yaml
---
title: Titolo del post
date: 2026-01-15
intro: Testo grande di apertura.
meta:                      # coppie etichetta/valore in alto a destra (facoltative)
  - label: Ort
    value: Graz
aside:                     # colonna centrale piccola (facoltativa)
  title: Titoletto
  text: Testo breve.
list:                      # colonna destra con elenco (facoltativa)
  title: Themen
  items: [Uno, Due, Tre]
images:
  - src: /assets/img/foto.jpg
    span: 3
---

Testo normale del post in Markdown.
```

## Nuovo semestre

`_semestri/ss-2026.md`: stessi campi del post, **`date` è obbligatoria** perché
serve a ordinare la home. Il nome del file (`ss-2026`) diventa l'indirizzo:
`/semester/ss-2026/`.

## Progetti degli studenti (predisposti)

Metti i file in `_progetti/ss-2026/nome-studente.md` con `semester: ss-2026`.
Compaiono da soli in fondo alla pagina del semestre, nella sezione "Student projects",
e hanno una pagina propria in `/semester/ss-2026/nome-studente/`.
Il file `_progetti/ws-2025-26/example-project.md` è solo un esempio: cancellalo.

## Font

Copia `NBAkademieStd-Regular.woff2` e `NBAkademiePro-Medium.woff2` in `assets/fonts/`.
Finché mancano, il sito usa Helvetica o Arial.

## Provarlo sul computer

```
bundle install
bundle exec jekyll serve
```

Poi apri http://localhost:4000

## Pubblicarlo su GitHub Pages

Carica la cartella in un repository e attiva Pages (Settings → Pages → branch `main`).
Se l'indirizzo è del tipo `utente.github.io/nome-repo`, metti `baseurl: "/nome-repo"`
in `_config.yml`.

## Da sostituire

- `assets/img/esempi/`: immagini segnaposto
- `assets/img/logo-tugraz.png`: il logo preso da Figma è piccolo (103×38). Meglio
  usare la versione SVG ufficiale e cambiare il percorso in `_includes/header.html`.
