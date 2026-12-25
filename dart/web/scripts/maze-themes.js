// Holiday themes for Momentum Maze.
//
// Purely cosmetic: on certain (local) dates the page colors, header and orbs
// change to match the day. Themes never affect puzzle generation or scoring.
//
// To add one: add an entry to HOLIDAY_THEMES with a `matches(year, month, day)`
// test, a page background and title color, four orb colors that are easy to
// tell apart (and visible as a thin X on white), an orb shape from ORB_SHAPES,
// a share emoji, and header art. Preview any theme on any day by adding
// ?theme=<name> to the URL (e.g. /maze?theme=halloween).

// ---------------------------------------------------------------------------
// Orb shapes
//
// Each shape is a list of layers drawn in order, centered on (0, 0), in units
// where a normal round orb has radius SHAPE_ORB_RADIUS. Layer fields:
//   d: SVG path data; fill / stroke: a color, or ORB for the orb's own color;
//   w: stroke width; outline: true for the black outline (which thickens when
//   the orb is selected); alpha: opacity; rot: rotation in degrees.
// ---------------------------------------------------------------------------

const SHAPE_ORB_RADIUS = 13.3;
const ORB = "orb";
const SHAPE_OUTLINE = 2;
const SHAPE_OUTLINE_SELECTED = 3.5;

function starPath(outer, inner, points = 5) {
    const coords = [];
    for (let i = 0; i < points * 2; i++) {
        const angle = -Math.PI / 2 + i * Math.PI / points;
        const r = i % 2 ? inner : outer;
        coords.push(`${(r * Math.cos(angle)).toFixed(2)} ${(r * Math.sin(angle)).toFixed(2)}`);
    }
    return `M${coords.join("L")}Z`;
}

const HEART_PATH = "M0 15C-21 1 -17 -14 -8 -14C-3 -14 0 -10 0 -7C0 -10 3 -14 8 -14C17 -14 21 1 0 15Z";
const LEAFLET_PATH = "M0 1C-12 -6 -9 -16 -4.5 -16C-2 -16 0 -14 0 -12C0 -14 2 -16 4.5 -16C9 -16 12 -6 0 1Z";

const ORB_SHAPES = {
    balloon: [
        { d: "M0 14q-4 3 0 6", stroke: "#000", w: 1.5 },
        { d: "M0 11C-9 7 -12 0 -12 -5A12 12 0 0 1 12 -5C12 0 9 7 0 11ZM-3 14.5L0 10.5L3 14.5Z", fill: ORB, outline: true },
        { d: "M-7.5 -7Q-7 -11 -3.5 -12.5", stroke: "#fff", w: 2.5, alpha: 0.75 },
    ],
    heart: [
        { d: HEART_PATH, fill: ORB, outline: true },
        { d: "M-11.5 -5Q-11.5 -9 -8 -10", stroke: "#fff", w: 2.5, alpha: 0.75 },
    ],
    shamrock: [
        { d: "M0 3Q1 11 5 16", stroke: "#000", w: 5 },
        { d: "M0 3Q1 11 5 16", stroke: ORB, w: 2 },
        { d: LEAFLET_PATH, fill: ORB, outline: true },
        { d: LEAFLET_PATH, fill: ORB, outline: true, rot: 120 },
        { d: LEAFLET_PATH, fill: ORB, outline: true, rot: 240 },
        { d: "M-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", fill: ORB },
    ],
    egg: [
        { d: "M0 -16C7 -16 12 -4 12 3A12 12 0 0 1 -12 3C-12 -4 -7 -16 0 -16Z", fill: ORB, outline: true },
        { d: "M-10 -1.5l3 -3.5 3.5 4 3.5 -4 3.5 4 3.5 -4 3 3.5M-9.5 6.5H9.5", stroke: "#fff", w: 2 },
    ],
    star: [
        { d: starPath(17, 8), fill: ORB, outline: true },
    ],
    pumpkin: [
        { d: "M-1 -10L-2 -17L3 -17L2.5 -10Z", fill: "#4b6b1f", stroke: "#000", w: 1.5 },
        { d: "M0 -11C7 -15 16 -10 16 1C16 11 8 15 0 13C-8 15 -16 11 -16 1C-16 -10 -7 -15 0 -11Z", fill: ORB, outline: true },
        { d: "M-8 -1l3 -5 3 5zM2 -1l3 -5 3 5zM-9 4L-5 6 -2.5 4 0 6 2.5 4 5 6 9 4C6 11 -6 11 -9 4z", fill: "#000" },
    ],
    leaf: [
        { d: "M0 8V17", stroke: "#000", w: 3 },
        { d: "M0 -17L4 -10L8 -12L7 -5L15 -7L13 -2L16 1L8 6L9 10L0 9L-9 10L-8 6L-16 1L-13 -2L-15 -7L-7 -5L-8 -12L-4 -10Z", fill: ORB, outline: true },
        { d: "M0 9V-9M0 5L9 0M0 5L-9 0", stroke: "#000", w: 1, alpha: 0.45 },
    ],
    ornament: [
        { d: "M-3 -16a3 3 0 1 1 6 0", stroke: "#777", w: 1.5 },
        { d: "M-4.5 -16H4.5V-10H-4.5Z", fill: "#d9b44a", stroke: "#000", w: 1 },
        { d: "M-13.3 2a13.3 13.3 0 1 0 26.6 0a13.3 13.3 0 1 0 -26.6 0Z", fill: ORB, outline: true },
        { d: "M-11.8 3q11.8 6 23.6 0", stroke: "#fff", w: 2.2, alpha: 0.85 },
        { d: "M-8 -1.5Q-7 -5 -3.5 -6.5", stroke: "#fff", w: 2.5, alpha: 0.75 },
    ],
};

const shapePathCache = new Map();

function drawOrbShape(ctx, shapeName, color, cx, cy, orbRadius, selected) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(orbRadius / SHAPE_ORB_RADIUS, orbRadius / SHAPE_ORB_RADIUS);
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    const baseAlpha = ctx.globalAlpha;
    for (const layer of ORB_SHAPES[shapeName]) {
        if (!shapePathCache.has(layer.d)) shapePathCache.set(layer.d, new Path2D(layer.d));
        const path = shapePathCache.get(layer.d);
        ctx.save();
        if (layer.rot) ctx.rotate(layer.rot * Math.PI / 180);
        ctx.globalAlpha = baseAlpha * (layer.alpha || 1);
        if (layer.fill) {
            ctx.fillStyle = layer.fill === ORB ? color : layer.fill;
            ctx.fill(path);
        }
        if (layer.outline || layer.stroke) {
            ctx.strokeStyle = layer.outline ? "#000" : (layer.stroke === ORB ? color : layer.stroke);
            ctx.lineWidth = layer.outline ? (selected ? SHAPE_OUTLINE_SELECTED : SHAPE_OUTLINE) : layer.w;
            ctx.stroke(path);
        }
        ctx.restore();
    }
    ctx.restore();
}

// The same shape as SVG markup. With flat = true, only the colored parts are
// kept, for use as a quiet background decoration.
function orbShapeSvg(shapeName, color, flat = false) {
    const pick = c => (c === ORB ? color : c);
    return ORB_SHAPES[shapeName].map(layer => {
        if (flat && layer.fill !== ORB && layer.stroke !== ORB) return "";
        const stroke = layer.outline ? (flat ? "none" : "#000") : (pick(layer.stroke) || "none");
        return `<path d="${layer.d}" fill="${pick(layer.fill) || "none"}" stroke="${stroke}"` +
            ` stroke-width="${layer.outline ? SHAPE_OUTLINE : layer.w || 0}" stroke-linejoin="round" stroke-linecap="round"` +
            (layer.alpha ? ` opacity="${layer.alpha}"` : "") +
            (layer.rot ? ` transform="rotate(${layer.rot})"` : "") + "/>";
    }).join("");
}

// ---------------------------------------------------------------------------
// Header art
// ---------------------------------------------------------------------------

function placeSvg(content, x, y, scale = 1, rotation = 0) {
    return `<g transform="translate(${x} ${y}) rotate(${rotation}) scale(${scale})">${content}</g>`;
}

const EDGE = 'stroke="#000" stroke-width="1.3" stroke-linejoin="round"';

// Things that sit on the "M" of the title. (0, 0) is the middle of the brim;
// art should stay within x -30..34 and y -40..12.
const TOPPERS = {
    partyHat: `<path d="M-15 4L0 -32L15 4Z" fill="#E91E63" ${EDGE}/><path d="M-11 -5L6 -17M-5 -19L13 -1" stroke="#FFD54F" stroke-width="3"/><circle cy="-33" r="5" fill="#FFD54F" ${EDGE}/>`,
    heartAndArrow: placeSvg('<path d="M-26 12L26 -12" stroke="#5d4037" stroke-width="2.5"/><path d="M26 -12l-9 0 4 8z" fill="#5d4037"/>' + orbShapeSvg("heart", "#E53965"), 0, -12),
    leprechaunHat: `<path d="M-13 0L-11 -28H11L13 0Z" fill="#43A047" ${EDGE}/><path d="M-13 -8H13V0H-13Z" fill="#1b1b1b"/><rect x="-5" y="-9" width="10" height="9" fill="none" stroke="#FFD54F" stroke-width="2.5"/><rect x="-23" y="0" width="46" height="6" rx="3" fill="#43A047" ${EDGE}/>`,
    bunnyEars: [-9, 9].map(x => placeSvg(`<ellipse cy="-17" rx="7.5" ry="20" fill="#fff" ${EDGE}/><ellipse cy="-16" rx="3.6" ry="14" fill="#F8A5C2"/>`, x, 0, 1, x)).join(""),
    starsAndStripesHat: `<path d="M-12 0L-14 -30H14L12 0Z" fill="#fff" ${EDGE}/><path d="M-9 -29V-9M0 -29V-9M9 -29V-9" stroke="#D32F2F" stroke-width="4.5"/><path d="M-13 -10H13V0H-13Z" fill="#1A3E8C"/><path d="${starPath(4, 1.8)}" transform="translate(0 -5)" fill="#fff"/><rect x="-22" y="0" width="44" height="5" rx="2.5" fill="#fff" ${EDGE}/>`,
    witchHat: `<path d="M-15 1C-8 -10 -7 -20 4 -36L10 -31L7 -26C9 -14 11 -7 15 1Z" fill="#6A1B9A" ${EDGE}/><path d="M-13 -5H13L15 1H-15Z" fill="#FB8C00"/><ellipse cy="2" rx="26" ry="5" fill="#6A1B9A" ${EDGE}/>`,
    leaves: placeSvg(orbShapeSvg("leaf", "#E65100"), -7, -10, 1, -25) + placeSvg(orbShapeSvg("leaf", "#FBC02D"), 9, -7, 0.8, 28),
    santaHat: `<path d="M-17 0C-15 -18 -4 -31 10 -29C20 -27 25 -17 26 -8C20 -14 16 -15 13 -14C16 -9 17 -4 17 0Z" fill="#D32F2F" ${EDGE}/><circle cx="26" cy="-6" r="5.5" fill="#fff" stroke="#999"/><rect x="-21" y="-4" width="42" height="10" rx="5" fill="#fff" stroke="#999"/>`,
};

const BAT = '<path d="M0 -3L-3 -8 -5 -3C-10 -10 -18 -10 -24 -5C-18 -4 -17 0 -16 4C-12 0 -8 1 -6 5L0 9 6 5C8 1 12 0 16 4C17 0 18 -4 24 -5C18 -10 10 -10 5 -3L3 -8z" fill="#9C5BD1"/>';

function fireworkSvg(color) {
    return Array.from({ length: 12 }, (_, i) =>
        `<path d="M0 -6V-15" stroke="${color}" stroke-width="2" stroke-linecap="round" transform="rotate(${i * 30})"/>`).join("");
}

// ---------------------------------------------------------------------------
// Dates
// ---------------------------------------------------------------------------

// Western Easter Sunday (anonymous Gregorian algorithm).
function easterDate(year) {
    const a = year % 19, b = Math.floor(year / 100), c = year % 100;
    const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const n = h + l - 7 * m + 114;
    return { month: Math.floor(n / 31), day: (n % 31) + 1 };
}

// US Thanksgiving: fourth Thursday in November.
function thanksgivingDay(year) {
    const firstWeekday = new Date(Date.UTC(year, 10, 1)).getUTCDay();
    return 1 + ((4 - firstWeekday + 7) % 7) + 21;
}

const onDate = (month, day) => (y, m, d) => m === month && d === day;

// ---------------------------------------------------------------------------
// Themes
//
// `decoration(i)` returns the i-th background decoration for the header, and
// `spacing` is the average gap between decorations in pixels.
// ---------------------------------------------------------------------------

const HOLIDAY_THEMES = {
    newyear: {
        matches: onDate(1, 1), emoji: "🎉", shape: "balloon", topper: "partyHat",
        background: "#1a2250", title: "#FFD54F",
        orbs: ["#E53935", "#29B6F6", "#FBC02D", "#8E44AD"],
        spacing: 16,
        decoration: i => `<rect x="-4" y="-2" width="8" height="4" fill="${["#FFD54F", "#FF6FAE", "#4FC3F7", "#fff"][i % 4]}"/>`,
    },
    valentines: {
        matches: onDate(2, 14), emoji: "💘", shape: "heart", topper: "heartAndArrow",
        background: "#fbd3df", title: "#a3123f",
        orbs: ["#C62828", "#FF7EB6", "#FFA726", "#6A1B9A"],
        spacing: 36,
        decoration: () => placeSvg(orbShapeSvg("heart", "#ee7d9f", true), 0, 0, 0.45),
    },
    stpatricks: {
        matches: onDate(3, 17), emoji: "☘️", shape: "shamrock", topper: "leprechaunHat",
        background: "#0f5132", title: "#FFE082",
        orbs: ["#F57C00", "#4FC3F7", "#FBC02D", "#2E9E44"],
        spacing: 36,
        decoration: () => placeSvg(orbShapeSvg("shamrock", "#3b8f55", true), 0, 0, 0.5),
    },
    easter: {
        matches: (y, m, d) => { const e = easterDate(y); return m === e.month && d === e.day; },
        emoji: "🐣", shape: "egg", topper: "bunnyEars",
        background: "#cfe8fb", title: "#6a4fa3",
        orbs: ["#F0629A", "#3FA9E8", "#F9C22E", "#4CAF50"],
        spacing: 42,
        decoration: i => placeSvg(orbShapeSvg("egg", ["#F0629A", "#F9C22E", "#66BB6A"][i % 3], true), 0, 0, 0.42),
    },
    july4: {
        matches: onDate(7, 4), emoji: "🎆", shape: "star", topper: "starsAndStripesHat",
        background: "#14285c", title: "#fff",
        orbs: ["#D32F2F", "#64B5F6", "#FBC02D", "#1A3E9C"],
        spacing: 48,
        decoration: i => fireworkSvg(["#ff6b6b", "#fff", "#8ecbff"][i % 3]),
    },
    halloween: {
        matches: onDate(10, 31), emoji: "🎃", shape: "pumpkin", topper: "witchHat",
        background: "#2a1035", title: "#FB8C00",
        orbs: ["#F57C00", "#9C4DCC", "#8BC926", "#A31515"],
        spacing: 48,
        decoration: () => placeSvg(BAT, 0, 0, 0.7),
    },
    thanksgiving: {
        matches: (y, m, d) => m === 11 && d === thanksgivingDay(y),
        emoji: "🦃", shape: "leaf", topper: "leaves",
        background: "#5b2e17", title: "#FFE0A3",
        orbs: ["#B3261E", "#F57C00", "#FBC02D", "#6B8E23"],
        spacing: 38,
        decoration: i => placeSvg(orbShapeSvg("leaf", ["#c4581c", "#d99a2b", "#8a3b1c"][i % 3], true), 0, 0, 0.5),
    },
    christmas: {
        matches: onDate(12, 25), emoji: "🎄", shape: "ornament", topper: "santaHat",
        background: "#14532d", title: "#fff",
        orbs: ["#D32F2F", "#4FC3F7", "#FBC02D", "#1B7A34"],
        spacing: 12,
        decoration: () => '<circle r="2.4" fill="#fff"/>',
    },
};

// Theme for a "YYYY-MM-DD" date, or null on ordinary days.
function themeForDateKey(dateKey) {
    const [y, m, d] = dateKey.split("-").map(Number);
    return Object.values(HOLIDAY_THEMES).find(theme => theme.matches(y, m, d)) || null;
}

function themeByName(name) {
    return Object.prototype.hasOwnProperty.call(HOLIDAY_THEMES, name) ? HOLIDAY_THEMES[name] : null;
}

// ---------------------------------------------------------------------------
// Page decoration
// ---------------------------------------------------------------------------

const HEADER_DECORATION_SPAN = 2400; // px; centered and clipped to the page

// Colors the page and adds the header art and help-screen orb. Call once.
function applyThemeToPage(theme) {
    const root = document.documentElement;
    root.style.setProperty("--page-background", theme.background);
    root.style.setProperty("--title-color", theme.title);

    // Two rows of decorations, above and below the title, pseudo-randomly jittered.
    let seed = 11;
    const jitter = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    jitter();
    const count = Math.floor(HEADER_DECORATION_SPAN / theme.spacing);
    const items = { above: "", below: "" };
    for (let i = 0; i < count; i++) {
        const x = (i + 0.2 + jitter() * 0.6) * theme.spacing;
        const item = placeSvg(theme.decoration(i), x.toFixed(1), (7 + jitter() * 9).toFixed(1), 1, Math.round(jitter() * 60 - 30));
        items[i % 2 ? "above" : "below"] += item;
    }
    const titleBar = document.querySelector(".titleBar");
    for (const row of ["above", "below"]) {
        titleBar.insertAdjacentHTML("afterbegin",
            `<div class="headerDecoration ${row}" aria-hidden="true"><svg width="${HEADER_DECORATION_SPAN}" height="24">${items[row]}</svg></div>`);
    }
    titleBar.querySelector("h1").insertAdjacentHTML("beforeend",
        `<svg class="titleTopper" viewBox="-32 -42 68 56" aria-hidden="true">${placeSvg(TOPPERS[theme.topper], 0, 0, 1, -14)}</svg>`);

    document.getElementById("gameContainer").insertAdjacentHTML("afterbegin", '<div id="garland" aria-hidden="true"></div>');

    // Help animation: use the day's orb shape and color.
    const demoColor = theme.orbs[1];
    document.querySelector(".slideDemoGoal").setAttribute("stroke", demoColor);
    document.querySelector(".slideDemoOrb").innerHTML = placeSvg(orbShapeSvg(theme.shape, demoColor), 20, 20, 0.95);
}

// Hangs a string of the day's orbs from the top of the game card.
// `gap` is the free space (px) between the card's top edge and the board: with
// little room the garland hangs from above the edge, and with none it's hidden,
// so it never covers the board or makes it smaller.
function layoutGarland(theme, gap) {
    const garland = document.getElementById("garland");
    if (!garland) return;
    const HANG = 32, OVERHANG = 16;
    garland.hidden = gap < HANG - OVERHANG;
    if (garland.hidden) return;
    garland.style.top = gap >= HANG ? "0" : `-${OVERHANG}px`;

    const width = garland.clientWidth;
    if (garland.dataset.width === String(width)) return;
    garland.dataset.width = String(width);
    const swags = Math.max(1, Math.round(width / 74)), swag = width / swags;
    let string = "M0 2", items = "";
    for (let i = 0; i < swags; i++) string += ` q${swag / 2} 24 ${swag} 0`;
    for (let i = 0; i < swags * 3; i++) {
        const u = ((i % 3) + 0.5) / 3;
        const x = swag * (Math.floor(i / 3) + u), y = 2 + 48 * u * (1 - u);
        items += placeSvg(orbShapeSvg(theme.shape, theme.orbs[i % theme.orbs.length]), x.toFixed(1), (y + 8).toFixed(1), 0.48);
    }
    garland.innerHTML = `<svg width="${width}" height="36"><path d="${string}" fill="none" stroke="#888" stroke-width="1.5"/>${items}</svg>`;
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { HOLIDAY_THEMES, ORB_SHAPES, TOPPERS, themeForDateKey, themeByName, easterDate, thanksgivingDay };
}
