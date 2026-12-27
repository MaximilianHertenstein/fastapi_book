# Server mit FastAPI

Ein mdBook über das Framework [FastAPI](https://fastapi.tiangolo.com/) mit Codeblöcken, die im Browser laufen (Pyodide 314.0.8).

**📖 Zum Buch:** https://maximilianhertenstein.github.io/fastapi_book/

Zum Bauen genügt mdBook 0.5.4: `mdbook build` oder `mdbook serve`.

## Interaktive Blöcke

| Fence | Verhalten |
| --- | --- |
| `python,fastapi` | vollständiges Programm mit einer App namens `app`, ▶ übernimmt Änderungen |
| `http,fastapi-request` | Anfrage, die an die App im Block darüber geschickt wird |

Anfragen gehen an den zuletzt übernommenen Stand. Das Programm wird bei jeder Anfrage neu ausgeführt. Es läuft kein Server, die Anfrage geht direkt an die App.
`runner.js` und `runner.css` sind in `python_book`, `jinja_book` und `fastapi_book` identisch.
