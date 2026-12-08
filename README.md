# Kirjainpelit

Esikoulun lukivalmius- ja KÄTS-pelejä 65" Clevertouch-taululle ja iPadille — 100 % offline, ei henkilötietoja (*tietosuoja*), yhtenäinen sisarustyyli **Matikkapelit**-sovelluksen kanssa.

## Pelit

- **Tavutus** (`games/tavutus/`) — Rytminen tavujen taputus (`iPad` + opettajan `Taulu`-tila): tekstittömät kuvakepainikkeet, kortin sisälle ilmestyvät tavupisteet, pehmeä marimba-ääni, lempeä ohjattu uusintayritys (*tavuviiva*-näyttö ilman virheääniä) sekä kierroksen 8 sanan kuvagalleria.

## Arkkitehtuuri

- Pure vanilla HTML / CSS / JS offline PWA (`sw.js`), self-hosted **SIL Andika** -fontti (`fonts/`) ja 60 yhtenäistä läpinäkyvää 2D-kuvakorttia (`img/words/`).
- Katso `ARCHITECTURE.md` uusien pelien (*Tavupalapeli*, *Puuttuva kirjain*, *Alku- ja loppuäänne*) lisäämiseen.
