const COLS = 20;
const ROWS = 20;
const MOVE_INTERVAL = 150;
const APPLE_PRICE = 1;

const model = {
  moveInterval: MOVE_INTERVAL,
  snake: [],
  direction: { x: 1, y: 0 },
  nextDirection: { x: 1, y: 0 },
  apple: null,
  score: 0,
  gameOver: false,
  growthPending: 0,

  reset() {
    const startY = Math.floor(ROWS / 2);
    const startX = Math.floor(COLS / 2);
    this.snake = [
      { x: startX, y: startY },
      { x: startX - 1, y: startY },
      { x: startX - 2, y: startY },
    ];
    this.direction = { x: 1, y: 0 };
    this.nextDirection = { x: 1, y: 0 };
    this.apple = null;
    this.score = 0;
    this.gameOver = false;
    this.growthPending = 0;
    this.spawnApple();
  },

  setDirection(dir) {
    if (dir.x === -this.direction.x && dir.y === -this.direction.y) {
      return;
    }
    this.nextDirection = dir;
  },

  spawnApple() {
    const freeCells = [];
    for (let y = 0; y < ROWS; y += 1) {
      for (let x = 0; x < COLS; x += 1) {
        if (!this.isSnakeAt(x, y)) {
          freeCells.push({ x, y });
        }
      }
    }
    if (freeCells.length === 0) {
      this.apple = null;
      return;
    }
    this.apple = freeCells[Math.floor(Math.random() * freeCells.length)];
  },

  isSnakeAt(x, y) {
    return this.snake.some((segment) => segment.x === x && segment.y === y);
  },

  isAppleAt(cell) {
    return this.apple !== null && cell.x === this.apple.x && cell.y === this.apple.y;
  },

  checkCollision(cell) {
    const hitsWall = cell.x < 0 || cell.y < 0 || cell.x >= COLS || cell.y >= ROWS;
    return hitsWall || this.isSnakeAt(cell.x, cell.y);
  },

  tick() {
    if (this.gameOver) {
      return;
    }
    this.direction = this.nextDirection;
    const newHead = {
      x: this.snake[0].x + this.direction.x,
      y: this.snake[0].y + this.direction.y,
    };

    if (this.checkCollision(newHead)) {
      this.gameOver = true;
      return;
    }

    if (this.isAppleAt(newHead)) {
      this.score += APPLE_PRICE;
      this.growthPending += APPLE_PRICE;
      this.spawnApple();
    }

    this.moveSnake(newHead);
  },

  moveSnake(newHead) {
    this.snake.unshift(newHead);
    if (this.growthPending > 0) {
      this.growthPending -= 1;
    } else {
      this.snake.pop();
    }
  },
};

const canvas = document.getElementById('board');

const view = {
  ctx: canvas.getContext('2d'),
  cellSize: canvas.width / COLS,
  scoreElement: document.getElementById('score'),
  overlay: document.getElementById('overlay'),
  finalScoreElement: document.getElementById('final-score'),
  restartButton: document.getElementById('restart-btn'),

  render(currentModel) {
    this.clearField();
    this.drawApple(currentModel.apple);
    this.drawSnake(currentModel.snake);
  },

  clearField() {
    this.ctx.fillStyle = '#1f2430';
    this.ctx.fillRect(0, 0, canvas.width, canvas.height);

    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    this.ctx.lineWidth = 1;
    for (let i = 1; i < COLS; i += 1) {
      this.ctx.beginPath();
      this.ctx.moveTo(i * this.cellSize, 0);
      this.ctx.lineTo(i * this.cellSize, canvas.height);
      this.ctx.stroke();
      this.ctx.beginPath();
      this.ctx.moveTo(0, i * this.cellSize);
      this.ctx.lineTo(canvas.width, i * this.cellSize);
      this.ctx.stroke();
    }
  },

  drawSnake(segments) {
    segments.forEach((segment, index) => {
      this.ctx.fillStyle = index === 0 ? '#a3e635' : '#2ecc71';
      this.ctx.fillRect(
        segment.x * this.cellSize + 1,
        segment.y * this.cellSize + 1,
        this.cellSize - 2,
        this.cellSize - 2,
      );
    });
  },

  drawApple(apple) {
    if (!apple) {
      return;
    }
    this.ctx.fillStyle = '#e74c3c';
    this.ctx.beginPath();
    this.ctx.arc(
      apple.x * this.cellSize + this.cellSize / 2,
      apple.y * this.cellSize + this.cellSize / 2,
      this.cellSize / 2 - 2,
      0,
      Math.PI * 2,
    );
    this.ctx.fill();
  },

  setScore(score) {
    this.scoreElement.textContent = String(score);
  },

  showGameOver(score) {
    this.finalScoreElement.textContent = String(score);
    this.overlay.classList.remove('hidden');
  },

  hideGameOver() {
    this.overlay.classList.add('hidden');
  },
};

const controller = {
  running: false,
  lastMoveTime: 0,
  rafId: null,

  startGame() {
    cancelAnimationFrame(this.rafId);
    model.reset();
    view.hideGameOver();
    view.setScore(model.score);
    view.render(model);

    this.running = true;
    this.lastMoveTime = performance.now();
    this.rafId = requestAnimationFrame((time) => this.gameLoop(time));
  },

  gameLoop(time) {
    if (!this.running) {
      return;
    }

    if (time - this.lastMoveTime >= model.moveInterval) {
      this.lastMoveTime = time;
      model.tick();
      view.setScore(model.score);

      if (model.gameOver) {
        this.running = false;
        view.showGameOver(model.score);
        return;
      }
    }

    view.render(model);
    this.rafId = requestAnimationFrame((time2) => this.gameLoop(time2));
  },

  handleKeyDown(event) {
    const directions = {
      ArrowUp: { x: 0, y: -1 },
      ArrowDown: { x: 0, y: 1 },
      ArrowLeft: { x: -1, y: 0 },
      ArrowRight: { x: 1, y: 0 },
    };

    const direction = directions[event.key];
    if (direction) {
      event.preventDefault();
      model.setDirection(direction);
    }
  },
};

document.addEventListener('keydown', (event) => controller.handleKeyDown(event));
view.restartButton.addEventListener('click', () => controller.startGame());
controller.startGame();
