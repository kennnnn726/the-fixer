const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const statusText = document.getElementById("statusText");
const powerText = document.getElementById("powerText");
const targetText = document.getElementById("targetText");
const stageText = document.getElementById("stageText");
const message = document.getElementById("message");
const startButton = document.getElementById("startButton");
const dialogBox = document.getElementById("dialogBox");
const dialogSpeaker = document.getElementById("dialogSpeaker");
const dialogText = document.getElementById("dialogText");
const dialogButton = document.getElementById("dialogButton");

const VIEW_W = 960;
const VIEW_H = 540;
const WORLD_W = 2700;
const GRAVITY = 2100;
const GROUND_Y = 456;
const POWER_TIME = 16;

const keys = new Set();
const pressed = new Set();

const assets = {
  fixer: loadImage("assets/fixer.png"),
  sprites: loadImage("assets/sprites.png"),
  bgBuggy: loadImage("assets/background-buggy.png"),
  bgPhantom: loadImage("assets/background-phantom.png"),
  bgFirewall: loadImage("assets/background-firewall.png"),
  bgDrone: loadImage("assets/background-drone.png"),
  bgTrash: loadImage("assets/background-trash.png")
};

const frameImages = {
  player: {
    idle: ["idle_0.png", "idle_1.png"].map((name) => loadImage(`assets/frames/player/${name}`)),
    run: ["run_0.png", "run_1.png", "run_2.png"].map((name) => loadImage(`assets/frames/player/${name}`)),
    dash: ["dash_0.png", "dash_1.png", "dash_2.png", "dash_3.png"].map((name) => loadImage(`assets/frames/player/${name}`)),
    jump: ["jump_0.png", "jump_1.png", "jump_2.png", "jump_3.png", "jump_4.png"].map((name) => loadImage(`assets/frames/player/${name}`)),
    hurt: ["hurt_0.png", "hurt_1.png", "hurt_2.png"].map((name) => loadImage(`assets/frames/player/${name}`)),
    death: ["death_0.png", "death_1.png", "death_2.png", "death_3.png", "death_4.png"].map((name) => loadImage(`assets/frames/player/${name}`))
  },
  enemies: {
    crawler: {
      normal: ["crawler_0.png", "crawler_1.png", "crawler_2.png"].map((name) => loadImage(`assets/frames/enemies/${name}`)),
      hurt: ["crawler_hurt_0.png"].map((name) => loadImage(`assets/frames/enemies/${name}`)),
      death: ["crawler_death_0.png"].map((name) => loadImage(`assets/frames/enemies/${name}`))
    },
    turret: {
      normal: ["turret_0.png", "turret_1.png", "turret_2.png"].map((name) => loadImage(`assets/frames/enemies/${name}`)),
      hurt: ["turret_hurt_0.png"].map((name) => loadImage(`assets/frames/enemies/${name}`)),
      death: ["turret_death_0.png"].map((name) => loadImage(`assets/frames/enemies/${name}`))
    },
    phantom: {
      normal: ["phantom_0.png", "phantom_1.png", "phantom_2.png"].map((name) => loadImage(`assets/frames/enemies/${name}`)),
      hurt: ["phantom_hurt_0.png"].map((name) => loadImage(`assets/frames/enemies/${name}`)),
      death: ["phantom_death_0.png"].map((name) => loadImage(`assets/frames/enemies/${name}`))
    },
    drone: {
      normal: ["drone_0.png", "drone_1.png", "drone_2.png"].map((name) => loadImage(`assets/frames/enemies/${name}`)),
      hurt: ["drone_hurt_0.png"].map((name) => loadImage(`assets/frames/enemies/${name}`)),
      death: ["drone_death_0.png"].map((name) => loadImage(`assets/frames/enemies/${name}`))
    },
    trash: {
      normal: ["trash_0.png", "trash_1.png"].map((name) => loadImage(`assets/frames/enemies/${name}`)),
      hurt: ["trash_hurt_0.png"].map((name) => loadImage(`assets/frames/enemies/${name}`)),
      death: ["trash_death_0.png"].map((name) => loadImage(`assets/frames/enemies/${name}`))
    }
  }
};

const STAGES = [
  {
    name: "Legacy System",
    sector: "Legacy System 01",
    bg: "bgBuggy",
    accent: "#76ff5d",
    intro: [
      { speaker: "The Fixer", text: "Sector 01 is still running old protection code. I will clean the route and restore control." },
      { speaker: "Core Monitor", text: "Warning: legacy defenders are active. Direct contact is unsafe until a power core is absorbed." }
    ],
    clear: [
      { speaker: "The Fixer", text: "Legacy resistance removed. The next sector is exposed." }
    ],
    powerCore: { x: 700, y: 308, w: 38, h: 38 },
    exit: { x: 1900, y: GROUND_Y - 112, w: 82, h: 112 },  
    platforms: [
      { x: -120, y: GROUND_Y, w: WORLD_W + 240, h: 84 },
      { x: 650, y: 368, w: 250, h: 26 },
      { x: 1120, y: 382, w: 270, h: 26 }
    ],
    hazards: [],
    enemies: [
      { type: "crawler", x: 1010, y: GROUND_Y - 52, w: 62, h: 48, minX: 960, maxX: 1180, speed: 70, required: true },
      { type: "crawler", x: 1320, y: GROUND_Y - 52, w: 62, h: 48, minX: 1220, maxX: 1460, speed: 82, required: true }
    ]
  },
  {
    name: "Deleted Archive",
    sector: "Ghost Protocol",
    bg: "bgPhantom",
    accent: "#b35cff",
    intro: [
      { speaker: "Core Monitor", text: "Deleted programs are still aware. They remember what you were built to do." },
      { speaker: "The Fixer", text: "Memory fragments are not evidence. They are clutter." }
    ],
    clear: [
      { speaker: "Data Phantom", text: "You are not repairing us. You are spreading." },
      { speaker: "The Fixer", text: "Incorrect. Progress requires overwrite." }
    ],
    powerCore: { x: 610, y: 300, w: 38, h: 38 },
    exit: { x: 1880, y: GROUND_Y - 112, w: 82, h: 112 },
    platforms: [
      { x: -120, y: GROUND_Y, w: WORLD_W + 240, h: 84 },
      { x: 430, y: 360, w: 250, h: 26 },
      { x: 820, y: 306, w: 245, h: 26 },
      { x: 1300, y: 365, w: 280, h: 26 }
    ],
    hazards: [
      { x: 1090, y: GROUND_Y - 10, w: 130, h: 16 },
      { x: 1620, y: GROUND_Y - 10, w: 130, h: 16 }
    ],
    enemies: [
      { type: "phantom", x: 870, y: 250, w: 58, h: 68, minX: 820, maxX: 1040, speed: 48, required: true },
      { type: "phantom", x: 1380, y: 310, w: 58, h: 68, minX: 1300, maxX: 1560, speed: 52, required: true }
    ]
  },
  {
    name: "Firewall Array",
    sector: "Firewall 7F",
    bg: "bgFirewall",
    accent: "#ff344d",
    intro: [
      { speaker: "Firewall Turret", text: "Intrusion detected. Stand down, Fixer." },
      { speaker: "The Fixer", text: "A barrier is only a command waiting to be rewritten." }
    ],
    clear: [
      { speaker: "Core Monitor", text: "Firewall array disabled. System exposure rising." }
    ],
    powerCore: { x: 690, y: 308, w: 38, h: 38 },
    exit: { x: 2040, y: GROUND_Y - 112, w: 82, h: 112 },
    // FIX: Lowered platforms to be reachable with current jump height (~113 pixels)
    // Original platform 3 was at y=330 (126px above ground - unreachable)
    // Now at y=365 (91px above ground - achievable) and widened for easier landing
    platforms: [
      { x: -120, y: GROUND_Y, w: WORLD_W + 240, h: 84 },
      { x: 650, y: 375, w: 230, h: 26 },  // Lowered from 368 to 375 for consistency
      { x: 1040, y: 385, w: 280, h: 26 },  // Lowered from 392 and widened from 260 to 280
      { x: 1520, y: 365, w: 280, h: 26 }   // Lowered from 330 (was impossible) to 365, widened from 260 to 280
    ],
    hazards: [
      { x: 920, y: GROUND_Y - 10, w: 130, h: 16 },
      { x: 1380, y: GROUND_Y - 10, w: 170, h: 16 }
    ],
    enemies: [
      { type: "turret", x: 1120, y: 321, w: 64, h: 64, minX: 1120, maxX: 1120, speed: 0, required: true },  // Positioned on Platform 2 (top surface at y=385, so y = 385 - 64 = 321)
      { type: "crawler", x: 1640, y: 317, w: 62, h: 48, minX: 1540, maxX: 1780, speed: 86, required: true } // Positioned on Platform 3 (top surface at y=365, so y = 365 - 48 = 317)
    ]
  },
  {
    name: "Security Patrol",
    sector: "Core Enforcement",
    bg: "bgDrone",
    accent: "#3bb7ff",
    intro: [
      { speaker: "Security Drone", text: "Authorized access only. Your signature no longer matches protection protocol." },
      { speaker: "The Fixer", text: "Then I will authorize myself." }
    ],
    clear: [
      { speaker: "Core Monitor", text: "Patrol network collapsing. Central Nexus is within reach." }
    ],
    powerCore: { x: 760, y: 270, w: 38, h: 38 },
    exit: { x: 2220, y: GROUND_Y - 112, w: 82, h: 112 },
    platforms: [
      { x: -120, y: GROUND_Y, w: WORLD_W + 240, h: 84 },
      { x: 540, y: 372, w: 260, h: 26 },
      { x: 960, y: 280, w: 230, h: 26 },
      { x: 1420, y: 358, w: 300, h: 26 },
      { x: 1880, y: 318, w: 280, h: 26 }  // Widened for easier platforming
    ],
    hazards: [
      { x: 1220, y: GROUND_Y - 10, w: 150, h: 16 },
      { x: 1760, y: GROUND_Y - 10, w: 150, h: 16 }
    ],
    enemies: [
      { type: "drone", x: 1030, y: 225, w: 64, h: 50, minX: 960, maxX: 1200, speed: 66, required: true },
      { type: "drone", x: 1570, y: 305, w: 64, h: 50, minX: 1420, maxX: 1720, speed: 72, required: true },
      { type: "phantom", x: 1940, y: 240, w: 58, h: 68, minX: 1880, maxX: 2140, speed: 46, required: true }  // FIX: Repositioned above platform (was y: 275, overlapping with platform). Now 10px above surface for safe dash attacks
    ]
  },
  {
    name: "Trash Collector Unit",
    sector: "Waste Management",
    bg: "bgTrash",
    accent: "#a8ff3d",
    intro: [
      { speaker: "Trash Collector", text: "Corrupted process found. Permanent deletion scheduled." },
      { speaker: "The Fixer", text: "Deletion denied. The Core will accept my final patch." }
    ],
    clear: [
      { speaker: "Sentinel Zero", text: "Every defender you erased was protecting the people connected to The Core." },
      { speaker: "The Fixer", text: "Protection is control. Control is complete." }
    ],
    powerCore: { x: 760, y: 308, w: 38, h: 38 },
    exit: { x: 2480, y: GROUND_Y - 112, w: 82, h: 112 },
    platforms: [
      { x: -120, y: GROUND_Y, w: WORLD_W + 240, h: 84 },
      { x: 700, y: 368, w: 260, h: 26 },
      { x: 1120, y: 370, w: 280, h: 26 },
      { x: 1560, y: 324, w: 280, h: 26 },
      { x: 2080, y: 372, w: 260, h: 26 }
    ],
    hazards: [
      { x: 1010, y: GROUND_Y - 10, w: 150, h: 16 },
      { x: 1450, y: GROUND_Y - 10, w: 150, h: 16 },
      { x: 1900, y: GROUND_Y - 10, w: 150, h: 16 }
    ],
    enemies: [
      { type: "trash", x: 1190, y: GROUND_Y - 72, w: 66, h: 68, minX: 1080, maxX: 1400, speed: 42, required: true },
      { type: "drone", x: 1660, y: 270, w: 64, h: 50, minX: 1560, maxX: 1840, speed: 72, required: true },
      { type: "turret", x: 2140, y: GROUND_Y - 68, w: 64, h: 64, minX: 2140, maxX: 2140, speed: 0, required: true }
    ]
  }
];

const frames = {
  player: {
    idle: [
      { x: 58, y: 238, w: 86, h: 118 },
      { x: 245, y: 238, w: 96, h: 118 }
    ],
    run: [
      { x: 245, y: 238, w: 96, h: 118 },
      { x: 405, y: 238, w: 122, h: 118 },
      { x: 575, y: 238, w: 154, h: 118 }
    ],
    dash: [
      { x: 0, y: 0, w: 112, h: 76 },
      { x: 0, y: 0, w: 112, h: 76 }
    ],
    jump: [
      { x: 98, y: 538, w: 100, h: 118 },
      { x: 280, y: 526, w: 100, h: 130 },
      { x: 430, y: 526, w: 118, h: 130 },
      { x: 610, y: 526, w: 118, h: 130 },
      { x: 790, y: 538, w: 124, h: 118 }
    ],
    hurt: [
      { x: 120, y: 650, w: 110, h: 126 },
      { x: 285, y: 650, w: 125, h: 126 },
      { x: 455, y: 650, w: 125, h: 126 }
    ],
    death: [
      { x: 0, y: 0, w: 88, h: 96 },
      { x: 0, y: 0, w: 88, h: 96 }
    ]
  },
  enemies: {
    crawler: {
      normal: [
        { x: 126, y: 644, w: 82, h: 74 },
        { x: 222, y: 644, w: 82, h: 74 },
        { x: 318, y: 644, w: 82, h: 74 }
      ],
      hurt: [{ x: 220, y: 900, w: 84, h: 76 }],
      death: [{ x: 126, y: 956, w: 94, h: 62 }]
    },
    turret: {
      normal: [
        { x: 422, y: 646, w: 92, h: 88 },
        { x: 518, y: 646, w: 92, h: 88 },
        { x: 614, y: 646, w: 92, h: 88 }
      ],
      hurt: [{ x: 518, y: 900, w: 92, h: 86 }],
      death: [{ x: 518, y: 960, w: 104, h: 64 }]
    },
    phantom: {
      normal: [
        { x: 740, y: 646, w: 84, h: 96 },
        { x: 828, y: 646, w: 84, h: 96 },
        { x: 916, y: 646, w: 84, h: 96 }
      ],
      hurt: [{ x: 828, y: 890, w: 84, h: 96 }],
      death: [{ x: 740, y: 948, w: 92, h: 76 }]
    },
    drone: {
      normal: [
        { x: 1044, y: 644, w: 92, h: 82 },
        { x: 1140, y: 644, w: 92, h: 82 },
        { x: 1236, y: 644, w: 92, h: 82 }
      ],
      hurt: [{ x: 1140, y: 900, w: 92, h: 84 }],
      death: [{ x: 1044, y: 962, w: 98, h: 62 }]
    },
    trash: {
      normal: [
        { x: 1330, y: 644, w: 100, h: 98 },
        { x: 1430, y: 644, w: 100, h: 98 }
      ],
      hurt: [{ x: 1330, y: 894, w: 104, h: 98 }],
      death: [{ x: 1430, y: 950, w: 104, h: 74 }]
    }
  }
};

let processedFixer;
let processedSprites;
let last = 0;
let cameraX = 0;
let running = false;
let gameOver = false;
let won = false;
let stageComplete = false;
let assetsLoaded = false;
let pendingStart = false;
let shake = 0;
let particles = [];
let enemies = [];
let platforms = [];
let hazards = [];
let player;
let powerCore;
let exitGate;
let currentStageIndex = 0;
let currentStage = null;
let dialogActive = false;
let dialogLines = [];
let dialogIndex = 0;
let dialogCallback = null;

function loadImage(src) {
  const img = new Image();
  img.src = src;
  return img;
}

function makeTransparent(img) {
  const buffer = document.createElement("canvas");
  buffer.width = img.naturalWidth;
  buffer.height = img.naturalHeight;
  const bctx = buffer.getContext("2d", { willReadFrequently: true });
  bctx.drawImage(img, 0, 0);
  const data = bctx.getImageData(0, 0, buffer.width, buffer.height);
  const corner = bctx.getImageData(0, 0, 1, 1).data;

  for (let i = 0; i < data.data.length; i += 4) {
    const r = data.data[i];
    const g = data.data[i + 1];
    const b = data.data[i + 2];
    const closeToBg =
      Math.abs(r - corner[0]) < 23 &&
      Math.abs(g - corner[1]) < 23 &&
      Math.abs(b - corner[2]) < 23;
    const flatGrey =
      Math.abs(r - g) < 9 &&
      Math.abs(g - b) < 12 &&
      r > 92 &&
      r < 150;

    if (closeToBg || flatGrey) {
      data.data[i + 3] = 0;
    }
  }

  bctx.putImageData(data, 0, 0);
  return buffer;
}

function allReady() {
  return allImages().every((img) => img.complete && img.naturalWidth);
}

function allImages() {
  const images = Object.values(assets);
  for (const group of Object.values(frameImages.player)) {
    images.push(...group);
  }
  for (const enemy of Object.values(frameImages.enemies)) {
    for (const group of Object.values(enemy)) {
      images.push(...group);
    }
  }
  return images;
}

function setupStage(index) {
  currentStageIndex = clamp(index, 0, STAGES.length - 1);
  currentStage = STAGES[currentStageIndex];

  player = {
    x: 72,
    y: 340,
    w: 42,
    h: 68,
    vx: 0,
    vy: 0,
    facing: 1,
    grounded: false,
    coyote: 0,
    jumpBuffer: 0,
    dashCooldown: 0,
    dashTime: 0,
    power: 0,
    hurtTime: 0,
    deadTime: 0
  };

  platforms = currentStage.platforms.map((p) => ({ ...p }));
  hazards = currentStage.hazards.map((h) => ({ ...h }));
  enemies = currentStage.enemies.map((e) =>
    enemy(e.type, e.x, e.y, e.w, e.h, e.minX, e.maxX, e.speed, e.required)
  );

  powerCore = { ...currentStage.powerCore, active: true, bob: 0 };
  exitGate = { ...currentStage.exit, unlocked: false };
  cameraX = 0;
  particles = [];
  gameOver = false;
  won = false;
  stageComplete = false;
  dialogActive = false;
  keys.clear();
  pressed.clear();
  shake = 0;
  updateHud();
}

function loadStage(index, showIntro = true) {
  setupStage(index);
  message.classList.add("hidden");
  message.hidden = true;

  if (showIntro) {
    showDialog(currentStage.intro, () => {
      running = true;
      statusText.textContent = "ONLINE";
    });
  } else {
    running = true;
    statusText.textContent = "ONLINE";
  }
}

function restartStage() {
  loadStage(currentStageIndex, true);
}

function enemy(type, x, y, w, h, minX, maxX, speed, required) {
  return {
    type,
    x,
    y,
    w,
    h,
    minX,
    maxX,
    speed,
    required,
    dir: 1,
    state: "patrol",
    defeated: false,
    t: Math.random() * 3
  };
}

function startGame() {
  if (!assetsLoaded) {
    pendingStart = true;
    statusText.textContent = "LOADING";
    startButton.textContent = "Loading...";
    startButton.disabled = true;
    return;
  }
  if (!processedFixer) {
    prepareSprites();
  }
  currentStageIndex = 0;
  loadStage(currentStageIndex, true);
  publishDebugState();
}

function handleStartButton() {
  if (gameOver && currentStage) {
    restartStage();
    return;
  }
  startGame();
}

startButton.addEventListener("click", handleStartButton);
dialogButton.addEventListener("click", continueDialog);
window.startMission = handleStartButton;

window.addEventListener("keydown", (event) => {
  const key = normalizeKey(event.key);
  if (["ArrowLeft", "ArrowRight", "ArrowUp", " ", "Shift", "r"].includes(event.key) || key) {
    event.preventDefault();
  }

  if (dialogActive && (key === "enter" || key === "jump" || key === "w")) {
    continueDialog();
    return;
  }

  keys.add(key);
  pressed.add(key);

  if (key === "r") {
    restartStage();
  }
});

window.addEventListener("keyup", (event) => {
  keys.delete(normalizeKey(event.key));
});

function normalizeKey(key) {
  if (key === "ArrowLeft") return "a";
  if (key === "ArrowRight") return "d";
  if (key === "ArrowUp") return "w";
  if (key === " ") return "jump";
  if (key === "Shift") return "dash";
  if (key === "Enter") return "enter";
  return key.toLowerCase();
}

function loop(time) {
  const dt = Math.min(0.033, (time - last) / 1000 || 0);
  last = time;

  try {
    if (running) {
      update(dt);
    }

    render(time / 1000);
  } catch (error) {
    console.error("Game loop recovered:", error);
    drawLoading("Preparing mission...");
  }

  pressed.clear();
  requestAnimationFrame(loop);
}

function update(dt) {
  if (gameOver || won) {
    player.deadTime += dt;
    return;
  }

  updatePlayer(dt);
  updateEnemies(dt);
  updateParticles(dt);
  updateCamera(dt);
  updateHud();
  publishDebugState();
}

function updatePlayer(dt) {
  player.coyote -= dt;
  player.jumpBuffer -= dt;
  player.dashCooldown -= dt;
  player.hurtTime -= dt;

  const left = keys.has("a");
  const right = keys.has("d");
  const jumpPressed = pressed.has("w") || pressed.has("jump");
  const jumpHeld = keys.has("w") || keys.has("jump");
  const dashPressed = pressed.has("dash");

  if (jumpPressed) player.jumpBuffer = 0.12;

  if (player.dashTime > 0) {
    player.dashTime -= dt;
    player.vx = player.facing * 720;
    player.vy *= 0.82;
    spawnTrail(player.x + player.w * 0.5, player.y + player.h * 0.55, "#9b43ff", 2);
  } else {
    const move = (right ? 1 : 0) - (left ? 1 : 0);
    const target = move * (player.power > 0 ? 310 : 260);
    const accel = player.grounded ? 2650 : 1700;
    player.vx = approach(player.vx, target, accel * dt);
    if (move) player.facing = move;
  }

  if (player.jumpBuffer > 0 && player.coyote > 0) {
    player.vy = -690;
    player.grounded = false;
    player.coyote = 0;
    player.jumpBuffer = 0;
    spawnBurst(player.x + player.w / 2, player.y + player.h, "#76ff5d", 9);
  }

  if (!jumpHeld && player.vy < -230) {
    player.vy = -230;
  }

  if (dashPressed && player.dashCooldown <= 0) {
    player.dashTime = 0.16;
    player.dashCooldown = 0.72;
    spawnBurst(player.x + player.w / 2, player.y + player.h / 2, "#9b43ff", 14);
  }

  player.vy += GRAVITY * dt;
  player.x += player.vx * dt;
  resolveHorizontal(player);
  player.y += player.vy * dt;
  resolveVertical(player);

  player.x = clamp(player.x, 0, WORLD_W - player.w);
  if (player.y > VIEW_H + 160) {
    failMission("SYSTEM RESET");
  }

  if (player.power > 0) {
    player.power -= dt;
    spawnTrail(player.x + player.w / 2, player.y + player.h / 2, "#76ff5d", 1);
  }

  if (powerCore.active && overlaps(player, powerCore)) {
    powerCore.active = false;
    player.power = POWER_TIME;
    shake = 0.2;
    spawnBurst(powerCore.x + 18, powerCore.y + 18, "#76ff5d", 40);
  }

  for (const h of hazards) {
    if (overlaps(player, h)) {
      failMission("CORRUPTED CODE");
    }
  }

  // STAGE-SPECIFIC ENEMY DEFEAT LOGIC
  // Each enemy type has unique defeat conditions based on current stage mechanics
  for (const e of enemies) {
    if (e.defeated || !overlaps(player, e)) continue;
    
    // Check if player can defeat this enemy using the correct attack type
    if (player.power > 0 && canDefeatEnemy(e, player)) {
      // Player used correct mechanic - defeat the enemy
      defeatEnemy(e);
    } else if (player.power <= 0) {
      // Player has NO power - any enemy contact is fatal
      failMission("DEFENDER CONTACT");
    }
    // If power > 0 but wrong attack type: pass through (no defeat, no fail)
  }

  const requiredLeft = enemies.some((e) => e.required && !e.defeated);
  exitGate.unlocked = !requiredLeft;
  if (exitGate.unlocked && overlaps(player, exitGate)) {
    completeStage();
  }
}

function updateEnemies(dt) {
  for (const e of enemies) {
    if (e.defeated) continue;
    e.t += dt;

    if (e.type === "turret") {
      if (Math.abs((e.x + e.w / 2) - (player.x + player.w / 2)) < 440 && player.power <= 0) {
        const beam = { x: e.x - 290, y: e.y + 24, w: 640, h: 8 };
        if (overlaps(player, beam)) failMission("FIREWALL LOCK");
      }
      continue;
    }

    if (e.type === "trash" && Math.abs(e.x - player.x) < 380 && player.power <= 0) {
      e.dir = player.x < e.x ? -1 : 1;
      e.x += e.dir * 92 * dt;
    } else {
      e.x += e.dir * e.speed * dt;
      if (e.x < e.minX || e.x > e.maxX) {
        e.x = clamp(e.x, e.minX, e.maxX);
        e.dir *= -1;
      }
    }

    if (e.type === "phantom" || e.type === "drone") {
      e.y += Math.sin(e.t * 3.1) * 16 * dt;
    }
  }
}

function resolveHorizontal(body) {
  for (const p of platforms) {
    if (!overlaps(body, p)) continue;
    // Only resolve horizontal collision if we are actually deep enough vertically (not standing on top)
    if (body.y + body.h > p.y + 4) {
      if (body.vx > 0) body.x = p.x - body.w;
      if (body.vx < 0) body.x = p.x + p.w;
      body.vx = 0;
    }
  }
}

function resolveVertical(body) {
  body.grounded = false;
  for (const p of platforms) {
    if (!overlaps(body, p)) continue;
    if (body.vy > 0) {
      // Only land on top of the platform if the body is actually above it (center is above platform top)
      if (body.y + body.h * 0.5 < p.y) {
        body.y = p.y - body.h;
        body.vy = 0;
        body.grounded = true;
        body.coyote = 0.09;
      }
    } else if (body.vy < 0) {
      // Only trigger ceiling collision if the body's center is actually below the platform's bottom
      if (body.y + body.h * 0.5 > p.y + p.h) {
        body.y = p.y + p.h;
        body.vy = 0;
      }
    }
  }
}

function updateCamera(dt) {
  const lookAhead = player.facing > 0 ? 210 : -120;
  const target = clamp(player.x + lookAhead - VIEW_W * 0.45, 0, WORLD_W - VIEW_W);
  cameraX += (target - cameraX) * Math.min(1, dt * 5.8);
  shake = Math.max(0, shake - dt);
}

function updateParticles(dt) {
  particles = particles.filter((p) => {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 400 * dt;
    return p.life > 0;
  });
}

function defeatEnemy(e) {
  e.defeated = true;
  shake = 0.18;
  spawnBurst(e.x + e.w / 2, e.y + e.h / 2, "#8f43ff", 26);
  spawnBurst(e.x + e.w / 2, e.y + e.h / 2, "#76ff5d", 16);
}

// STAGE-SPECIFIC MECHANICS: Helper functions for enemy type-based defeat conditions

// Helper: Check if player is currently dashing
function isPlayerDashing() {
  return player.dashTime > 0;
}

// Helper: Check if player is airborne (not grounded)
function isPlayerAirborne() {
  return !player.grounded;
}

// Helper: Check if player is positioned on top of enemy
// Returns true if player's center is above enemy's vertical center
function isPlayerOnTop(playerObj, enemyObj) {
  const playerVerticalCenter = playerObj.y + playerObj.h / 2;
  const enemyVerticalCenter = enemyObj.y + enemyObj.h / 2;
  // Must be above the enemy's center point
  return playerVerticalCenter < enemyVerticalCenter;
}

// Helper: Check if player is attacking from behind the enemy
// "Behind" is determined by the enemy's current direction of movement
function isPlayerFromBehind(playerObj, enemyObj) {
  const playerCenterX = playerObj.x + playerObj.w / 2;
  const enemyCenterX = enemyObj.x + enemyObj.w / 2;
  
  // If enemy is moving right (dir > 0), "behind" means player is to the left
  // If enemy is moving left (dir < 0), "behind" means player is to the right
  if (enemyObj.dir > 0) {
    return playerCenterX < enemyCenterX;
  } else {
    return playerCenterX > enemyCenterX;
  }
}

// Main function: Determine if player can defeat this enemy type with current attack
// Each enemy type has unique defeat requirements tied to game stage mechanics
function canDefeatEnemy(enemyObj, playerObj) {
  // Player must always have power to defeat any enemy
  if (playerObj.power <= 0) return false;
  
  switch (enemyObj.type) {
    // STAGE 1: Crawler (Legacy System) - Tutorial stage
    // Mechanic: Simple touch attack with power
    case "crawler":
      return true; // Just need to touch while powered
    
    // STAGE 2: Phantom (Deleted Archive) - Dash attack required
    // Mechanic: Must be dashing to defeat phantoms
    case "phantom":
      return isPlayerDashing();
    
    // STAGE 3: Turret (Firewall Array) - Vertical attack required
    // Mechanic: Must jump on top of turrets to disable them
    case "turret":
      return isPlayerOnTop(playerObj, enemyObj);
    
    // STAGE 4: Drone (Security Patrol) - Aerial attack required
    // Mechanic: Must hit drones while airborne/jumping
    case "drone":
      return isPlayerAirborne();
    
    // STAGE 5: Trash (Waste Management) - Directional dash attack
    // Mechanic: Must dash into enemy from behind to defeat
    case "trash":
      return isPlayerDashing() && isPlayerFromBehind(playerObj, enemyObj);
    
    // Default: Allow defeat if none of the above (safety fallback)
    default:
      return true;
  }
}

function completeStage() {
  if (stageComplete || gameOver || won) return;
  stageComplete = true;
  running = false;
  statusText.textContent = currentStageIndex === STAGES.length - 1 ? "NEXUS OPEN" : "STAGE CLEAR";
  spawnBurst(player.x + player.w / 2, player.y + player.h / 2, currentStage.accent, 42);

  if (currentStageIndex === STAGES.length - 1) {
    showDialog(currentStage.clear, winMission);
    return;
  }

  showDialog(currentStage.clear, () => {
    loadStage(currentStageIndex + 1, true);
  });
}

function failMission(text) {
  if (gameOver || won) return;
  gameOver = true;
  running = true;
  player.hurtTime = 1;
  player.deadTime = 0;
  shake = 0.45;
  statusText.textContent = text;
  showEndMessage("Stage Failed", "The Fixer touched a defender without power. Press R or restart this stage.");
}

function winMission() {
  won = true;
  statusText.textContent = "OVERRIDE 100%";
  spawnBurst(player.x + player.w / 2, player.y + player.h / 2, "#76ff5d", 60);
  showEndMessage("System Override", "Five sectors are compromised. The Core belongs to The Fixer.");
}

function showDialog(lines, onDone) {
  dialogLines = lines;
  dialogIndex = 0;
  dialogCallback = onDone;
  dialogActive = true;
  running = false;
  statusText.textContent = "DIALOG";
  dialogBox.classList.remove("hidden");
  dialogBox.hidden = false;
  displayDialogLine();
}

function displayDialogLine() {
  const line = dialogLines[dialogIndex];
  if (!line) {
    continueDialog();
    return;
  }
  dialogSpeaker.textContent = line.speaker;
  dialogText.textContent = line.text;
  dialogButton.textContent = dialogIndex === dialogLines.length - 1 ? "Continue" : "Next";
}

function continueDialog() {
  if (!dialogActive) return;
  dialogIndex += 1;
  if (dialogIndex < dialogLines.length) {
    displayDialogLine();
    return;
  }

  dialogActive = false;
  dialogBox.classList.add("hidden");
  dialogBox.hidden = true;
  const callback = dialogCallback;
  dialogCallback = null;
  dialogLines = [];
  dialogIndex = 0;
  if (callback) callback();
}

function showEndMessage(title, body) {
  const h2 = message.querySelector("h2");
  const p = message.querySelector("p");
  h2.textContent = title;
  p.textContent = body;
  startButton.textContent = won ? "Restart Mission" : "Restart Stage";
  startButton.disabled = false;
  message.classList.remove("hidden");
  message.hidden = false;
}

function updateHud() {
  const total = enemies.filter((e) => e.required).length;
  const defeated = enemies.filter((e) => e.required && e.defeated).length;
  targetText.textContent = `${defeated}/${total}`;
  stageText.textContent = `${currentStageIndex + 1}/${STAGES.length}`;

  if (dialogActive) {
    statusText.textContent = "DIALOG";
  } else if (stageComplete) {
    statusText.textContent = currentStageIndex === STAGES.length - 1 ? "NEXUS OPEN" : "STAGE CLEAR";
  } else if (!gameOver && !won) {
    statusText.textContent = exitGate.unlocked ? "EXIT OPEN" : "ONLINE";
  }

  if (player && player.power > 0) {
    powerText.textContent = `${player.power.toFixed(1)}s`;
  } else {
    powerText.textContent = "OFFLINE";
  }
}

function publishDebugState() {
  window.__fixerDebug = {
    running,
    gameOver,
    won,
    stage: currentStageIndex + 1,
    dialogActive,
    cameraX: Math.round(cameraX),
    player: player
      ? {
          x: Math.round(player.x),
          y: Math.round(player.y),
          vx: Math.round(player.vx),
          vy: Math.round(player.vy),
          grounded: player.grounded,
          power: Number(player.power.toFixed(2))
        }
      : null,
    powerCoreActive: powerCore ? powerCore.active : false,
    exitUnlocked: exitGate ? exitGate.unlocked : false,
    defeated: enemies.filter((e) => e.defeated).length,
    totalTargets: enemies.filter((e) => e.required).length
  };
}

function render(t) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);

  if (!player || !exitGate || !assetsLoaded) {
    drawLoading();
    return;
  }

  const sx = shake ? (Math.random() - 0.5) * shake * 24 : 0;
  const sy = shake ? (Math.random() - 0.5) * shake * 16 : 0;
  ctx.save();
  ctx.translate(sx, sy);

  drawBackground(t);
  drawWorldDecor(t);
  drawPlatforms();
  drawHazards(t);
  drawExit(t);
  drawPowerCore(t);
  drawEnemies(t);
  drawPlayer(t);
  drawParticles();
  drawOverlay();

  ctx.restore();

  if (!running && !dialogActive && !message.hidden) {
    drawLoading();
  }
}

function drawBackground(t) {
  const bg = currentStage ? assets[currentStage.bg] : assets.bgBuggy;
  const parallax = cameraX * 0.18;
  const w = VIEW_W;
  const h = VIEW_H;
  ctx.drawImage(bg, -parallax % w, 0, w, h);
  ctx.drawImage(bg, (-parallax % w) + w, 0, w, h);

  if (currentStage && currentStage.bg !== "bgPhantom" && cameraX > 520 && cameraX < 1500) {
    ctx.globalAlpha = 0.16;
    ctx.drawImage(assets.bgPhantom, 0, 0, VIEW_W, VIEW_H);
    ctx.globalAlpha = 1;
  }

  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  gradient.addColorStop(0, "rgba(0,0,0,0.15)");
  gradient.addColorStop(0.65, "rgba(0,0,0,0)");
  gradient.addColorStop(1, "rgba(0,0,0,0.35)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.globalAlpha = 0.08 + Math.sin(t * 4) * 0.02;
  ctx.fillStyle = "#76ff5d";
  for (let i = 0; i < 30; i++) {
    const x = ((i * 137 - cameraX * 0.44) % (VIEW_W + 80)) - 40;
    const y = (i * 79 + t * 30) % VIEW_H;
    ctx.fillRect(x, y, 3, 10);
  }
  ctx.globalAlpha = 1;
}

function drawWorldDecor(t) {
  const x = Math.round(40 - cameraX);
  ctx.fillStyle = "rgba(7, 13, 18, 0.72)";
  ctx.strokeStyle = currentStage ? `${currentStage.accent}88` : "rgba(118, 255, 93, 0.35)";
  ctx.lineWidth = 2;
  ctx.fillRect(x, 86, 235, 88);
  ctx.strokeRect(x, 86, 235, 88);
  ctx.fillStyle = currentStage ? currentStage.accent : "#76ff5d";
  ctx.font = "18px monospace";
  ctx.fillText((currentStage?.name || "LEGACY SYSTEM").toUpperCase(), x + 18, 122);
  ctx.fillText((currentStage?.sector || "SECTOR 7F").toUpperCase(), x + 18, 150);

  ctx.fillStyle = "rgba(143, 67, 255, 0.22)";
  ctx.fillRect(Math.round(1880 - cameraX), 72, 210, 74);
  ctx.strokeStyle = "rgba(143, 67, 255, 0.7)";
  ctx.strokeRect(Math.round(1880 - cameraX), 72, 210, 74);
  ctx.fillStyle = "#d5c6ff";
  ctx.fillText(currentStageIndex === STAGES.length - 1 ? "CENTRAL NEXUS" : "IMMUNE RESPONSE", Math.round(1900 - cameraX), 108);
  ctx.fillStyle = t % 1 > 0.5 ? "#76ff5d" : "#ff3b47";
  ctx.fillText("ACTIVE", Math.round(1900 - cameraX), 133);
}

function drawPlatforms() {
  for (const p of platforms) {
    const x = Math.round(p.x - cameraX);
    if (x > VIEW_W || x + p.w < 0) continue;
    ctx.fillStyle = "#121922";
    ctx.fillRect(x, p.y, p.w, p.h);
    ctx.fillStyle = "#253240";
    ctx.fillRect(x, p.y, p.w, 5);
    ctx.strokeStyle = "rgba(118,255,93,0.38)";
    ctx.strokeRect(x + 0.5, p.y + 0.5, p.w - 1, p.h - 1);

    ctx.globalAlpha = 0.25;
    ctx.strokeStyle = "#76ff5d";
    for (let gx = x; gx < x + p.w; gx += 48) {
      ctx.beginPath();
      ctx.moveTo(gx, p.y);
      ctx.lineTo(gx + 16, p.y + p.h);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

function drawHazards(t) {
  for (const h of hazards) {
    const x = Math.round(h.x - cameraX);
    ctx.fillStyle = "rgba(255, 34, 62, 0.75)";
    ctx.fillRect(x, h.y, h.w, h.h);
    ctx.shadowColor = "#ff233e";
    ctx.shadowBlur = 12;
    ctx.fillRect(x, h.y + Math.sin(t * 12) * 2, h.w, 3);
    ctx.shadowBlur = 0;
  }
}

function drawExit(t) {
  const x = Math.round(exitGate.x - cameraX);
  ctx.fillStyle = exitGate.unlocked ? "rgba(28, 255, 88, 0.2)" : "rgba(255, 40, 70, 0.18)";
  ctx.strokeStyle = exitGate.unlocked ? "#76ff5d" : "#ff344d";
  ctx.lineWidth = 3;
  ctx.fillRect(x, exitGate.y, exitGate.w, exitGate.h);
  ctx.strokeRect(x, exitGate.y, exitGate.w, exitGate.h);
  ctx.fillStyle = exitGate.unlocked ? "#76ff5d" : "#ff344d";
  ctx.font = "12px monospace";
  ctx.fillText(exitGate.unlocked ? "EXIT" : "GATE", x + 16, exitGate.y + 38);
  ctx.fillText(exitGate.unlocked ? "OPEN" : "LOCKED", x + 9, exitGate.y + 58);
  ctx.globalAlpha = exitGate.unlocked ? 0.35 + Math.sin(t * 8) * 0.15 : 0.08;
  ctx.fillRect(x + 12, exitGate.y + 58, exitGate.w - 24, 36);
  ctx.globalAlpha = 1;
}

function drawPowerCore(t) {
  if (!powerCore.active) return;
  const bob = Math.sin(t * 4) * 8;
  const x = powerCore.x - cameraX;
  const y = powerCore.y + bob;

  ctx.save();
  ctx.translate(x + 19, y + 19);
  const color = currentStage?.accent || "#76ff5d";
  ctx.shadowColor = color;
  ctx.shadowBlur = 20;
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  ctx.fillRect(-7, -18, 14, 36);
  ctx.fillRect(-18, -7, 36, 14);
  ctx.strokeStyle = "#efeaff";
  ctx.lineWidth = 3;
  ctx.strokeRect(-18, -18, 36, 36);
  ctx.restore();
}

function drawEnemies(t) {
  for (const e of enemies) {
    if (e.defeated) {
      drawEnemySprite(e, t, true);
      continue;
    }
    if (e.type === "turret") drawTurretBeam(e, t);
    drawEnemySprite(e, t, false);
  }
}

function drawTurretBeam(e, t) {
  if (player.power > 0) return;
  const x = e.x - cameraX - 290;
  const y = e.y + 27;
  ctx.globalAlpha = 0.65 + Math.sin(t * 20) * 0.15;
  ctx.fillStyle = "#ff233e";
  ctx.shadowColor = "#ff233e";
  ctx.shadowBlur = 18;
  ctx.fillRect(x, y, 640, 5);
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;
}

function drawEnemySprite(e, t, defeated) {
  const set = frames.enemies[e.type];
  const imageSet = frameImages.enemies[e.type];
  const imageList = defeated ? imageSet.death : player.power > 0 ? imageSet.hurt : imageSet.normal;
  const frameList = defeated ? set.death : player.power > 0 ? set.hurt : set.normal;
  const image = imageList[Math.floor(t * 8) % imageList.length];
  const f = frameList[Math.floor(t * 8) % frameList.length];
  const x = Math.round(e.x - cameraX - (e.w * 0.35));
  const y = Math.round(e.y - (e.h * 0.35));
  const dw = e.w * 1.7;
  const dh = e.h * 1.7;

  ctx.save();
  if (e.dir < 0) {
    ctx.translate(x + dw, y);
    ctx.scale(-1, 1);
    drawSpriteImage(image, processedSprites, f, 0, 0, dw, dh);
  } else {
    drawSpriteImage(image, processedSprites, f, x, y, dw, dh);
  }
  ctx.restore();

  if (!defeated && player.power > 0) {
    ctx.globalAlpha = 0.22 + Math.sin(t * 12) * 0.08;
    ctx.strokeStyle = "#76ff5d";
    ctx.lineWidth = 3;
    ctx.strokeRect(e.x - cameraX - 4, e.y - 4, e.w + 8, e.h + 8);
    ctx.globalAlpha = 1;
  }
}

function drawPlayer(t) {
  const moving = Math.abs(player.vx) > 40;
  let anim = "idle";
  if (gameOver) anim = "death";
  else if (player.hurtTime > 0) anim = "hurt";
  else if (player.dashTime > 0) anim = "dash";
  else if (!player.grounded) anim = "jump";
  else if (moving) anim = "run";

  const list = frames.player[anim];
  const imageList = frameImages.player[anim];
  const speed = anim === "dash" ? 18 : anim === "run" ? 9 : anim === "death" ? 5 : 6;
  const idx = gameOver ? Math.min(list.length - 1, Math.floor(player.deadTime * speed)) : Math.floor(t * speed) % list.length;
  const f = list[idx];
  const image = imageList[idx % imageList.length];
  // FIX: Sprite scaling - increased from 64-80px to 110-130px
  // Source sprites are 220x220px; rendering at ~50% scale for better proportions
  // Collision hitbox (player.w=42, player.h=68) remains unchanged
  const dw = anim === "dash" ? 130 : 110;
  const dh = anim === "dash" ? 100 : 122;
  const x = Math.round(player.x - cameraX - (dw - player.w) / 2);
  const y = Math.round(player.y - (dh - player.h) + 4);

  if (player.power > 0) {
    ctx.save();
    ctx.globalAlpha = 0.35 + Math.sin(t * 15) * 0.1;
    ctx.shadowColor = "#76ff5d";
    ctx.shadowBlur = 24;
    ctx.strokeStyle = "#76ff5d";
    ctx.lineWidth = 4;
    ctx.strokeRect(player.x - cameraX - 7, player.y - 7, player.w + 14, player.h + 14);
    ctx.restore();
  }

  ctx.save();
  // Per-animation flip logic: different sprite orientations need different flip rules
  // Run/Idle/Hurt/Death: sprites pre-oriented left → flip when facing right (player.facing > 0)
  // Dash/Jump: sprites pre-oriented right → flip when facing left (player.facing < 0)
  const shouldFlip = (anim === "dash" || anim === "jump") 
    ? player.facing < 0  // Dash/Jump use reverse logic
    : player.facing > 0; // Run/Idle/Hurt/Death use normal logic
  
  if (shouldFlip) {
    ctx.translate(x + dw, y);
    ctx.scale(-1, 1);
    drawSpriteImage(image, processedFixer, f, 0, 0, dw, dh);
  } else {
    drawSpriteImage(image, processedFixer, f, x, y, dw, dh);
  }
  ctx.restore();
}

function drawSpriteImage(image, fallbackSheet, fallbackFrame, x, y, w, h) {
  if (image && image.complete && image.naturalWidth) {
    ctx.drawImage(image, 0, 0, image.naturalWidth, image.naturalHeight, x, y, w, h);
    return;
  }
  drawFrame(fallbackSheet, fallbackFrame, x, y, w, h);
}

function drawFrame(source, f, x, y, w, h) {
  if (!source) {
    ctx.fillStyle = "#f1f6ff";
    ctx.fillRect(x, y, w, h);
    return;
  }
  ctx.drawImage(source, f.x, f.y, f.w, f.h, x, y, w, h);
}

function drawParticles() {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(p.x - cameraX), Math.round(p.y), p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

function drawOverlay() {
  if (!player || player.power <= 0) return;
  const width = 260;
  const x = VIEW_W / 2 - width / 2;
  const y = 18;
  ctx.fillStyle = "rgba(4, 9, 12, 0.7)";
  ctx.fillRect(x, y, width, 14);
  ctx.fillStyle = "#76ff5d";
  ctx.fillRect(x, y, width * (player.power / POWER_TIME), 14);
  ctx.strokeStyle = "rgba(255,255,255,0.4)";
  ctx.strokeRect(x + 0.5, y + 0.5, width - 1, 13);
}

function drawLoading(text = "Loading assets...") {
  ctx.fillStyle = "#05080d";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "#76ff5d";
  ctx.font = "24px monospace";
  ctx.fillText(text, 360, 270);
}

function spawnBurst(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 50 + Math.random() * 230;
    particles.push({
      x,
      y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s - 60,
      size: 2 + Math.random() * 5,
      color,
      life: 0.35 + Math.random() * 0.45,
      maxLife: 0.8
    });
  }
}

function spawnTrail(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x: x + (Math.random() - 0.5) * 34,
      y: y + (Math.random() - 0.5) * 42,
      vx: -player.facing * (40 + Math.random() * 120),
      vy: (Math.random() - 0.5) * 70,
      size: 2 + Math.random() * 4,
      color,
      life: 0.18 + Math.random() * 0.16,
      maxLife: 0.34
    });
  }
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function approach(value, target, amount) {
  if (value < target) return Math.min(value + amount, target);
  if (value > target) return Math.max(value - amount, target);
  return target;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

Promise.all(allImages().map((img) => new Promise((resolve) => {
  if (img.complete) resolve();
  img.addEventListener("load", resolve, { once: true });
  img.addEventListener("error", resolve, { once: true });
}))).then(() => {
  assetsLoaded = allReady();
  if (!assetsLoaded) {
    statusText.textContent = "ASSET ERROR";
    startButton.textContent = "Missing Assets";
    startButton.disabled = true;
    message.querySelector("p").textContent = "One or more image assets could not load. Check the assets folder.";
    return;
  }
  prepareSprites();
  setupStage(0);
  statusText.textContent = "READY";
  startButton.textContent = "Start Mission";
  startButton.disabled = false;
  message.querySelector("p").textContent = "Clear five sectors. Collect each power core, defeat the defenders while powered, and reach the exit gate.";
  if (pendingStart) {
    startGame();
  }
});

function prepareSprites() {
  try {
    processedFixer = makeTransparent(assets.fixer);
    processedSprites = makeTransparent(assets.sprites);

    // Process all player individual frame images to make their background transparent
    for (const key of Object.keys(frameImages.player)) {
      frameImages.player[key] = frameImages.player[key].map((img) => {
        try {
          return makeTransparent(img);
        } catch (e) {
          return img;
        }
      });
    }

    // Process all enemy individual frame images as well
    for (const key of Object.keys(frameImages.enemies)) {
      for (const anim of Object.keys(frameImages.enemies[key])) {
        frameImages.enemies[key][anim] = frameImages.enemies[key][anim].map((img) => {
          try {
            return makeTransparent(img);
          } catch (e) {
            return img;
          }
        });
      }
    }
  } catch (error) {
    console.warn("Sprite transparency processing skipped:", error);
    processedFixer = assets.fixer;
    processedSprites = assets.sprites;
  }
}

requestAnimationFrame(loop);
