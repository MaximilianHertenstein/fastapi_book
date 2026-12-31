# Grundlagen und Abhängigkeiten laden

Mit dem Framework `FastAPI` können wir HTTP-Anfragen verarbeiten und beantworten.
Dafür installieren wir es im Terminal mit dem folgenden Befehl.

```
pip install "fastapi[standard]==0.169.0"
```

Wenn du eine Datei `requirements.txt` verwendest, trägst du stattdessen diese Abhängigkeit ein:

```
fastapi[standard]==0.169.0
```

Anschließend installierst du sie mit `pip install -r requirements.txt`.

Durch den Zusatz `[standard]` wird auch der Server installiert, mit dem wir unsere Anwendung starten.

Statt mit `pip` kannst du FastAPI auch mit `uv` installieren. Das wird im Kapitel [Projekt mit uv erstellen](./uv.md) erklärt.
