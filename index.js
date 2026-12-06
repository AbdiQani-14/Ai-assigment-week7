
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const levelEl = document.getElementById("level");

const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

const paddle = {
  width: 110,
  height: 13,
  x: 295,
  y: 465,
  speed: 7
};

const ball = {
  x: 350,
  y: 445,
  radius: 8,
  dx: 3.5,
  dy: -4
};

let bricks = [];
let score = 0;
let lives = 3;
let level = 1;
let running = false;
let gameEnded = false;
let animationId;

const keys = {
  left: false,
  right: false
};

const colors = [
  "#fb7185",
  "#fb923c",
  "#facc15",
  "#4ade80",
  "#60a5fa"
];

// CREATE BRICKS
function createBricks() {
  bricks = [];

  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 9; col++) {

      bricks.push({
        x: 28 + col * 74,
        y: 55 + row * 30,
        width: 64,
        height: 20,
        color: colors[row],
        visible: true
      });

    }
  }
}

// UPDATE SCORE AND LIVES
function updateHud() {
  scoreEl.textContent = score;
  livesEl.textContent = lives;
  levelEl.textContent = level;
}

// RESET BALL
function resetBall() {
  paddle.x = WIDTH / 2 - paddle.width / 2;

  ball.x = WIDTH / 2;
  ball.y = HEIGHT - 55;

  ball.dx = Math.random() < 0.5 ? -3.5 : 3.5;
  ball.dy = -4;
}

// DRAW PADDLE
function drawPaddle() {
  ctx.fillStyle = "#67e8f9";

  ctx.beginPath();
  ctx.roundRect(
    paddle.x,
    paddle.y,
    paddle.width,
    paddle.height,
    7
  );
  ctx.fill();
}

// DRAW BALL
function drawBall() {
  ctx.beginPath();

  ctx.arc(
    ball.x,
    ball.y,
    ball.radius,
    0,
    Math.PI * 2
  );

  ctx.fillStyle = "white";
  ctx.fill();
}

// DRAW BRICKS
function drawBricks() {
  bricks.forEach(brick => {

    if (!brick.visible) return;

    ctx.fillStyle = brick.color;

    ctx.beginPath();

    ctx.roundRect(
      brick.x,
      brick.y,
      brick.width,
      brick.height,
      5
    );

    ctx.fill();

  });
}

// DRAW GAME
function draw() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  drawBricks();
  drawPaddle();
  drawBall();

  if (!running && !gameEnded) {
    showMessage("BREAKOUT", "Press Start to play");
  }
}

// SHOW MESSAGE
function showMessage(title, message) {
  ctx.fillStyle = "rgba(0,0,0,0.8)";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.textAlign = "center";
  ctx.fillStyle = "white";
  ctx.font = "bold 38px Arial";

  ctx.fillText(title, WIDTH / 2, HEIGHT / 2 - 15);

  ctx.font = "18px Arial";
  ctx.fillText(message, WIDTH / 2, HEIGHT / 2 + 25);
}

// MOVE PADDLE
function movePaddle() {
  if (keys.left) paddle.x -= paddle.speed;
  if (keys.right) paddle.x += paddle.speed;

  paddle.x = Math.max(
    0,
    Math.min(WIDTH - paddle.width, paddle.x)
  );
}

// CHECK BRICK COLLISION
function checkBrickCollision() {
  for (const brick of bricks) {

    if (!brick.visible) continue;

    if (
      ball.x + ball.radius > brick.x &&
      ball.x - ball.radius < brick.x + brick.width &&
      ball.y + ball.radius > brick.y &&
      ball.y - ball.radius < brick.y + brick.height
    ) {

      brick.visible = false;
      ball.dy *= -1;

      score += 10;
      updateHud();

      break;
    }
  }
}

// LOSE LIFE
function loseLife() {
  lives--;
  updateHud();

  if (lives <= 0) {
    endGame();
    return;
  }

  running = false;
  startBtn.textContent = "Continue";

  resetBall();
  draw();

  showMessage("LIFE LOST", "Press Start to continue");
}

// CHECK LEVEL
function checkLevel() {
  if (bricks.every(brick => !brick.visible)) {

    level++;

    updateHud();
    createBricks();
    resetBall();

    running = false;
    startBtn.textContent = "Next Level";

    draw();
    showMessage("LEVEL COMPLETE", "Press Start to continue");
  }
}

// UPDATE GAME
function update() {
  movePaddle();

  ball.x += ball.dx;
  ball.y += ball.dy;

  // WALL COLLISION
  if (
    ball.x + ball.radius > WIDTH ||
    ball.x - ball.radius < 0
  ) {
    ball.dx *= -1;
  }

  if (ball.y - ball.radius < 0) {
    ball.dy *= -1;
  }

  // PADDLE COLLISION
  if (
    ball.dy > 0 &&
    ball.y + ball.radius >= paddle.y &&
    ball.x >= paddle.x &&
    ball.x <= paddle.x + paddle.width
  ) {

    const hitPosition =
      (ball.x - (paddle.x + paddle.width / 2)) /
      (paddle.width / 2);

    ball.dx = hitPosition * 5;
    ball.dy = -Math.abs(ball.dy);

    ball.y = paddle.y - ball.radius;
  }

  checkBrickCollision();

  // BALL FALLS
  if (ball.y - ball.radius > HEIGHT) {
    loseLife();
    return;
  }

  checkLevel();
}

// GAME LOOP
function gameLoop() {
  if (!running) return;

  update();
  draw();

  if (running) {
    animationId = requestAnimationFrame(gameLoop);
  }
}

// START GAME
function startGame() {
  if (running || gameEnded) return;

  running = true;
  startBtn.textContent = "Playing...";

  cancelAnimationFrame(animationId);
  gameLoop();
}

// PAUSE GAME
function pauseGame() {
  if (!running) return;

  running = false;
  startBtn.textContent = "Resume";

  draw();
  showMessage("PAUSED", "Press Start to continue");
}

// GAME OVER
function endGame() {
  running = false;
  gameEnded = true;

  draw();

  showMessage(
    "GAME OVER",
    `Final Score: ${score} - Press Restart`
  );
}

// RESTART
function restartGame() {
  cancelAnimationFrame(animationId);

  score = 0;
  lives = 3;
  level = 1;

  running = false;
  gameEnded = false;

  startBtn.textContent = "Start Game";

  createBricks();
  resetBall();
  updateHud();
  draw();
}

// KEYBOARD CONTROLS
document.addEventListener("keydown", event => {

  if (["ArrowLeft", "ArrowRight", " "].includes(event.key)) {
    event.preventDefault();
  }

  if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
    keys.left = true;
  }

  if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
    keys.right = true;
  }

  if (event.code === "Space") {
    if (running) pauseGame();
    else startGame();
  }
});

document.addEventListener("keyup", event => {

  if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
    keys.left = false;
  }

  if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
    keys.right = false;
  }
});

// MOUSE CONTROL
canvas.addEventListener("mousemove", event => {

  const rect = canvas.getBoundingClientRect();

  const mouseX =
    (event.clientX - rect.left) *
    (WIDTH / rect.width);

  paddle.x = Math.max(
    0,
    Math.min(WIDTH - paddle.width, mouseX - paddle.width / 2)
  );

  if (!running) draw();
});

// BUTTON EVENTS
startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", restartGame);

// INITIALIZE GAME
createBricks();
resetBall();
updateHud();
draw();
