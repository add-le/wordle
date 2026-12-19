# Wordle

[![GPLv3 License](https://img.shields.io/badge/License-GPL%20v3-yellow.svg)](https://opensource.org/licenses/)
[![Language JavaScript](https://img.shields.io/badge/Language-javascript-blue)](https://developer.mozilla.org/docs/Web/JavaScript)

French Wordle in plain HTML, CSS and JavaScript, installable and playable offline.

**Play it:** https://add-le.github.io/wordle/

## Features

- Guess a random five-letter French word in six tries
- About 5,000 words, written without accents; a word outside the list is refused
- Green: right letter in the right place; yellow: the letter is elsewhere in the word; grey: not in the word
- Repeated letters work like in Wordle: a letter is yellow only as many times as the answer has it left
- On-screen AZERTY keyboard whose keys keep the best colour found so far (grey, then yellow, then green)
- The computer keyboard works too: letters, Backspace and Enter
- Installable as an app, and works offline once loaded (service worker and web app manifest)
- Online, every file comes from the network, as on a site without a service worker; each deploy renews the offline copy
- Each game's result is kept in the browser (localStorage)
- No framework, no build step

## Installation

Serve the repository with any static server, then open `/src/`:

```bash
  python3 -m http.server 8000
  # http://localhost:8000/src/
```

## Usage

Type a word, `⌫` or Backspace to erase a letter, `⏎` or Enter to check the line.
The game starts over with a new word once you win or run out of tries.

## Running Tests

Needs [Bun](https://bun.sh):

```bash
  git clone https://github.com/add-le/wordle.git
  cd wordle
  bun install
  bun run test
  bun run typecheck
```

## Deployment

```bash
  bun install
  bun run deploy
```

Copies `src` to a temporary folder, writes a hash of its files into the service worker's cache version, and publishes it to the `gh-pages` branch (GitHub Pages).

## Authors

- [@add-le](https://github.com/add-le)

## License

[GPL v3](https://github.com/add-le/wordle/blob/master/LICENSE)
