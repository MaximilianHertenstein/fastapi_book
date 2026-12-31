# Content-Type für Antworten definieren

Natürlich können wir dem Client auch `HTML`-Code schicken.

```python,fastapi
from fastapi import FastAPI

app = FastAPI()


@app.get("/pathToHelloWorld")
def respond_hello_world() -> str:
    return "<h1>Hello World</h1>"
```

Dieser wird zunächst als gewöhnlicher Text angezeigt:

<div class="http-browser" data-url="http://localhost:8000/pathToHelloWorld"></div>

Damit der HTML-Code korrekt gerendert wird, müssen wir den Content-Type-Header der Antwort auf `text/html` setzen.
Das geht mit dem Parameter `response_class` der Methode `get`. Wir übergeben ihm die Klasse `HTMLResponse`.
Diese importieren wir aus `fastapi.responses`.

```python,fastapi
from fastapi import FastAPI
from fastapi.responses import HTMLResponse

app = FastAPI()


@app.get("/pathToHelloWorld", response_class=HTMLResponse)
def respond_hello_world() -> str:
    return "<h1>Hello World</h1>"
```

<div class="http-browser" data-url="http://localhost:8000/pathToHelloWorld"></div>

Jetzt zeigt der Browser `Hello World` als Überschrift an.

## Anführungszeichen im HTML-Code

Strings können mit `'` oder mit `"` beginnen und enden. `'Hello'` und `"Hello"` sind derselbe String.
Am Anfang und am Ende muss das gleiche Zeichen stehen.
Wenn im HTML-Code Attribute vorkommen, brauchen wir beide Zeichen: eins für den String und das andere für die Werte der Attribute.

```python
link = "<a href='/pathToHelloWorld'>Hello World</a>"
```

Wenn wir für beides `"` verwenden, endet der String schon hinter `href=`.

## HTML-Code über mehrere Zeilen

Die Strings, die wir bisher genutzt haben, müssen in derselben Zeile enden, in der sie beginnen.
Wenn wir am Anfang und am Ende drei Anführungszeichen schreiben, kann ein String aus mehreren Zeilen bestehen.
Die Werte der Attribute können darin auch zwischen `"` stehen.

```python,fastapi
from fastapi import FastAPI
from fastapi.responses import HTMLResponse

app = FastAPI()

page = """
<!DOCTYPE html>
<title>Meine Seite</title>
<h1>Hello World</h1>
<a href="https://www.ghse.de">GHSE</a>
"""


@app.get("/", response_class=HTMLResponse)
def show_page() -> str:
    return page
```

<div class="http-browser" data-url="http://localhost:8000/"></div>
