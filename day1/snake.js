const canvas = document.querySelector("#snakeCanvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.querySelector("#score");
const bestScoreEl = document.querySelector("#bestScore");
const messageEl = document.querySelector("#message");
const startButton = document.querySelector("#startButton");
const pauseButton = document.querySelector("#pauseButton");

const CELL_SIZE = 20;
const CELL_COUNT = canvas.width / CELL_SIZE;
const STEP_TIME = 130;

const directions = {
  ArrowUp: { x: 0, y: -1 },
  KeyW: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  KeyS: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  KeyA: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  KeyD: { x: 1, y: 0 },
};

let snake;
let food;
let direction;
let nextDirection;
let score;
let bestScore = Number(localStorage.getItem("snakeBestScore") || 0);
let timer = null;
let isPaused = false;
let isGameOver = false;

bestScoreEl.textContent = bestScore;
resetGame();
draw();

startButton.addEventListener("click", startGame);
pauseButton.addEventListener("click", togglePause);
document.addEventListener("keydown", handleKeydown);

function startGame() {
  resetGame();
  messageEl.textContent = "游戏进行中。";
  timer = setInterval(update, STEP_TIME);
}

function resetGame() {
  clearInterval(timer);
  timer = null;
  snake = [
    { x: 8, y: 10 },
    { x: 7, y: 10 },
    { x: 6, y: 10 },
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  isPaused = false;
  isGameOver = false;
  food = createFood();
  scoreEl.textContent = score;
  draw();
}

function togglePause() {
  if (isGameOver || !timer) return;
  isPaused = !isPaused;
  messageEl.textContent = isPaused ? "已暂停。" : "游戏继续。";
}

function handleKeydown(event) {
  const wanted = directions[event.code];
  if (!wanted) return;
  event.preventDefault();

  // 新方向和当前方向相加为 0，说明玩家想直接反向，这是贪食蛇中不允许的。
  const isReverse =
    wanted.x + direction.x === 0 && wanted.y + direction.y === 0;
  if (!isReverse) {
    nextDirection = wanted;
  }
}

function update() {
  if (isPaused || isGameOver) return;

  direction = nextDirection;
  const head = snake[0];
  const newHead = {
    x: head.x + direction.x,
    y: head.y + direction.y,
  };

  if (hitsWall(newHead) || hitsSelf(newHead)) {
    finishGame();
    return;
  }

  snake.unshift(newHead);

  if (sameCell(newHead, food)) {
    score += 10;
    scoreEl.textContent = score;
    food = createFood();
  } else {
    snake.pop();
  }

  draw();
}

function finishGame() {
  clearInterval(timer);
  timer = null;
  isGameOver = true;
  messageEl.textContent = "游戏结束，点击开始可重新挑战。";

  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem("snakeBestScore", String(bestScore));
    bestScoreEl.textContent = bestScore;
  }
}

function hitsWall(cell) {
  return (
    cell.x < 0 || cell.x >= CELL_COUNT || cell.y < 0 || cell.y >= CELL_COUNT
  );
}

function hitsSelf(cell) {
  return snake.some((part) => sameCell(part, cell));
}

function sameCell(a, b) {
  return a.x === b.x && a.y === b.y;
}

function createFood() {
  let candidate;
  do {
    candidate = {
      x: Math.floor(Math.random() * CELL_COUNT),
      y: Math.floor(Math.random() * CELL_COUNT),
    };
  } while (snake.some((part) => sameCell(part, candidate)));
  return candidate;
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid();
  drawFood();
  drawSnake();
}

function drawGrid() {
  ctx.fillStyle = "#eef7ea";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#d8e6d2";
  ctx.lineWidth = 1;

  for (let i = 0; i <= CELL_COUNT; i += 1) {
    const position = i * CELL_SIZE;
    ctx.beginPath();
    ctx.moveTo(position, 0);
    ctx.lineTo(position, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, position);
    ctx.lineTo(canvas.width, position);
    ctx.stroke();
  }
}

function drawFood() {
  ctx.fillStyle = "#d94b4b";
  ctx.beginPath();
  ctx.arc(
    food.x * CELL_SIZE + CELL_SIZE / 2,
    food.y * CELL_SIZE + CELL_SIZE / 2,
    CELL_SIZE * 0.36,
    0,
    Math.PI * 2,
  );
  ctx.fill();
}

function drawSnake() {
  snake.forEach((part, index) => {
    ctx.fillStyle = index === 0 ? "#176e4d" : "#2ba36f";
    ctx.fillRect(
      part.x * CELL_SIZE + 2,
      part.y * CELL_SIZE + 2,
      CELL_SIZE - 4,
      CELL_SIZE - 4,
    );
  });
}
