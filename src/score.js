/** @typedef {"correct" | "present" | "absent"} LetterState */

/**
 * Colours a guess against the answer, the way Wordle does with repeated
 * letters: greens first, then yellows while the answer still has unused
 * copies of the letter.
 *
 * @param {string} guess
 * @param {string} answer
 * @returns {LetterState[]}
 */
function scoreGuess(guess, answer) {
  /** @type {LetterState[]} */
  const states = [];
  /** @type {Record<string, number>} */
  const left = {};

  for (let i = 0; i < guess.length; i++) {
    if (guess[i] === answer[i]) {
      states.push("correct");
    } else {
      states.push("absent");
      left[answer[i]] = (left[answer[i]] || 0) + 1;
    }
  }

  for (let i = 0; i < guess.length; i++) {
    if (states[i] !== "correct" && left[guess[i]] > 0) {
      states[i] = "present";
      left[guess[i]]--;
    }
  }

  return states;
}

const STATE_RANK = { absent: 1, present: 2, correct: 3 };

/**
 * State of an on-screen key after a new guess: a key only moves up
 * (grey, then yellow, then green), never back.
 *
 * @param {LetterState | undefined} current
 * @param {LetterState} next
 * @returns {LetterState}
 */
function mergeKeyState(current, next) {
  return current && STATE_RANK[current] >= STATE_RANK[next] ? current : next;
}
