# Funktionen zur Behandlung von HTTP-Anfragen definieren

Im ersten Schritt definieren wir eine Funktion, die Anfragen beantwortet.

```python
def respond_hello_world() -> str:
    return "Hello World"
```

Sobald wir die Funktion im nächsten Kapitel einer Route zuordnen, sendet FastAPI ihren Rückgabewert als Antwort.
Informationen über die Anfrage erhält eine Funktion über ihre Parameter. In diesem Beispiel brauchen wir noch keine.
