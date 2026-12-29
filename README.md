# Server mit FastAPI

Ein mdBook über das Framework [FastAPI](https://fastapi.tiangolo.com/) mit Codeblöcken, die im Browser laufen (Pyodide 314.0.8).

**📖 Zum Buch:** https://maximilianhertenstein.github.io/fastapi_book/

Zum Bauen genügt mdBook 0.5.4: `mdbook build` oder `mdbook serve`.

## Interaktive Blöcke

| Fence | Verhalten |
| --- | --- |
| `python,fastapi` | vollständiges Programm mit einer App namens `app`, ▶ übernimmt Änderungen |
| `<div class="http-browser" data-url="http://localhost:8000/"></div>` | Mini-Browser für die App im Block darüber |
| `html,http-page` | editierbare HTML-Seite, die der nächste Mini-Browser am Anfang anzeigt |
| `http,http-request` | editierbare Anfrage, die an die App im Block darüber geschickt wird |

Anfragen gehen an den zuletzt übernommenen Stand. Variablen der App bleiben bis zum nächsten ▶ erhalten. Es läuft kein Server, die Anfrage geht direkt an die App.
Im Browser läuft FastAPI 0.136.1 aus Pyodide, die Anleitung im Buch installiert 0.169.0.
`runner.js` und `runner.css` sind in `python_book`, `jinja_book` und `fastapi_book` identisch, `code-editor.js` und `code-editor.css` zusätzlich in `http_book`, `java_book` und `cpp_book`. `mini-browser.js` und `mini-browser.css` sind in `jinja_book`, `fastapi_book` und `http_book` identisch, `tests/firefox.mjs` und `test.yml` in allen neun Büchern.
Diese Dateien werden hier geändert. `sh scripts/copy-shared.sh` kopiert sie in die anderen Bücher, wenn deren Ordner neben diesem liegen.

## Test

`mdbook build && node tests/browser.mjs` prüft Editor, Runner und Mini-Browser in Firefox (Node ab Version 22). Auf GitHub läuft der Test bei jedem Push, getrennt von der Veröffentlichung.
