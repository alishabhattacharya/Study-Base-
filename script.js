// ==========================================
// STUDY BASE 8.0 - MOBILE CONSOLE EDITION
// ==========================================

// ELEMENTS

const room = document.getElementById("room");
const player = document.getElementById("player");
const chair = document.querySelector(".chair");

const coinDisplay = document.getElementById("coins");
const saveStatus = document.getElementById("saveStatus");

const shopMenu = document.getElementById("shopMenu");
const shopItems = document.getElementById("shopItems");
const shopCoins = document.getElementById("shopCoins");
const shopMessage = document.getElementById("shopMessage");

const boardEditor = document.getElementById("boardEditor");
const boardTitle = document.getElementById("boardTitle");
const boardText = document.getElementById("boardText");
const boardMessage = document.getElementById("boardMessage");

const customMenu = document.getElementById("customMenu");
const avatarPreview = document.getElementById("avatarPreview");
const avatarChoices = document.getElementById("avatarChoices");
const outfitChoices = document.getElementById("outfitChoices");
const customMessage = document.getElementById("customMessage");

const timerDisplay = document.getElementById("timer");
const timerStatus = document.getElementById("timerStatus");

const startButton = document.getElementById("startButton");
const pauseButton = document.getElementById("pauseButton");
const resetButton = document.getElementById("resetButton");

const totalMinutesDisplay = document.getElementById("totalMinutes");
const completedSessionsDisplay = document.getElementById("completedSessions");
const studyCoinsDisplay = document.getElementById("studyCoins");

const baseNameInput = document.getElementById("baseNameInput");
const saveBaseNameButton = document.getElementById("saveBaseName");
const displayBaseName = document.getElementById("displayBaseName");
const baseNameMessage = document.getElementById("baseNameMessage");

const joystick = document.getElementById("joystick");
const joystickKnob = document.getElementById("joystickKnob");


// ==========================================
// GAME DATA
// ==========================================

let coins = 0;

let playerX = 250;
let playerY = 190;

let purchasedItems = [];
let boardNotes = {};
let furniturePositions = {};

let activeBoardId = null;

let selectedAvatar = "🧑‍🎓";
let selectedOutfit = "#8b9f7b";

let isSitting = false;


// ==========================================
// CHARACTER OPTIONS
// ==========================================

const avatars = [
    "🧑‍🎓",
    "👩‍🎓",
    "👨‍🎓",
    "🧑‍🦰",
    "👩‍🦰",
    "👨‍🦰",
    "🧑‍🦱",
    "👩‍🦱"
];

const outfits = [
    "#8b9f7b",
    "#d98b8b",
    "#8b91b8",
    "#c49a55",
    "#8b6b9e",
    "#6d9eaa"
];


// ==========================================
// STUDY DATA
// ==========================================

const SESSION_LENGTH = 25 * 60;
const SESSION_REWARD = 15;

let remainingSeconds = SESSION_LENGTH;

let timerInterval = null;
let timerRunning = false;
let sessionEndTime = null;

let totalStudySeconds = 0;
let completedSessions = 0;
let studyCoinsEarned = 0;


// ==========================================
// SHOP CATALOG
// ==========================================

const catalog = [
    { id: "plant", name: "Potted Plant", emoji: "🪴", price: 20, x: 160, y: 45 },
    { id: "bookshelf", name: "Bookshelf", emoji: "📚", price: 40, x: 430, y: 240 },
    { id: "teddy", name: "Teddy Bear", emoji: "🧸", price: 30, x: 160, y: 250 },
    { id: "clock", name: "Wall Clock", emoji: "🕰️", price: 25, x: 260, y: 45 },
    { id: "window", name: "Window", emoji: "🪟", price: 50, x: 330, y: 45 },
    { id: "whiteboard", name: "Whiteboard", emoji: "📋", price: 60, x: 160, y: 140, type: "board" },
    { id: "softboard", name: "Soft Board", emoji: "📌", price: 50, x: 300, y: 140, type: "board" }
];


// ==========================================
// LOAD SAVED GAME
// ==========================================

const savedGame = localStorage.getItem("studyBaseSave");

if (savedGame) {
    try {
        const data = JSON.parse(savedGame);

        coins = data.coins ?? 0;
        playerX = data.playerX ?? 250;
        playerY = data.playerY ?? 190;

        purchasedItems = data.purchasedItems ?? [];
        boardNotes = data.boardNotes ?? {};
        furniturePositions = data.furniturePositions ?? {};

        totalStudySeconds = data.totalStudySeconds ?? 0;
        completedSessions = data.completedSessions ?? 0;
        studyCoinsEarned = data.studyCoinsEarned ?? 0;

        remainingSeconds = data.remainingSeconds ?? SESSION_LENGTH;

        timerRunning = data.timerRunning ?? false;
        sessionEndTime = data.sessionEndTime ?? null;

        selectedAvatar = data.selectedAvatar ?? "🧑‍🎓";
        selectedOutfit = data.selectedOutfit ?? "#8b9f7b";

        if (timerRunning && sessionEndTime) {
            remainingSeconds = Math.max(
                0,
                Math.ceil((sessionEndTime - Date.now()) / 1000)
            );
        }

    } catch (error) {
        console.log("Could not load saved game.");
    }
}

// Require the player to sit again after opening the game.

isSitting = false;
timerRunning = false;
sessionEndTime = null;


// ==========================================
// BASE NAME SYSTEM
// ==========================================

const savedBaseName = localStorage.getItem("mySecretBaseName");

if (savedBaseName) {
    displayBaseName.textContent = savedBaseName;
    baseNameInput.value = savedBaseName;
}

function changeBaseName() {
    const newName = baseNameInput.value.trim();

    if (!newName) {
        baseNameMessage.textContent = "Please enter a name first!";
        return;
    }

    localStorage.setItem("mySecretBaseName", newName);

    displayBaseName.textContent = newName;
    baseNameMessage.textContent = "Your base has a new name! 🌿";
}

saveBaseNameButton.addEventListener("click", changeBaseName);

baseNameInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        changeBaseName();
    }
});


// ==========================================
// UPDATE SCREEN
// ==========================================

function updateScreen() {
    player.style.left = playerX + "px";
    player.style.top = playerY + "px";

    player.textContent = selectedAvatar;
    player.style.backgroundColor = selectedOutfit;
    player.style.borderRadius = "8px";

    player.style.transform = isSitting
        ? "translateY(5px) scaleY(0.85)"
        : "";

    avatarPreview.textContent = selectedAvatar;
    avatarPreview.style.backgroundColor = selectedOutfit;

    coinDisplay.textContent = coins;
    shopCoins.textContent = coins;

    totalMinutesDisplay.textContent =
        Math.floor(totalStudySeconds / 60) + " minutes";

    completedSessionsDisplay.textContent = completedSessions;
    studyCoinsDisplay.textContent = studyCoinsEarned;
}


// ==========================================
// SAVE GAME
// ==========================================

function saveGame() {
    const gameData = {
        coins,
        playerX,
        playerY,
        purchasedItems,
        boardNotes,
        furniturePositions,
        totalStudySeconds,
        completedSessions,
        studyCoinsEarned,
        remainingSeconds,
        timerRunning,
        sessionEndTime,
        selectedAvatar,
        selectedOutfit
    };

    try {
        localStorage.setItem("studyBaseSave", JSON.stringify(gameData));
        saveStatus.textContent = "✓ Progress saved!";
    } catch (error) {
        saveStatus.textContent = "Could not save progress.";
        console.error(error);
    }
}


// ==========================================
// COLLISION
// ==========================================

function checkCollision(x, y) {
    const furniture = document.querySelectorAll(".furniture");

    for (const item of furniture) {
        const collision =
            x < item.offsetLeft + item.offsetWidth &&
            x + player.offsetWidth > item.offsetLeft &&
            y < item.offsetTop + item.offsetHeight &&
            y + player.offsetHeight > item.offsetTop;

        if (collision) return true;
    }

    return false;
}


// ==========================================
// MOVEMENT
// ==========================================

function movePlayer(dx, dy) {
    if (isSitting) return;

    const nextX = playerX + dx;
    const nextY = playerY + dy;

    const maxX = room.clientWidth - player.offsetWidth;
    const maxY = room.clientHeight - player.offsetHeight;

    if (
        nextX < 0 ||
        nextX > maxX ||
        nextY < 0 ||
        nextY > maxY
    ) return;

    if (checkCollision(nextX, nextY)) return;

    playerX = nextX;
    playerY = nextY;

    updateScreen();
    updateChairPrompt();
    saveGame();
}


// ==========================================
// CHAIR INTERACTION
// ==========================================

function isNearChair() {
    const px = playerX + player.offsetWidth / 2;
    const py = playerY + player.offsetHeight / 2;

    const cx = chair.offsetLeft + chair.offsetWidth / 2;
    const cy = chair.offsetTop + chair.offsetHeight / 2;

    return Math.hypot(px - cx, py - cy) < 85;
}

function updateChairPrompt() {
    if (isSitting) {
        document.getElementById("position").textContent =
            "You're sitting at your study chair. Press E or A to get up!";
    } else if (isNearChair()) {
        document.getElementById("position").textContent =
            "Press E or A to sit down and begin studying!";
    } else {
        document.getElementById("position").textContent =
            "Explore your Secret Base!";
    }
}

function sitDown() {
    if (!isNearChair()) {
        document.getElementById("position").textContent =
            "Move closer to your study chair first!";
        return;
    }

    isSitting = true;

    updateScreen();
    updateChairPrompt();
    updateTimerButtons();

    if (!timerRunning) {
        startStudySession();
    }
}

function standUp() {
    isSitting = false;

    if (timerRunning) {
        pauseStudySession();
    }

    updateScreen();
    updateChairPrompt();
    updateTimerButtons();
}

function toggleSitting() {
    if (isSitting) {
        standUp();
    } else {
        sitDown();
    }
}


// ==========================================
// MENU MANAGEMENT
// ==========================================

function closeAllMenus() {
    closeShop();
    closeBoard();
    closeCustom();
}

function anyMenuOpen() {
    return (
        shopMenu.classList.contains("open") ||
        boardEditor.classList.contains("open") ||
        customMenu.classList.contains("open")
    );
}


// ==========================================
// KEYBOARD CONTROLS - COMPUTER
// ==========================================

document.addEventListener("keydown", function(event) {
    const key = event.key.toLowerCase();

    if (key === "escape") {
        closeAllMenus();
        return;
    }

    if (anyMenuOpen()) return;

    if (
        document.activeElement === baseNameInput ||
        document.activeElement === boardText
    ) return;

    if (key === "a") {
        event.preventDefault();
        openShop();
        return;
    }

    if (key === "z") {
        event.preventDefault();
        openCustom();
        return;
    }

    if (key === "e") {
        event.preventDefault();
        toggleSitting();
        return;
    }

    if ([
        "arrowup",
        "arrowdown",
        "arrowleft",
        "arrowright"
    ].includes(key)) {
        event.preventDefault();
    }

    if (key === "arrowup") movePlayer(0, -10);
    if (key === "arrowdown") movePlayer(0, 10);
    if (key === "arrowleft") movePlayer(-10, 0);
    if (key === "arrowright") movePlayer(10, 0);
});


// ==========================================
// SHOP
// ==========================================

function openShop() {
    closeBoard();
    closeCustom();

    shopMenu.classList.add("open");
    shopMessage.textContent = "Choose something for your base!";

    renderShop();
}

function closeShop() {
    shopMenu.classList.remove("open");
}

document.getElementById("closeShop")
    .addEventListener("click", closeShop);

function renderShop() {
    shopItems.innerHTML = "";

    catalog.forEach(function(item) {
        const alreadyOwned = purchasedItems.includes(item.id);

        const itemBox = document.createElement("div");
        itemBox.className = "shop-item";

        const info = document.createElement("div");
        info.className = "shop-item-info";

        const name = document.createElement("strong");
        name.textContent = item.emoji + " " + item.name;

        const price = document.createElement("span");
        price.textContent = item.price + " coins";

        info.appendChild(name);
        info.appendChild(price);

        const buyButton = document.createElement("button");

        if (alreadyOwned) {
            buyButton.textContent = "Owned";
            buyButton.disabled = true;
        } else {
            buyButton.textContent = "Buy";
            buyButton.addEventListener("click", function() {
                buyItem(item);
            });
        }

        itemBox.appendChild(info);
        itemBox.appendChild(buyButton);
        shopItems.appendChild(itemBox);
    });
}

function buyItem(item) {
    if (purchasedItems.includes(item.id)) return;

    if (coins < item.price) {
        shopMessage.textContent = "Not enough coins!";
        return;
    }

    coins -= item.price;
    purchasedItems.push(item.id);

    addFurniture(item);

    updateScreen();
    saveGame();
    renderShop();

    shopMessage.textContent = "You bought a " + item.name + "!";
}


// ==========================================
// FURNITURE DRAGGING
// ==========================================

let dragState = null;
let suppressNextClick = false;

function makeDraggable(furniture) {
    furniture.style.touchAction = "none";
    furniture.style.cursor = "grab";

    furniture.addEventListener("pointerdown", function(event) {
        if (anyMenuOpen()) return;

        event.preventDefault();
        furniture.setPointerCapture(event.pointerId);

        dragState = {
            item: furniture,
            pointerId: event.pointerId,
            startPointerX: event.clientX,
            startPointerY: event.clientY,
            startItemX: furniture.offsetLeft,
            startItemY: furniture.offsetTop,
            moved: false
        };

        furniture.style.cursor = "grabbing";
    });

    furniture.addEventListener("pointermove", function(event) {
        if (!dragState) return;
        if (dragState.item !== furniture) return;
        if (dragState.pointerId !== event.pointerId) return;

        const dx = event.clientX - dragState.startPointerX;
        const dy = event.clientY - dragState.startPointerY;

        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
            dragState.moved = true;
        }

        if (!dragState.moved) return;

        const maxX = room.clientWidth - furniture.offsetWidth;
        const maxY = room.clientHeight - furniture.offsetHeight;

        const scaleX =
            room.clientWidth / room.getBoundingClientRect().width;

        const scaleY =
            room.clientHeight / room.getBoundingClientRect().height;

        const newX = Math.max(
            0,
            Math.min(maxX, dragState.startItemX + dx * scaleX)
        );

        const newY = Math.max(
            0,
            Math.min(maxY, dragState.startItemY + dy * scaleY)
        );

        furniture.style.left = newX + "px";
        furniture.style.top = newY + "px";
    });

    function finishDragging(event) {
        if (!dragState) return;
        if (dragState.item !== furniture) return;
        if (dragState.pointerId !== event.pointerId) return;

        if (dragState.moved) {
            const id = furniture.dataset.furnitureId;

            furniturePositions[id] = {
                x: furniture.offsetLeft,
                y: furniture.offsetTop
            };

            saveGame();

            suppressNextClick = true;

            setTimeout(function() {
                suppressNextClick = false;
            }, 150);
        }

        dragState = null;
        furniture.style.cursor = "grab";
    }

    furniture.addEventListener("pointerup", finishDragging);
    furniture.addEventListener("pointercancel", finishDragging);

    furniture.addEventListener("click", function(event) {
        if (suppressNextClick) {
            event.stopPropagation();
            suppressNextClick = false;
            return;
        }

        const id = furniture.dataset.furnitureId;

        const item = catalog.find(function(entry) {
            return entry.id === id;
        });

        if (item && item.type === "board") {
            event.stopPropagation();
            openBoard(item);
        }
    });
}


// ==========================================
// ADD FURNITURE
// ==========================================

function addFurniture(item) {
    const furniture = document.createElement("div");

    furniture.className = "furniture purchased-furniture";
    furniture.textContent = item.emoji;
    furniture.dataset.furnitureId = item.id;

    const savedPosition = furniturePositions[item.id];

    const x = savedPosition ? savedPosition.x : item.x;
    const y = savedPosition ? savedPosition.y : item.y;

    furniture.style.left = x + "px";
    furniture.style.top = y + "px";

    furniture.title = item.type === "board"
        ? "Click to write on " + item.name
        : "Drag to move " + item.name;

    room.appendChild(furniture);
    makeDraggable(furniture);
}


// ==========================================
// STARTER FURNITURE
// ==========================================

function setupStarterFurniture() {
    ["bed", "desk", "chair", "lamp"].forEach(function(id) {
        const furniture = document.querySelector("." + id);

        if (!furniture) return;

        furniture.dataset.furnitureId = id;

        const savedPosition = furniturePositions[id];

        if (savedPosition) {
            furniture.style.left = savedPosition.x + "px";
            furniture.style.top = savedPosition.y + "px";
            furniture.style.right = "auto";
            furniture.style.bottom = "auto";
        }

        furniture.title = "Drag to move " + id;

        makeDraggable(furniture);
    });
}

function loadFurniture() {
    purchasedItems.forEach(function(id) {
        const item = catalog.find(function(entry) {
            return entry.id === id;
        });

        if (item) addFurniture(item);
    });
}


// ==========================================
// WHITEBOARD AND SOFT BOARD
// ==========================================

function openBoard(item) {
    activeBoardId = item.id;

    closeShop();
    closeCustom();

    boardTitle.textContent = item.name;
    boardText.value = boardNotes[item.id] || "";

    boardMessage.textContent = "";
    boardEditor.classList.add("open");

    boardText.focus();
}

function closeBoard() {
    boardEditor.classList.remove("open");
    activeBoardId = null;
}

document.getElementById("closeBoard")
    .addEventListener("click", closeBoard);

document.getElementById("saveBoard")
    .addEventListener("click", function() {
        if (activeBoardId === null) return;

        boardNotes[activeBoardId] = boardText.value;

        saveGame();

        boardMessage.textContent =
            "✓ Your writing has been saved!";
    });


// ==========================================
// CHARACTER CUSTOMISATION
// ==========================================

function openCustom() {
    closeShop();
    closeBoard();

    customMenu.classList.add("open");
    renderCustomisation();
}

function closeCustom() {
    customMenu.classList.remove("open");
}

document.getElementById("closeCustom")
    .addEventListener("click", closeCustom);

function renderCustomisation() {
    avatarChoices.innerHTML = "";
    outfitChoices.innerHTML = "";

    avatars.forEach(function(avatar) {
        const button = document.createElement("button");

        button.className = "choice-button";
        button.textContent = avatar;

        if (avatar === selectedAvatar) {
            button.classList.add("selected");
        }

        button.addEventListener("click", function() {
            selectedAvatar = avatar;

            updateScreen();
            saveGame();
            renderCustomisation();

            customMessage.textContent = "Character updated!";
        });

        avatarChoices.appendChild(button);
    });

    outfits.forEach(function(colour) {
        const button = document.createElement("button");

        button.className = "outfit-button";
        button.style.backgroundColor = colour;
        button.title = colour;

        if (colour === selectedOutfit) {
            button.classList.add("selected");
        }

        button.addEventListener("click", function() {
            selectedOutfit = colour;

            updateScreen();
            saveGame();
            renderCustomisation();

            customMessage.textContent = "Outfit colour updated!";
        });

        outfitChoices.appendChild(button);
    });

    updateScreen();
}


// ==========================================
// MOBILE CONTROLLER
// ==========================================

// Detect phone-style touch screens.
// The controller itself is also hidden by CSS on desktop.

const isPhone = window.matchMedia(
    "(max-width: 700px) and (pointer: coarse)"
);

let movementInterval = null;
let activeDirection = null;

function startMoving(direction) {
    stopMoving();

    if (anyMenuOpen()) return;

    activeDirection = direction;

    const directions = {
        up: [0, -10],
        down: [0, 10],
        left: [-10, 0],
        right: [10, 0]
    };

    function move() {
        if (!activeDirection || anyMenuOpen()) return;

        const amount = directions[activeDirection];

        movePlayer(amount[0], amount[1]);
    }

    move();

    movementInterval = setInterval(move, 65);
}

function stopMoving() {
    clearInterval(movementInterval);
    movementInterval = null;
    activeDirection = null;

    document.querySelectorAll(".direction").forEach(function(button) {
        button.classList.remove("pressed");
    });
}


// D-PAD BUTTONS

document.querySelectorAll(".direction").forEach(function(button) {
    const direction = button.dataset.direction;

    button.addEventListener("pointerdown", function(event) {
        if (!isPhone.matches) return;

        event.preventDefault();

        button.classList.add("pressed");
        startMoving(direction);
    });

    button.addEventListener("pointerup", stopMoving);
    button.addEventListener("pointercancel", stopMoving);
    button.addEventListener("pointerleave", stopMoving);
});


// JOYSTICK

let joystickPointerId = null;
let joystickMoveInterval = null;

function resetJoystick() {
    joystickPointerId = null;

    joystickKnob.style.left = "12px";
    joystickKnob.style.top = "12px";

    clearInterval(joystickMoveInterval);
    joystickMoveInterval = null;
}

function handleJoystick(event) {
    const rect = joystick.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let dx = event.clientX - centerX;
    let dy = event.clientY - centerY;

    const maxDistance = 15;
    const distance = Math.hypot(dx, dy);

    if (distance > maxDistance) {
        dx = dx / distance * maxDistance;
        dy = dy / distance * maxDistance;
    }

    joystickKnob.style.left = (12 + dx) + "px";
    joystickKnob.style.top = (12 + dy) + "px";

    const threshold = 5;

    let moveX = 0;
    let moveY = 0;

    if (Math.abs(dx) > threshold) {
        moveX = dx > 0 ? 10 : -10;
    }

    if (Math.abs(dy) > threshold) {
        moveY = dy > 0 ? 10 : -10;
    }

    if (moveX !== 0 || moveY !== 0) {
        movePlayer(moveX, moveY);
    }
}

joystick.addEventListener("pointerdown", function(event) {
    if (!isPhone.matches || anyMenuOpen()) return;

    event.preventDefault();

    joystickPointerId = event.pointerId;
    joystick.setPointerCapture(event.pointerId);

    handleJoystick(event);

    clearInterval(joystickMoveInterval);

    joystickMoveInterval = setInterval(function() {
        // Movement is updated as the user moves the joystick.
        // The pointer position is handled by pointermove.
    }, 100);
});

joystick.addEventListener("pointermove", function(event) {
    if (event.pointerId !== joystickPointerId) return;

    event.preventDefault();
    handleJoystick(event);
});

joystick.addEventListener("pointerup", function(event) {
    if (event.pointerId !== joystickPointerId) return;
    resetJoystick();
});

joystick.addEventListener("pointercancel", resetJoystick);


// ==========================================
// A, B, X, Y ACTION BUTTONS
// ==========================================

function handleGameButton(action) {
    if (action === "sit") {
        if (anyMenuOpen()) return;
        toggleSitting();
    }

    if (action === "close") {
        closeAllMenus();
    }

    if (action === "shop") {
        openShop();
    }

    if (action === "custom") {
        openCustom();
    }
}

document.querySelectorAll(".game-button").forEach(function(button) {
    button.addEventListener("click", function(event) {
        event.preventDefault();

        if (!isPhone.matches) return;

        handleGameButton(button.dataset.action);
    });
});


// ==========================================
// STUDY TIMER
// ==========================================

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return (
        String(minutes).padStart(2, "0") +
        ":" +
        String(remaining).padStart(2, "0")
    );
}

function updateTimerDisplay() {
    timerDisplay.textContent = formatTime(remainingSeconds);
}

function updateTimerButtons() {
    startButton.disabled = timerRunning || !isSitting;
    pauseButton.disabled = !timerRunning;

    startButton.textContent =
        remainingSeconds === SESSION_LENGTH
            ? "Start Studying"
            : "Resume Studying";
}

function startStudySession() {
    if (!isSitting) {
        timerStatus.textContent =
            "Sit on the study chair first (press E or A).";
        return;
    }

    if (timerRunning) return;

    if (remainingSeconds <= 0) {
        remainingSeconds = SESSION_LENGTH;
    }

    timerRunning = true;
    sessionEndTime = Date.now() + remainingSeconds * 1000;

    timerStatus.textContent = "📖 Focus time! Keep going!";

    updateTimerButtons();
    saveGame();

    clearInterval(timerInterval);
    timerInterval = setInterval(tickTimer, 250);
}

function tickTimer() {
    if (!timerRunning) return;

    remainingSeconds = Math.max(
        0,
        Math.ceil((sessionEndTime - Date.now()) / 1000)
    );

    updateTimerDisplay();

    if (remainingSeconds <= 0) {
        completeSession();
    }
}

function pauseStudySession() {
    if (!timerRunning) return;

    remainingSeconds = Math.max(
        0,
        Math.ceil((sessionEndTime - Date.now()) / 1000)
    );

    timerRunning = false;
    sessionEndTime = null;

    clearInterval(timerInterval);

    timerStatus.textContent =
        "Session paused. Resume whenever you're ready.";

    updateTimerDisplay();
    updateTimerButtons();
    saveGame();
}

function completeSession() {
    if (!timerRunning) return;

    clearInterval(timerInterval);

    timerRunning = false;
    sessionEndTime = null;
    remainingSeconds = 0;

    coins += SESSION_REWARD;
    studyCoinsEarned += SESSION_REWARD;

    completedSessions++;
    totalStudySeconds += SESSION_LENGTH;

    timerStatus.textContent =
        "🎉 Session completed! You earned 15 coins!";

    updateTimerDisplay();
    updateTimerButtons();
    updateScreen();
    saveGame();
}

function resetStudySession() {
    clearInterval(timerInterval);

    timerRunning = false;
    sessionEndTime = null;
    remainingSeconds = SESSION_LENGTH;

    timerStatus.textContent =
        "Timer reset. Ready when you are!";

    updateTimerDisplay();
    updateTimerButtons();
    saveGame();
}

startButton.addEventListener("click", startStudySession);
pauseButton.addEventListener("click", pauseStudySession);
resetButton.addEventListener("click", resetStudySession);


// ==========================================
// STOP MOBILE MOVEMENT WHEN MENUS OPEN
// ==========================================

const menuObserver = new MutationObserver(function() {
    if (anyMenuOpen()) {
        stopMoving();
        resetJoystick();
    }
});

menuObserver.observe(shopMenu, {
    attributes: true,
    attributeFilter: ["class"]
});

menuObserver.observe(boardEditor, {
    attributes: true,
    attributeFilter: ["class"]
});

menuObserver.observe(customMenu, {
    attributes: true,
    attributeFilter: ["class"]
});


// ==========================================
// START GAME
// ==========================================

setupStarterFurniture();
loadFurniture();

updateScreen();
renderCustomisation();

updateChairPrompt();
updateTimerDisplay();
updateTimerButtons();

saveGame();