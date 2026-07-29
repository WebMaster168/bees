const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// ========================================
// ИЗОБРАЖЕНИЯ
// ========================================

const backgroundImage = new Image();
backgroundImage.src = "./images/bg.jpg";

const playerImage = new Image();
playerImage.src = "./images/player.png";

const beeImage = new Image();
beeImage.src = "./images/vrag.png";

// ========================================
// ИГРА
// ========================================

let score = 0;
let gameOver = false;

// ========================================
// ИГРОК
// ========================================

const player = {
    width: 130,
    height: 130,

    x: 0,
    y: 0,

    speed: 8,

    lives: 3
};

// ========================================
// ПЧЁЛЫ
// ========================================

const bees = [];
const explosions = [];

const beeSettings = {
    width: 70,
    height: 70,

    minSpeed: 1.5,
    maxSpeed: 3.5,

    spawnInterval: 1000
};

// ========================================
// ПУЛИ
// ========================================

const bullets = [];

const SHOOT_INTERVAL = 450;

function shoot() {

    if (gameOver) return;

    bullets.push({
        x: player.x + player.width / 2 - 4,
        y: player.y,

        width: 8,
        height: 30,

        speed: 12
    });
}

setInterval(shoot, SHOOT_INTERVAL);

function createExplosion(x, y) {
    const particles = [];

    for (let i = 0; i < 25; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 6;

        particles.push({
            x: x,
            y: y,

            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,

            size: 2 + Math.random() * 5,

            life: 1
        });
    }

    explosions.push({
        x,
        y,

        radius: 5,
        maxRadius: 65,

        life: 1,

        particles
    });
}

function updateExplosions() {

    for (
        let i = explosions.length - 1;
        i >= 0;
        i--
    ) {

        const explosion = explosions[i];

        explosion.radius += 4;
        explosion.life -= 0.045;

        explosion.particles.forEach((particle) => {

            particle.x += particle.vx;
            particle.y += particle.vy;

            particle.vx *= 0.96;
            particle.vy *= 0.96;

            particle.life -= 0.04;
        });

        if (explosion.life <= 0) {
            explosions.splice(i, 1);
        }
    }
}

function drawExplosions() {

    explosions.forEach((explosion) => {

        const {
            x,
            y,
            radius,
            life,
            particles
        } = explosion;

        // ==================================
        // Большая зелёная вспышка
        // ==================================

        const gradient = ctx.createRadialGradient(
            x,
            y,
            0,
            x,
            y,
            radius
        );

        gradient.addColorStop(
            0,
            `rgba(220, 255, 220, ${life})`
        );

        gradient.addColorStop(
            0.2,
            `rgba(57, 255, 20, ${life * 0.9})`
        );

        gradient.addColorStop(
            0.55,
            `rgba(57, 255, 20, ${life * 0.35})`
        );

        gradient.addColorStop(
            1,
            "rgba(57, 255, 20, 0)"
        );

        ctx.fillStyle = gradient;

        ctx.beginPath();

        ctx.arc(
            x,
            y,
            radius,
            0,
            Math.PI * 2
        );

        ctx.fill();

        // ==================================
        // Неоновое кольцо
        // ==================================

        ctx.save();

        ctx.strokeStyle =
            `rgba(57, 255, 20, ${life})`;

        ctx.lineWidth = 4;

        ctx.shadowColor = "#39ff14";
        ctx.shadowBlur = 25;

        ctx.beginPath();

        ctx.arc(
            x,
            y,
            radius,
            0,
            Math.PI * 2
        );

        ctx.stroke();

        ctx.restore();

        // ==================================
        // Частицы
        // ==================================

        particles.forEach((particle) => {

            if (particle.life <= 0) {
                return;
            }

            ctx.save();

            ctx.fillStyle =
                `rgba(57, 255, 20, ${particle.life})`;

            ctx.shadowColor = "#39ff14";
            ctx.shadowBlur = 15;

            ctx.beginPath();

            ctx.arc(
                particle.x,
                particle.y,
                particle.size,
                0,
                Math.PI * 2
            );

            ctx.fill();

            ctx.restore();
        });
    });
}
// ========================================
// СОЗДАНИЕ ПЧЕЛЫ
// ========================================

function spawnBee() {

    if (gameOver) return;

    const bee = {

        width: beeSettings.width,
        height: beeSettings.height,

        x: Math.random() * (
            canvas.width - beeSettings.width
        ),

        y: -beeSettings.height,

        speed:
            beeSettings.minSpeed +
            Math.random() *
            (
                beeSettings.maxSpeed -
                beeSettings.minSpeed
            )
    };

    bees.push(bee);
}

setInterval(
    spawnBee,
    beeSettings.spawnInterval
);

// ========================================
// РАЗМЕР CANVAS
// ========================================

function resizeCanvas() {

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    player.x =
        canvas.width / 2 -
        player.width / 2;

    player.y =
        canvas.height -
        player.height -
        25;
}

window.addEventListener(
    "resize",
    resizeCanvas
);

// ========================================
// УПРАВЛЕНИЕ
// ========================================

const keys = {};

window.addEventListener(
    "keydown",
    (event) => {

        keys[event.code] = true;

        // Рестарт
        if (
            gameOver &&
            event.code === "KeyR"
        ) {
            restartGame();
        }
    }
);

window.addEventListener(
    "keyup",
    (event) => {

        keys[event.code] = false;
    }
);

// ========================================
// ДВИЖЕНИЕ ИГРОКА
// ========================================

function updatePlayer() {

    if (gameOver) return;

    if (
        keys["ArrowLeft"] ||
        keys["KeyA"]
    ) {
        player.x -= player.speed;
    }

    if (
        keys["ArrowRight"] ||
        keys["KeyD"]
    ) {
        player.x += player.speed;
    }

    // Левая граница

    if (player.x < 0) {
        player.x = 0;
    }

    // Правая граница

    if (
        player.x + player.width >
        canvas.width
    ) {
        player.x =
            canvas.width -
            player.width;
    }
}

// ========================================
// ДВИЖЕНИЕ ПУЛЬ
// ========================================

function updateBullets() {

    if (gameOver) return;

    for (
        let i = bullets.length - 1;
        i >= 0;
        i--
    ) {

        const bullet = bullets[i];

        bullet.y -= bullet.speed;

        if (
            bullet.y + bullet.height < 0
        ) {
            bullets.splice(i, 1);
        }
    }
}

// ========================================
// ДВИЖЕНИЕ ПЧЁЛ
// ========================================

function updateBees() {

    if (gameOver) return;

    for (
        let i = bees.length - 1;
        i >= 0;
        i--
    ) {

        const bee = bees[i];

        bee.y += bee.speed;

        // ==================================
        // ПЧЕЛА ДОСТИГЛА ЗОНЫ ОСЫ
        // ==================================

        const dangerZone =
            canvas.height - 180;

        if (
            bee.y + bee.height >=
            dangerZone
        ) {

            loseLife();

            bees.splice(i, 1);
        }
    }
}

// ========================================
// ПОТЕРЯ ЖИЗНИ
// ========================================

function loseLife() {

    if (gameOver) return;

    player.lives--;

    updateLives();

    // Небольшой эффект экрана

    canvas.classList.add("damage");

    setTimeout(() => {
        canvas.classList.remove("damage");
    }, 150);

    // GAME OVER

    if (player.lives <= 0) {
        endGame();
    }
}

// ========================================
// СТОЛКНОВЕНИЕ ПУЛИ И ПЧЕЛЫ
// ========================================

function checkBulletCollisions() {

    if (gameOver) return;

    for (
        let b = bullets.length - 1;
        b >= 0;
        b--
    ) {

        const bullet = bullets[b];

        for (
            let i = bees.length - 1;
            i >= 0;
            i--
        ) {

            const bee = bees[i];

            if (
                bullet.x <
                    bee.x + bee.width &&

                bullet.x + bullet.width >
                    bee.x &&

                bullet.y <
                    bee.y + bee.height &&

                bullet.y + bullet.height >
                    bee.y
            ) {

                // Центр пчелы
                const explosionX =
                bee.x + bee.width / 2;

                const explosionY =
                bee.y + bee.height / 2;

                // Создаём взрыв
                createExplosion(
                explosionX,
                explosionY
                );

                // Удаляем пулю
                bullets.splice(b, 1);

                // Удаляем пчелу
                bees.splice(i, 1);

                // +1 к счёту
                score++;

                updateScore();

                updateScore();

                break;
            }
        }
    }
}

// ========================================
// ФОН
// ========================================

function drawBackground() {

    if (!backgroundImage.complete) {
        return;
    }

    ctx.drawImage(
        backgroundImage,
        0,
        0,
        canvas.width,
        canvas.height
    );
}

// ========================================
// ИГРОК
// ========================================

function drawPlayer() {

    if (!playerImage.complete) {
        return;
    }

    ctx.drawImage(
        playerImage,

        player.x,
        player.y,

        player.width,
        player.height
    );
}

// ========================================
// ПЧЁЛЫ
// ========================================

function drawBees() {

    if (!beeImage.complete) {
        return;
    }

    bees.forEach((bee) => {

        ctx.drawImage(
            beeImage,

            bee.x,
            bee.y,

            bee.width,
            bee.height
        );
    });
}

// ========================================
// ПУЛИ
// ========================================

function drawBullets() {

    bullets.forEach((bullet) => {

        ctx.shadowColor = "#39ff14";
        ctx.shadowBlur = 15;

        ctx.fillStyle = "#39ff14";

        ctx.fillRect(
            bullet.x,
            bullet.y,
            bullet.width,
            bullet.height
        );

        ctx.shadowBlur = 0;
    });
}

// ========================================
// ЗОНА ОСЫ
// ========================================

function drawDangerZone() {

    const zoneY = canvas.height - 180;

    const gradient = ctx.createLinearGradient(
        0,
        zoneY,
        0,
        canvas.height
    );

    gradient.addColorStop(
        0,
        "rgba(255, 0, 60, 0)"
    );

    gradient.addColorStop(
        1,
        "rgba(255, 0, 60, 0.12)"
    );

    ctx.fillStyle = gradient;

    ctx.fillRect(
        0,
        zoneY,
        canvas.width,
        180
    );
}

// ========================================
// SCORE
// ========================================

function updateScore() {

    const scoreElement =
        document.querySelector(".score");

    if (scoreElement) {

        scoreElement.textContent =
            `Счёт: ${score}`;
    }
}

// ========================================
// ЖИЗНИ
// ========================================

function updateLives() {

    const livesElement =
        document.querySelector(".lives");

    if (!livesElement) return;

    livesElement.innerHTML = "";

    for (
        let i = 0;
        i < player.lives;
        i++
    ) {

        const heart =
            document.createElement("span");

        heart.textContent = "❤️";

        livesElement.appendChild(heart);
    }
}

// ========================================
// GAME OVER
// ========================================

function endGame() {

    gameOver = true;

    document
        .getElementById("gameOver")
        .classList.remove("hidden");

    document
        .getElementById("finalScore")
        .textContent = score;
}

// ========================================
// РЕСТАРТ
// ========================================

function restartGame() {

    score = 0;

    player.lives = 3;

    gameOver = false;

    bees.length = 0;
    bullets.length = 0;

    updateScore();
    updateLives();

    document
        .getElementById("gameOver")
        .classList.add("hidden");
}

// ========================================
// ИГРОВОЙ ЦИКЛ
// ========================================

function gameLoop() {

    drawBackground();

    updatePlayer();
    updateBullets();
    updateBees();

    checkBulletCollisions();

    updateExplosions();

    drawDangerZone();
    drawBees();
    drawPlayer();
    drawBullets();

    drawExplosions();

    requestAnimationFrame(gameLoop);
}

// ========================================
// ЗАПУСК
// ========================================

resizeCanvas();

updateLives();
updateScore();

gameLoop();