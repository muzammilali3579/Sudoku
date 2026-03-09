const boardEl = document.getElementById("board");
const numberPad = document.getElementById("numberPad");
const statusText = document.getElementById("status");
const restartBtn = document.getElementById("restart");
const mistakesDisplay = document.getElementById("mistakes");

let solution = [];
let puzzle = [];
let selectedCell = null;

let mistakes = 0;
let maxMistakes = 10;
let refillUsed = false;
let gameOver = false;

/* ---------------- Sudoku Generator ---------------- */

function shuffle(arr) {
  return arr.sort(() => Math.random() - 0.5);
}

function emptyBoard() {
  return Array.from({ length: 9 }, () => Array(9).fill(0));
}

function isValid(board, row, col, num) {
  for (let i = 0; i < 9; i++)
    if (board[row][i] === num || board[i][col] === num)
      return false;

  let br = Math.floor(row / 3) * 3;
  let bc = Math.floor(col / 3) * 3;

  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++)
      if (board[br + r][bc + c] === num)
        return false;

  return true;
}

function solve(board) {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] === 0) {
        for (let num of shuffle([1,2,3,4,5,6,7,8,9])) {
          if (isValid(board, r, c, num)) {
            board[r][c] = num;
            if (solve(board)) return true;
            board[r][c] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

function generateSudoku() {
  let board = emptyBoard();
  solve(board);
  solution = JSON.parse(JSON.stringify(board));
  puzzle = JSON.parse(JSON.stringify(board));

  let remove = 45;
  while (remove > 0) {
    let r = Math.floor(Math.random() * 9);
    let c = Math.floor(Math.random() * 9);
    if (puzzle[r][c] !== 0) {
      puzzle[r][c] = 0;
      remove--;
    }
  }
}

/* ---------------- Render ---------------- */

function renderBoard() {
  boardEl.innerHTML = "";
  statusText.textContent = "";
  restartBtn.style.display = "none";

  mistakes = 0;
  maxMistakes = 10;
  refillUsed = false;
  gameOver = false;
  mistakesDisplay.textContent = mistakes;

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      let cell = document.createElement("div");
      cell.classList.add("cell");
      cell.dataset.row = r;
      cell.dataset.col = c;

      if (puzzle[r][c] !== 0) {
        cell.textContent = puzzle[r][c];
        cell.classList.add("fixed");
      } else {
        cell.addEventListener("click", () => selectCell(cell));
      }

      boardEl.appendChild(cell);
    }
  }
}

/* ---------------- Selection ---------------- */

function selectCell(cell) {
  if (gameOver) return;
  if (cell.classList.contains("fixed")) return;

  document.querySelectorAll(".cell")
    .forEach(c => c.classList.remove("selected", "related"));

  selectedCell = cell;
  cell.classList.add("selected");

  let row = parseInt(cell.dataset.row);
  let col = parseInt(cell.dataset.col);

  document.querySelectorAll(`.cell[data-row='${row}'], .cell[data-col='${col}']`)
    .forEach(c => c.classList.add("related"));

  let br = Math.floor(row / 3) * 3;
  let bc = Math.floor(col / 3) * 3;

  document.querySelectorAll(".cell").forEach(c => {
    let r = parseInt(c.dataset.row);
    let cc = parseInt(c.dataset.col);
    if (r >= br && r < br + 3 && cc >= bc && cc < bc + 3)
      c.classList.add("related");
  });
}

/* ---------------- Number Pad ---------------- */

function createNumberPad() {
  numberPad.innerHTML = "";
  for (let i = 1; i <= 9; i++) {
    let btn = document.createElement("div");
    btn.textContent = i;
    btn.classList.add("num-btn");
    btn.onclick = () => placeNumber(i);
    numberPad.appendChild(btn);
  }
}

function placeNumber(num) {
  if (!selectedCell || gameOver) return;

  let r = parseInt(selectedCell.dataset.row);
  let c = parseInt(selectedCell.dataset.col);

  if (solution[r][c] !== num) {
    mistakes++;
    mistakesDisplay.textContent = mistakes;

    selectedCell.classList.add("wrong");
    setTimeout(() => {
      selectedCell.classList.remove("wrong");
    }, 400);

    /* ----- Refill Logic ----- */
    if (mistakes >= maxMistakes) {
      if (!refillUsed) {
        refillUsed = true;
        maxMistakes += 5;
        statusText.textContent = "⚡ +5 Mistakes Refilled! Keep Playing!";
        setTimeout(() => statusText.textContent = "", 2000);
      } else {
        statusText.textContent = "❌ Game Over!";
        gameOver = true;
        restartBtn.style.display = "inline-block";
      }
    }

    return;
  }

  selectedCell.textContent = num;
  selectedCell.classList.add("correct");
  puzzle[r][c] = num;

  selectedCell.classList.remove("selected");
  selectedCell = null;

  checkCompletedLines();
  checkWin();
}

/* ---------------- Completed Highlight ---------------- */

function checkCompletedLines() {
  document.querySelectorAll(".cell")
    .forEach(c => c.classList.remove("complete"));

  for (let r = 0; r < 9; r++) {
    if (puzzle[r].every((v,i) => v === solution[r][i])) {
      document.querySelectorAll(`.cell[data-row='${r}']`)
        .forEach(c => c.classList.add("complete"));
    }
  }

  for (let c = 0; c < 9; c++) {
    let colComplete = true;
    for (let r = 0; r < 9; r++)
      if (puzzle[r][c] !== solution[r][c]) colComplete = false;

    if (colComplete) {
      document.querySelectorAll(`.cell[data-col='${c}']`)
        .forEach(c => c.classList.add("complete"));
    }
  }

  for (let br = 0; br < 9; br += 3) {
    for (let bc = 0; bc < 9; bc += 3) {

      let boxComplete = true;

      for (let r = 0; r < 3; r++)
        for (let c = 0; c < 3; c++)
          if (puzzle[br+r][bc+c] !== solution[br+r][bc+c])
            boxComplete = false;

      if (boxComplete) {
        document.querySelectorAll(".cell").forEach(cell => {
          let r = parseInt(cell.dataset.row);
          let c = parseInt(cell.dataset.col);
          if (r >= br && r < br+3 && c >= bc && c < bc+3)
            cell.classList.add("complete");
        });
      }
    }
  }
}

/* ---------------- Win ---------------- */

function checkWin() {
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++)
      if (puzzle[r][c] !== solution[r][c])
        return;

  statusText.textContent = "🎉 You Solved It!";
  gameOver = true;
  restartBtn.style.display = "inline-block";
}

/* ---------------- Restart ---------------- */

restartBtn.onclick = () => {
  generateSudoku();
  renderBoard();
};

generateSudoku();
renderBoard();
createNumberPad();
