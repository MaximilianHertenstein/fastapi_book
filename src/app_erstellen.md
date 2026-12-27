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

Hier im Buch musst du keinen Server starten. Der Button ▶ erscheint, wenn du mit der Maus über den Block mit der HTTP-Anfrage fährst.
Damit schickst du die Anfrage an die App im Python-Block darüber. Du kannst beide Blöcke ändern.
Änderungen am Python-Code gelten erst, wenn du sie mit dem Button ▶ am Python-Block übernimmst.

```http,fastapi-request
GET http://localhost:8000/
```

In der Ausgabe stehen der Statuscode, der Content-Type und der Inhalt der Antwort.
Im Browser siehst du nur den Inhalt `{"detail":"Not Found"}`.

Die Fehlermeldung zeigt: Der Server weiß noch nicht, wie er Anfragen an diese Adresse beantworten soll.
Genau das ergänzen wir im nächsten Schritt.
