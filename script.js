const canvas = document.getElementById("pongCanvas");
const ctx = canvas.getContext("2d");

// Game objects and constants
const paddleWidth = 15;
const paddleHeight = 100;
const ballRadius = 12;
const leftPaddleX = 20;
const rightPaddleX = canvas.width - paddleWidth - 20;
let leftPaddleY = (canvas.height - paddleHeight) / 2;
let rightPaddleY = (canvas.height - paddleHeight) / 2;
let mouseY = leftPaddleY;

let ballX = canvas.width / 2;
let ballY = canvas.height / 2;
let ballSpeedX = 6 * (Math.random() > 0.5 ? 1 : -1);
let ballSpeedY = 4 * (Math.random() * 2 - 1);

const paddleSpeed = 6; // Max AI paddle speed per frame

// Drawing functions
function drawRect(x, y, w, h, color="#fff") {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
}

function drawCircle(x, y, r, color="#fff") {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
}

function drawNet() {
    ctx.fillStyle = "#444";
    const netWidth = 4;
    const netHeight = 30;
    for (let i = 0; i < canvas.height; i += netHeight * 2) {
        ctx.fillRect(canvas.width / 2 - netWidth / 2, i, netWidth, netHeight);
    }
}

function draw() {
    // Clear
    drawRect(0, 0, canvas.width, canvas.height, "#222");
    drawNet();

    // Left paddle
    drawRect(leftPaddleX, leftPaddleY, paddleWidth, paddleHeight, "#0ff");
    // Right paddle
    drawRect(rightPaddleX, rightPaddleY, paddleWidth, paddleHeight, "#f00");
    // Ball
    drawCircle(ballX, ballY, ballRadius, "#fff");
}

// Game logic
function update() {
    // Move left paddle to mouse
    // Clamp so it stays on screen
    leftPaddleY += (mouseY - (leftPaddleY + paddleHeight / 2)) * 0.2;
    if (leftPaddleY < 0) leftPaddleY = 0;
    if (leftPaddleY > canvas.height - paddleHeight) leftPaddleY = canvas.height - paddleHeight;

    // Simple AI for right paddle
    let rightPaddleCenter = rightPaddleY + paddleHeight / 2;
    if (ballY < rightPaddleCenter - 20) {
        rightPaddleY -= paddleSpeed;
    } else if (ballY > rightPaddleCenter + 20) {
        rightPaddleY += paddleSpeed;
    }
    // Clamp AI paddle
    if (rightPaddleY < 0) rightPaddleY = 0;
    if (rightPaddleY > canvas.height - paddleHeight) rightPaddleY = canvas.height - paddleHeight;

    // Move ball
    ballX += ballSpeedX;
    ballY += ballSpeedY;

    // Ball collision with top/bottom
    if (ballY < ballRadius) {
        ballY = ballRadius;
        ballSpeedY = -ballSpeedY;
    } else if (ballY > canvas.height - ballRadius) {
        ballY = canvas.height - ballRadius;
        ballSpeedY = -ballSpeedY;
    }

    // Ball collision with paddles
    // Left paddle
    if (
        ballX - ballRadius < leftPaddleX + paddleWidth &&
        ballY > leftPaddleY &&
        ballY < leftPaddleY + paddleHeight
    ) {
        ballX = leftPaddleX + paddleWidth + ballRadius; // prevent sticking
        ballSpeedX = -ballSpeedX;
        // Add some spin based on where ball hits paddle
        let deltaY = ballY - (leftPaddleY + paddleHeight / 2);
        ballSpeedY = deltaY * 0.2;
    }
    // Right paddle
    if (
        ballX + ballRadius > rightPaddleX &&
        ballY > rightPaddleY &&
        ballY < rightPaddleY + paddleHeight
    ) {
        ballX = rightPaddleX - ballRadius; // prevent sticking
        ballSpeedX = -ballSpeedX;
        let deltaY = ballY - (rightPaddleY + paddleHeight / 2);
        ballSpeedY = deltaY * 0.2;
    }

    // Scoring
    if (ballX < 0 || ballX > canvas.width) {
        // Reset ball to center
        ballX = canvas.width / 2;
        ballY = canvas.height / 2;
        // Randomize direction
        ballSpeedX = 6 * (Math.random() > 0.5 ? 1 : -1);
        ballSpeedY = 4 * (Math.random() * 2 - 1);
    }
}

// Mouse controls
canvas.addEventListener("mousemove", function(e) {
    const rect = canvas.getBoundingClientRect();
    mouseY = e.clientY - rect.top;
});

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Start game
gameLoop();
