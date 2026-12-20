import { cn } from "@/lib/utils";

const QR_SIZE = 15;

function buildQrModules() {
  const modules = [];
  const isCornerBlock = (x, y) =>
    (x < 6 && y < 6) ||
    (x >= QR_SIZE - 6 && y < 6) ||
    (x < 6 && y >= QR_SIZE - 6);

  for (let y = 0; y < QR_SIZE; y++) {
    for (let x = 0; x < QR_SIZE; x++) {
      const finder = [
        [0, 0],
        [QR_SIZE - 5, 0],
        [0, QR_SIZE - 5],
      ].find(([ox, oy]) => x >= ox && x < ox + 5 && y >= oy && y < oy + 5);

      if (finder) {
        const fx = x - finder[0];
        const fy = y - finder[1];
        const ring = fx === 0 || fx === 4 || fy === 0 || fy === 4;
        const center = fx === 2 && fy === 2;
        if (ring || center) modules.push([x, y]);
        continue;
      }

      if (isCornerBlock(x, y)) continue;

      if (x >= 11 && x <= 13 && y >= 11 && y <= 13) {
        const isEdge = x === 11 || x === 13 || y === 11 || y === 13;
        if (isEdge || (x === 12 && y === 12)) modules.push([x, y]);
        continue;
      }

      if (x === 6 || y === 6) {
        if ((x + y) % 2 === 0) modules.push([x, y]);
        continue;
      }

      if ((x * 7 + y * 11 + ((x * y) % 3) * 5) % 8 < 3) modules.push([x, y]);
    }
  }

  return modules;
}

const QR_MODULES = buildQrModules();

export function QrArt({ className }) {
  return (
    <svg
      viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`}
      aria-hidden="true"
      shapeRendering="crispEdges"
      className={cn("fill-current", className)}
    >
      {QR_MODULES.map(([x, y]) => (
        <rect
          key={`${x}-${y}`}
          x={x + 0.06}
          y={y + 0.06}
          width="0.88"
          height="0.88"
          rx="0.18"
        />
      ))}
    </svg>
  );
}
