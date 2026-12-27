# Frontend-Bibliotheken nutzen

Frontend-Bibliotheken bestehen aus CSS- und JavaScript-Dateien, die der Browser vom Server lädt.
Damit sie in FastAPI-Anwendungen verfügbar sind, speichern wir die Dateien im Ordner `static` neben `main.py`.
Der Ordner muss vorhanden sein, sonst startet die App nicht.
Danach rufen wir auf `app` die Methode `mount` auf.

```python
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

app = FastAPI()
app.mount("/static", StaticFiles(directory="static"))
```

Die Datei `static/bibliothek.css` ist dann unter `http://localhost:8000/static/bibliothek.css` erreichbar.
