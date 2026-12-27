# App erstellen und starten

Jetzt können wir in der Datei `main.py` ein Objekt der Klasse `FastAPI` erzeugen.
Dieses Objekt repräsentiert unsere Server-Anwendung.

```python,fastapi
from fastapi import FastAPI

app = FastAPI()
```

Mit dem folgenden Befehl starten wir die App im Terminal.

```
fastapi dev main.py
```

Zunächst läuft die Anwendung auf dem lokalen Rechner. Dieser ist unter dem Hostnamen `localhost` erreichbar.
FastAPI verwendet standardmäßig Port 8000.
Wir erreichen unsere Anwendung also unter `http://localhost:8000/`.

Hier im Buch musst du keinen Server starten. Der folgende Browser schickt seine Anfragen an die App im Python-Block darüber.
In die Adresszeile kannst du jede Adresse der App eingeben.

<div class="http-browser" data-url="http://localhost:8000/"></div>

Im Browser siehst du den Inhalt `{"detail":"Not Found"}`.
Darunter stehen die HTTP-Anfrage und die HTTP-Antwort mit dem Statuscode `404`.

Die Fehlermeldung zeigt: Der Server weiß noch nicht, wie er Anfragen an diese Adresse beantworten soll.
Genau das ergänzen wir im nächsten Schritt.

Du kannst auch den Python-Code ändern. Deine Änderungen gelten erst, wenn du sie mit dem Button ▶ übernimmst.
Er erscheint, wenn du mit der Maus über den Python-Block fährst.
