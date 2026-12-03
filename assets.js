function createSvgImage(svgString) {
    const image = new Image();
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);
    return image;
}

export const images = {
    bg: createSvgImage(`
        <svg xmlns="http://www.w3.org/2000/svg" width="800" height="450">
            <defs>
                <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#f2cf8d"/>
                    <stop offset="100%" stop-color="#d49e4c"/>
                </linearGradient>
            </defs>
            <rect width="800" height="450" fill="url(#sky)"/>
            <circle cx="650" cy="90" r="45" fill="#fff3d6" opacity="0.5"/>
            <path d="M0 350 L150 220 L320 350 Z" fill="#c78d3c" opacity="0.4"/>
            <path d="M250 350 L480 180 L700 350 Z" fill="#b87d2e" opacity="0.4"/>
        </svg>
    `),
    brick: createSvgImage(`
        <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40">
            <rect width="40" height="40" fill="#6e471b"/>
            <rect x="1" y="1" width="38" height="18" fill="#825623"/>
            <rect x="1" y="21" width="18" height="18" fill="#825623"/>
            <rect x="21" y="21" width="18" height="18" fill="#754c1e"/>
            <line x1="0" y1="20" x2="40" y2="20" stroke="#3d250a" stroke-width="2"/>
            <line x1="20" y1="20" x2="20" y2="40" stroke="#3d250a" stroke-width="2"/>
        </svg>
    `),
    spike: createSvgImage(`
        <svg xmlns="http://www.w3.org/2000/svg" width="30" height="25" viewBox="0 0 30 25">
            <polygon points="15,0 0,25 30,25" fill="#b0b8c0" stroke="#222" stroke-width="1.5"/>
            <polygon points="15,0 15,25 30,25" fill="#7d858d"/>
        </svg>
    `),
    spikeDown: createSvgImage(`
        <svg xmlns="http://www.w3.org/2000/svg" width="30" height="25" viewBox="0 0 30 25">
            <polygon points="0,0 30,0 15,25" fill="#b0b8c0" stroke="#222" stroke-width="1.5"/>
            <polygon points="15,0 30,0 15,25" fill="#7d858d"/>
        </svg>
    `),
    door: createSvgImage(`
        <svg xmlns="http://www.w3.org/2000/svg" width="36" height="46" viewBox="0 0 36 46">
            <rect x="0" y="0" width="36" height="46" rx="4" fill="#3b2108"/>
            <rect x="4" y="4" width="28" height="42" fill="#5e3610"/>
            <rect x="8" y="8" width="20" height="14" fill="#47280a"/>
            <rect x="8" y="26" width="20" height="16" fill="#47280a"/>
            <circle cx="27" cy="24" r="3" fill="#ffd700"/>
        </svg>
    `)
};

function createPlayerSprite(facing, bodyColor, footColor) {
    const eyes = facing === 'right'
        ? '<rect x="14" y="7" width="4" height="5" fill="#fff"/><rect x="21" y="7" width="4" height="5" fill="#fff"/><rect x="16" y="8" width="2" height="3" fill="#111"/><rect x="23" y="8" width="2" height="3" fill="#111"/>'
        : '<rect x="3" y="7" width="4" height="5" fill="#fff"/><rect x="10" y="7" width="4" height="5" fill="#fff"/><rect x="3" y="8" width="2" height="3" fill="#111"/><rect x="10" y="8" width="2" height="3" fill="#111"/>';

    return createSvgImage(`
        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
            <rect x="2" y="2" width="24" height="24" rx="5" fill="${bodyColor}" stroke="#111" stroke-width="2"/>
            ${eyes}
            <rect x="6" y="24" width="5" height="4" fill="${footColor}"/>
            <rect x="17" y="24" width="5" height="4" fill="${footColor}"/>
        </svg>
    `);
}

export const playerSkins = [
    { name: 'פחם', body: '#292b30', feet: '#111', right: null, left: null },
    { name: 'ארגמן', body: '#9e3434', feet: '#5e1d24', right: null, left: null },
    { name: 'מנטה', body: '#3e8874', feet: '#205548', right: null, left: null },
    { name: 'זהב', body: '#c58a24', feet: '#795018', right: null, left: null }
];

playerSkins.forEach(skin => {
    skin.right = createPlayerSprite('right', skin.body, skin.feet);
    skin.left = createPlayerSprite('left', skin.body, skin.feet);
});