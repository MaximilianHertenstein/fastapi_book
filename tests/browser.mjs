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
  await until(/GET \/titel[^]*200 OK/, messages);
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
  await until(/"Hello Frieda"/, () => document.querySelector('.http-response-only').textContent);
});
