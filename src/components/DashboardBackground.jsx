
import { dashboardTheme } from '../themes/dashboardTheme';

function DashboardBackground() {
    const pixels = [
        [0, 0], [1, 0], [3, 0], [5, 0], [7, 0], [9, 0], [11, 0],
        [0, 1], [2, 1], [4, 1], [6, 1], [8, 1], [10, 1], [12, 1],
        [1, 2], [3, 2], [5, 2], [7, 2], [9, 2], [11, 2],
        [0, 3], [2, 3], [4, 3], [6, 3], [8, 3], [10, 3], [12, 3],
        [1, 4], [3, 4], [5, 4], [7, 4], [9, 4], [11, 4],
    ];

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

        <div className="absolute left-0 top-0 opacity-30">
            <div className="grid grid-cols-[repeat(13,1fr)] gap-1">
            {pixels.map(([x, y], i) => (
                <div
                key={`top-${i}`}
                className="h-6 w-6 sm:h-9 sm:w-9"
                style={{
                    gridColumn: x + 1,
                    gridRow: y + 1,
                    backgroundColor:
                    i % 3 === 0
                        ? dashboardTheme.pixels.light
                        : dashboardTheme.pixels.dark,
                    opacity: Math.max(0.08, 0.8 - (x + y) * 0.045),
                }}
                />
            ))}
            </div>
        </div>

        <div className="absolute bottom-0 right-0 opacity-30">
            <div className="grid grid-cols-[repeat(13,1fr)] gap-1">
            {pixels.map(([x, y], i) => (
                <div
                key={`bottom-${i}`}
                className="h-6 w-6 sm:h-9 sm:w-9"
                style={{
                    gridColumn: x + 1,
                    gridRow: y + 1,
                    backgroundColor:
                    i % 3 === 0
                        ? dashboardTheme.pixels.dark
                        : dashboardTheme.pixels.light,
                    opacity: Math.max(
                    0.03,
                    0.8 - ((12 - x) + (4 - y)) * 0.09
                    ),
                }}
                />
            ))}
            </div>
        </div>
        
        </div>
    );
}

export default DashboardBackground;
