const boardEl = document.getElementById("board");
const numberPad = document.getElementById("numberPad");
const statusText = document.getElementById("status");
const restartBtn = document.getElementById("restart");
const mistakesDisplay = document.getElementById("mistakes");

let solution = [];
let puzzle = [];
let selectedCell = null;
let mistakes = 0;
let gameOver = false;

/* -------- Sudoku Generator -------- */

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

  let br = Math.floor(row/3)*3;
  let bc = Math.floor(col/3)*3;

  for (let r=0;r<3;r++)
    for (let c=0;c<3;c++)
      if (board[br+r][bc+c] === num)
        return false;

  return true;
}

function solve(board) {
  for (let r=0;r<9;r++) {
    for (let c=0;c<9;c++) {
      if (board[r][c] === 0) {
        for (let num of shuffle([1,2,3,4,5,6,7,8,9])) {
          if (isValid(board,r,c,num)) {
            board[r][c]=num;
            if (solve(board)) return true;
            board[r][c]=0;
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
  while(remove>0){
    let r=Math.floor(Math.random()*9);
    let c=Math.floor(Math.random()*9);
    if(puzzle[r][c]!==0){
      puzzle[r][c]=0;
      remove--;
    }
  }
}

/* -------- Render -------- */

function renderBoard(){
  boardEl.innerHTML="";
  statusText.textContent="";
  restartBtn.style.display="none";
  mistakes=0;
  gameOver=false;
  mistakesDisplay.textContent=mistakes;

  for(let r=0;r<9;r++){
    for(let c=0;c<9;c++){
      let cell=document.createElement("div");
      cell.classList.add("cell");
      cell.dataset.row=r;
      cell.dataset.col=c;

      if(puzzle[r][c]!==0){
        cell.textContent=puzzle[r][c];
        cell.classList.add("fixed");
      }else{
        cell.addEventListener("click",()=>selectCell(cell));
      }

      boardEl.appendChild(cell);
    }
  }
}

/* -------- Selection -------- */

function selectCell(cell){
  if(gameOver) return;
  if(cell.classList.contains("fixed")) return;

  document.querySelectorAll(".cell")
    .forEach(c=>c.classList.remove("selected","related"));

  selectedCell=cell;
  cell.classList.add("selected");

  let row=cell.dataset.row;
  let col=cell.dataset.col;

  document.querySelectorAll(`.cell[data-row='${row}'], .cell[data-col='${col}']`)
    .forEach(c=>c.classList.add("related"));
}

/* -------- Number Pad -------- */

function createNumberPad(){
  numberPad.innerHTML="";
  for(let i=1;i<=9;i++){
    let btn=document.createElement("div");
    btn.textContent=i;
    btn.classList.add("num-btn");
    btn.onclick=()=>placeNumber(i);
    numberPad.appendChild(btn);
  }
}

function placeNumber(num){
  if(!selectedCell || gameOver) return;

  let r=selectedCell.dataset.row;
  let c=selectedCell.dataset.col;

  if(solution[r][c]!==num){
    mistakes++;
    mistakesDisplay.textContent=mistakes;
    selectedCell.classList.add("wrong");

    setTimeout(()=>{
      selectedCell.classList.remove("wrong");
    },500);

    if(mistakes>=5){
      statusText.textContent="❌ Game Over! You made 5 mistakes.";
      gameOver=true;
      restartBtn.style.display="inline-block";
    }
    return;
  }

  selectedCell.textContent=num;
  selectedCell.classList.add("correct");
  puzzle[r][c]=num;
  selectedCell.classList.remove("selected");
  selectedCell=null;

  checkWin();
  checkCompletedLines();
}

/* -------- Completed Highlight -------- */

function checkCompletedLines(){
  document.querySelectorAll(".cell")
    .forEach(c=>c.classList.remove("complete"));

  for(let i=0;i<9;i++){
    if(puzzle[i].every((v,j)=>v===solution[i][j]))
      document.querySelectorAll(`.cell[data-row='${i}']`)
        .forEach(c=>c.classList.add("complete"));

    let colComplete=true;
    for(let r=0;r<9;r++)
      if(puzzle[r][i]!==solution[r][i]) colComplete=false;

    if(colComplete)
      document.querySelectorAll(`.cell[data-col='${i}']`)
        .forEach(c=>c.classList.add("complete"));
  }
}

/* -------- Win -------- */

function checkWin(){
  for(let r=0;r<9;r++)
    for(let c=0;c<9;c++)
      if(puzzle[r][c]!==solution[r][c]) return;

  statusText.textContent="🎉 Congratulations! You Solved It!";
  restartBtn.style.display="inline-block";
  gameOver=true;
}

/* -------- Restart -------- */

restartBtn.onclick=()=>{
  generateSudoku();
  renderBoard();
};

generateSudoku();
renderBoard();
createNumberPad();
