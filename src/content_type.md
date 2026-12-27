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
