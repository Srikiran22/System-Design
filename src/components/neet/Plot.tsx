import type { Block } from "@/lib/neet/types";

const WIDTH = 720;
const HEIGHT = 300;
const PLOT = { left: 48, right: 580, top: 32, bottom: 248 };
const LOOK = [
  { line: "stroke-accent", text: "fill-accent" },
  { line: "stroke-coral", text: "fill-coral" },
  { line: "stroke-lilac", text: "fill-lilac" },
];

/** The smallest of 1, 2 or 5 times a power of ten that needs at most five steps to reach `max`. */
function stepFor(max: number): number {
  const power = 10 ** Math.floor(Math.log10(max / 5));
  return [1, 2, 5, 10].map((n) => n * power).find((step) => max / step <= 5)!;
}

export default function Plot({ block }: { block: Extract<Block, { t: "plot" }> }) {
  const { title, xLabel, yLabel, x, lines, mark, alt } = block;
  const max = Math.max(...lines.flatMap((line) => line.values), mark?.value ?? 0);
  const step = stepFor(max);
  const ticks = Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step);
  const across = (i: number) => PLOT.left + (i * (PLOT.right - PLOT.left)) / (x.length - 1);
  const up = (value: number) =>
    PLOT.bottom - (value * (PLOT.bottom - PLOT.top)) / (ticks.at(-1) ?? 1);

  // The name of each line stands at its end. Names that would touch move apart.
  const names = lines
    .map((line, i) => ({
      text: line.name,
      look: LOOK[i % LOOK.length]!,
      y: up(line.values.at(-1)!),
    }))
    .sort((a, b) => a.y - b.y);
  names.forEach((name, i) => {
    const above = names[i - 1];
    if (above) name.y = Math.max(name.y, above.y + 18);
  });
  const everyOther = x.length > 10 ? 2 : 1;

  return (
    <figure>
      <div className="overflow-x-auto" tabIndex={0} role="group" aria-label="Chart">
        <svg
          role="img"
          aria-label={alt}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="block w-full"
          style={{ minWidth: WIDTH * 0.8, maxWidth: WIDTH }}
          fontSize={13}
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <path d={`M${PLOT.left},${up(tick)} H${PLOT.right}`} className="stroke-surface-3" />
              <text x={PLOT.left - 8} y={up(tick) + 4} textAnchor="end" className="fill-muted">
                {tick}
              </text>
            </g>
          ))}
          {x.map(
            (label, i) =>
              i % everyOther === 0 && (
                <text
                  key={label}
                  x={across(i)}
                  y={PLOT.bottom + 20}
                  textAnchor="middle"
                  className="fill-muted"
                >
                  {label}
                </text>
              ),
          )}
          {mark && (
            <g>
              <path
                d={`M${PLOT.left},${up(mark.value)} H${PLOT.right}`}
                strokeDasharray="4 4"
                className="stroke-text"
              />
              <text x={PLOT.left + 6} y={up(mark.value) - 6} className="fill-text">
                {mark.label}
              </text>
            </g>
          )}
          {lines.map((line, i) => (
            <polyline
              key={line.name}
              points={line.values.map((value, at) => `${across(at)},${up(value)}`).join(" ")}
              className={`fill-none ${LOOK[i % LOOK.length]!.line}`}
              strokeWidth={2}
            />
          ))}
          {names.map((name) => (
            <text key={name.text} x={PLOT.right + 8} y={name.y + 4} className={name.look.text}>
              {name.text}
            </text>
          ))}
          <text
            x={(PLOT.left + PLOT.right) / 2}
            y={HEIGHT - 8}
            textAnchor="middle"
            className="fill-muted"
          >
            {xLabel}
          </text>
          <text x={0} y={12} className="fill-muted">
            {yLabel}
          </text>
        </svg>
      </div>
      <figcaption className="mt-2 text-sm text-muted">{title}</figcaption>
    </figure>
  );
}
