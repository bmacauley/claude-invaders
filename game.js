const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const gameOverDiv = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');

canvas.width = 800;
canvas.height = 600;

let gameRunning = false;
let score = 0;
let lives = 3;
let animationId;

// Player
const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 60,
    width: 50,
    height: 30,
    speed: 5,
    moveLeft: false,
    moveRight: false
};

// Bullets
let bullets = [];
const bulletSpeed = 7;
const bulletWidth = 4;
const bulletHeight = 15;

// Enemies
let enemies = [];
const enemyRows = 4;
const enemyCols = 10;
const enemyWidth = 40;
const enemyHeight = 30;
const enemyPadding = 10;
const enemyOffsetTop = 50;
const enemyOffsetLeft = 50;
let enemySpeed = 1;
let enemyDirection = 1;
let enemyDropDistance = 20;

// Enemy bullets
let enemyBullets = [];
const enemyBulletSpeed = 3;
const enemyShootChance = 0.001;

// Initialize enemies
function createEnemies() {
    enemies = [];
    for (let row = 0; row < enemyRows; row++) {
        for (let col = 0; col < enemyCols; col++) {
            enemies.push({
                x: enemyOffsetLeft + col * (enemyWidth + enemyPadding),
                y: enemyOffsetTop + row * (enemyHeight + enemyPadding),
                width: enemyWidth,
                height: enemyHeight,
                alive: true,
                type: row
            });
        }
    }
}

// Draw player
function drawPlayer() {
    ctx.fillStyle = '#00ff00';
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // Draw cannon
    ctx.fillRect(player.x + player.width / 2 - 3, player.y - 10, 6, 10);
}

// Draw enemy
function drawEnemy(enemy) {
    if (!enemy.alive) return;

    // Different colors for different rows
    const colors = ['#ff0000', '#ff6600', '#ffff00', '#ff00ff'];
    ctx.fillStyle = colors[enemy.type];

    // Simple invader shape
    ctx.fillRect(enemy.x + 5, enemy.y, enemy.width - 10, enemy.height);
    ctx.fillRect(enemy.x, enemy.y + 10, enemy.width, enemy.height - 20);

    // Eyes
    ctx.fillStyle = '#000000';
    ctx.fillRect(enemy.x + 10, enemy.y + 8, 6, 6);
    ctx.fillRect(enemy.x + enemy.width - 16, enemy.y + 8, 6, 6);
}

// Draw bullet
function drawBullet(bullet) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bullet.x, bullet.y, bulletWidth, bulletHeight);
}

// Draw enemy bullet
function drawEnemyBullet(bullet) {
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(bullet.x, bullet.y, bulletWidth, bulletHeight);
}

// Update player position
function updatePlayer() {
    if (player.moveLeft && player.x > 0) {
        player.x -= player.speed;
    }
    if (player.moveRight && player.x < canvas.width - player.width) {
        player.x += player.speed;
    }
}

// Update bullets
function updateBullets() {
    bullets = bullets.filter(bullet => {
        bullet.y -= bulletSpeed;
        return bullet.y > 0;
    });
}

// Update enemy bullets
function updateEnemyBullets() {
    enemyBullets = enemyBullets.filter(bullet => {
        bullet.y += enemyBulletSpeed;
        return bullet.y < canvas.height;
    });
}

// Update enemies
function updateEnemies() {
    let hitEdge = false;

    enemies.forEach(enemy => {
        if (!enemy.alive) return;

        enemy.x += enemySpeed * enemyDirection;

        if (enemy.x <= 0 || enemy.x + enemy.width >= canvas.width) {
            hitEdge = true;
        }

        // Random enemy shooting
        if (Math.random() < enemyShootChance) {
            enemyBullets.push({
                x: enemy.x + enemy.width / 2 - bulletWidth / 2,
                y: enemy.y + enemy.height
            });
        }
    });

    if (hitEdge) {
        enemyDirection *= -1;
        enemies.forEach(enemy => {
            if (enemy.alive) {
                enemy.y += enemyDropDistance;
            }
        });
    }
}

// Check collisions
function checkCollisions() {
    // Bullet vs Enemy
    bullets.forEach((bullet, bulletIndex) => {
        enemies.forEach(enemy => {
            if (enemy.alive &&
                bullet.x < enemy.x + enemy.width &&
                bullet.x + bulletWidth > enemy.x &&
                bullet.y < enemy.y + enemy.height &&
                bullet.y + bulletHeight > enemy.y) {

                enemy.alive = false;
                bullets.splice(bulletIndex, 1);
                score += 10;
                scoreElement.textContent = score;
            }
        });
    });

    // Enemy bullet vs Player
    enemyBullets.forEach((bullet, bulletIndex) => {
        if (bullet.x < player.x + player.width &&
            bullet.x + bulletWidth > player.x &&
            bullet.y < player.y + player.height &&
            bullet.y + bulletHeight > player.y) {

            enemyBullets.splice(bulletIndex, 1);
            lives--;
            livesElement.textContent = lives;

            if (lives <= 0) {
                endGame();
            }
        }
    });

    // Check if enemies reached bottom
    enemies.forEach(enemy => {
        if (enemy.alive && enemy.y + enemy.height >= player.y) {
            endGame();
        }
    });
}

// Check win condition
function checkWin() {
    const allDead = enemies.every(enemy => !enemy.alive);
    if (allDead) {
        enemySpeed += 0.5;
        createEnemies();
    }
}

// Game loop
function gameLoop() {
    if (!gameRunning) return;

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    updatePlayer();
    updateBullets();
    updateEnemyBullets();
    updateEnemies();
    checkCollisions();
    checkWin();

    drawPlayer();
    bullets.forEach(drawBullet);
    enemyBullets.forEach(drawEnemyBullet);
    enemies.forEach(drawEnemy);

    animationId = requestAnimationFrame(gameLoop);
}

// Start game
function startGame() {
    score = 0;
    lives = 3;
    enemySpeed = 1;
    bullets = [];
    enemyBullets = [];
    scoreElement.textContent = score;
    livesElement.textContent = lives;
    gameOverDiv.style.display = 'none';
    startBtn.style.display = 'none';
    restartBtn.style.display = 'none';

    createEnemies();
    gameRunning = true;
    gameLoop();
}

// End game
function endGame() {
    gameRunning = false;
    cancelAnimationFrame(animationId);
    finalScoreElement.textContent = score;
    gameOverDiv.style.display = 'block';
    restartBtn.style.display = 'inline-block';
}

// Keyboard controls
document.addEventListener('keydown', (e) => {
    if (!gameRunning) return;

    if (e.key === 'ArrowLeft') {
        player.moveLeft = true;
    }
    if (e.key === 'ArrowRight') {
        player.moveRight = true;
    }
    if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        bullets.push({
            x: player.x + player.width / 2 - bulletWidth / 2,
            y: player.y
        });
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft') {
        player.moveLeft = false;
    }
    if (e.key === 'ArrowRight') {
        player.moveRight = false;
    }
});

// Button event listeners
startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);

// Initial draw
ctx.fillStyle = '#000000';
ctx.fillRect(0, 0, canvas.width, canvas.height);
ctx.fillStyle = '#00ff00';
ctx.font = '30px Arial';
ctx.textAlign = 'center';
ctx.fillText('Press Start to Play', canvas.width / 2, canvas.height / 2);
