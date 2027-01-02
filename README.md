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
| `<div class="terminal"></div>` | nachgebautes Terminal für `uv` und `fastapi-new` mit eigenem Mini-Browser, nur in `uv.md` (`terminal.js`, dort eingebunden) |

Anfragen gehen an den zuletzt übernommenen Stand. Variablen der App bleiben bis zum nächsten ▶ erhalten. Es läuft kein Server, die Anfrage geht direkt an die App.
Im Browser läuft FastAPI 0.136.1 aus Pyodide, die Anleitung im Buch installiert 0.169.0.
`runner.js` und `runner.css` sind in `python_book`, `jinja_book` und `fastapi_book` identisch, `code-editor.js` und `code-editor.css` zusätzlich in `http_book`, `java_book`, `cpp_book`, `javalin_book`, `jte_book` und `js_book`. `mini-browser.js` und `mini-browser.css` sind in `jinja_book`, `fastapi_book`, `http_book`, `javalin_book` und `jte_book` identisch, `tests/firefox.mjs` und `test.yml` in allen Büchern.
Diese Dateien werden hier geändert. `sh scripts/copy-shared.sh` kopiert sie in die anderen Bücher, wenn deren Ordner neben diesem liegen.

## Diagramme

Die Diagramme sind mit [Typst](https://typst.app) 0.15.1 und CeTZ 0.5.3 geschrieben (`diagramme/*.typ`, gemeinsames Aussehen in `stil.typ`). Nach einer Änderung im Buchordner neu erzeugen:

```sh
for f in diagramme/*.typ; do
  [ "$f" = diagramme/stil.typ ] || typst compile "$f" "src/diagramme/$(basename "$f" .typ).svg"
done
```

`stil.typ` wird in `fastapi_book` geändert und mit `copy-shared.sh` in die anderen Bücher kopiert.

## Test

`mdbook build && node tests/browser.mjs` prüft Editor, Runner und Mini-Browser in Firefox (Node ab Version 22). Auf GitHub läuft der Test bei jedem Push, getrennt von der Veröffentlichung.
