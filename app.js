const DIGITS = 4;
const MAX_GUESSES = 6;
const SITE_URL = "https://daily-logic-number.vercel.app";
const START_DATE = new Date("2026-01-01T00:00:00");

const boardEl = document.querySelector("#board");
const clueListEl = document.querySelector("#clueList");
const messageEl = document.querySelector("#message");
const puzzleNumberEl = document.querySelector("#puzzleNumber");
const streakCountEl = document.querySelector("#streakCount");
const resultPanelEl = document.querySelector("#resultPanel");
const resultTitleEl = document.querySelector("#resultTitle");
const resultTextEl = document.querySelector("#resultText");
const shareButtonEl = document.querySelector("#shareButton");
const resetButtonEl = document.querySelector("#resetButton");
const keyButtons = Array.from(document.querySelectorAll("[data-key]"));

const todayKey = getLocalDateKey(new Date());
const puzzleNumber = getPuzzleNumber(todayKey);
const answer = generateAnswer(todayKey);
const storageKey = `daily-logic-number:${todayKey}`;
const statsKey = "daily-logic-number:stats";

let guesses = [];
let currentGuess = "";
let gameOver = false;
let resultState = null;

init();

function init() {
  puzzleNumberEl.textContent = `#${String(puzzleNumber).padStart(3, "0")}`;
  renderClues(answer);
  renderBoard();
  loadState();
  renderBoard();
  renderStats();
  renderResult();
  bindEvents();
}

function bindEvents() {
  document.querySelector(".keypad").addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    const key = button.dataset.key;
    const action = button.dataset.action;

    if (key) addDigit(key);
    if (action === "backspace") removeDigit();
    if (action === "enter") submitGuess();
  });

  window.addEventListener("keydown", (event) => {
    if (/^[0-9]$/.test(event.key)) addDigit(event.key);
    if (event.key === "Backspace") removeDigit();
    if (event.key === "Enter") submitGuess();
  });

  shareButtonEl.addEventListener("click", shareResult);
  resetButtonEl.addEventListener("click", resetToday);
}

function addDigit(digit) {
  if (gameOver || currentGuess.length >= DIGITS) return;
  if (currentGuess.includes(digit)) {
    setMessage("Digits cannot repeat.", true);
    return;
  }

  currentGuess += digit;
  setMessage(" ");
  renderBoard();
  saveState();
}

function removeDigit() {
  if (gameOver || currentGuess.length === 0) return;
  currentGuess = currentGuess.slice(0, -1);
  setMessage(" ");
  renderBoard();
  saveState();
}

function submitGuess() {
  if (gameOver) return;
  if (currentGuess.length !== DIGITS) {
    setMessage("Enter all 4 digits first.", true);
    return;
  }

  guesses.push(currentGuess);
  const solved = currentGuess === answer;
  currentGuess = "";

  if (solved || guesses.length >= MAX_GUESSES) {
    gameOver = true;
    resultState = {
      solved,
      guessCount: guesses.length,
      answer,
      completedAt: Date.now()
    };
    updateStats(solved);
  }

  setMessage(solved ? "You cracked today's number." : gameOver ? `The number was ${answer}. New puzzle tomorrow.` : "Good clue. Keep going.");
  renderBoard();
  renderResult();
  saveState();
}

function renderBoard() {
  boardEl.innerHTML = "";
  const feedbackRows = guesses.map((guess) => scoreGuess(guess, answer));

  for (let rowIndex = 0; rowIndex < MAX_GUESSES; rowIndex += 1) {
    const rowEl = document.createElement("div");
    rowEl.className = "row";
    const guess = guesses[rowIndex] || (rowIndex === guesses.length && !gameOver ? currentGuess : "");
    const feedback = feedbackRows[rowIndex] || [];

    for (let colIndex = 0; colIndex < DIGITS; colIndex += 1) {
      const tile = document.createElement("div");
      tile.className = "tile";
      const digit = guess[colIndex] || "";
      tile.textContent = digit;
      tile.setAttribute("aria-label", digit ? `Digit ${digit}` : "Empty");

      if (digit) tile.classList.add("filled");
      if (feedback[colIndex]) tile.classList.add(feedback[colIndex]);

      rowEl.appendChild(tile);
    }

    boardEl.appendChild(rowEl);
  }

  renderKeyStates();
}

function renderClues(hidden) {
  const digits = hidden.split("").map(Number);
  const sum = digits.reduce((total, digit) => total + digit, 0);
  const oddCount = digits.filter((digit) => digit % 2 === 1).length;
  const pattern = digits.map((digit) => digit <= 4 ? "Low" : "High").join(" ");

  const clues = [
    ["Digit sum", String(sum)],
    ["Odd digits", String(oddCount)],
    ["Pattern", pattern]
  ];

  clueListEl.innerHTML = "";
  for (const [label, value] of clues) {
    const item = document.createElement("li");
    item.innerHTML = `<strong>${label}</strong><span>${value}</span>`;
    clueListEl.appendChild(item);
  }
}

function renderKeyStates() {
  const rank = { absent: 1, present: 2, correct: 3 };
  const states = {};

  for (const guess of guesses) {
    const scores = scoreGuess(guess, answer);
    guess.split("").forEach((digit, index) => {
      const state = scores[index];
      if (!states[digit] || rank[state] > rank[states[digit]]) {
        states[digit] = state;
      }
    });
  }

  keyButtons.forEach((button) => {
    button.classList.remove("used-absent", "used-present", "used-correct");
    const state = states[button.dataset.key];
    if (state) button.classList.add(`used-${state}`);
  });
}

function renderResult() {
  if (!resultState) {
    resultPanelEl.hidden = true;
    return;
  }

  resultPanelEl.hidden = false;
  if (resultState.solved) {
    resultTitleEl.textContent = `Solved in ${resultState.guessCount}/${MAX_GUESSES}`;
    resultTextEl.textContent = "You cracked today's number. Come back tomorrow for a new puzzle.";
    setMessage("You cracked today's number.");
  } else {
    resultTitleEl.textContent = "Try tomorrow";
    resultTextEl.textContent = `Today's number was ${answer}. A new logic puzzle unlocks tomorrow.`;
    setMessage(`The number was ${answer}. New puzzle tomorrow.`);
  }
}

function setMessage(text, isError = false) {
  messageEl.textContent = text;
  messageEl.classList.toggle("error", isError);
}

function scoreGuess(guess, hidden) {
  return guess.split("").map((digit, index) => {
    if (hidden[index] === digit) return "correct";
    if (hidden.includes(digit)) return "present";
    return "absent";
  });
}

function generateAnswer(seedText) {
  const digits = "0123456789".split("");
  let seed = hashString(`daily-logic-number:${seedText}`);

  for (let index = digits.length - 1; index > 0; index -= 1) {
    seed = seededRandom(seed);
    const swapIndex = seed % (index + 1);
    [digits[index], digits[swapIndex]] = [digits[swapIndex], digits[index]];
  }

  if (digits[0] === "0") {
    const swapIndex = digits.findIndex((digit) => digit !== "0");
    [digits[0], digits[swapIndex]] = [digits[swapIndex], digits[0]];
  }

  return digits.slice(0, DIGITS).join("");
}

function hashString(text) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed) {
  return (Math.imul(seed ^ (seed >>> 15), 2246822507) ^ Math.imul(seed ^ (seed >>> 13), 3266489909)) >>> 0;
}

function getLocalDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getPuzzleNumber(dateKey) {
  const today = new Date(`${dateKey}T00:00:00`);
  const elapsed = today.getTime() - START_DATE.getTime();
  return Math.floor(elapsed / 86400000) + 1;
}

function saveState() {
  const data = {
    guesses,
    currentGuess,
    gameOver,
    resultState
  };
  localStorage.setItem(storageKey, JSON.stringify(data));
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (!saved) return;
    guesses = Array.isArray(saved.guesses) ? saved.guesses : [];
    currentGuess = typeof saved.currentGuess === "string" ? saved.currentGuess : "";
    gameOver = Boolean(saved.gameOver);
    resultState = saved.resultState || null;
  } catch {
    localStorage.removeItem(storageKey);
  }
}

function renderStats() {
  const stats = getStats();
  streakCountEl.textContent = String(stats.streak || 0);
}

function updateStats(solved) {
  const stats = getStats();
  if (stats.lastCompletedDate === todayKey) return;

  if (solved) {
    const yesterday = getLocalDateKey(new Date(Date.now() - 86400000));
    stats.streak = stats.lastCompletedDate === yesterday ? (stats.streak || 0) + 1 : 1;
  } else {
    stats.streak = 0;
  }

  stats.lastCompletedDate = todayKey;
  localStorage.setItem(statsKey, JSON.stringify(stats));
  renderStats();
}

function getStats() {
  try {
    return JSON.parse(localStorage.getItem(statsKey) || "{}");
  } catch {
    return {};
  }
}

function resetToday() {
  guesses = [];
  currentGuess = "";
  gameOver = false;
  resultState = null;
  localStorage.removeItem(storageKey);
  setMessage("Enter a 4-digit number with no repeats.");
  renderBoard();
  renderResult();
}

async function shareResult() {
  const text = buildShareText();

  try {
    await navigator.clipboard.writeText(text);
    shareButtonEl.textContent = "Copied";
  } catch {
    const fallback = window.prompt("Copy your result:", text);
    if (fallback !== null) shareButtonEl.textContent = "Copied";
  }

  setTimeout(() => {
    shareButtonEl.textContent = "Share";
  }, 1600);
}

function buildShareText() {
  const rows = guesses.map((guess) => {
    return scoreGuess(guess, answer).map((state) => {
      if (state === "correct") return "🟩";
      if (state === "present") return "🟨";
      return "⬛";
    }).join("");
  });

  const status = resultState && resultState.solved ? `Solved in ${resultState.guessCount}/${MAX_GUESSES}` : "Failed";

  return [
    `Daily Logic Number #${puzzleNumber}`,
    status,
    "",
    rows.join("\n"),
    "",
    SITE_URL
  ].join("\n");
}
