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

const beeSettings = {
    width: 70,
    height: 70,

    minSpeed: 1.5,
    maxSpeed: 3.5,

    spawnInterval: 1000
};

// ========================================
// СЧЁТ
// ========================================

let score = 0;

// ========================================
// ПУЛИ
// ========================================

const bullets = [];

const SHOOT_INTERVAL = 450;

function shoot() {

    bullets.push({
        x: player.x + player.width / 2 - 4,
        y: player.y,

        width: 8,
        height: 30,

        speed: 12
    });
}

// Автоматическая стрельба
setInterval(shoot, SHOOT_INTERVAL);

// ========================================
// СОЗДАНИЕ ПЧЕЛЫ
// ========================================

function spawnBee() {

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

// Появление пчёл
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

    for (
        let i = bees.length - 1;
        i >= 0;
        i--
    ) {

        const bee = bees[i];
        bee.y += bee.speed;

        // Если пчела улетела вниз
        if (
            bee.y >
            canvas.height + bee.height
        ) {

            bees.splice(i, 1);
        }
    }
}

// ========================================
// СТОЛКНОВЕНИЕ ПУЛИ С ПЧЕЛОЙ
// ========================================

function checkBulletCollisions() {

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

                // Удаляем пулю
                bullets.splice(b, 1);

                // Удаляем пчелу
                bees.splice(i, 1);

                // Начисляем очко
                score++;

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

        // Свечение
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
// ИГРОВОЙ ЦИКЛ
// ========================================

function gameLoop() {

    // Фон
    drawBackground();

    // Логика
    updatePlayer();
    updateBullets();
    updateBees();

    // Столкновения
    checkBulletCollisions();

    // Отрисовка
    drawBees();
    drawPlayer();
    drawBullets();

    requestAnimationFrame(gameLoop);
}

// ========================================
// ЗАПУСК
// ========================================

resizeCanvas();
gameLoop();