// Prüft Editor, Runner und Mini-Browser: mdbook build && node tests/browser.mjs
import assert from 'node:assert/strict';
import { testBook } from './firefox.mjs';

await testBook(async ({ open, press, inPage, until, setCode, getCode, clickButton, visit, messages, tab, terminal }) => {
  const PYTHON = 'code.fastapi';
  const ENTER = '\uE007';
  const BACKSPACE = '\uE003';

  await open('routen.html');
  const original = await getCode(PYTHON);

  // Editor
  await setCode(PYTHON, 'if True:');
  await press(ENTER, ...'x = 1', ENTER, ...'y = 2', ENTER, BACKSPACE, ...'z = 3');
  assert.equal(await getCode(PYTHON), 'if True:\n    x = 1\n    y = 2\nz = 3');
  // Strg+Z geht auch, nachdem der Block verlassen und neu eingefärbt wurde.
  const undo = () => inPage((selector) => {
    const block = document.querySelector(selector);
    block.focus();
    block.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true, cancelable: true }));
  }, PYTHON);
  await inPage(() => document.activeElement.blur());
  await clickButton(PYTHON, 'Zurücksetzen');
  assert.equal(await getCode(PYTHON), original);
  await undo();
  assert.equal(await getCode(PYTHON), 'if True:\n    x = 1\n    y = 2\nz = 3');
  await undo();
  assert.equal(await getCode(PYTHON), original);
  await setCode(PYTHON, 'x = 1');
  await clickButton(PYTHON, 'Zurücksetzen');
  assert.equal(await getCode(PYTHON), original);
  assert.equal(await inPage(() => document.querySelector('.buttons [title="Zurücksetzen"]').hidden), true);

  // Mini-Browser
  await visit('http://localhost:8000/pathToHelloWorld');
  await until(/HTTP\/1\.1 200 OK[^]*"Hello World"/, messages);
  await until(/^localhost:8000\/pathToHelloWorld$/, tab);
  await visit('localhost:8000/unbekannt');
  await until(/HTTP\/1\.1 404 Not Found/, messages);
  await visit('https://github.com/');
  await until(/nur die App unter http:\/\/localhost:8000/, messages);

  // Änderungen gelten erst nach ▶.
  await setCode(PYTHON, `${original}

aufrufe = []

@app.get("/zaehler")
def zaehler():
    aufrufe.append(1)
    return len(aufrufe)

@app.get("/titel")
def titel():
    from fastapi.responses import HTMLResponse
    return HTMLResponse("<title>Mein Titel</title>")

@app.get("/angelegt")
def angelegt():
    from fastapi import Response
    return Response("neu", status_code=201, headers={"Location": "/zaehler", "X-Test": "ja"})

@app.get("/umleitung")
def umleitung():
    from fastapi.responses import RedirectResponse
    return RedirectResponse("/titel")

@app.get("/viel")
def viel():
    print("a" * 300_000)

from pydantic import BaseModel

class Post(BaseModel):
    comments: list["Comment"]

class Comment(BaseModel):
    text: str

@app.get("/post")
def get_post() -> Post:
    return Post(comments=[Comment(text="Hallo")])

@app.get("/skript")
def skript():
    from fastapi.responses import HTMLResponse
    return HTMLResponse("<div></div><script>document.body.append('läuft')</script>")

@app.get("/kaputt")
def kaputt():
    return 1 / 0

@app.get("/endlos")
def endlos():
    while True:
        pass
`);
  await visit('http://localhost:8000/zaehler');
  await until(/GET \/zaehler[^]*404 Not Found/, messages);
  await clickButton(PYTHON, 'Ausführen');
  await visit('http://localhost:8000/zaehler');
  await until(/200 OK[^]*\n1$/, messages);
  await visit('http://localhost:8000/zaehler');
  await until(/200 OK[^]*\n2$/, messages);
  await visit('http://localhost:8000/titel');
  await until(/^Mein Titel$/, tab);
  await visit('http://localhost:8000/angelegt');
  await until(/GET \/angelegt[^]*201 Created[^]*location: \/zaehler[^]*x-test: ja[^]*\nneu$/, messages);
  await visit('http://localhost:8000/umleitung');
  await until(/GET \/umleitung[^]*307 Temporary Redirect[^]*GET \/titel[^]*200 OK/, messages);
  // Ein Modell darf eine Klasse verwenden, die erst später im Programm steht.
  await visit('http://localhost:8000/post');
  await until(/200 OK[^]*\{"comments":\[\{"text":"Hallo"\}\]\}/, messages);
  await visit('http://localhost:8000/viel');
  await until(/^a{20000}\n… Ausgabe gekürzt$/, terminal);
  await visit('http://localhost:8000/skript');
  await until(/braucht JavaScript/, () => document.querySelector('.http-window iframe').contentDocument.body.innerText);
  await visit('http://localhost:8000/kaputt');
  await until(/500 Internal Server Error/, messages);
  await until(/ZeroDivisionError/, terminal);
  await visit('http://localhost:8000/endlos');
  await until(/Berechne/, terminal);
  await inPage(() => document.querySelector('.http-address button').click());
  await until(/Gestoppt/, terminal);

  // Formular und selbst geschriebene Anfrage
  await open('informationen_ueber_die_anfrage.html');
  const formBrowser = () => document.querySelectorAll('.http-browser')[2];
  await until(/true/, `() => Boolean((${formBrowser})().querySelector('iframe').contentDocument?.querySelector('form'))`);
  await inPage(`() => {
    const page = (${formBrowser})().querySelector('iframe').contentDocument;
    page.querySelector('input').value = 'Jörg & Ä';
    page.querySelector('button').click();
  }`);
  await until(/POST \/getGreeting[^]*username=J%C3%B6rg\+%26\+%C3%84[^]*"Hello Jörg & Ä"/, `() => (${formBrowser})().textContent`);
  await clickButton('code.http-request', 'Anfrage abschicken');
  const answers = () => [...document.querySelectorAll('.http-response-only')].map((e) => e.textContent).join('\n');
  await until(/"Hello Frieda"/, answers);

  // Bei der Weiterleitung von /acceptHeader/ auf /acceptHeader bleiben die Header erhalten.
  const setRequest = (text) => inPage((text) => {
    const block = [...document.querySelectorAll('code.http-request')].at(-1);
    block.textContent = text;
    block.parentElement.querySelector('.buttons [title^="Anfrage abschicken"]').click();
  }, text);
  await setRequest('GET /acceptHeader/ HTTP/1.1\nHost: localhost:8000\nAccept: text/plain');
  await until(/307 Temporary Redirect[^]*GET \/acceptHeader HTTP[^]*200 OK[^]*"text\/plain"/, answers);
  await setRequest('GET ohne Pfad');
  await until(/Die erste Zeile muss/, () => [...document.querySelectorAll('.http-response-only')].at(-1).innerText);
});
