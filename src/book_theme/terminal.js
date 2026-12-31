// Nachgebautes Terminal für uv.md: <div class="terminal"></div>. Wird nur in diesem Kapitel geladen, braucht mini-browser.js.
// Es installiert und startet nichts. Die Meldungen sind gekürzt aus uv 0.14.0, fastapi-new 0.0.10 und FastAPI 0.170.8 übernommen.
(() => {
  const { el } = window.codeEditor;
  const HOME = '/home/ada';
  const APP = 'from fastapi import FastAPI\n\napp = FastAPI()\n';
  const NEW_APP = 'from fastapi import FastAPI\n\napp = FastAPI()\n\n\n@app.get("/")\ndef main():\n    return {"message": "Hello World"}\n';
  const NAME = /^[a-z0-9]([a-z0-9._-]*[a-z0-9])?$/i;
  const pyproject = (name, dependencies = '[]') => `[project]\nname = "${name}"\nversion = "0.1.0"\nrequires-python = ">=3.13"\ndependencies = ${dependencies}\n`;
  const WITH_FASTAPI = '[\n    "fastapi[standard]>=0.170.8",\n]';

  const createTerminal = (root) => {
    const files = new Map(); // Pfad ab dem Startordner → Inhalt, Ordner enden mit /
    const history = [];
    let position = 0;
    let folder = ''; // '' ist der Startordner, sonst z. B. 'mein-projekt/'
    let app; // Inhalt von main.py, solange der Server läuft

    const log = el('pre', { className: 'terminal-log' });
    log.setAttribute('role', 'log');
    const prompt = el('span', { className: 'terminal-prompt' });
    const input = el('input', { type: 'text', spellcheck: false, autocapitalize: 'off', autocomplete: 'off', ariaLabel: 'Befehl' });
    const form = el('form', { className: 'terminal-input' }, prompt, input);
    const stopButton = el('button', { type: 'button', textContent: 'Strg + C' });
    const fileButton = el('button', { type: 'button', textContent: 'main.py erstellen' });
    const tree = el('pre', { className: 'terminal-files' });

    const print = (text) => {
      log.append(`${text}\n`);
      log.scrollTop = log.scrollHeight;
    };

    const update = () => {
      prompt.textContent = `~/${folder}`.replace(/\/$/, '') + ' $';
      form.hidden = app !== undefined;
      stopButton.hidden = app === undefined;
      fileButton.hidden = app !== undefined || files.has(`${folder}main.py`);
      tree.textContent = files.size
        ? [...files.keys()].sort().map((path) => {
          const parts = path.replace(/\/$/, '').split('/');
          return '  '.repeat(parts.length - 1) + parts.at(-1) + (path.endsWith('/') ? '/' : '');
        }).join('\n')
        : '(noch keine Dateien)';
    };

    const stop = () => {
      if (app === undefined) return;
      app = undefined;
      print('^C\nINFO:     Shutting down');
      update();
      input.focus();
    };

    const createProject = (path, name, more) => {
      if (path) files.set(path, '');
      files.set(`${path}pyproject.toml`, pyproject(name));
      for (const [file, content] of Object.entries(more)) files.set(path + file, content);
    };

    const init = (args) => {
      const bare = args.includes('--bare');
      const [name, ...rest] = args.filter((arg) => arg !== '--bare');
      if (rest.length || name?.startsWith('-')) return 'Verwende hier: uv init mein-projekt --bare';
      const path = name ? `${folder}${name}/` : folder;
      const project = name ?? (folder.split('/').at(-2) || 'ada');
      if (!NAME.test(project)) return `error: The target directory (\`${project}\`) is not a valid package name. Please provide a package name with \`--name\`.`;
      const full = `${HOME}/${path}`.replace(/\/$/, '');
      if (files.has(`${path}pyproject.toml`)) return `error: Cannot initialize a project in \`${full}\` because \`pyproject.toml\` already exists`;
      const module = project.toLowerCase().replace(/[.-]/g, '_');
      createProject(path, project, bare ? {} : { '.gitignore': '', '.python-version': '3.13\n', 'README.md': '', 'src/': '', [`src/${module}/`]: '', [`src/${module}/__init__.py`]: '' });
      return `Initialized project \`${project}\`${name ? ` at \`${full}\`` : ''}`;
    };

    const add = (args) => {
      const config = files.get(`${folder}pyproject.toml`);
      if (config === undefined) return 'error: No `pyproject.toml` found in current directory or any parent directory\n\nhint: To create a project, run `uv init`.';
      if (args.join(' ') !== 'fastapi[standard]') return 'Verwende hier: uv add "fastapi[standard]"';
      files.set(`${folder}pyproject.toml`, config.replace('dependencies = []', `dependencies = ${WITH_FASTAPI}`));
      files.set(`${folder}.venv/`, '');
      files.set(`${folder}uv.lock`, '');
      return 'Creating virtual environment at: .venv\nInstalled 59 packages\n + fastapi==0.170.8\n + pydantic==2.14.4\n + uvicorn==0.58.0\n + ...';
    };

    const start = () => {
      if (!files.has(`${folder}.venv/`)) return 'error: Failed to spawn: fastapi\n  cause: No such file or directory (os error 2)';
      if (!files.has(`${folder}main.py`)) return 'Could not find a default file to run, please provide an explicit path';
      app = files.get(`${folder}main.py`);
      return 'Starting FastAPI in development mode\nUsing import string: main:app\nServer started at http://127.0.0.1:8000\nDocumentation at http://127.0.0.1:8000/docs\nINFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)\nINFO:     Application startup complete.';
    };

    const createWithFastapiNew = ([name, ...rest]) => {
      if (!name || rest.length || name.startsWith('-')) return 'Verwende hier: uvx fastapi-new gaestebuch';
      if (files.has(`${folder}${name}/`)) return `error   Error: Directory '${name}' already exists.`;
      if (!NAME.test(name)) return `error   Error: Failed to initialize project with uv. error: The target directory (\`${name}\`) is not a valid package name.`;
      const path = `${folder}${name}/`;
      createProject(path, name, { '.venv/': '', 'README.md': '', 'main.py': NEW_APP, 'uv.lock': '' });
      files.set(`${path}pyproject.toml`, pyproject(name, WITH_FASTAPI));
      return `Success! Created FastAPI project: ${name}\n\nNext steps:\n  $ cd ${name}\n  $ uv run fastapi dev\n\nVisit http://localhost:8000`;
    };

    const changeFolder = ([name = '']) => {
      const target = name.replace(/\/$/, '');
      if (!target || target === '~') folder = '';
      else if (target === '..') folder = folder.replace(/[^/]+\/$/, '');
      else if (files.has(`${folder}${target}/`)) folder += `${target}/`;
      else return `cd: ${target}: Datei oder Verzeichnis nicht gefunden`;
      return '';
    };

    const list = () => [...files.keys()]
      .filter((path) => path.startsWith(folder) && /^[^/]+\/?$/.test(path.slice(folder.length)))
      .map((path) => path.slice(folder.length)).sort().join('  ');

    const showFile = ([name = '']) => files.get(folder + name)?.trimEnd() ?? `${name}: Datei oder Verzeichnis nicht gefunden`;

    const execute = (line) => {
      const [command, ...args] = (line.match(/"[^"]*"|'[^']*'|\S+/g) ?? []).map((part) => part.replace(/^(["'])(.*)\1$/, '$2'));
      const [first, ...rest] = args;
      if (command === 'uv' && first === 'init') return init(rest);
      if (command === 'uv' && first === 'add') return add(rest);
      if (command === 'uv' && /^run fastapi dev( main\.py)?$/.test(args.join(' '))) return start();
      if (command === 'uvx' && first === 'fastapi-new') return createWithFastapiNew(rest);
      if (command === 'cd') return changeFolder(args);
      if (command === 'ls' || command === 'dir') return list();
      if (command === 'cat' || command === 'type') return showFile(args);
      if (command === 'fastapi') return 'fastapi: Befehl nicht gefunden\nFastAPI ist nur im Projekt installiert. Verwende: uv run fastapi dev';
      return `Diesen Befehl kennt das nachgebaute Terminal nicht: ${line}`;
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const line = input.value.trim();
      input.value = '';
      if (!line) return;
      history.push(line);
      position = history.length;
      print(`${prompt.textContent} ${line}`);
      const output = execute(line);
      if (output) print(output);
      update();
      if (app !== undefined) stopButton.focus();
    });

    input.addEventListener('keydown', (e) => {
      const step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
      if (!step) return;
      e.preventDefault();
      position = Math.min(Math.max(position + step, 0), history.length);
      input.value = history[position] ?? '';
    });

    root.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.key === 'c' && getSelection().isCollapsed) stop();
    });
    stopButton.addEventListener('click', stop);
    fileButton.addEventListener('click', () => {
      files.set(`${folder}main.py`, APP);
      update();
      input.focus();
    });

    const json = (status, reason, value) => ({ status, reason, headers: [['content-type', 'application/json']], text: JSON.stringify(value) });
    const answer = async ({ method, url }) => {
      if (app === undefined || url.host !== 'localhost:8000') throw new Error(`Verbindung fehlgeschlagen. Unter ${url.host} läuft kein Server.`);
      let response = json(404, 'Not Found', { detail: 'Not Found' });
      if (url.pathname === '/' && app === NEW_APP) response = json(200, 'OK', { message: 'Hello World' });
      if (url.pathname === '/docs') response = { status: 200, reason: 'OK', headers: [['content-type', 'text/html; charset=utf-8']], text: '<p>Auf deinem Rechner steht hier eine Dokumentation deiner App.</p>' };
      print(`INFO:     127.0.0.1 - "${method} ${url.pathname} HTTP/1.1" ${response.status} ${response.reason}`);
      return response;
    };

    const screen = el('div', { className: 'terminal-screen' }, log, form);
    screen.addEventListener('click', () => {
      if (getSelection().isCollapsed) input.focus();
    });
    root.append(screen, el('div', { className: 'terminal-buttons' }, stopButton, fileButton), el('strong', { textContent: 'Dateien' }), tree);
    root.after(window.miniBrowser.createBrowser(answer, 'http://localhost:8000/').node);
    update();
  };

  document.querySelectorAll('.terminal').forEach(createTerminal);
})();
