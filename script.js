const boardEl = document.getElementById("board");
const numberPad = document.getElementById("numberPad");
const statusText = document.getElementById("status");
const restartBtn = document.getElementById("restart");

let solution = [];
let puzzle = [];
let selectedCell = null;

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

  let boxRow = Math.floor(row/3)*3;
  let boxCol = Math.floor(col/3)*3;

  for (let r=0;r<3;r++)
    for (let c=0;c<3;c++)
      if (board[boxRow+r][boxCol+c] === num)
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

/* -------- Selection & Highlight -------- */

function selectCell(cell){
  if(cell.classList.contains("fixed")) return;

  document.querySelectorAll(".cell").forEach(c=>{
    c.classList.remove("selected","related");
  });

  selectedCell=cell;
  cell.classList.add("selected");

  let row=cell.dataset.row;
  let col=cell.dataset.col;

  document.querySelectorAll(`.cell[data-row='${row}'], .cell[data-col='${col}']`)
    .forEach(c=>c.classList.add("related"));

  let boxRow=Math.floor(row/3)*3;
  let boxCol=Math.floor(col/3)*3;

  document.querySelectorAll(".cell").forEach(c=>{
    let r=c.dataset.row;
    let cc=c.dataset.col;
    if(r>=boxRow && r<boxRow+3 && cc>=boxCol && cc<boxCol+3)
      c.classList.add("related");
  });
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
  if(!selectedCell) return;

  let r=selectedCell.dataset.row;
  let c=selectedCell.dataset.col;

  // prevent wrong move
  if(solution[r][c]!==num){
    selectedCell.style.background="#ffb3b3";
    setTimeout(()=>selectCell(selectedCell),300);
    return;
  }

  selectedCell.textContent=num;
  puzzle[r][c]=num;
  selectedCell.classList.remove("selected");
  selectedCell=null;

  checkCompletion();
  checkFinishedLines();
}

/* -------- Highlight Completed Lines -------- */

function checkFinishedLines(){
  document.querySelectorAll(".cell").forEach(c=>c.classList.remove("complete"));

  for(let i=0;i<9;i++){
    if(isRowComplete(i)) highlightRow(i);
    if(isColComplete(i)) highlightCol(i);
  }

  for(let r=0;r<9;r+=3)
    for(let c=0;c<9;c+=3)
      if(isBoxComplete(r,c)) highlightBox(r,c);
}

function isRowComplete(r){
  return puzzle[r].every((v,i)=>v===solution[r][i]);
}

function isColComplete(c){
  for(let r=0;r<9;r++)
    if(puzzle[r][c]!==solution[r][c]) return false;
  return true;
}

function isBoxComplete(sr,sc){
  for(let r=0;r<3;r++)
    for(let c=0;c<3;c++)
      if(puzzle[sr+r][sc+c]!==solution[sr+r][sc+c])
        return false;
  return true;
}

function highlightRow(r){
  document.querySelectorAll(`.cell[data-row='${r}']`)
    .forEach(c=>c.classList.add("complete"));
}

function highlightCol(c){
  document.querySelectorAll(`.cell[data-col='${c}']`)
    .forEach(c=>c.classList.add("complete"));
}

function highlightBox(sr,sc){
  document.querySelectorAll(".cell").forEach(c=>{
    let r=c.dataset.row;
    let cc=c.dataset.col;
    if(r>=sr && r<sr+3 && cc>=sc && cc<sc+3)
      c.classList.add("complete");
  });
}

/* -------- Win Check -------- */

function checkCompletion(){
  for(let r=0;r<9;r++)
    for(let c=0;c<9;c++)
      if(puzzle[r][c]!==solution[r][c]) return;

  statusText.textContent="🎉 You Solved The Sudoku!";
  restartBtn.style.display="inline-block";
}

/* -------- Restart -------- */

restartBtn.onclick=()=>{
  generateSudoku();
  renderBoard();
};

generateSudoku();
renderBoard();
createNumberPad();
