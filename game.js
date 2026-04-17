const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const BLOCK_HEIGHT = 30;
const COLORS = ["#e94560", "#0f3460", "#533483", "#e94560", "#f5a623"];

let blocks = [];
let current = null;
let score = 0;
let gameOver = false;

function newBlock() {
  const width = current ? Math.max(30, current.width - Math.random() * 10) : 200;
  return {
    x: 0,
    y: 20,
    width: width,
    speed: 3 + score * 0.3,
    dir: 1,
    color: COLORS[score % COLORS.length],
  };
}

function getStackTop() {
  if (blocks.length === 0) return canvas.height - BLOCK_HEIGHT;
  return blocks[blocks.length - 1].y - BLOCK_HEIGHT;
}

function drop() {
  if (gameOver || !current) return;

  const topBlock = blocks[blocks.length - 1];
  let newX = current.x;
  let newWidth = current.width;

  if (topBlock) {
    const left = Math.max(current.x, topBlock.x);
    const right = Math.min(current.x + current.width, topBlock.x + topBlock.width);
    const overlap = right - left;

    if (overlap <= 0) {
      gameOver = true;
      document.getElementById("ui").textContent = `ゲームオーバー！スコア: ${score}　リロードで再スタート`;
      return;
    }

    newX = left;
    newWidth = overlap;
  }

  blocks.push({
    x: newX,
    y: getStackTop(),
    width: newWidth,
    color: current.color,
  });

  score++;
  document.getElementById("ui").textContent = `スコア: ${score}`;

  if (getStackTop() < 100) {
    blocks.forEach(b => b.y += 100);
  }

  current = newBlock();
}

function update() {
  if (gameOver || !current) return;
  current.x += current.speed * current.dir;
  if (current.x + current.width > canvas.width || current.x < 0) {
    current.dir *= -1;
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  blocks.forEach(b => {
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, b.y, b.width, BLOCK_HEIGHT);
  });

  if (current) {
    ctx.fillStyle = current.color;
    ctx.globalAlpha = 0.8;
    ctx.fillRect(current.x, current.y, current.width, BLOCK_HEIGHT);
    ctx.globalAlpha = 1;
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

document.addEventListener("keydown", e => { if (e.code === "Space") drop(); });
document.addEventListener("click", drop);

// 初期ブロック（土台）
blocks.push({ x: 100, y: canvas.height - BLOCK_HEIGHT, width: 200, color: "#888" });
current = newBlock();
loop();
