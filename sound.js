const sounds = {
    failure: new Audio('./sounds/mixkit-player-losing-or-failing-2042.wav'),
    jump: new Audio('./sounds/mixkit-player-jumping-in-a-video-game-2043.wav'),
    levelComplete: new Audio('./sounds/mixkit-completion-of-a-level-2063.wav'),
    finish: new Audio('./sounds/mixkit-bonus-extra-in-a-video-game-2064.wav')
};

Object.values(sounds).forEach(sound => {
    sound.preload = 'auto';
});

let muted = false;

function play(sound) {
    if (muted) return Promise.resolve();

    sound.currentTime = 0;
    return sound.play().catch(() => {});
}

export function playFailureSound() {
    play(sounds.failure);
}

export function playJumpSound() {
    play(sounds.jump);
}

export function playLevelCompleteSound(isFinalLevel) {
    sounds.levelComplete.onended = isFinalLevel ? () => play(sounds.finish) : null;

    if (muted) return;

    sounds.levelComplete.currentTime = 0;
    sounds.levelComplete.play().catch(() => {
        sounds.levelComplete.onended = null;
        if (isFinalLevel) play(sounds.finish);
    });
}

export function toggleSoundMuted() {
    muted = !muted;
    Object.values(sounds).forEach(sound => {
        sound.muted = muted;
    });
    return muted;
}