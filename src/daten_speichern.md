# Daten speichern und weiterleiten

## Daten in einer Liste speichern

Bisher speichert unsere App keine Daten.
Wenn wir eine Liste in einer globalen Variable speichern, können wir sie bei allen Anfragen verwenden.

Mit dem folgenden Formular kann ein Name zu einer Gästeliste hinzugefügt werden.

```html,http-page
<form action="/addGuest" method="post">
    <input type="text" name="username" value="" />
    <button type="submit">Eintragen</button>
</form>
```

```python,fastapi
from typing import Annotated

from fastapi import FastAPI, Form
from fastapi.responses import RedirectResponse

app = FastAPI()

guests = []


@app.get("/guests")
def show_guests() -> list[str]:
    return guests


@app.post("/addGuest")
def add_guest(username: Annotated[str, Form()]) -> RedirectResponse:
    guests.append(username)
    return RedirectResponse("/guests", status_code=303)
```

<div class="http-browser" data-url="http://localhost:8000/"></div>

Trage einen Namen ein. Lade danach das Formular mit dem Button ▶ am HTML-Block neu und trage einen zweiten Namen ein.
Jetzt stehen beide Namen in der Liste.

Wenn die App neu gestartet wird, ist die Liste wieder leer.
Hier im Buch passiert das, wenn du den Python-Block mit ▶ ausführst. Auf deinem Rechner startet `fastapi dev` die App neu, wenn du eine Änderung am Code speicherst.

## Weiterleiten

Die Funktion `add_guest` gibt ein Objekt der Klasse `RedirectResponse` zurück. Dadurch wird der Browser an eine andere Adresse weitergeleitet.
Wir übergeben zwei Argumente:

- die Adresse, die der Browser als Nächstes aufrufen soll.
- den Statuscode `303`. Er gibt an, dass der Browser dafür die Methode `GET` verwenden soll.

Unter dem Browser stehen deshalb zwei Anfragen. Zuerst wird eine POST-Anfrage an `/addGuest` geschickt und danach eine GET-Anfrage an `/guests`.

![Der Browser schickt POST /addGuest. Die Funktion add_guest ergänzt den Namen in guests und die App antwortet mit 303 und location: /guests. Der Browser schickt GET /guests. Die Funktion show_guests gibt guests zurück und die App antwortet mit 200 und der Liste.](diagramme/weiterleitung.svg)

Ohne die Angabe `status_code=303` wird der Statuscode `307` verwendet. Der Browser schickt dann auch an `/guests` eine POST-Anfrage.
Diese kann unsere App nicht beantworten, weil wir für `/guests` nur eine Route mit der Methode `get` definiert haben.

Wenn der Benutzer die Seite nach der Weiterleitung neu lädt, wird nur die GET-Anfrage wiederholt. Der Name wird also nicht doppelt hinzugefügt.
