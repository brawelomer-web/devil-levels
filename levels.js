export const levels = [
    {
        spawn: { x: 50, y: 315 },
        door: { x: 715, y: 304, w: 36, h: 46 },
        platforms: [
            { x: 0, y: 350, w: 300, h: 100 },
            { x: 300, y: 350, w: 120, h: 100, trap: 'fall', triggerX: 260, triggered: false },
            { x: 420, y: 350, w: 380, h: 100 }
        ],
        spikes: [
            { x: 640, y: 350, w: 30, h: 25, targetY: 325, trap: 'popup', triggerX: 580, triggered: false }
        ]
    },
    {
        spawn: { x: 40, y: 315 },
        door: { x: 715, y: 304, w: 36, h: 46, trap: 'moveLeft', triggerX: 650, triggered: false, targetX: 550 },
        platforms: [
            { x: 0, y: 350, w: 180, h: 100 },
            { x: 250, y: 300, w: 90, h: 20 },
            { x: 425, y: 250, w: 85, h: 20, trap: 'slideRight', triggerX: 320, triggered: false },
            { x: 520, y: 350, w: 280, h: 100 }
        ],
        spikes: [
            { x: 560, y: 325, w: 30, h: 25, targetY: 325, triggered: true },
            { x: 650, y: 350, w: 30, h: 25, targetY: 325, trap: 'popup', triggerX: 610, triggered: false }
        ]
    },
    {
        spawn: { x: 40, y: 315 },
        door: { x: 725, y: 304, w: 36, h: 46 },
        platforms: [
            { x: 0, y: 350, w: 800, h: 100 },
            { x: 150, y: 200, w: 135, h: 40 },
            { x: 330, y: 200, w: 125, h: 40 },
            { x: 505, y: 200, w: 145, h: 40 }
        ],
        spikes: [
            { x: 220, y: 240, w: 30, h: 25, upsideDown: true, trap: 'drop', triggerX: 180, triggered: false },
            { x: 350, y: 240, w: 30, h: 25, upsideDown: true, trap: 'drop', triggerX: 310, triggered: false },
            { x: 480, y: 240, w: 30, h: 25, upsideDown: true, trap: 'drop', triggerX: 440, triggered: false },
            { x: 600, y: 350, w: 30, h: 25, targetY: 325, trap: 'popup', triggerX: 550, triggered: false }
        ]
    },
    {
        spawn: { x: 40, y: 315 },
        door: { x: 730, y: 184, w: 36, h: 46 },
        platforms: [
            { x: 0, y: 350, w: 180, h: 100 },
            { x: 210, y: 310, w: 110, h: 20, trap: 'fall', triggerX: 210, triggered: false, fallSpeed: 4 },
            { x: 380, y: 270, w: 110, h: 20 },
            { x: 530, y: 230, w: 270, h: 220 }
        ],
        spikes: [
            { x: 630, y: 230, w: 30, h: 25 },
            { x: 700, y: 230, w: 30, h: 25 }
        ]
    },
    {
        spawn: { x: 40, y: 315 },
        door: { x: 735, y: 304, w: 36, h: 46 },
        platforms: [
            { x: 0, y: 350, w: 180, h: 100 },
            { x: 220, y: 310, w: 105, h: 20 },
            { x: 400, y: 270, w: 105, h: 20 },
            { x: 550, y: 350, w: 250, h: 100 }
        ],
        spikes: [
            { x: 660, y: 350, w: 30, h: 25, targetY: 325, trap: 'popup', triggerX: 610, triggered: false }
        ]
    },
    {
        spawn: { x: 40, y: 315 },
        door: { x: 735, y: 304, w: 36, h: 46 },
        platforms: [
            { x: 0, y: 350, w: 220, h: 100 },
            { x: 270, y: 295, w: 100, h: 20 },
            { x: 450, y: 255, w: 100, h: 20, trap: 'fall', triggerX: 420, triggered: false, fallSpeed: 4 },
            { x: 625, y: 350, w: 175, h: 100 }
        ],
        spikes: [
            { x: 680, y: 350, w: 30, h: 25, targetY: 325, trap: 'popup', triggerX: 635, triggered: false }
        ]
    },
    {
        spawn: { x: 40, y: 315 },
        door: { x: 735, y: 304, w: 36, h: 46 },
        platforms: [
            { x: 0, y: 350, w: 175, h: 100 },
            { x: 220, y: 310, w: 95, h: 20 },
            { x: 385, y: 280, w: 95, h: 20, trap: 'fall', triggerX: 350, triggered: false, fallSpeed: 4 },
            { x: 550, y: 310, w: 100, h: 20 },
            { x: 710, y: 350, w: 90, h: 100 }
        ],
        spikes: [
            { x: 590, y: 285, w: 30, h: 25, targetY: 285, trap: 'popup', triggerX: 555, triggered: false }
        ]
    },
    {
        spawn: { x: 35, y: 315 },
        door: { x: 750, y: 304, w: 36, h: 46 },
        boss: {
            x: 665,
            y: 294,
            w: 76,
            h: 56,
            health: 4,
            maxHealth: 4,
            phase: 'idle',
            timer: 900,
            wave: null
        },
        platforms: [
            { x: 0, y: 350, w: 115, h: 100 },
            { x: 150, y: 315, w: 100, h: 20 },
            { x: 285, y: 280, w: 105, h: 20 },
            { x: 425, y: 315, w: 100, h: 20 },
            { x: 560, y: 350, w: 240, h: 100 }
        ],
        spikes: [
            { x: 185, y: 290, w: 30, h: 25, upsideDown: true, trap: 'drop', triggerX: 160, triggered: false },
            { x: 330, y: 255, w: 30, h: 25, upsideDown: true, trap: 'drop', triggerX: 305, triggered: false },
            { x: 465, y: 290, w: 30, h: 25, upsideDown: true, trap: 'drop', triggerX: 440, triggered: false },
            { x: 595, y: 350, w: 30, h: 25, targetY: 325, trap: 'popup', triggerX: 570, triggered: false }
        ]
    }
];