const LETTERS = {
  N: ["1...1", "11..1", "1.1.1", "1..11", "1...1"],
  E: ["11111", "1....", "1111.", "1....", "11111"],
  T: ["11111", "..1..", "..1..", "..1..", "..1.."],
};

/** The site's name in square dots. `public/favicon.svg` is its first letter. */
export default function Wordmark() {
  return (
    <svg viewBox="0 0 23 5" height="20" role="img" aria-label="NEET" className="fill-accent">
      {(["N", "E", "E", "T"] as const).flatMap((letter, place) =>
        LETTERS[letter].flatMap((row, y) =>
          [...row].map(
            (dot, x) =>
              dot === "1" && (
                <rect
                  key={`${place}-${x}-${y}`}
                  x={place * 6 + x + 0.06}
                  y={y + 0.06}
                  width={0.88}
                  height={0.88}
                />
              ),
          ),
        ),
      )}
    </svg>
  );
}
