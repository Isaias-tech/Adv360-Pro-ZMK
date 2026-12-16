# Advantage 360 Pro tutorial

A local web page that teaches this keyboard: it explains one thing, asks for it on the real keys,
and opens the next lesson when it is done. What each key does is read from
`../config/adv360.keymap`, so a changed keymap changes the page at the next start.

## What you need

- Node 24.12 or newer in version 24, or 26 (`node --version`)
- Google Chrome

## Install and start

In this folder:

```
npm ci
npm start
```

Then open <http://localhost:3600> in Chrome. Stop it with Ctrl+C in the terminal. After a
`git pull`, run the same two commands again. Once installed, it works without the internet.

## Your progress

Progress is kept in Chrome, on this computer, for exactly `http://localhost:3600`. It survives
closing the page. Clearing Chrome's site data deletes it. `127.0.0.1` or another port is another
address and starts empty.

## Port 3600 is already in use

If the tutorial is already running in another terminal, `npm start` stops with "Found another Vite
preview process for this project". Use that one, or stop it with Ctrl+C.

If another program has the port, it stops with "Port 3600 is already in use". To see which one, in
Windows:

```
netstat -ano | findstr :3600
```

The last number is its process id in Task Manager. If the port cannot be freed, start on another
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
