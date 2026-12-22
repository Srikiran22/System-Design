export interface Token {
  text: string;
  kind?: "comment" | "string" | "keyword" | "value" | "call";
}

const PYTHON = new RegExp(
  [
    /(?<comment>#.*)/,
    /(?<string>\b[rfb]{0,2}(?:"""[^]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|"""[^]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/,
    /(?<keyword>\b(?:and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield)\b|[=+\-*/%<>!&|^~]+)/,
    /(?<value>\b(?:True|False|None)\b|\b\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?\b)/,
    /(?<call>\b[A-Za-z_]\w*(?=\())/,
  ]
    .map((part) => part.source)
    .join("|"),
  "g",
);

/** Splits a Python program into coloured pieces. Joined together they are the program again. */
export function highlightPython(code: string): Token[] {
  const tokens: Token[] = [];
  let end = 0;
  for (const match of code.matchAll(PYTHON)) {
    if (match.index > end) tokens.push({ text: code.slice(end, match.index) });
    end = match.index + match[0].length;
    const kind = Object.entries(match.groups ?? {}).find(([, text]) => text)?.[0];
    tokens.push({ text: match[0], kind: kind as NonNullable<Token["kind"]> });
  }
  if (end < code.length) tokens.push({ text: code.slice(end) });
  return tokens;
}
