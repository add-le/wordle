import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

// The game files are plain browser scripts (no exports): run them in a
// sandbox and read the globals they define.
/**
 * @param {string} file
 * @param {string} name
 */
function load(file, name) {
  const code = readFileSync(new URL("../src/" + file, import.meta.url), "utf8");
  return runInNewContext(code + "\n;" + name);
}

/** @type {typeof scoreGuess} */
const score = load("score.js", "scoreGuess");
/** @type {typeof mergeKeyState} */
const merge = load("score.js", "mergeKeyState");
/** @type {string[]} */
const list = load("words.js", "words");

/**
 * One letter per tile: G green, Y yellow, . grey.
 * @param {string} guess
 * @param {string} answer
 */
function tiles(guess, answer) {
  const letters = { correct: "G", present: "Y", absent: "." };
  return score(guess, answer)
    .map((state) => letters[state])
    .join("");
}

test("colours each tile", () => {
  assert.equal(tiles("mardi", "mardi"), "GGGGG");
  assert.equal(tiles("zebus", "mardi"), ".....");
  assert.equal(tiles("radis", "mardi"), "YGYY.");
});

test("a repeated letter is yellow only as many times as the answer has it", () => {
  assert.equal(tiles("arbre", "mardi"), "YY...");
  assert.equal(tiles("cacao", "canot"), "GG..Y");
});

test("a green copy uses up the letter before any yellow", () => {
  assert.equal(tiles("essai", "sabot"), ".Y.Y.");
  assert.equal(tiles("ponts", "potes"), "GG.YG");
  assert.equal(tiles("aaaaa", "salsa"), ".G..G");
});

test("a key never goes back to a lower colour", () => {
  assert.equal(merge(undefined, "absent"), "absent");
  assert.equal(merge("absent", "present"), "present");
  assert.equal(merge("present", "correct"), "correct");
  assert.equal(merge("correct", "present"), "correct");
  assert.equal(merge("correct", "absent"), "correct");
  assert.equal(merge("present", "absent"), "present");
});

test("every word can be typed on the keyboard", () => {
  assert.ok(list.length > 5000);
  assert.equal(list.filter((word) => !/^[a-z]{5}$/.test(word)).join(" "), "");
  assert.equal(new Set(list).size, list.length);
});
