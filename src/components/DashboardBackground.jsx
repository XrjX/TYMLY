import { dashboardTheme } from '../themes/dashboardTheme';

const COLS = 9;
const ROWS = 7;
const MAX_REACH = 8; // diagonal distance from the corner where the pattern ends

// Base brightness for each diagonal band, starting at the corner (band 0).
// The values alternate on purpose: strong, light, medium, very light, bright...
// Edit these numbers to change the rhythm of the bands.
const BAND_LEVELS = [0.3, 0.1, 0.22, 0.07, 0.26, 0.11, 0.18, 0.06, 0.13];

const MAX_OPACITY = 0.36; // brightest any tile can get
const MIN_OPACITY = 0.04; // dimmest any tile can get (never invisible)

// Seeded PRNG (mulberry32): generated once at module load, so the pattern
// never changes on re-render and no Math.random() is used.
function createRng(seed) {
    let a = seed;
    return () => {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// Full grid of square tiles inside a diagonal triangle (x + y <= MAX_REACH).
// - Each diagonal band (x + y) follows BAND_LEVELS, so the bands alternate.
// - ~20% of tiles take the level of a nearby band instead, so some tiles
//   break the pattern and the bands don't look too perfect.
// - Every tile also gets a small random brightness variation.
// - A mild overall fade softens the far edge of the diagonal.
function buildCluster(seed) {
    const rand = createRng(seed);
    const cells = [];

    for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
            const d = x + y;
            if (d > MAX_REACH) continue;

            let band = d;
            if (rand() < 0.2) {
                const shift = rand() < 0.5 ? -2 : 2;
                band = Math.min(MAX_REACH, Math.max(0, d + shift));
            }

            const jitter = 0.75 + rand() * 0.5; // 0.75 to 1.25
            const fade = 1 - (d / MAX_REACH) * 0.55; // 1 at corner, 0.45 at edge

            cells.push({
                x,
                y,
                opacity: Math.min(
                    MAX_OPACITY,
                    Math.max(MIN_OPACITY, BAND_LEVELS[band] * jitter * fade)
                ),
            });
        }
    }
    return cells;
}

const upperLeftPixels = buildCluster(20260312);
const bottomRightPixels = buildCluster(77123491);

function PixelCluster({ pixels, mirrored, prefix }) {
    return (
        <div className="grid grid-cols-[repeat(9,1fr)] gap-1.5">
            {pixels.map(({ x, y, opacity }, i) => (
                <div
                    key={`${prefix}-${i}`}
                    className="h-8 w-8 sm:h-12 sm:w-12"
                    style={{
                        gridColumn: mirrored ? COLS - x : x + 1,
                        gridRow: mirrored ? ROWS - y : y + 1,
                        backgroundColor: dashboardTheme.pixels.light,
                        opacity,
                    }}
                />
            ))}
        </div>
    );
}

function DashboardBackground() {
    return (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
            <div
                className={`absolute inset-0 bg-gradient-to-br ${dashboardTheme.background.gradient}`}
            />

            <div
                className="absolute -left-32 -top-32 h-96 w-96 rounded-full blur-3xl"
                style={{ backgroundColor: `${dashboardTheme.glow.topLeft}33` }}
            />

            <div
                className="absolute -bottom-40 -right-20 h-[500px] w-[500px] rounded-full blur-3xl"
                style={{ backgroundColor: `${dashboardTheme.glow.bottomRight}33` }}
            />

            {/* Upper-left diagonal cluster */}
            <div className="absolute left-0 top-0">
                <PixelCluster pixels={upperLeftPixels} mirrored={false} prefix="top" />
            </div>

            {/* Bottom-right diagonal cluster (mirrored) */}
            <div className="absolute bottom-0 right-0">
                <PixelCluster pixels={bottomRightPixels} mirrored prefix="bottom" />
            </div>
        </div>
    );
}

export default DashboardBackground;