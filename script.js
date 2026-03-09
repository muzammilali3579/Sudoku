const board = document.getElementById("board");
const numberPad = document.getElementById("number-pad");
const message = document.getElementById("message");
const restartBtn = document.getElementById("restart");

let solution = [];
let puzzle = [];
let selectedCell = null;

/* ---------- Generate Random Sudoku ---------- */

function shuffle(arr) {
  return arr.sort(() => Math.random() - 0.5);
}

function createEmptyBoard() {
  return Array.from({ length: 9 }, () => Array(9).fill(0));
}

function isValid(board, row, col, num) {
  for (let i = 0; i < 9; i++) {
    if (board[row][i] === num || board[i][col] === num) return false;
  }
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (board[boxRow + r][boxCol + c] === num) return false;
    }
  }
  return true;
}

function solve(board) {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === 0) {
        for (let num of shuffle([1,2,3,4,5,6,7,8,9])) {
          if (isValid(board, row, col, num)) {
            board[row][col] = num;
            if (solve(board)) return true;
            board[row][col] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

function generateSudoku() {
  let board = createEmptyBoard();
  solve(board);
  solution = JSON.parse(JSON.stringify(board));
  puzzle = JSON.parse(JSON.stringify(board));

  // remove random 45 cells
  let removed = 0;
  while (removed < 45) {
    let r = Math.floor(Math.random()*9);
    let c = Math.floor(Math.random()*9);
    if (puzzle[r][c] !== 0) {
      puzzle[r][c] = 0;
      removed++;
    }
  }
}

/* ---------- Render Board ---------- */

function renderBoard() {
  board.innerHTML = "";
  message.textContent = "";
  restartBtn.style.display = "none";

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = document.createElement("div");
      cell.classList.add("cell");
      cell.dataset.row = r;
      cell.dataset.col = c;

      if (puzzle[r][c] !== 0) {
        cell.textContent = puzzle[r][c];
        cell.classList.add("fixed");
      } else {
        cell.addEventListener("click", () => selectCell(cell));
      }

      board.appendChild(cell);
    }
  }
}

/* ---------- Number Pad ---------- */

function createNumberPad() {
  numberPad.innerHTML = "";
  for (let i = 1; i <= 9; i++) {
    const btn = document.createElement("div");
    btn.textContent = i;
    btn.classList.add("number-btn");
    btn.addEventListener("click", () => fillNumber(i));
    numberPad.appendChild(btn);
  }
}

function selectCell(cell) {
  if (selectedCell) selectedCell.classList.remove("selected");
  selectedCell = cell;
  cell.classList.add("selected");
}

function fillNumber(num) {
  if (!selectedCell) return;

  const r = selectedCell.dataset.row;
  const c = selectedCell.dataset.col;

  selectedCell.textContent = num;
  puzzle[r][c] = num;

  checkCompletion();
  checkHighlights();
}

/* ---------- Completion & Highlight ---------- */

function checkCompletion() {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (puzzle[r][c] !== solution[r][c]) return;
    }
  }

  message.textContent = "🎉 Congratulations! Sudoku Solved!";
  restartBtn.style.display = "inline-block";
}

function checkHighlights() {
  document.querySelectorAll(".cell").forEach(c => c.classList.remove("highlight"));

  for (let i = 0; i < 9; i++) {
    if (isLineComplete(i, true)) highlightRow(i);
    if (isLineComplete(i, false)) highlightCol(i);
  }

  for (let r = 0; r < 9; r+=3) {
    for (let c = 0; c < 9; c+=3) {
      if (isBoxComplete(r, c)) highlightBox(r, c);
    }
  }
}

function isLineComplete(index, rowCheck) {
  let nums = new Set();
  for (let i = 0; i < 9; i++) {
    let val = rowCheck ? puzzle[index][i] : puzzle[i][index];
    if (val === 0) return false;
    nums.add(val);
  }
  return nums.size === 9;
}

function isBoxComplete(startRow, startCol) {
  let nums = new Set();
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      let val = puzzle[startRow+r][startCol+c];
      if (val === 0) return false;
      nums.add(val);
    }
  }
  return nums.size === 9;
}

function highlightRow(row) {
  document.querySelectorAll(`.cell[data-row='${row}']`)
    .forEach(c => c.classList.add("highlight"));
}

function highlightCol(col) {
  document.querySelectorAll(`.cell[data-col='${col}']`)
    .forEach(c => c.classList.add("highlight"));
}

function highlightBox(startRow, startCol) {
  document.querySelectorAll(".cell").forEach(cell => {
    let r = cell.dataset.row;
    let c = cell.dataset.col;
    if (r >= startRow && r < startRow+3 &&
        c >= startCol && c < startCol+3) {
      cell.classList.add("highlight");
    }
  });
}

/* ---------- Restart ---------- */

restartBtn.addEventListener("click", () => {
  generateSudoku();
  renderBoard();
});

generateSudoku();
renderBoard();
createNumberPad();
