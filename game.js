import { GRAVITY, JUMP_FORCE, SPEED } from './constants.js';
import { images, playerSkins } from './assets.js';
import { initControls } from './controls.js';
import { levels } from './levels.js';
import { gameState, player, keys } from './state.js';
import { playFailureSound, playJumpSound, playLevelCompleteSound, toggleSoundMuted } from './sound.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const CAMPAIGN_CANVAS_WIDTH = canvas.width;
const CAMPAIGN_CANVAS_HEIGHT = canvas.height;
const TAG_CANVAS_WIDTH = 1200;
const TAG_CANVAS_HEIGHT = 900;
const TAG_SCALE_X = TAG_CANVAS_WIDTH / CAMPAIGN_CANVAS_WIDTH;
const TAG_SCALE_Y = TAG_CANVAS_HEIGHT / CAMPAIGN_CANVAS_HEIGHT;
const TAG_PLAYER_SIZE = 56;
const TAG_SPEED = SPEED * TAG_SCALE_X;
const TAG_GRAVITY = GRAVITY * TAG_SCALE_Y;
const TAG_JUMP_FORCE = JUMP_FORCE * TAG_SCALE_Y;
const TAG_BOUNCE_FORCE = -15 * TAG_SCALE_Y;
const TAG_POWER_DURATION = 7000;
const TAG_POWER_RESPAWN = 9000;
const ADMIN_PIN = 'SKIP11';
let brickPattern = null;
let gameFinished = false;
let doorTransition = null;
let gameStarted = false;
let selectedSkinIndex = 0;
let adminAuthenticated = false;
let gameMode = 'levels';
let tagMode = null;
let weaponShots = [];
let nextWeaponShotAt = 0;
let bossDeathEffect = null;
const DOOR_OPEN_DURATION = 700;
const WEAPON_COOLDOWN = 550;
const TAG_PLAYER_COLORS = ['#e34b43', '#3989e6', '#f2d13d', '#47b86a'];
const TAG_PLAYER_CONTROLS = [
    { left: 'KeyA', right: 'KeyD', jump: 'KeyW' },
    { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp' },
    { left: 'KeyJ', right: 'KeyL', jump: 'KeyI' },
    { left: 'KeyF', right: 'KeyH', jump: 'KeyT' }
];
const TAG_MAPS = {
    yard: {
        name: 'החצר',
        theme: {
            skyTop: '#8ccdb5', skyBottom: '#dce8a4', far: '#76ae7d', near: '#5b936b',
            ground: '#405b49', platform: '#477459', platformTop: '#a5d183', outline: '#243c33', backdrop: 'hills'
        },
        platforms: [
            { x: 0, y: 350, w: 800, h: 100 },
            { x: 40, y: 245, w: 90, h: 16 },
            { x: 155, y: 292, w: 130, h: 16 },
            { x: 225, y: 215, w: 85, h: 16 },
            { x: 335, y: 250, w: 130, h: 16 },
            { x: 455, y: 205, w: 90, h: 16 },
            { x: 515, y: 292, w: 130, h: 16 },
            { x: 665, y: 245, w: 90, h: 16 },
            { x: 80, y: 175, w: 95, h: 16 },
            { x: 300, y: 165, w: 95, h: 16 },
            { x: 520, y: 170, w: 100, h: 16 },
            { x: 655, y: 125, w: 95, h: 16 },
            { x: 185, y: 120, w: 80, h: 16 },
            { x: 405, y: 115, w: 80, h: 16 }
        ],
        spawns: [{ x: 95, y: 322 }, { x: 675, y: 322 }, { x: 360, y: 222 }, { x: 580, y: 264 }],
        bouncePads: [{ x: 18, y: 334, w: 56, h: 16 }, { x: 726, y: 334, w: 56, h: 16 }],
        powerups: [
            { x: 210, y: 270, type: 'speed' },
            { x: 400, y: 225, type: 'jump' },
            { x: 600, y: 270, type: 'shield' }
        ]
    },
    rooftops: {
        name: 'הגגות',
        theme: {
            skyTop: '#537fbb', skyBottom: '#badde1', far: '#3e5a80', near: '#34445f',
            ground: '#303b4f', platform: '#405573', platformTop: '#91b5d4', outline: '#202e43', backdrop: 'city'
        },
        platforms: [
            { x: 0, y: 350, w: 800, h: 100 },
            { x: 20, y: 230, w: 70, h: 16 },
            { x: 75, y: 300, w: 145, h: 16 },
            { x: 285, y: 250, w: 145, h: 16 },
            { x: 235, y: 210, w: 75, h: 16 },
            { x: 440, y: 215, w: 70, h: 16 },
            { x: 500, y: 300, w: 145, h: 16 },
            { x: 655, y: 235, w: 100, h: 16 },
            { x: 700, y: 185, w: 75, h: 16 },
            { x: 30, y: 165, w: 90, h: 16 },
            { x: 165, y: 205, w: 85, h: 16 },
            { x: 365, y: 155, w: 95, h: 16 },
            { x: 550, y: 190, w: 90, h: 16 },
            { x: 710, y: 130, w: 75, h: 16 }
        ],
        spawns: [{ x: 90, y: 322 }, { x: 650, y: 207 }, { x: 320, y: 222 }, { x: 545, y: 272 }],
        bouncePads: [{ x: 18, y: 334, w: 56, h: 16 }, { x: 726, y: 334, w: 56, h: 16 }],
        powerups: [
            { x: 140, y: 275, type: 'shield' },
            { x: 390, y: 230, type: 'speed' },
            { x: 590, y: 280, type: 'jump' }
        ]
    },
    ruins: {
        name: 'החורבות',
        theme: {
            skyTop: '#bb786e', skyBottom: '#eed092', far: '#88646a', near: '#695157',
            ground: '#473a3d', platform: '#65504a', platformTop: '#d5a06a', outline: '#382e32', backdrop: 'ruins'
        },
        platforms: [
            { x: 0, y: 350, w: 800, h: 100 },
            { x: 20, y: 240, w: 75, h: 16 },
            { x: 115, y: 275, w: 115, h: 16 },
            { x: 205, y: 215, w: 70, h: 16 },
            { x: 285, y: 310, w: 100, h: 16 },
            { x: 355, y: 200, w: 70, h: 16 },
            { x: 435, y: 255, w: 115, h: 16 },
            { x: 550, y: 230, w: 70, h: 16 },
            { x: 615, y: 295, w: 105, h: 16 },
            { x: 730, y: 240, w: 55, h: 16 },
            { x: 35, y: 160, w: 90, h: 16 },
            { x: 250, y: 170, w: 85, h: 16 },
            { x: 465, y: 145, w: 90, h: 16 },
            { x: 660, y: 175, w: 90, h: 16 },
            { x: 365, y: 95, w: 90, h: 16 }
        ],
        spawns: [{ x: 90, y: 322 }, { x: 670, y: 322 }, { x: 315, y: 282 }, { x: 465, y: 227 }],
        bouncePads: [{ x: 18, y: 334, w: 56, h: 16 }, { x: 726, y: 334, w: 56, h: 16 }],
        powerups: [
            { x: 170, y: 250, type: 'jump' },
            { x: 390, y: 175, type: 'shield' },
            { x: 625, y: 270, type: 'speed' }
        ]
    }
};

function scaleTagMap(map) {
    return {
        name: map.name,
        theme: map.theme,
        platforms: map.platforms.map((platform, index) => ({
            x: platform.x * TAG_SCALE_X,
            y: platform.y * TAG_SCALE_Y,
            w: platform.w * TAG_SCALE_X,
            h: platform.h * (index === 0 ? TAG_SCALE_Y : TAG_SCALE_X)
        })),
        spawns: map.spawns.map(spawn => ({ x: spawn.x * TAG_SCALE_X, y: spawn.y * TAG_SCALE_Y })),
        bouncePads: map.bouncePads.map(pad => ({
            x: pad.x * TAG_SCALE_X,
            y: pad.y * TAG_SCALE_Y,
            w: pad.w * TAG_SCALE_X,
            h: pad.h * TAG_SCALE_Y
        })),
        powerups: map.powerups.map(powerup => ({
            x: powerup.x * TAG_SCALE_X,
            y: powerup.y * TAG_SCALE_Y,
            r: 22 * TAG_SCALE_X,
            type: powerup.type,
            available: true,
            respawnAt: 0,
            randomized: false
        }))
    };
}

function randomizePowerupLocations(map, selectedPowerup = null) {
    const minX = TAG_PLAYER_SIZE;
    const maxX = TAG_CANVAS_WIDTH - TAG_PLAYER_SIZE;
    const powerupsToMove = selectedPowerup ? [selectedPowerup] : map.powerups;
    const floorY = map.platforms[0].y;

    powerupsToMove.forEach(powerup => {
        let candidate = null;
        const reachablePlatforms = map.platforms.filter(platform =>
            platform.w >= powerup.r * 2 + TAG_PLAYER_SIZE &&
            platform.y >= floorY - TAG_PLAYER_SIZE * 7
        );

        for (let attempt = 0; attempt < 80; attempt++) {
            if (reachablePlatforms.length === 0) break;

            const platform = reachablePlatforms[Math.floor(Math.random() * reachablePlatforms.length)];
            const left = Math.max(platform.x + powerup.r, minX);
            const right = Math.min(platform.x + platform.w - powerup.r, maxX);
            if (right <= left) continue;

            const x = left + Math.random() * (right - left);
            const y = platform.y - powerup.r;
            const overlapsOtherPowerup = map.powerups.some(other =>
                other !== powerup && other.randomized &&
                Math.hypot(other.x - x, other.y - y) < (other.r + powerup.r) * 1.5
            );

            if (!overlapsOtherPowerup) {
                candidate = { x, y, platform };
                break;
            }
        }

        if (candidate) {
            powerup.x = candidate.x;
            powerup.y = candidate.y;
            powerup.randomized = true;
        }
    });
}

function resizeCanvas(width, height) {
    if (canvas.width === width && canvas.height === height) return;

    canvas.width = width;
    canvas.height = height;
    brickPattern = images.brick.complete ? ctx.createPattern(images.brick, 'repeat') : null;
}

function restoreCampaignCanvas() {
    resizeCanvas(CAMPAIGN_CANVAS_WIDTH, CAMPAIGN_CANVAS_HEIGHT);
    player.w = 28;
    player.h = 28;
}

images.brick.onload = () => {
    brickPattern = ctx.createPattern(images.brick, 'repeat');
};

function loadLevel(index) {
    if (index >= levels.length) {
        gameFinished = true;
        document.getElementById('finalDeaths').textContent = gameState.deaths;
        document.getElementById('endScreen').hidden = false;
        document.getElementById('playAgain').focus();
        return;
    }

    bossDeathEffect = null;
    gameState.activeLevel = JSON.parse(JSON.stringify(levels[index]));
    player.x = gameState.activeLevel.spawn.x;
    player.y = gameState.activeLevel.spawn.y;
    player.vx = 0;
    player.vy = 0;
    player.facing = 'right';
    updateUI();
}

function resetLevel() {
    if (!gameStarted || gameFinished || gameMode === 'tag') return;

    gameState.deaths++;
    playFailureSound();
    loadLevel(gameState.currentLevel);
}

function updateUI() {
    if (gameMode === 'tag') {
        document.getElementById('levelDisplay').textContent = `תופסת: ${tagMode.map.name}`;
        document.getElementById('deathDisplay').textContent = `התופס: שחקן ${tagMode.itIndex + 1}`;
        document.getElementById('modeDisplay').hidden = false;
        return;
    }

    document.getElementById('modeDisplay').hidden = true;
    document.getElementById('controlsText').textContent = 'שליטה: A (שמאלה) | D (ימינה) | W (קפיצה) | J (נשק) | R (איפוס) | 1 (כפתורי מסך)';
    document.getElementById('levelDisplay').innerText = `שלב: ${gameState.currentLevel + 1} / ${levels.length}`;
    document.getElementById('deathDisplay').innerText = `פסילות: ${gameState.deaths}`;
}

function checkCollision(first, second) {
    return first.x < second.x + second.w &&
           first.x + first.w > second.x &&
           first.y < second.y + second.h &&
           first.y + first.h > second.y;
}

function startBossDeathEffect(boss, timestamp) {
    if (bossDeathEffect) return;

    const centerX = boss.x + boss.w / 2;
    const centerY = boss.y + boss.h / 2;
    const colors = ['#fff1a8', '#ffb84a', '#ff6948', '#d94a55', '#7d3238'];
    const particles = [];

    for (let index = 0; index < 64; index++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 140 + Math.random() * 280;
        particles.push({
            x: centerX,
            y: centerY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 110,
            size: 5 + Math.random() * 10,
            life: 800 + Math.random() * 900,
            maxLife: 1700,
            color: colors[index % colors.length],
            gravity: 180 + Math.random() * 180
        });
    }

    bossDeathEffect = {
        startedAt: timestamp,
        duration: 1800,
        centerX,
        centerY,
        particles
    };
}

function damageBoss(boss, timestamp) {
    if (boss.health <= 0) return;

    boss.health = Math.max(0, boss.health - 1);
    boss.phase = 'stunned';
    boss.timer = 900;
    boss.wave = null;

    if (boss.health === 0) {
        boss.phase = 'dead';
        startBossDeathEffect(boss, timestamp);
    }
}

function updateBossDeathEffect(timestamp) {
    if (!bossDeathEffect) return;

    const elapsed = Math.min(timestamp - (bossDeathEffect.lastUpdate ?? timestamp), 50);
    bossDeathEffect.lastUpdate = timestamp;
    const seconds = elapsed / 1000;

    bossDeathEffect.particles.forEach(particle => {
        particle.life -= elapsed;
        particle.vy += particle.gravity * seconds;
        particle.x += particle.vx * seconds;
        particle.y += particle.vy * seconds;
    });

    if (timestamp - bossDeathEffect.startedAt >= bossDeathEffect.duration) {
        bossDeathEffect = null;
    }
}

function updateBoss(boss, timestamp) {
    if (boss.health <= 0) return false;

    const elapsed = Math.min(timestamp - (boss.lastUpdate ?? timestamp), 50);
    boss.lastUpdate = timestamp;

    if (boss.phase === 'idle') {
        boss.timer -= elapsed;
        if (boss.timer <= 0) {
            boss.phase = 'windup';
            boss.timer = 600;
        }
    } else if (boss.phase === 'windup') {
        boss.timer -= elapsed;
        if (boss.timer <= 0) {
            boss.phase = 'wave';
            boss.wave = { x: boss.x - 4, y: 322, w: 42, h: 28 };
        }
    } else if (boss.phase === 'wave') {
        boss.wave.x -= 390 * elapsed / 1000;
        if (checkCollision(player, boss.wave)) return true;
        if (boss.wave.x + boss.wave.w < 0) {
            boss.wave = null;
            boss.phase = 'recover';
            boss.timer = 1200;
        }
    } else if (boss.phase === 'recover') {
        boss.timer -= elapsed;
        if (boss.timer <= 0) {
            boss.phase = 'idle';
            boss.timer = 800;
        }
    } else if (boss.phase === 'stunned') {
        boss.timer -= elapsed;
        if (boss.timer <= 0 && boss.health > 0) {
            boss.phase = 'idle';
            boss.timer = 800;
        }
    }

    if (boss.health <= 0 || !checkCollision(player, boss)) return false;

    const landingOnTop = player.vy > 0 && player.y + player.h <= boss.y + 22;
    if (boss.phase === 'recover' && landingOnTop) {
        damageBoss(boss, timestamp);
        player.y = boss.y - player.h;
        player.vy = -8.5;
        player.grounded = false;
        return false;
    }

    if (boss.phase === 'stunned' && landingOnTop) {
        player.y = boss.y - player.h;
        player.vy = -7;
        player.grounded = false;
        return false;
    }

    return true;
}

function updateWeapon(activeLevel, timestamp) {
    if (!activeLevel.boss) {
        weaponShots = [];
        return;
    }

    if (keys['KeyJ'] && timestamp >= nextWeaponShotAt) {
        const shotX = player.facing === 'right' ? player.x + player.w : player.x - 16;
        weaponShots.push({
            x: shotX,
            y: player.y + player.h / 2 - 7,
            w: 16,
            h: 14,
            vx: player.facing === 'right' ? 520 : -520
        });
        nextWeaponShotAt = timestamp + WEAPON_COOLDOWN;
    }

    for (let index = weaponShots.length - 1; index >= 0; index--) {
        const shot = weaponShots[index];
        shot.x += shot.vx * Math.min(timestamp - (shot.lastUpdate ?? timestamp), 50) / 1000;
        shot.lastUpdate = timestamp;

        if (shot.x > canvas.width || shot.x + shot.w < 0) {
            weaponShots.splice(index, 1);
            continue;
        }

        const boss = activeLevel.boss;
        if (checkCollision(shot, boss)) {
            damageBoss(boss, timestamp);
            weaponShots.splice(index, 1);
        }
    }
}

function update(timestamp) {
    if (!gameStarted || gameFinished) return;

    if (doorTransition) {
        if (timestamp - doorTransition.startedAt >= DOOR_OPEN_DURATION) {
            const nextLevel = doorTransition.nextLevel;
            doorTransition = null;
            gameState.currentLevel = nextLevel;
            loadLevel(gameState.currentLevel);
        }
        return;
    }

    if (gameMode === 'tag') {
        updateTagMode(timestamp);
        return;
    }

    const activeLevel = gameState.activeLevel;
    updateBossDeathEffect(timestamp);
    updateWeapon(activeLevel, timestamp);

    if (keys['KeyA']) {
        player.vx = -SPEED;
        player.facing = 'left';
    } else if (keys['KeyD']) {
        player.vx = SPEED;
        player.facing = 'right';
    } else {
        player.vx = 0;
    }

    if (keys['KeyW'] && player.grounded) {
        player.vy = JUMP_FORCE;
        player.grounded = false;
        playJumpSound();
    }

    player.vy += GRAVITY;
    player.x += player.vx;

    if (player.x < 0) player.x = 0;
    if (player.x + player.w > canvas.width) player.x = canvas.width - player.w;

    activeLevel.platforms.forEach(platform => {
        if (platform.hidden) return;
        if (checkCollision(player, platform)) {
            if (player.vx > 0) player.x = platform.x - player.w;
            if (player.vx < 0) player.x = platform.x + platform.w;
        }
    });

    player.y += player.vy;
    player.grounded = false;

    activeLevel.platforms.forEach(platform => {
        if (platform.hidden) return;

        if (platform.trap === 'fall' && player.x > platform.triggerX) platform.triggered = true;
        if (platform.trap === 'fall' && platform.triggered) platform.y += platform.fallSpeed ?? 8;

        if (platform.trap === 'slideRight' && player.x > platform.triggerX && platform.x < 600) {
            platform.x += 4;
            if (platform.x >= 600) {
                platform.x = 600;
                platform.hidden = true;
                return;
            }
        }

        if (checkCollision(player, platform)) {
            if (player.vy > 0) {
                player.y = platform.y - player.h;
                player.vy = 0;
                player.grounded = true;
            } else if (player.vy < 0) {
                player.y = platform.y + platform.h;
                player.vy = 0;
            }
        }
    });

    activeLevel.spikes.forEach(spike => {
        if (spike.trap === 'popup' && player.x > spike.triggerX) spike.triggered = true;
        if (spike.trap === 'popup' && spike.triggered && spike.y > spike.targetY) {
            spike.y -= 5;
        }

        if (spike.trap === 'drop' && player.x > spike.triggerX) spike.triggered = true;
        if (spike.trap === 'drop' && spike.triggered) {
            spike.y += 6;
        }

        const hitbox = { x: spike.x + 5, y: spike.y + 5, w: spike.w - 10, h: spike.h - 5 };
        if (checkCollision(player, hitbox)) resetLevel();
    });

    if (activeLevel.boss && updateBoss(activeLevel.boss, timestamp)) {
        resetLevel();
        return;
    }

    const door = activeLevel.door;
    if (door.trap === 'moveLeft' && player.x > door.triggerX) door.triggered = true;
    if (door.triggered && door.x > door.targetX) door.x -= 6;

    if (checkCollision(player, door) && (!activeLevel.boss || activeLevel.boss.health <= 0)) {
        const nextLevel = gameState.currentLevel + 1;
        playLevelCompleteSound(nextLevel === levels.length);
        doorTransition = {
            door,
            nextLevel,
            startedAt: timestamp,
            playerStart: { x: player.x, y: player.y }
        };
    }

    if (player.y > canvas.height) resetLevel();
}

function draw(timestamp) {
    const activeLevel = gameState.activeLevel;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(images.bg, 0, 0, canvas.width, canvas.height);

    if (gameMode === 'tag') {
        drawTagMode(timestamp);
        return;
    }

    activeLevel.spikes.forEach(spike => {
        const spikeImage = spike.upsideDown ? images.spikeDown : images.spike;
        ctx.drawImage(spikeImage, spike.x, spike.y, spike.w, spike.h);
    });

    ctx.fillStyle = brickPattern || '#6e471b';
    activeLevel.platforms.forEach(platform => {
        if (platform.hidden) return;

        ctx.save();
        ctx.translate(platform.x, platform.y);
        ctx.fillRect(0, 0, platform.w, platform.h);
        ctx.strokeStyle = '#3b2108';
        ctx.lineWidth = 2;
        ctx.strokeRect(0, 0, platform.w, platform.h);
        ctx.restore();
    });

    if (activeLevel.boss) drawBoss(activeLevel.boss, timestamp);
    drawBossDeathEffect(timestamp);
    weaponShots.forEach(shot => {
        ctx.fillStyle = '#ffbd4a';
        ctx.shadowColor = '#ff6b35';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.ellipse(shot.x + shot.w / 2, shot.y + shot.h / 2, shot.w / 2, shot.h / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    });

    const door = activeLevel.door;
    const opening = doorTransition ? Math.min((timestamp - doorTransition.startedAt) / DOOR_OPEN_DURATION, 1) : 0;
    const easedOpening = opening * opening * (3 - 2 * opening);

    if (doorTransition) {
        const glow = ctx.createLinearGradient(door.x, door.y, door.x + door.w, door.y);
        glow.addColorStop(0, '#a35b22');
        glow.addColorStop(0.5, '#ffe49a');
        glow.addColorStop(1, '#a35b22');
        ctx.fillStyle = glow;
        ctx.fillRect(door.x, door.y, door.w, door.h);
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(door.x, door.y, door.w, door.h);
    ctx.clip();
    ctx.translate(door.x, 0);
    ctx.scale(1 - easedOpening, 1);
    ctx.drawImage(images.door, 0, door.y, door.w, door.h);
    ctx.restore();

    const selectedSkin = playerSkins[selectedSkinIndex];
    const playerImage = player.facing === 'left' ? selectedSkin.left : selectedSkin.right;
    if (doorTransition) {
        const enterProgress = Math.max(0, Math.min((opening - 0.25) / 0.75, 1));
        const start = doorTransition.playerStart;
        const targetX = door.x + (door.w - player.w) / 2;
        const targetY = door.y + door.h - player.h;
        const scale = 1 - enterProgress * 0.85;
        const width = player.w * scale;
        const height = player.h * scale;
        const x = start.x + (targetX - start.x) * enterProgress;
        const y = start.y + (targetY - start.y) * enterProgress;
        ctx.globalAlpha = 1 - enterProgress * 0.35;
        ctx.drawImage(playerImage, x + (player.w - width) / 2, y + (player.h - height) / 2, width, height);
        ctx.globalAlpha = 1;
    } else {
        ctx.drawImage(playerImage, player.x, player.y, player.w, player.h);
    }
}

function drawBossDeathEffect(timestamp) {
    if (!bossDeathEffect) return;

    const progress = Math.min((timestamp - bossDeathEffect.startedAt) / bossDeathEffect.duration, 1);
    const pulse = 1 - progress;

    if (progress < 0.25) {
        ctx.save();
        ctx.globalAlpha = (1 - progress / 0.25) * 0.85;
        ctx.fillStyle = '#fff7bd';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
    }

    ctx.save();
    ctx.globalAlpha = Math.max(0, pulse);
    ctx.fillStyle = '#fff1a8';
    ctx.beginPath();
    ctx.arc(
        bossDeathEffect.centerX,
        bossDeathEffect.centerY,
        18 + progress * 95,
        0,
        Math.PI * 2
    );
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = '#ffe18a';
    ctx.lineWidth = 5 * (1 - progress);
    ctx.globalAlpha = 1 - progress;
    ctx.beginPath();
    ctx.arc(
        bossDeathEffect.centerX,
        bossDeathEffect.centerY,
        24 + progress * 125,
        0,
        Math.PI * 2
    );
    ctx.stroke();
    ctx.restore();

    bossDeathEffect.particles.forEach(particle => {
        if (particle.life <= 0) return;
        const alpha = Math.min(1, particle.life / 300);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = particle.color;
        ctx.shadowColor = particle.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    });
}

function drawBoss(boss, timestamp) {
    if (boss.health <= 0 && !bossDeathEffect) return;

    const pulse = 1 + Math.sin(timestamp / 120) * 0.035;
    const vulnerable = boss.phase === 'recover';
    const deathProgress = boss.health <= 0 && bossDeathEffect
        ? Math.min((timestamp - bossDeathEffect.startedAt) / bossDeathEffect.duration, 1)
        : boss.health <= 0 ? 1 : 0;
    const bodyColor = boss.health <= 0
        ? '#59605e'
        : boss.phase === 'stunned' ? '#d38ce6'
            : vulnerable ? '#84c987' : boss.phase === 'windup' ? '#e5a13b' : '#a83232';

    if (boss.wave) {
        ctx.fillStyle = '#ff784c';
        ctx.beginPath();
        ctx.moveTo(boss.wave.x, boss.wave.y + boss.wave.h);
        ctx.lineTo(boss.wave.x + boss.wave.w * 0.25, boss.wave.y + 5);
        ctx.lineTo(boss.wave.x + boss.wave.w * 0.5, boss.wave.y + boss.wave.h);
        ctx.lineTo(boss.wave.x + boss.wave.w * 0.75, boss.wave.y + 3);
        ctx.lineTo(boss.wave.x + boss.wave.w, boss.wave.y + boss.wave.h);
        ctx.closePath();
        ctx.fill();
    }

    ctx.save();
    ctx.translate(boss.x + boss.w / 2, boss.y + boss.h);
    if (boss.health <= 0) {
        ctx.globalAlpha = Math.max(0, 1 - deathProgress);
        ctx.translate(0, deathProgress * 32);
        ctx.rotate(deathProgress * 1.25);
        ctx.scale(1 - deathProgress * 0.35, 1 - deathProgress * 0.75);
    } else {
        ctx.scale(pulse, pulse);
    }
    ctx.translate(-(boss.x + boss.w / 2), -(boss.y + boss.h));

    ctx.fillStyle = '#551d26';
    ctx.beginPath();
    ctx.moveTo(boss.x + 8, boss.y + 13);
    ctx.lineTo(boss.x + 2, boss.y - 5);
    ctx.lineTo(boss.x + 24, boss.y + 7);
    ctx.lineTo(boss.x + boss.w - 24, boss.y + 7);
    ctx.lineTo(boss.x + boss.w - 2, boss.y - 5);
    ctx.lineTo(boss.x + boss.w - 8, boss.y + 18);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = bodyColor;
    ctx.fillRect(boss.x, boss.y + 8, boss.w, boss.h - 8);
    ctx.fillStyle = '#f6e8cd';
    ctx.fillRect(boss.x + 18, boss.y + 21, 10, 8);
    ctx.fillRect(boss.x + boss.w - 28, boss.y + 21, 10, 8);
    ctx.fillStyle = '#25191a';
    ctx.fillRect(boss.x + 21, boss.y + 23, 4, 5);
    ctx.fillRect(boss.x + boss.w - 25, boss.y + 23, 4, 5);
    ctx.fillStyle = '#35161b';
    ctx.fillRect(boss.x + 27, boss.y + 41, 22, 6);
    ctx.restore();

    if (boss.health > 0) {
        const segmentWidth = 28;
        const segmentGap = 4;
        const barWidth = boss.maxHealth * (segmentWidth + segmentGap) - segmentGap;
        const barX = boss.x + (boss.w - barWidth) / 2;
        const barY = boss.y - 20;
        ctx.fillStyle = '#241719';
        ctx.fillRect(barX - 2, barY - 2, barWidth + 4, 12);
        for (let segment = 0; segment < boss.maxHealth; segment++) {
            ctx.fillStyle = segment < boss.health ? '#e34b43' : '#59383a';
            ctx.fillRect(barX + segment * (segmentWidth + segmentGap), barY, segmentWidth, 8);
        }
    }

    if (boss.phase === 'windup') {
        ctx.fillStyle = '#ffe58a';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', boss.x + boss.w / 2, boss.y - 27);
    }
}

function updateTagMode(timestamp) {
    const elapsed = Math.min(timestamp - (tagMode.lastUpdate ?? timestamp), 50) / 1000;
    tagMode.lastUpdate = timestamp;
    if (tagMode.startedAt === null) tagMode.startedAt = timestamp;

    if (keys['Escape'] && !tagMode.escapeHeld) {
        tagMode.escapeHeld = true;
        if (tagMode.paused) {
            tagMode.startedAt += timestamp - tagMode.pausedAt;
            tagMode.paused = false;
        } else {
            tagMode.paused = true;
            tagMode.pausedAt = timestamp;
        }
    }
    if (!keys['Escape']) tagMode.escapeHeld = false;
    if (tagMode.paused) return;

    const secondsLeft = Math.max(0, tagMode.duration - Math.floor((timestamp - tagMode.startedAt) / 1000));
    document.getElementById('modeDisplay').textContent = `זמן: ${secondsLeft}`;

    if (secondsLeft <= 0) {
        finishTagMode(tagMode.itIndex);
        return;
    }

    tagMode.players.forEach((tagPlayer, index) => {
        updateTagPlayer(tagPlayer, TAG_PLAYER_CONTROLS[index], elapsed, timestamp);
    });

    if (timestamp >= tagMode.safeUntil) {
        const tagger = tagMode.players[tagMode.itIndex];
        const taggedIndex = tagMode.players.findIndex((tagPlayer, index) =>
            index !== tagMode.itIndex && checkCollision(tagger, tagPlayer)
        );

        if (taggedIndex !== -1) {
            tagMode.safeUntil = timestamp + 850;
            const taggedPlayer = tagMode.players[taggedIndex];
            if (taggedPlayer.shieldCharges > 0 && taggedPlayer.shieldUntil > timestamp) {
                taggedPlayer.shieldCharges--;
            } else {
                tagMode.itIndex = taggedIndex;
            }
            updateUI();
        }
    }

    tagMode.map.powerups.forEach(powerup => {
        if (!powerup.available && timestamp >= powerup.respawnAt) {
            powerup.available = true;
            randomizePowerupLocations(tagMode.map, powerup);
        }
    });
}

function updateTagPlayer(tagPlayer, controls, elapsed, timestamp) {
    const speedMultiplier = tagPlayer.speedUntil > timestamp ? 1.65 : 1;
    if (keys[controls.left]) {
        tagPlayer.vx = -TAG_SPEED * speedMultiplier;
        tagPlayer.facing = 'left';
    } else if (keys[controls.right]) {
        tagPlayer.vx = TAG_SPEED * speedMultiplier;
        tagPlayer.facing = 'right';
    } else {
        tagPlayer.vx = 0;
    }

    if (keys[controls.jump] && tagPlayer.grounded) {
        const jumpMultiplier = tagPlayer.jumpUntil > timestamp ? 1.45 : 1;
        tagPlayer.vy = TAG_JUMP_FORCE * jumpMultiplier;
        tagPlayer.grounded = false;
        playJumpSound();
    }

    const previousY = tagPlayer.y;
    tagPlayer.vy += TAG_GRAVITY;
    tagPlayer.x = Math.max(0, Math.min(canvas.width - tagPlayer.w, tagPlayer.x + tagPlayer.vx * elapsed * 60));
    tagPlayer.y += tagPlayer.vy;
    tagPlayer.grounded = false;

    for (const platform of tagMode.map.platforms) {
        const overlapsX = tagPlayer.x + tagPlayer.w > platform.x && tagPlayer.x < platform.x + platform.w;
        const previousBottom = previousY + tagPlayer.h;
        const currentBottom = tagPlayer.y + tagPlayer.h;

        if (overlapsX && tagPlayer.vy >= 0 && previousBottom <= platform.y && currentBottom >= platform.y) {
            tagPlayer.y = platform.y - tagPlayer.h;
            tagPlayer.vy = 0;
            tagPlayer.grounded = true;
        } else if (overlapsX && tagPlayer.vy < 0 && previousY >= platform.y + platform.h && tagPlayer.y <= platform.y + platform.h) {
            tagPlayer.y = platform.y + platform.h;
            tagPlayer.vy = 0;
        }
    }

    if (tagMode.buffs && tagPlayer.grounded) {
        const pad = tagMode.map.bouncePads.find(item =>
            tagPlayer.x + tagPlayer.w > item.x && tagPlayer.x < item.x + item.w &&
            Math.abs(tagPlayer.y + tagPlayer.h - (item.y + item.h)) < 1
        );
        if (pad) {
            tagPlayer.vy = TAG_BOUNCE_FORCE;
            tagPlayer.grounded = false;
        }
    }

    if (tagMode.buffs) {
        for (const powerup of tagMode.map.powerups) {
            if (!powerup.available) continue;

            const powerRadius = powerup.r;
            const pickup = {
                x: powerup.x - powerRadius,
                y: powerup.y - powerRadius,
                w: powerRadius * 2,
                h: powerRadius * 2
            };

            if (!checkCollision(tagPlayer, pickup)) continue;

            powerup.available = false;
            powerup.respawnAt = timestamp + TAG_POWER_RESPAWN;
            if (powerup.type === 'speed') tagPlayer.speedUntil = timestamp + TAG_POWER_DURATION;
            if (powerup.type === 'jump') tagPlayer.jumpUntil = timestamp + TAG_POWER_DURATION;
            if (powerup.type === 'shield') {
                tagPlayer.shieldCharges = 1;
                tagPlayer.shieldUntil = timestamp + TAG_POWER_DURATION;
            }
            tagMode.powerNotice = {
                text: powerup.type === 'speed' ? 'SPEED BOOST!' : powerup.type === 'jump' ? 'SUPER JUMP!' : 'SHIELD READY!',
                color: powerup.type === 'speed' ? '#f5dc57' : powerup.type === 'jump' ? '#55e5eb' : '#f392ed',
                until: timestamp + 1400
            };
        }
    }

}

function drawTagMode(timestamp) {
    const theme = tagMode.map.theme;
    const floorY = tagMode.map.platforms[0].y;
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, theme.skyTop);
    sky.addColorStop(1, theme.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (theme.backdrop === 'hills') {
        ctx.fillStyle = theme.far;
        ctx.beginPath();
        ctx.moveTo(0, floorY);
        ctx.lineTo(canvas.width * 0.12, floorY - canvas.height * 0.2);
        ctx.lineTo(canvas.width * 0.25, floorY - canvas.height * 0.06);
        ctx.lineTo(canvas.width * 0.43, floorY - canvas.height * 0.26);
        ctx.lineTo(canvas.width * 0.62, floorY - canvas.height * 0.08);
        ctx.lineTo(canvas.width * 0.8, floorY - canvas.height * 0.22);
        ctx.lineTo(canvas.width, floorY - canvas.height * 0.05);
        ctx.lineTo(canvas.width, floorY);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = theme.near;
        ctx.beginPath();
        ctx.moveTo(0, floorY);
        ctx.lineTo(canvas.width * 0.2, floorY - canvas.height * 0.1);
        ctx.lineTo(canvas.width * 0.38, floorY - canvas.height * 0.18);
        ctx.lineTo(canvas.width * 0.57, floorY - canvas.height * 0.04);
        ctx.lineTo(canvas.width * 0.78, floorY - canvas.height * 0.13);
        ctx.lineTo(canvas.width, floorY - canvas.height * 0.08);
        ctx.lineTo(canvas.width, floorY);
        ctx.closePath();
        ctx.fill();
    } else if (theme.backdrop === 'city') {
        const buildingWidth = canvas.width / 9;
        for (let buildingIndex = 0; buildingIndex < 9; buildingIndex++) {
            const heightFactor = 0.18 + ((buildingIndex * 7) % 4) * 0.035;
            const buildingX = buildingIndex * buildingWidth;
            const buildingHeight = canvas.height * heightFactor;
            ctx.fillStyle = buildingIndex % 2 === 0 ? theme.far : theme.near;
            ctx.fillRect(buildingX, floorY - buildingHeight, buildingWidth - 3, buildingHeight);

            ctx.fillStyle = theme.platformTop;
            for (let row = floorY - buildingHeight + 18; row < floorY - 12; row += 26) {
                ctx.fillRect(buildingX + 10, row, 8, 11);
                ctx.fillRect(buildingX + 27, row, 8, 11);
            }
        }
    } else {
        ctx.fillStyle = theme.far;
        ctx.fillRect(0, floorY - canvas.height * 0.2, canvas.width, canvas.height * 0.2);
        for (let pillarIndex = 0; pillarIndex < 6; pillarIndex++) {
            const pillarX = canvas.width * (0.06 + pillarIndex * 0.17);
            const pillarHeight = canvas.height * (0.12 + (pillarIndex % 3) * 0.045);
            const pillarWidth = canvas.width * 0.055;
            ctx.fillStyle = pillarIndex % 2 === 0 ? theme.near : theme.far;
            ctx.fillRect(pillarX, floorY - pillarHeight, pillarWidth, pillarHeight);
            ctx.fillRect(pillarX - 6, floorY - pillarHeight, pillarWidth + 12, 9);
        }
    }

    tagMode.map.platforms.forEach((platform, index) => {
        ctx.fillStyle = index === 0 ? theme.ground : theme.platform;
        ctx.fillRect(platform.x, platform.y, platform.w, platform.h);
        ctx.fillStyle = theme.platformTop;
        ctx.fillRect(platform.x, platform.y, platform.w, Math.min(5, platform.h));
        ctx.strokeStyle = theme.outline;
        ctx.lineWidth = 2;
        ctx.strokeRect(platform.x, platform.y, platform.w, platform.h);
    });

    if (tagMode.buffs) {
        tagMode.map.bouncePads.forEach(pad => {
            ctx.fillStyle = '#4ccbc2';
            ctx.fillRect(pad.x, pad.y, pad.w, pad.h);
            ctx.fillStyle = '#c9ffed';
            ctx.fillRect(pad.x + 5, pad.y + 2, pad.w - 10, 4);
        });

        tagMode.map.powerups.forEach(powerup => {
            if (!powerup.available) return;

            const color = powerup.type === 'speed' ? '#f5dc57' : powerup.type === 'jump' ? '#55e5eb' : '#f392ed';
            ctx.save();
            ctx.shadowColor = color;
            ctx.shadowBlur = 18;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(powerup.x, powerup.y, powerup.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#18201e';
            ctx.font = `bold ${powerup.r}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(powerup.type === 'speed' ? 'S' : powerup.type === 'jump' ? 'J' : '+', powerup.x, powerup.y + 1);
            ctx.restore();
        });

    }

    tagMode.players.forEach((tagPlayer, index) => {
        drawTagAvatar(tagPlayer, index, timestamp);
    });

    if (tagMode.powerNotice && timestamp < tagMode.powerNotice.until) {
        const bannerWidth = Math.min(canvas.width - 40, 440);
        const bannerX = (canvas.width - bannerWidth) / 2;
        ctx.fillStyle = 'rgba(20, 25, 23, 0.9)';
        ctx.fillRect(bannerX, 24, bannerWidth, 56);
        ctx.strokeStyle = tagMode.powerNotice.color;
        ctx.lineWidth = 3;
        ctx.strokeRect(bannerX, 24, bannerWidth, 56);
        ctx.fillStyle = tagMode.powerNotice.color;
        ctx.font = 'bold 25px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(tagMode.powerNotice.text, canvas.width / 2, 52);
    }

    const itPlayer = tagMode.players[tagMode.itIndex];
    const markerScale = itPlayer.w / 28;
    const markerCenter = itPlayer.x + itPlayer.w / 2;
    ctx.fillStyle = '#fff0a8';
    ctx.beginPath();
    ctx.moveTo(markerCenter, itPlayer.y - 4 * markerScale);
    ctx.lineTo(markerCenter - 7 * markerScale, itPlayer.y - 13 * markerScale);
    ctx.lineTo(markerCenter + 7 * markerScale, itPlayer.y - 13 * markerScale);
    ctx.closePath();
    ctx.fill();

    if (tagMode.paused) {
        ctx.fillStyle = 'rgba(12, 16, 15, 0.72)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#fff3d6';
        ctx.font = 'bold 38px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('המשחק מושהה', canvas.width / 2, canvas.height / 2);
        ctx.font = '18px sans-serif';
        ctx.fillText('לחצו Esc כדי להמשיך', canvas.width / 2, canvas.height / 2 + 38);
    }
}

function drawTagAvatar(tagPlayer, index, timestamp) {
    const scale = tagPlayer.w / 28;
    const color = TAG_PLAYER_COLORS[index];
    const footColor = index === 2 ? '#7c6012' : '#212323';
    ctx.fillStyle = '#171a19';
    ctx.fillRect(tagPlayer.x + 2 * scale, tagPlayer.y + 2 * scale, tagPlayer.w - 4 * scale, tagPlayer.h - 2 * scale);
    ctx.fillStyle = color;
    ctx.fillRect(tagPlayer.x + 3 * scale, tagPlayer.y + 3 * scale, tagPlayer.w - 6 * scale, tagPlayer.h - 5 * scale);
    ctx.fillStyle = '#fff';
    ctx.fillRect(tagPlayer.x + 7 * scale, tagPlayer.y + 7 * scale, 5 * scale, 6 * scale);
    ctx.fillRect(tagPlayer.x + 17 * scale, tagPlayer.y + 7 * scale, 5 * scale, 6 * scale);
    ctx.fillStyle = '#171a19';
    const eyeShift = tagPlayer.facing === 'right' ? 2 * scale : 0;
    ctx.fillRect(tagPlayer.x + 8 * scale + eyeShift, tagPlayer.y + 9 * scale, 2 * scale, 3 * scale);
    ctx.fillRect(tagPlayer.x + 18 * scale + eyeShift, tagPlayer.y + 9 * scale, 2 * scale, 3 * scale);
    ctx.fillStyle = footColor;
    ctx.fillRect(tagPlayer.x + 5 * scale, tagPlayer.y + tagPlayer.h - 3 * scale, 6 * scale, 4 * scale);
    ctx.fillRect(tagPlayer.x + 17 * scale, tagPlayer.y + tagPlayer.h - 3 * scale, 6 * scale, 4 * scale);

    const powerColor = tagPlayer.shieldCharges > 0 && tagPlayer.shieldUntil > timestamp
        ? '#f392ed'
        : tagPlayer.speedUntil > timestamp
            ? '#f5dc57'
            : tagPlayer.jumpUntil > timestamp ? '#55e5eb' : null;

    if (powerColor) {
        ctx.strokeStyle = powerColor;
        ctx.lineWidth = 3 * scale;
        ctx.beginPath();
        ctx.arc(tagPlayer.x + tagPlayer.w / 2, tagPlayer.y + tagPlayer.h / 2, tagPlayer.w * 0.68, 0, Math.PI * 2);
        ctx.stroke();
    }
}

function finishTagMode(loserIndex) {
    gameFinished = true;
    document.getElementById('endKicker').textContent = 'מצב תופסת';
    document.getElementById('endTitle').textContent = `שחקן ${loserIndex + 1} נשאר התופס`;
    document.getElementById('endMessage').textContent = `שחקן ${loserIndex + 1} הפסיד. שאר השחקנים הצליחו לא להיות תופסים כשהזמן נגמר.`;
    document.getElementById('endStatLabel').textContent = 'המפה';
    document.getElementById('finalDeaths').textContent = tagMode.map.name;
    document.getElementById('endScreen').hidden = false;
    document.getElementById('playAgain').focus();
}

function startTagMode() {
    const playerCount = Number(document.getElementById('tagPlayerCount').value);
    const baseMap = TAG_MAPS[document.getElementById('tagMap').value] || TAG_MAPS.yard;
    const duration = Number(document.getElementById('tagDuration').value);

    resizeCanvas(TAG_CANVAS_WIDTH, TAG_CANVAS_HEIGHT);
    const map = scaleTagMap(baseMap);
    randomizePowerupLocations(map);
    gameMode = 'tag';
    document.querySelector('.home-panel').classList.remove('tag-config-open');
    document.getElementById('tagSettings').hidden = true;
    document.getElementById('tagSettingsToggle').textContent = 'מצב תופסת - משחק מקומי';
    document.getElementById('tagSettingsToggle').setAttribute('aria-expanded', 'false');
    document.body.classList.add('tag-mode');
    gameStarted = true;
    gameFinished = false;
    doorTransition = null;
    weaponShots = [];
    nextWeaponShotAt = 0;
    tagMode = {
        map,
        duration: [60, 120, 180].includes(duration) ? duration : 120,
        buffs: document.getElementById('tagBuffs').checked,
        players: [],
        itIndex: Math.floor(Math.random() * playerCount),
        safeUntil: 0,
        startedAt: null,
        lastUpdate: null,
        paused: false,
        pausedAt: 0,
        escapeHeld: false
    };

    tagMode.players = Array.from({ length: playerCount }, (_, index) => {
        const spawn = map.spawns[index];
        const tagPlayer = index === 0 ? player : {};
        Object.assign(tagPlayer, {
            x: spawn.x,
            y: spawn.y,
            w: TAG_PLAYER_SIZE,
            h: TAG_PLAYER_SIZE,
            vx: 0,
            vy: 0,
            grounded: false,
            facing: index === 0 || index === 2 ? 'right' : 'left',
            speedUntil: 0,
            jumpUntil: 0,
            shieldUntil: 0,
            shieldCharges: 0
        });
        return tagPlayer;
    });

    document.getElementById('playerThreeControls').hidden = playerCount < 3;
    document.getElementById('playerFourControls').hidden = playerCount < 4;
    document.getElementById('controlsText').textContent = 'ש1: A/D/W | ש2: חצים | ש3: J/L/I | ש4: F/H/T | אספו S למהירות, J לקפיצה או + למגן | 1: כפתורי מסך | Esc: השהיה';
    Object.keys(keys).forEach(key => delete keys[key]);
    document.getElementById('endScreen').hidden = true;
    document.getElementById('homeScreen').hidden = true;
    updateUI();
}

function gameLoop(timestamp) {
    update(timestamp);
    draw(timestamp);
    requestAnimationFrame(gameLoop);
}

function restartGame() {
    if (gameMode === 'tag') {
        startTagMode();
        return;
    }

    gameMode = 'levels';
    document.body.classList.remove('tag-mode');
    gameFinished = false;
    gameStarted = true;
    doorTransition = null;
    weaponShots = [];
    nextWeaponShotAt = 0;
    gameState.currentLevel = 0;
    gameState.deaths = 0;
    Object.keys(keys).forEach(key => delete keys[key]);
    document.getElementById('endScreen').hidden = true;
    loadLevel(0);
}

function returnToMenu() {
    gameStarted = false;
    gameFinished = false;
    gameMode = 'levels';
    restoreCampaignCanvas();
    document.body.classList.remove('tag-mode');
    tagMode = null;
    doorTransition = null;
    weaponShots = [];
    Object.keys(keys).forEach(key => delete keys[key]);
    document.getElementById('endScreen').hidden = true;
    document.getElementById('homeScreen').hidden = false;
    updateUI();
    document.getElementById('startGame').focus();
}

function updateSkinPreview() {
    const skin = playerSkins[selectedSkinIndex];
    document.getElementById('skinPreview').src = skin.right.src;
    document.getElementById('skinName').textContent = skin.name;
}

function startGame(levelIndex = 0) {
    restoreCampaignCanvas();
    gameMode = 'levels';
    document.body.classList.remove('tag-mode');
    gameStarted = true;
    gameFinished = false;
    gameState.currentLevel = levelIndex;
    gameState.deaths = 0;
    weaponShots = [];
    nextWeaponShotAt = 0;
    document.getElementById('endKicker').textContent = 'כל השלבים הושלמו';
    document.getElementById('endTitle').textContent = 'ניצחת!';
    document.getElementById('endMessage').textContent = 'הדרך הייתה מלאה במלכודות. הצלחת לצאת ממנה.';
    document.getElementById('endStatLabel').textContent = 'פסילות';
    Object.keys(keys).forEach(key => delete keys[key]);
    document.getElementById('homeScreen').hidden = true;
    loadLevel(levelIndex);
}

function toggleAdminPanel() {
    const panel = document.getElementById('adminPanel');
    const isOpen = panel.hidden;
    panel.hidden = !isOpen;
    document.getElementById('openAdmin').setAttribute('aria-expanded', String(isOpen));
    if (isOpen) document.getElementById('adminPin').focus();
}

function unlockAdmin() {
    const pinInput = document.getElementById('adminPin');
    const message = document.getElementById('adminMessage');

    if (pinInput.value.trim().toUpperCase() !== ADMIN_PIN) {
        message.textContent = 'קוד מנהל שגוי';
        pinInput.select();
        return;
    }

    adminAuthenticated = true;
    document.getElementById('adminLoginRow').hidden = true;
    message.textContent = 'גישה אושרה';

    const levelSelect = document.getElementById('adminLevelSelect');
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'בחר שלב';
    placeholder.disabled = true;
    placeholder.selected = true;

    levelSelect.replaceChildren(placeholder, ...levels.map((level, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = index === levels.length - 1 ? `שלב ${index + 1} - בוס סופי` : `שלב ${index + 1}`;
        return option;
    }));
    document.getElementById('adminStageControls').hidden = false;
    levelSelect.focus();
}

function startSelectedStage() {
    if (!adminAuthenticated) return;

    const levelIndex = Number(document.getElementById('adminLevelSelect').value);
    if (Number.isInteger(levelIndex) && levelIndex >= 0 && levelIndex < levels.length) {
        startGame(levelIndex);
    }
}

function toggleSound() {
    const muted = toggleSoundMuted();
    const button = document.getElementById('toggleSound');
    button.textContent = muted ? 'צלילים: מושתקים' : 'צלילים: פועלים';
    button.setAttribute('aria-pressed', String(muted));
}

function switchSkin() {
    selectedSkinIndex = (selectedSkinIndex + 1) % playerSkins.length;
    updateSkinPreview();
}

function toggleTagSettings() {
    const settings = document.getElementById('tagSettings');
    const isOpen = settings.hidden;
    settings.hidden = !isOpen;
    const homePanel = document.querySelector('.home-panel');
    const toggleButton = document.getElementById('tagSettingsToggle');
    homePanel.classList.toggle('tag-config-open', isOpen);
    toggleButton.setAttribute('aria-expanded', String(isOpen));
    toggleButton.textContent = isOpen ? 'חזרה לתפריט' : 'מצב תופסת - משחק מקומי';

    if (isOpen) {
        document.getElementById('adminPanel').hidden = true;
        document.getElementById('openAdmin').setAttribute('aria-expanded', 'false');
        document.getElementById('tagPlayerCount').focus();
    }
}

function updateFullscreenButton() {
    const button = document.getElementById('fullscreenToggle');
    const fullscreenActive = Boolean(document.fullscreenElement);
    const label = fullscreenActive ? 'יציאה ממסך מלא' : 'הפעל מסך מלא';
    button.textContent = fullscreenActive ? 'יציאה' : '⛶ מסך מלא';
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-pressed', String(fullscreenActive));
    button.title = label;
}

async function toggleFullscreen() {
    try {
        if (document.fullscreenElement) {
            await document.exitFullscreen();
        } else if (document.documentElement.requestFullscreen) {
            await document.documentElement.requestFullscreen();
        } else {
            throw new Error('Fullscreen is not supported');
        }
    } catch {
        const button = document.getElementById('fullscreenToggle');
        button.title = 'מסך מלא אינו נתמך בדפדפן זה';
        button.setAttribute('aria-label', 'מסך מלא אינו נתמך בדפדפן זה');
    }
}

export function initGame() {
    initControls(resetLevel, () => gameMode === 'tag');
    document.getElementById('fullscreenToggle').addEventListener('click', toggleFullscreen);
    document.addEventListener('fullscreenchange', updateFullscreenButton);
    document.getElementById('startGame').addEventListener('click', () => startGame(0));
    document.getElementById('tagSettingsToggle').addEventListener('click', toggleTagSettings);
    document.getElementById('startTagMode').addEventListener('click', startTagMode);
    document.getElementById('toggleSound').addEventListener('click', toggleSound);
    document.getElementById('switchSkin').addEventListener('click', switchSkin);
    document.getElementById('openAdmin').addEventListener('click', toggleAdminPanel);
    document.getElementById('unlockAdmin').addEventListener('click', unlockAdmin);
    document.getElementById('adminLevelSelect').addEventListener('change', startSelectedStage);
    document.getElementById('adminPin').addEventListener('keydown', event => {
        if (event.key === 'Enter') unlockAdmin();
    });
    document.getElementById('startSelectedStage').addEventListener('click', startSelectedStage);
    document.getElementById('playAgain').addEventListener('click', restartGame);
    document.getElementById('btnMenu').addEventListener('click', returnToMenu);
    document.getElementById('endMenu').addEventListener('click', returnToMenu);
    updateSkinPreview();
    loadLevel(0);
    gameLoop();
}