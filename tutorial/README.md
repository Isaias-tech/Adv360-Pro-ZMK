# Advantage 360 Pro tutorial

A local web page that teaches this keyboard: it explains one thing, asks for it on the real keys,
and opens the next lesson when it is done. What each key does is read from
`../config/adv360.keymap`, so a changed keymap changes the page at the next start.

## What you need

- Node 24.12 or newer in version 24, or 26 (`node --version`)
- Google Chrome, Brave or another Chromium browser. The page tests need Google Chrome itself
  (`npm run test:e2e`).

## Install and start

In this folder:

```
npm ci
npm start
```

Then open <http://localhost:3600> in your browser. Stop it with Ctrl+C in the terminal. After a
`git pull`, run the same two commands again. Once installed, it works without the internet.

## Windows or macOS

The switch at the top of the lesson list sets whose keys and shortcuts the lessons teach: Windows or
macOS. It starts on the computer you are using, and a change you make is kept in the
browser. The keyboard and its keymap are the same on both; only the names of keys and the
shortcuts differ.

## Your progress

Progress is kept in the browser you use, on this computer, for exactly `http://localhost:3600`. It
survives closing the page. Clearing the browser's site data deletes it. Another browser or profile
starts empty: Chrome and Brave do not share progress. `127.0.0.1` or another port is another
address and starts empty.

A lesson whose keys differ between the two computers is counted once for each. Passing it on macOS
leaves the Windows one open, and the other way round. A lesson that is the same on both is passed once.

## Browsers

Chrome and Brave are Chromium browsers, which have the Keyboard Lock API that the page uses in full
screen (`src/screen/useFullScreen.ts`). Firefox, and so Zen, does not have it, so a shortcut the
browser takes cannot be seen by the page; pass it with "Count it". The page tests run in Google
Chrome. Not tested: the tutorial in Brave or Zen, and whether Brave lets the lock see shortcuts
such as Cmd+W.

## Port 3600 is already in use

If the tutorial is already running in another terminal, `npm start` stops with "Found another Vite
preview process for this project". Use that one, or stop it with Ctrl+C.

If another program has the port, it stops with "Port 3600 is already in use". To see which one, in
Windows:

```
netstat -ano | findstr :3600
```

The last number is its process id in Task Manager.

On a Mac, in Terminal:

```
lsof -nP -iTCP:3600 -sTCP:LISTEN
```

The first column is the program and the second is its process id. No output means nothing is
listening on the port. Stop it with `kill <process id>`. If the port cannot be freed, start on another
one. Your progress from port 3600 will not show there:

```
npm run build
npm run preview -- --port 3700
```

## Working on it

| Command | What it does |
|---|---|
| `npm run check` | checks the types |
| `npm test` | unit tests, and tests of every lesson against the keymap |
| `npm run test:e2e` | page tests in your installed Chrome, on port 3611; the tutorial may stay open |
| `npm run dev` | the page with live reload, on Vite's own port and with its own progress |

Run `npm test` after changing the keymap: it fails when the words of a lesson no longer match.

A lesson is one file in `src/lessons/` and one line in `src/lessons/index.ts`.
