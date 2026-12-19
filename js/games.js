const numberInput = document.getElementById('number-guess');
const numberStatus = document.getElementById('number-status');
const numberForm = document.getElementById('number-form');
let secretNumber;
let numberAttempts;

function resetNumberGame() {
    secretNumber = Math.floor(Math.random() * 100) + 1;
    numberAttempts = 0;
    numberInput.value = '';
    numberInput.disabled = false;
    numberStatus.textContent = 'Введи число, щоб почати.';
}

numberForm.addEventListener('submit', event => {
    event.preventDefault();
    const guess = Number(numberInput.value);
    if (guess < 1 || guess > 100) return;

    numberAttempts += 1;
    if (guess === secretNumber) {
        numberStatus.textContent = `Правильно! Знайшов число за ${numberAttempts} спроб.`;
        numberInput.disabled = true;
    } else {
        numberStatus.textContent = `${guess < secretNumber ? 'Загадане число більше' : 'Загадане число менше'}. Спроб: ${numberAttempts}.`;
    }
});

document.getElementById('number-reset').addEventListener('click', resetNumberGame);
resetNumberGame();

const bombStatus = document.getElementById('bomb-status');
const bombTimer = document.getElementById('bomb-timer');
const defuseButton = document.getElementById('defuse-button');
const restartBombButton = document.getElementById('bomb-reset');
let bombGameOver = false;
let bombTimeLeft = 5;
let bombTimerInterval;

function startBombGame() {
    clearInterval(bombTimerInterval);
    bombTimeLeft = 5;
    bombTimer.textContent = `${bombTimeLeft} секунд`;
    bombStatus.textContent = 'Час пішов!';
    bombGameOver = false;
    defuseButton.disabled = false;
    restartBombButton.hidden = true;

    bombTimerInterval = setInterval(() => {
        bombTimeLeft -= 1;
        const unit = bombTimeLeft === 1 ? 'секунда' : bombTimeLeft > 1 && bombTimeLeft < 5 ? 'секунди' : 'секунд';
        bombTimer.textContent = `${bombTimeLeft} ${unit}`;

        if (bombTimeLeft === 0) {
            clearInterval(bombTimerInterval);
            bombGameOver = true;
            defuseButton.disabled = true;
            bombStatus.textContent = 'Час вийшов! Спробуй ще раз.';
            restartBombButton.hidden = false;
        }
    }, 1000);
}

defuseButton.addEventListener('click', () => {
    if (bombGameOver) return;
    clearInterval(bombTimerInterval);
    bombGameOver = true;
    defuseButton.disabled = true;
    bombStatus.textContent = 'Успіх! Бомбу знешкоджено.';
    restartBombButton.hidden = false;
});

restartBombButton.addEventListener('click', startBombGame);
startBombGame();

const clickerTimer = document.getElementById('clicker-timer');
const clickerCount = document.getElementById('clicker-count');
const clickerStatus = document.getElementById('clicker-status');
const clickerStartButton = document.getElementById('clicker-start');
const clickerButton = document.getElementById('clicker-button');
const clickerResetButton = document.getElementById('clicker-reset');
let clicks = 0;
let clickerTimeLeft = 10;
let clickerInterval;
let clickerRunning = false;

function finishClicker(won) {
    clearInterval(clickerInterval);
    clickerRunning = false;
    clickerButton.disabled = true;
    clickerResetButton.hidden = false;
    clickerStatus.textContent = won
        ? 'Перемога! Ти встиг натиснути 70 разів.'
        : 'Час вийшов! Спробуй ще раз.';
}

function startClicker() {
    clearInterval(clickerInterval);
    clicks = 0;
    clickerTimeLeft = 10;
    clickerRunning = true;
    clickerCount.textContent = `Кліків: ${clicks} / 70`;
    clickerTimer.textContent = `${clickerTimeLeft} секунд`;
    clickerStatus.textContent = 'Швидше! Натискай кнопку!';
    clickerStartButton.hidden = true;
    clickerResetButton.hidden = true;
    clickerButton.disabled = false;

    clickerInterval = setInterval(() => {
        clickerTimeLeft -= 1;
        const unit = clickerTimeLeft === 1 ? 'секунда' : clickerTimeLeft > 1 && clickerTimeLeft < 5 ? 'секунди' : 'секунд';
        clickerTimer.textContent = `${clickerTimeLeft} ${unit}`;
        if (clickerTimeLeft === 0) finishClicker(false);
    }, 1000);
}

clickerButton.addEventListener('click', () => {
    if (!clickerRunning) return;
    clicks += 1;
    clickerCount.textContent = `Кліків: ${clicks} / 70`;
    if (clicks === 70) finishClicker(true);
});

clickerStartButton.addEventListener('click', startClicker);
clickerResetButton.addEventListener('click', () => {
    clickerStartButton.hidden = false;
    clickerResetButton.hidden = true;
    clickerTimeLeft = 10;
    clickerTimer.textContent = '10 секунд';
    clickerCount.textContent = 'Кліків: 0 / 70';
    clickerStatus.textContent = 'Готовий? Натисни «Почати гру».';
});
