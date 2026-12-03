import { keys } from './state.js';

function bindButton(buttonId, keyCode) {
    const button = document.getElementById(buttonId);
    if (!button) return;

    button.addEventListener('mousedown', () => keys[keyCode] = true);
    button.addEventListener('mouseup', () => keys[keyCode] = false);
    button.addEventListener('mouseleave', () => keys[keyCode] = false);
    button.addEventListener('touchstart', event => {
        event.preventDefault();
        keys[keyCode] = true;
    });
    button.addEventListener('touchend', event => {
        event.preventDefault();
        keys[keyCode] = false;
    });
}

export function initControls(onReset, isTagMode = () => false) {
    window.addEventListener('keydown', event => {
        if (event.code === 'Digit1' || event.code === 'Numpad1') {
            if (!event.repeat) document.body.classList.toggle('controls-visible');
            return;
        }

        if (isTagMode() && ['ArrowLeft', 'ArrowRight', 'ArrowUp'].includes(event.code)) {
            event.preventDefault();
        }
        keys[event.code] = true;
        if (event.code === 'KeyR') onReset();
    });

    window.addEventListener('keyup', event => {
        keys[event.code] = false;
    });

    bindButton('btnLeft', 'KeyA');
    bindButton('btnRight', 'KeyD');
    bindButton('btnJump', 'KeyW');
    bindButton('btnAttack', 'KeyJ');
    bindButton('btnP2Left', 'ArrowLeft');
    bindButton('btnP2Right', 'ArrowRight');
    bindButton('btnP2Jump', 'ArrowUp');
    bindButton('btnP3Left', 'KeyJ');
    bindButton('btnP3Right', 'KeyL');
    bindButton('btnP3Jump', 'KeyI');
    bindButton('btnP4Left', 'KeyF');
    bindButton('btnP4Right', 'KeyH');
    bindButton('btnP4Jump', 'KeyT');
    document.getElementById('btnReset')?.addEventListener('click', onReset);
}