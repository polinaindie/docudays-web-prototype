# Docudays iOS — скрипти макетів Figma

Макети на сторінці **Docudays** у файлі «iOS» (Apple iOS UI Kit). Усе будується через figmosha.

- `lib.js` — бібліотека `dd.*`: екран, кнопки, рядки, банери, чекліст, alert, анотація VoiceOver, мок-дані.
- `run.sh <script.js>` — додає `lib.js` + `dd.init()` і виконує в Figma. Блок з тією ж назвою замінюється на місці.
- `shot.sh <nodeId> <out.png> [scale]` — PNG вузла.
- `fill_posters.py` — підставляє постери фільмів у всі прямокутники «Постер · <назва>» (запускати після перебудови блоків).
- `BRIEF.md` — рішення лида і стандарти (S1–S10).
- `scripts/` — по скрипту на блок: `a_` `b_` `c_` `d_` `e_` — команди A–E, `z_foundation.js` / `z_flow.js` — секція «Основа», `z_dt200.js` — Dynamic Type, `z_audit.js` — автоаудит (контраст ≥7:1, 44 pt, обрізання).
- Свої ранери команд: `run_a.sh` (+`lib_a.js`), `b_run.sh` (+`b_common.js`), `build_c.sh` (`scripts/_c/`).

```bash
projects/docudays/run.sh projects/docudays/scripts/z_audit.js
```
