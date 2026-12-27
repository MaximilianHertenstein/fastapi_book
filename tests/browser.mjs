// Prüft Editor, Runner und Mini-Browser in Firefox: mdbook build && node tests/browser.mjs
// Braucht Node ab Version 22, Firefox und Internet (Pyodide kommt vom CDN).
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const BOOK = new URL('../book/', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const PORT = 8123;
const DEBUG_PORT = 9223;

const server = createServer(async ({ url }, response) => {
  try {
    const file = join(BOOK, decodeURIComponent(new URL(url, 'http://x').pathname));
    const data = await readFile(file);
    response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(data);
  } catch {
    response.writeHead(404).end();
  }
}).listen(PORT, '127.0.0.1');

// Firefox wird über WebDriver BiDi gesteuert.
const profile = await mkdtemp(join(tmpdir(), 'firefox-'));
const firefox = spawn('firefox', ['--headless', '--no-remote', '--profile', profile, `--remote-debugging-port=${DEBUG_PORT}`, 'about:blank'], { stdio: 'ignore' });

const connect = async () => {
  for (let i = 0; i < 60; i++) {
    const socket = new WebSocket(`ws://127.0.0.1:${DEBUG_PORT}/session`);
    const open = await new Promise((resolve) => {
      socket.onopen = () => resolve(true);
      socket.onerror = () => resolve(false);
    });
    if (open) return socket;
    await sleep(500);
  }
  throw new Error('Firefox startet nicht.');
};

const run = async () => {
  const socket = await connect();
  const pending = new Map();
  let id = 0;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    pending.get(message.id)?.(message);
    pending.delete(message.id);
  };
  const send = async (method, params) => {
    const message = await new Promise((resolve) => {
      pending.set(++id, resolve);
      socket.send(JSON.stringify({ id, method, params }));
    });
    if (message.type === 'error') throw new Error(`${method}: ${message.message}`);
    return message.result;
  };
  await send('session.new', { capabilities: {} });
  const { context } = (await send('browsingContext.getTree', {})).contexts[0];

  // Führt eine Funktion in der Seite aus. Argumente und Ergebnis gehen als JSON hin und zurück.
  const inPage = async (fn, ...args) => {
    const expression = `JSON.stringify((${fn})(...${JSON.stringify(args)}) ?? null)`;
    const result = await send('script.evaluate', { expression, target: { context }, awaitPromise: false });
    if (result.type !== 'success') throw new Error(result.exceptionDetails.text);
    return JSON.parse(result.result.value);
  };
  const open = (page) => send('browsingContext.navigate', { context, url: `http://127.0.0.1:${PORT}/${page}`, wait: 'complete' });
  const press = (...keys) => send('input.performActions', {
    context,
    actions: [{ type: 'key', id: 'keyboard', actions: keys.flatMap((value) => [{ type: 'keyDown', value }, { type: 'keyUp', value }]) }],
  });
  const until = async (expected, fn, ...args) => {
    let actual;
    for (let i = 0; i < 300; i++) {
      actual = await inPage(fn, ...args);
      if (expected.test(actual)) return;
      await sleep(200);
    }
    assert.match(String(actual), expected);
  };

  const setCode = (selector, code) => inPage((selector, code) => {
    const block = document.querySelector(selector);
    block.textContent = code;
    block.dispatchEvent(new Event('input', { bubbles: true }));
    block.focus();
    getSelection().selectAllChildren(block);
    getSelection().collapseToEnd();
  }, selector, code);
  const getCode = (selector) => inPage((selector) => document.querySelector(selector).innerText.trimEnd(), selector);
  const clickButton = (selector, title) => inPage((selector, title) => {
    document.querySelector(selector).parentElement.querySelector(`.buttons [title^="${title}"]`).click();
  }, selector, title);
  const visit = (address) => inPage((address) => {
    const form = document.querySelector('.http-address');
    form.querySelector('input').value = address;
    form.querySelector('button').click();
  }, address);
  const messages = () => [...document.querySelectorAll('.http-window')[0].querySelectorAll('.http-text')].map((e) => e.textContent).join('\n');
  const terminal = () => document.querySelector('.http-browser > .py-output').textContent;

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
};

try {
  await run();
  console.log('Alles in Ordnung.');
} finally {
  firefox.kill('SIGKILL');
  server.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
process.exit();
