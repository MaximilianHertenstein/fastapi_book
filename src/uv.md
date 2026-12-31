# Projekt mit uv erstellen

Mit dem Programm `uv` können wir ein Projekt erstellen, FastAPI hinzufügen und die App starten. Den Befehl `pip` brauchen wir dann nicht mehr.
Wie du `uv` installierst, steht in der [Anleitung von uv](https://docs.astral.sh/uv/getting-started/installation/).

Hier im Buch kannst du die Befehle in einem nachgebauten Terminal ausprobieren. Es kennt nur die Befehle aus diesem Kapitel und installiert nichts.

## Schritt für Schritt

Gib die folgenden Befehle nacheinander in das Terminal ein.

```
uv init mein-projekt --bare
cd mein-projekt
uv add "fastapi[standard]"
```

- `uv init` erstellt den Ordner `mein-projekt` mit der Datei `pyproject.toml`. Durch den Zusatz `--bare` werden keine weiteren Dateien erzeugt.
- Mit `cd` wechseln wir in den Ordner.
- `uv add` installiert FastAPI im Ordner `.venv`. Dadurch ist es nur in diesem Projekt verfügbar. In `pyproject.toml` wird FastAPI als Abhängigkeit eingetragen, in `uv.lock` stehen die genauen Versionen.

Im Projektordner muss dann noch die Datei `main.py` erstellt werden. Auf deinem Rechner machst du das mit deinem Editor, hier mit dem Button unter dem Terminal.

Danach können wir den Server starten.

```
uv run fastapi dev
```

Mit `uv run` wird ein Befehl mit den Bibliotheken des Projekts ausgeführt. Der Server läuft, bis du im Terminal `Strg` + `C` drückst.

<div class="terminal"></div>

Wenn der Server läuft, kannst du im Browser auf `Öffnen` klicken. Weil unsere App noch keine Routen hat, ist die Antwort `{"detail":"Not Found"}`.

## Mit fastapi-new

Mit `fastapi-new` wird das ganze Projekt mit einem Befehl erstellt.

```
uvx fastapi-new gaestebuch
cd gaestebuch
uv run fastapi dev
```

Mit `uvx` können wir ein Python-Programm ausführen, ohne es vorher zu installieren.
Das neue Projekt enthält schon eine Datei `main.py` mit einer Route. Deshalb zeigt der Browser direkt eine Nachricht an.

<div class="terminal"></div>

<link rel="stylesheet" href="book_theme/terminal.css">
<script defer src="book_theme/terminal.js"></script>
