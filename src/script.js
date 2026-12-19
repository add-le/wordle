if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js");
  });
}

const COLUMNS = 5;
const ROWS = 6;

let line = 0;
const w = words[Math.floor(Math.random() * words.length)];

const matrix = [
  ["", "", "", "", ""],
  ["", "", "", "", ""],
  ["", "", "", "", ""],
  ["", "", "", "", ""],
  ["", "", "", "", ""],
  ["", "", "", "", ""],
];

const matrixContainer = /** @type {HTMLElement} */ (
  document.getElementById("matrix-container")
);

/** @type {HTMLElement[][]} */
const cells = [];

function displayMatrix() {
  matrixContainer.innerHTML = "";
  cells.length = 0;
  for (const row of matrix) {
    const rowElement = document.createElement("div");
    rowElement.className = "matrix-row";
    /** @type {HTMLElement[]} */
    const rowCells = [];
    for (const cell of row) {
      const cellElement = document.createElement("div");
      cellElement.className = "matrix-cell";
      cellElement.innerText = cell;
      rowElement.appendChild(cellElement);
      rowCells.push(cellElement);
    }
    cells.push(rowCells);
    matrixContainer.appendChild(rowElement);
  }
}

displayMatrix();

/** @param {string} letter */
function type(letter) {
  const col = matrix[line].indexOf("");
  if (col === -1) {
    return;
  }
  matrix[line][col] = letter;
  cells[line][col].innerText = letter;
}

function erase() {
  const filled = matrix[line].indexOf("");
  const col = (filled === -1 ? COLUMNS : filled) - 1;
  if (col < 0) {
    return;
  }
  matrix[line][col] = "";
  cells[line][col].innerText = "";
}

/** @param {boolean} win */
function endGame(win) {
  localStorage.setItem(
    new Date().toISOString(),
    JSON.stringify({ w, line, win })
  );
  window.location.reload();
}

const kb = /** @type {HTMLElement} */ (document.querySelector(".kb"));

/** @type {Record<string, HTMLElement>} */
const keys = {};
/** @type {Record<string, LetterState>} */
const keyStates = {};

function submit() {
  const guess = matrix[line].join("");

  if (guess.length !== COLUMNS) {
    return;
  }

  if (!words.includes(guess)) {
    alert("Mot inconnu.");
    return;
  }

  const states = scoreGuess(guess, w);

  for (let i = 0; i < COLUMNS; i++) {
    const letter = guess[i];
    cells[line][i].className = "matrix-cell " + states[i];
    keyStates[letter] = mergeKeyState(keyStates[letter], states[i]);
    keys[letter].className = "l " + keyStates[letter];
  }

  if (guess === w) {
    alert("Gagné.");
    endGame(true);
  } else if (line < ROWS - 1) {
    line++;
  } else {
    alert("Perdu. Le mot était " + w + ".");
    endGame(false);
  }
}

for (const l of "azertyuiopqsdfghjklmwxcvbn") {
  const letter = document.createElement("div");
  letter.innerText = l.toUpperCase();
  letter.className = "l";
  letter.onclick = () => type(l);
  letter.id = "letter-" + l;
  keys[l] = letter;
  kb.appendChild(letter);
}

const bk = document.createElement("div");
bk.innerText = "⌫";
bk.className = "l";
bk.onclick = erase;
kb.appendChild(bk);

const val = document.createElement("div");
val.innerText = "⏎";
val.className = "l";
val.onclick = submit;
kb.appendChild(val);

document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) {
    return;
  }

  if (event.key === "Enter") {
    submit();
  } else if (event.key === "Backspace") {
    erase();
  } else if (/^[a-z]$/i.test(event.key)) {
    type(event.key.toLowerCase());
  } else {
    return;
  }

  event.preventDefault();
});
