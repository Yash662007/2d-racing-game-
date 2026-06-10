const car = document.querySelector(".car");
const game = document.querySelector(".game");
const scoreDisplay = document.querySelector(".score");
const highScoreDisplay = document.querySelector(".high-score");
const speedDisplay = document.querySelector(".speed-indicator");
const levelDisplay = document.querySelector(".level-indicator");
const startScreen = document.getElementById("startScreen");
const pauseScreen = document.getElementById("pauseScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");

const lanes = [50, 140, 230, 320, 410, 500];
let carLane = 2;
let score = 0;
let highScore = localStorage.getItem("highScore") || 0;
let leaderboard = JSON.parse(localStorage.getItem("leaderboard")) || [];
let enemies = [];
let gameRunning = false;
let gamePaused = false;
let gameStarted = false;
let gameSpeed = 3;
let level = 1;
let spawnTimer = 0;

car.style.left = lanes[carLane] + "px";
highScoreDisplay.textContent = "High Score: " + highScore;

/* =========================
   START & RESTART
========================= */

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", () => location.reload());

function startGame() {
    startScreen.style.display = "none";
    gameRunning = true;
    gameStarted = true;
    gameLoop();
    updateScore();
}

/* =========================
   PLAYER MOVEMENT
========================= */

document.addEventListener("keydown", function (e) {
    if (!gameStarted) return;
    
    if (e.key === " ") {
        e.preventDefault();
        togglePause();
        return;
    }
    
    if (!gameRunning || gamePaused) return;

    if (e.key === "ArrowLeft" && carLane > 0) {
        carLane--;
        car.style.left = lanes[carLane] + "px";
    }

    if (e.key === "ArrowRight" && carLane < 5) {
        carLane++;
        car.style.left = lanes[carLane] + "px";
    }
});

function togglePause() {
    gamePaused = !gamePaused;
    pauseScreen.style.display = gamePaused ? "flex" : "none";
}

/* =========================
   CREATE ENEMY
========================= */

function createEnemy() {
    const enemy = document.createElement("div");
    let lane, startTop;
    let validPosition = false;
    
    while (!validPosition) {
        lane = Math.floor(Math.random() * 6);
        startTop = -300 - Math.random() * 400;
        validPosition = true;
        
        for (let existing of enemies) {
            if (existing.lane === lane && Math.abs(existing.top - startTop) < 250) {
                validPosition = false;
                break;
            }
        }
    }
    
    if (enemies.length === 4) {
        enemy.classList.add("truck");
        enemy.style.height = "180px";
    } else {
        enemy.classList.add("enemy-car");
    }
    
    enemy.style.top = startTop + "px";
    enemy.style.left = lanes[lane] + "px";
    
    game.appendChild(enemy);
    
    enemies.push({
        element: enemy,
        top: startTop,
        lane: lane
    });
}

for (let i = 0; i < 5; i++) {
    createEnemy();
}

/* =========================
   GAME LOOP
========================= */

function gameLoop() {
    if (!gameRunning || gamePaused) {
        if (gameRunning) requestAnimationFrame(gameLoop);
        return;
    }

    enemies.forEach((enemy, index) => {
        enemy.top += gameSpeed;
        enemy.element.style.top = enemy.top + "px";

        if (enemy.top > 900) {
            let newLane, newTop;
            let validPosition = false;
            
            while (!validPosition) {
                newLane = Math.floor(Math.random() * 6);
                newTop = -200 - Math.random() * 300;
                validPosition = true;
                
                for (let other of enemies) {
                    if (other !== enemy && other.lane === newLane && Math.abs(other.top - newTop) < 250) {
                        validPosition = false;
                        break;
                    }
                }
            }
            
            enemy.top = newTop;
            enemy.lane = newLane;
            enemy.element.style.top = enemy.top + "px";
            enemy.element.style.left = lanes[enemy.lane] + "px";
        }

        const carRect = car.getBoundingClientRect();
        const enemyRect = enemy.element.getBoundingClientRect();

        if (
            carRect.left < enemyRect.right - 10 &&
            carRect.right > enemyRect.left + 10 &&
            carRect.top < enemyRect.bottom - 10 &&
            carRect.bottom > enemyRect.top + 10
        ) {
            createExplosion(carRect.left, carRect.top);
            gameOver();
            return;
        }
    });

    requestAnimationFrame(gameLoop);
}

if (gameStarted) gameLoop();

/* =========================
   SCORE SYSTEM
========================= */

function updateScore() {
    if (!gameRunning || gamePaused) {
        if (gameRunning) setTimeout(updateScore, 100);
        return;
    }

    score++;
    scoreDisplay.textContent = "Score: " + score;

    if (score % 100 === 0 && gameSpeed < 8) {
        gameSpeed += 0.3;
        level = Math.floor(score / 100) + 1;
    }
    
    speedDisplay.textContent = "Speed: " + gameSpeed.toFixed(1);
    levelDisplay.textContent = "Level: " + level;

    setTimeout(updateScore, 100);
}

if (gameStarted) updateScore();

/* =========================
   EXPLOSION EFFECT
========================= */

function createExplosion(x, y) {
    const explosion = document.createElement("div");
    explosion.className = "explosion";
    explosion.style.left = x + "px";
    explosion.style.top = y + "px";
    document.body.appendChild(explosion);
    
    setTimeout(() => explosion.remove(), 500);
}

/* =========================
   GAME OVER
========================= */

function gameOver() {
    gameRunning = false;
    
    if (score > highScore) {
        highScore = score;
        localStorage.setItem("highScore", highScore);
    }
    
    leaderboard.push(score);
    leaderboard.sort((a, b) => b - a);
    leaderboard = leaderboard.slice(0, 5);
    localStorage.setItem("leaderboard", JSON.stringify(leaderboard));
    
    setTimeout(() => {
        document.getElementById("finalScore").textContent = "Your Score: " + score;
        
        let leaderboardHTML = "<h3>Top 5 Scores</h3><ol>";
        leaderboard.forEach(s => {
            leaderboardHTML += `<li>${s}</li>`;
        });
        leaderboardHTML += "</ol>";
        document.getElementById("leaderboard").innerHTML = leaderboardHTML;
        
        gameOverScreen.style.display = "flex";
    }, 600);
}