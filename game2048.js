const boardEl = document.querySelector("#board");
const scoreEl = document.querySelector("#score");
const bestScoreEl = document.querySelector("#bestScore");
const messageEl = document.querySelector("#message");
const restartButton = document.querySelector("#restartButton");

const SIZE = 4;
const WIN_VALUE = 2048;

let board;
let score;
let hasWon;
let bestScore = Number(localStorage.getItem("game2048BestScore") || 0);

bestScoreEl.textContent = bestScore;
restartButton.addEventListener("click", startGame);
document.addEventListener("keydown", handleKeydown);

createCells();
startGame();

function createCells() {
  boardEl.innerHTML = "";
  for (let i = 0; i < SIZE * SIZE; i += 1) {
    const tile = document.createElement("div");
    tile.className = "tile";
    boardEl.appendChild(tile);
  }
}

function startGame() {
  board = createEmptyBoard();
  score = 0;
  hasWon = false;
  addRandomTile();
  addRandomTile();
  messageEl.textContent = "按方向键或 WASD 移动方块。";
  render();
}

function createEmptyBoard() {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
}

function handleKeydown(event) {
  const keyToDirection = {
    ArrowUp: "up",
    KeyW: "up",
    ArrowDown: "down",
    KeyS: "down",
    ArrowLeft: "left",
    KeyA: "left",
    ArrowRight: "right",
    KeyD: "right",
  };
  const direction = keyToDirection[event.code];
  if (!direction) return;

  event.preventDefault();
  move(direction);
}

function move(direction) {
  const previous = boardToString(board);
  const result = slideBoard(board, direction);
  board = result.board;
  score += result.scoreGained;

  if (previous === boardToString(board)) {
    messageEl.textContent = "这个方向不能移动，换个方向试试。";
    return;
  }

  addRandomTile();
  render();
  checkGameState();
}

function slideBoard(currentBoard, direction) {
  let scoreGained = 0;
  const nextBoard = createEmptyBoard();

  for (let index = 0; index < SIZE; index += 1) {
    const line = getLine(currentBoard, direction, index);
    const merged = mergeLine(line);
    scoreGained += merged.scoreGained;
    setLine(nextBoard, direction, index, merged.line);
  }

  return { board: nextBoard, scoreGained };
}

function getLine(source, direction, index) {
  const line = [];
  for (let offset = 0; offset < SIZE; offset += 1) {
    if (direction === "left") line.push(source[index][offset]);
    if (direction === "right") line.push(source[index][SIZE - 1 - offset]);
    if (direction === "up") line.push(source[offset][index]);
    if (direction === "down") line.push(source[SIZE - 1 - offset][index]);
  }
  return line;
}

function setLine(target, direction, index, line) {
  for (let offset = 0; offset < SIZE; offset += 1) {
    if (direction === "left") target[index][offset] = line[offset];
    if (direction === "right") target[index][SIZE - 1 - offset] = line[offset];
    if (direction === "up") target[offset][index] = line[offset];
    if (direction === "down") target[SIZE - 1 - offset][index] = line[offset];
  }
}

function mergeLine(line) {
  const numbers = line.filter((value) => value !== 0);
  const merged = [];
  let scoreGained = 0;

  // 每次只看当前数字和下一个数字；如果相同就合并，并跳过下一个数字。
  for (let i = 0; i < numbers.length; i += 1) {
    if (numbers[i] === numbers[i + 1]) {
      const newValue = numbers[i] * 2;
      merged.push(newValue);
      scoreGained += newValue;
      i += 1;
    } else {
      merged.push(numbers[i]);
    }
  }

  while (merged.length < SIZE) {
    merged.push(0);
  }

  return { line: merged, scoreGained };
}

function addRandomTile() {
  const emptyCells = [];
  board.forEach((row, rowIndex) => {
    row.forEach((value, colIndex) => {
      if (value === 0) emptyCells.push({ row: rowIndex, col: colIndex });
    });
  });

  if (emptyCells.length === 0) return;
  const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  board[randomCell.row][randomCell.col] = Math.random() < 0.9 ? 2 : 4;
}

function checkGameState() {
  if (!hasWon && board.some((row) => row.includes(WIN_VALUE))) {
    hasWon = true;
    messageEl.textContent = "恭喜合成 2048，你还可以继续冲高分。";
  } else if (!canMove()) {
    messageEl.textContent = "游戏结束，没有可以移动或合并的方块了。";
  } else {
    messageEl.textContent = "继续合并，向 2048 前进。";
  }
}

function canMove() {
  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      if (board[row][col] === 0) return true;
      if (col < SIZE - 1 && board[row][col] === board[row][col + 1]) {
        return true;
      }
      if (row < SIZE - 1 && board[row][col] === board[row + 1][col]) {
        return true;
      }
    }
  }
  return false;
}

function render() {
  scoreEl.textContent = score;
  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem("game2048BestScore", String(bestScore));
  }
  bestScoreEl.textContent = bestScore;

  const tiles = boardEl.querySelectorAll(".tile");
  board.flat().forEach((value, index) => {
    const tile = tiles[index];
    tile.textContent = value === 0 ? "" : value;
    tile.dataset.value = value === 0 ? "" : String(value);
  });
}

function boardToString(targetBoard) {
  return targetBoard.map((row) => row.join(",")).join("|");
}
