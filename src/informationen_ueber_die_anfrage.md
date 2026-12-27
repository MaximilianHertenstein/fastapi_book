# Informationen über die Anfrage erhalten

Die Funktion `respond_hello_world` beantwortet aktuell alle HTTP-Anfragen auf dieselbe Weise.
Das muss natürlich nicht so bleiben.
Über die Parameter unserer Funktionen können wir Details zur HTTP-Anfrage auslesen.

## Query-Parameter

Wenn eine Funktion einen Parameter hat, der nicht im Pfad vorkommt, enthält er den Wert des Query-Parameters mit demselben Namen.

```python,fastapi
from fastapi import FastAPI

app = FastAPI()


@app.get("/getGreeting")
def greet_user(username: str) -> str:
    return "Hello " + username
```

Beim Aufruf von

```http,fastapi-request
GET http://localhost:8000/getGreeting?username=Nino
```

wird `"Hello Nino"` angezeigt.

## Path-Parameter

Wir können auch Teile des Pfads auslesen.
Im Pfad verwenden wir jetzt einen Parameter `username`.
Solche `Path-Parameter` werden mit geschweiften Klammern markiert.
Die Funktion braucht einen Parameter mit demselben Namen.

```python,fastapi
from fastapi import FastAPI

app = FastAPI()


@app.get("/{username}/getGreeting")
def greet_user_path_param(username: str) -> str:
    return "Hello " + username
```

Beim Aufruf von

```http,fastapi-request
GET http://localhost:8000/Pana/getGreeting
```

wird `"Hello Pana"` angezeigt.

## Form-Parameter

Das folgende Formular sendet die Eingabe als POST-Request an die relative Adresse `/getGreeting`:

```html
<form action="/getGreeting" method="post">
    <input type="text" name="username" value="" />
    <button type="submit">Absenden</button>
</form>
```

Der eingegebene Benutzername wird nicht in der `URL`, sondern im `Request-Body` der Anfrage übertragen.
Wenn der Name `Frieda` eingegeben wird, enthält der `Request-Body` den Eintrag `username=Frieda`.

Daten, die über den POST-Request eines Formulars übermittelt werden, lesen wir mit `Form` aus.

```python,fastapi
from fastapi import FastAPI, Form

app = FastAPI()


@app.post("/getGreeting")
def greet_user_form_param(username: str = Form()) -> str:
    return "Hello " + username
```

Da wir mit dieser Funktion POST-Anfragen beantworten, nutzen wir in der Routen-Definition die Methode `post`.

Der Browser schickt beim Absenden des Formulars eine Anfrage wie diese. Der `Request-Body` steht nach der Leerzeile.

```http,fastapi-request
POST http://localhost:8000/getGreeting
Content-Type: application/x-www-form-urlencoded

username=Frieda
```

## Header-Informationen abfragen

Die Header-Felder einer HTTP-Anfrage können mit `Header` ausgelesen werden.
Der Parameter `accept` enthält den Wert des Header-Felds `Accept`.

```python,fastapi
from fastapi import FastAPI, Header

app = FastAPI()


@app.get("/acceptHeader")
def respond_accept_header(accept: str = Header()) -> str:
    return accept
```

```http,fastapi-request
GET http://localhost:8000/acceptHeader
Accept: text/html
```

Enthält der Name eines Header-Felds einen Bindestrich, schreiben wir im Parameternamen einen Unterstrich, z. B. `user_agent` für `User-Agent`.
