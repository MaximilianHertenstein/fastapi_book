# Routen in FastAPI konfigurieren

Als Nächstes fügen wir *Routen* zu unserer Anwendung hinzu.
Eine *Route* ordnet einer HTTP-Methode (z. B. GET oder POST) und einem Pfad die Python-Funktion zu, die die Anfrage bearbeitet.

Dafür schreiben wir direkt über die Funktion eine Zeile, die mit `@app` beginnt.

```python,fastapi
from fastapi import FastAPI

app = FastAPI()


@app.get("/pathToHelloWorld")
def respond_hello_world() -> str:
    return "Hello World"
```

Das Objekt `app` stellt unter anderem die Methode `get` bereit.
An `get` übergeben wir einen Pfad. Die Funktion darunter soll GET-Anfragen für diesen Pfad beantworten.
In diesem Beispiel wird jede HTTP-GET-Anfrage an `/pathToHelloWorld` mit `respond_hello_world` beantwortet.
Die Schreibweise mit `@` heißt *Dekorator*. Die Funktion wird an dieser Stelle nur zugeordnet und nicht ausgeführt.
Erst wenn eine passende Anfrage ankommt, wird die Funktion aufgerufen.

![Der Browser schickt GET /pathToHelloWorld. app sucht die passende Route und ruft die Funktion respond_hello_world auf. Ihr Rückgabewert "Hello World" wird mit dem Statuscode 200 an den Browser geschickt.](diagramme/route.svg)

Jetzt können wir die App wieder mit `fastapi dev main.py` starten.
Unser Server ist unter `http://localhost:8000` erreichbar, und die eben definierte Funktion beantwortet Anfragen an den Pfad `/pathToHelloWorld`.
Die vollständige URL zum Testen lautet daher `http://localhost:8000/pathToHelloWorld`.

<div class="http-browser" data-url="http://localhost:8000/pathToHelloWorld"></div>

FastAPI wandelt den Rückgabewert in JSON um. Deshalb steht der String in der Antwort in Anführungszeichen.
