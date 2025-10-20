// --- Player object ---
const player = {
    name: "Chandler",
    hp: 3,
    weapon: "Bare hands",
    dmg: 1,
    lastDice: null,
};

// --- Game state object ---
const state = {
    stage: "cell",
    zombiesIncoming: 0,
    activeZombie: null,
};

// --- Maximum points of life = 5 ---
const MAX_HP = 5;

// --- Quick access to the DOM ---
const $ = (id) => document.getElementById(id);
const ui = {
    health: $("healthContainer"),
    text: $("text"),
    btnDice: $("btnDice"),
    gameOver: $("gameOver")
};

// --- HUD: render hearts ---
function renderHearts() {
    ui.health.innerHTML = ""; // clear hearts from the container to not have duplicated hearts
    for (let i = 0; i < player.hp; i++) {
        const heart = document.createElement("span");
        heart.className = "heart";
        ui.health.appendChild(heart);
    }
}

// --- Render/Choose zombie ---
// count gets the value of zombiesIncoming
function renderZombies(count) {
    // get elements from the html and save in variables
    const z1 = document.getElementById("zombie1");
    const z2 = document.getElementById("zombie2");

    z1.style.display = "none";
    z2.style.display = "none";

    // if the number of zombies is higher than 2, then it will show both zombies images (zombie1 and zombie2)
    if (count >= 2) {
        state.activeZombie = null;
        z1.style.display = "block";
        z2.style.display = "block";
    } else if (count === 1) {
        // if the number of zombies is 1, then it will choose randomly which one of the images to render
        if (state.activeZombie == null) {
            //if the active zombies is zero, it will use math random
            state.activeZombie = Math.floor(Math.random() * 2) + 1;
        };

        if (state.activeZombie === 1) {
            z1.style.display = "block";
        } else {
            z2.style.display = "block";
        }
    } else {
        state.activeZombie = null;
    }
}

// Update all HUD elements
function updateHUD() {
    renderHearts();
    if (ui.weapon) ui.weapon.textContent = state.weapon;
    if (ui.dmg) ui.dmg.textContent = state.dmg;
    if (ui.dice) ui.dice.textContent = state.lastDice ?? "–";
}

// --- Roll dice ---
function rollDice() {
    const n = Math.floor(Math.random() * 6) + 1; // 1..6
    player.lastDice = n;
    updateHUD();
    return n;
}

// --- Game Over ---
function checkGameOver() {
    if (player.hp <= 0) {
        updateHUD();
        ui.btnDice.disabled = true;
        if (ui.gameOver) ui.gameOver.style.visibility = "visible"; // se existir imagem
    }
}


// --- Restart game after Game Over ---
ui.btnRestart = document.getElementById("btnRestart");

function resetGame (){
    player.hp = 3;
    player.weapon = "Bare hands";
    player.dmg = 1;
    player.lastDice = null;

    state.stage = "cell_loot";
    state.zombiesIncoming = 0;
    state.activeZombie = null;
    renderZombies(0);

    ui.text.textContent = "You wake up in a cold cell. There is a dusty chest and a heavy door.\n" +
    "Roll the dice to decide your fate…";

    ui.btnDice.disabled = false;
    if (ui.gameOver) ui.gameOver.style.visibility = "hidden";
    updateHUD();
}

ui.btnRestart?.addEventListener("click", resetGame);


// --- Game rules ---
function openChest(dice) {
    if (dice === 1) {
        player.weapon = "Bare Hands";
        player.dmg = 1;
        ui.text.innerHTML = "You roled: " + dice + "<br>The chest is empty. You found nothing.";
    } else if (dice === 2) {
        player.weapon = "Knife";
        player.dmg = 2;
        ui.text.innerHTML = "You roled: " + dice + "<br>You found a Knife.";
    } else if (dice === 3 || dice === 4) {
        player.weapon = "Axe";
        player.dmg = 3;
        ui.text.innerHTML = "You roled: " + dice + "<br>You found an Axe.";
    } else {
        player.weapon = "Shotgun";
        player.dmg = 5;
        ui.text.innerHTML = "You roled: " + dice + "<br>Jackpot! You found a Shotgun.";
    }
    ui.text.innerHTML += " Roll again to try the door.";
    state.stage = "door";
    updateHUD();
}

function openDoor(dice) {
    if (dice === 1 || dice === 2) {
        state.zombiesIncoming = 2;
        ui.text.innerHTML = "You roled: " + dice + "<br>The door bangs open loudly! Two zombies are alerted. Roll to fight the zombies…";
        state.stage = "fight";
        renderZombies(state.zombiesIncoming);
    } else if (dice === 3 || dice === 4) {
        state.zombiesIncoming = 1;
        ui.text.innerHTML = "You roled: " + dice + "<br>The door creaks open. One zombie heard you. Roll to fight the zombie…";
        state.stage = "fight";
        renderZombies(state.zombiesIncoming);
    } else {
        state.zombiesIncoming = 0;
        player.hp = Math.min(player.hp + 1, MAX_HP);
        ui.text.innerHTML = "You roled: " + dice + "<br>The door opens quietly. You feel stronger (+1 Health). Roll to scout the hallway…";
        state.stage = "hallway_search";
    }
    updateHUD();
}


function fightZombie(dice) {
    if (state.zombiesIncoming === 2) {
        if (dice === 1 || dice === 2) {
            player.hp = Math.max(0, player.hp - 1);
            ui.text.innerHTML = "You roled: " + dice + "<br>You missed! You lost one life. Try again!";
            renderZombies(state.zombiesIncoming);
        } else if (dice === 3 || dice === 4) {
            player.hp = Math.max(0, player.hp - 1);
            state.zombiesIncoming = 1;
            ui.text.innerHTML = "You roled: " + dice + "<br>You killed one zombie, but got hit by the other one. You lost one life. Roll again!";
            renderZombies(state.zombiesIncoming);
        } else {
            state.zombiesIncoming = 0;
            ui.text.innerHTML = "You roled: " + dice + "<br>Yeeey! You killed both zombies... Roll to scout the hallway…";
            renderZombies(state.zombiesIncoming);
            state.stage = "hallway_search";
        }
    }
    else if (state.zombiesIncoming === 1) {
        if (dice >= 1 && dice <= 3) {
            player.hp = Math.max(0, player.hp - 1);
            ui.text.innerHTML = "You roled: " + dice + "<br>You missed! You lost one life. Try again!";
            renderZombies(state.zombiesIncoming);
        } else {
            state.zombiesIncoming = 0;
            ui.text.innerHTML = "You roled: " + dice + "<br>Woooho! You killed the zombie... Roll to scout the hallway…";
            renderZombies(state.zombiesIncoming);
            state.stage = "hallway_search";
        }
    } else {
        ui.text.innerHTML = "No zombies around. Roll to scout the hallway…";
        state.stage = "hallway_action";
    }

    updateHUD();
    checkGameOver();
}

function searchHallway(dice) {
    if (dice <= 3) {
        ui.text.innerHTML = "You steped into the corridor. A zombie lurks ahead... Roll the dice!"
        state.zombiesIncoming = 1;
        renderZombies(state.zombiesIncoming);
        state.stage = "fight";
    } else {
        ui.text.innerHTML = "You roled: " + dice + "<br>The corridor seems clear! You found a new door.. be careful, it might have dead inside!";
        state.stage = "door";
    }
    updateHUD();
}

function chooseActionHallway(dice) {
    if (dice >= 1 && dice <= 4) {
        ui.text.innerHTML = "You roled: " + dice + "<br>You need to fight the zombie. Kill this son of a bit**!";
        state.stage = "fight";
        renderZombies(state.zombiesIncoming);
    } else {
        ui.text.innerHTML = "You roled: " + dice + "<br>You found a new door. Try to scape";
        state.stage = "door";
    }
    updateHUD();
}



// --- Button action ---
ui.btnDice.addEventListener("click", () => {
    const dice = rollDice();

    switch (state.stage) {
        case "cell":
            openChest(dice);
            break;
        case "door":
            openDoor(dice);
            break;
        case "hallway_search":
            searchHallway(dice);
            break;
        case "hallway_action":
            chooseActionHallway(dice);
            break;
        case "fight":
            fightZombie(dice);
            break;
        default:
            ui.text.textContent = "Nothing happens.";
    }

    checkGameOver();
});

// --- Inicial message ---
ui.text.textContent =
    "You wake up in a cold cell. There is a dusty chest and a heavy door.\n" +
    "Roll the dice to decide your fate…";
updateHUD();
