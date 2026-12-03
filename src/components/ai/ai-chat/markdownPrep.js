/**
 * Normalises model output before it reaches react-markdown + remark-math.
 *
 * 1. `$$formula$$` written on a single line is treated by remark-math as
 *    inline math. Gemini writes display equations exactly that way, so put
 *    the delimiters on their own lines to get a centred block.
 * 2. remark-math pairs every `$` with the next one, so a currency amount such
 *    as `$5 and $10` becomes the inline math `5 and `, and one stray `$` shifts
 *    every later pair (prose renders as math, LaTeX as red KaTeX errors).
 *    Pandoc's rule tells them apart: inline math opens on a `$` followed by
 *    a non-space and closes on the next `$` that follows a non-space and is
 *    not followed by a digit. Any single `$` that doesn't make such a pair is
 *    escaped. This keeps `$512 \times 512$` and `$0.1$` as math and `$5 and
 *    $10` or `$5-$10` as text. Code is left alone.
 */

// Fenced blocks (also one still streaming in, so up to the end) and inline code.
const CODE = /```[\s\S]*?(?:```|$)|`[^`\n]+`/g;

const isSpace = (ch) => ch === undefined || /\s/.test(ch);
const isDigit = (ch) => ch !== undefined && /\d/.test(ch);

function escapeUnpairedDollars(prose) {
  // Single, unescaped `$`s. `$$` runs are display math and stay as they are.
  const singles = [];
  for (let i = 0; i < prose.length; i++) {
    if (prose[i] === "\\") {
      i++;
      continue;
    }
    if (prose[i] !== "$") continue;
    if (prose[i + 1] === "$") {
      while (prose[i + 1] === "$") i++;
      continue;
    }
    singles.push(i);
  }

  const escape = new Set();
  for (let k = 0; k < singles.length; ) {
    const open = singles[k];
    const close = singles[k + 1];
    const pairs =
      close !== undefined &&
      !isSpace(prose[open + 1]) &&
      !isSpace(prose[close - 1]) &&
      !isDigit(prose[close + 1]) &&
      !/\n[ \t]*\n/.test(prose.slice(open, close));
    if (pairs) {
      k += 2;
    } else {
      escape.add(open);
      k += 1;
    }
  }

  if (escape.size === 0) return prose;
  let out = "";
  for (let i = 0; i < prose.length; i++) {
    if (escape.has(i)) out += "\\";
    out += prose[i];
  }
  return out;
}

export function prepareMarkdown(text) {
  if (typeof text !== "string" || text.length === 0) return "";
  const display = text.replace(/^[ \t]*\$\$(.+?)\$\$[ \t]*$/gm, "$$$$\n$1\n$$$$");

  let out = "";
  let last = 0;
  for (const match of display.matchAll(CODE)) {
    out += escapeUnpairedDollars(display.slice(last, match.index)) + match[0];
    last = match.index + match[0].length;
  }
  return out + escapeUnpairedDollars(display.slice(last));
}
