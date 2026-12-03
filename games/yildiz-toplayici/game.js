const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const scoreLabel = document.querySelector("#score");
const startScreen = document.querySelector("#start-screen");
const screenTitle = document.querySelector("#screen-title");
const screenMessage = document.querySelector("#screen-message");
const startButton = document.querySelector("#start-button");

const width = canvas.width;
const height = canvas.height;
const player = { x: width / 2, y: height - 48, radius: 15, speed: 330 };
const keys = new Set();
const stars = [];
const asteroids = [];
const backgroundStars = Array.from({ length: 65 }, () => ({
  x: Math.random() * width,
  y: Math.random() * height,
  radius: Math.random() * 1.6 + 0.4,
  alpha: Math.random() * 0.55 + 0.15
}));

let score = 0;
let elapsed = 0;
let spawnTimer = 0;
let previousTime = 0;
let animationFrame = 0;
let active = false;
let ended = false;

function resetGame() {
  score = 0;
  elapsed = 0;
  spawnTimer = 0;
  player.x = width / 2;
  stars.length = 0;
  asteroids.length = 0;
  scoreLabel.textContent = "0";
  ended = false;
}

function startGame() {
  if (active) return;
  resetGame();
  active = true;
  startScreen.hidden = true;
  previousTime = 0;
  animationFrame = requestAnimationFrame(update);
}

function finishGame() {
  active = false;
  ended = true;
  cancelAnimationFrame(animationFrame);
  screenTitle.textContent = "Oyun bitti!";
  screenMessage.textContent = `Topladığın yıldız: ${score}`;
  startButton.textContent = "Tekrar oyna";
  startScreen.hidden = false;
}

function drawBackground() {
  context.fillStyle = "#0c1222";
  context.fillRect(0, 0, width, height);
  for (const star of backgroundStars) {
    context.globalAlpha = star.alpha;
    context.fillStyle = "#dce9ff";
    context.beginPath();
    context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
}

function drawPlayer() {
  context.save();
  context.translate(player.x, player.y);
  context.fillStyle = "#c4f36b";
  context.beginPath();
  context.moveTo(0, -player.radius);
  context.lineTo(player.radius * 0.85, player.radius);
  context.lineTo(0, player.radius * 0.55);
  context.lineTo(-player.radius * 0.85, player.radius);
  context.closePath();
  context.fill();
  context.fillStyle = "#a9a5ff";
  context.beginPath();
  context.ellipse(0, 1, 4, 6, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "rgba(255, 163, 91, 0.8)";
  context.beginPath();
  context.moveTo(-5, player.radius - 1);
  context.lineTo(0, player.radius + 11 + Math.random() * 8);
  context.lineTo(5, player.radius - 1);
  context.fill();
  context.restore();
}

function drawItems(items, color, shape) {
  for (const item of items) {
    context.save();
    context.translate(item.x, item.y);
    context.rotate(item.rotation || 0);
    context.fillStyle = color;
    context.shadowColor = color;
    context.shadowBlur = shape === "star" ? 14 : 0;
    if (shape === "star") {
      context.beginPath();
      for (let point = 0; point < 10; point += 1) {
        const radius = point % 2 === 0 ? item.radius : item.radius * 0.42;
        const angle = -Math.PI / 2 + (point * Math.PI) / 5;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        if (point === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.closePath();
      context.fill();
    } else {
      context.beginPath();
      context.arc(0, 0, item.radius, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "rgba(255, 255, 255, 0.35)";
      context.lineWidth = 2;
      context.stroke();
    }
    context.restore();
  }
}

function update(time) {
  if (!active) return;
  if (!previousTime) previousTime = time;
  const delta = Math.min((time - previousTime) / 1000, 0.05);
  previousTime = time;
  elapsed += delta;
  spawnTimer += delta;

  const direction = Number(keys.has("ArrowRight") || keys.has("d")) - Number(keys.has("ArrowLeft") || keys.has("a"));
  player.x = Math.max(player.radius, Math.min(width - player.radius, player.x + direction * player.speed * delta));

  const spawnInterval = Math.max(0.35, 0.72 - elapsed * 0.008);
  while (spawnTimer >= spawnInterval) {
    spawnTimer -= spawnInterval;
    const isStar = Math.random() > 0.35;
    const item = {
      x: 18 + Math.random() * (width - 36),
      y: -16,
      radius: isStar ? 10 : 13 + Math.random() * 7,
      speed: (isStar ? 125 : 150) + Math.random() * 100 + elapsed * 1.7,
      rotation: 0
    };
    (isStar ? stars : asteroids).push(item);
  }

  for (const item of stars) item.y += item.speed * delta;
  for (const item of asteroids) {
    item.y += item.speed * delta;
    item.rotation += delta;
  }

  for (let index = stars.length - 1; index >= 0; index -= 1) {
    const star = stars[index];
    if (Math.hypot(star.x - player.x, star.y - player.y) < star.radius + player.radius) {
      stars.splice(index, 1);
      score += 1;
      scoreLabel.textContent = String(score);
    } else if (star.y > height + star.radius) {
      stars.splice(index, 1);
    }
  }

  for (const asteroid of asteroids) {
    if (Math.hypot(asteroid.x - player.x, asteroid.y - player.y) < asteroid.radius + player.radius - 3) {
      finishGame();
      return;
    }
  }

  for (let index = asteroids.length - 1; index >= 0; index -= 1) {
    if (asteroids[index].y > height + asteroids[index].radius) asteroids.splice(index, 1);
  }

  drawBackground();
  drawItems(stars, "#d8ff75", "star");
  drawItems(asteroids, "#f17b84", "asteroid");
  drawPlayer();
  animationFrame = requestAnimationFrame(update);
}

document.addEventListener("keydown", (event) => {
  const key = event.key.length === 1 ? event.key.toLocaleLowerCase() : event.key;
  if (["ArrowLeft", "ArrowRight", " "].includes(key)) event.preventDefault();
  keys.add(key);
});

document.addEventListener("keyup", (event) => {
  const key = event.key.length === 1 ? event.key.toLocaleLowerCase() : event.key;
  keys.delete(key);
});

for (const button of document.querySelectorAll("[data-direction]")) {
  const directionKey = button.dataset.direction === "left" ? "ArrowLeft" : "ArrowRight";
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    keys.add(directionKey);
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener("pointerup", () => keys.delete(directionKey));
  button.addEventListener("pointercancel", () => keys.delete(directionKey));
  button.addEventListener("lostpointercapture", () => keys.delete(directionKey));
}

startButton.addEventListener("click", () => {
  if (ended) {
    screenTitle.textContent = "Hazır mısın?";
    screenMessage.textContent = "Yıldızları topla, asteroitlere çarpma!";
    startButton.textContent = "Oyuna başla";
  }
  startGame();
});

drawBackground();
drawPlayer();
