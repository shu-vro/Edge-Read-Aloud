/**
 * Equations -> English, so they are read instead of skipped.
 *
 * Works from MathML, not LaTeX: KaTeX, MathJax (its assistive MathML) and Wikipedia all put a
 * MathML copy of the LaTeX in the page, already parsed. A plain `<math>` element is MathML too.
 */

/** Outermost element of a rendered equation. Its spoken form replaces all text inside it. */
export const MATH =
  "math,.katex,mjx-container,.MathJax,.MathJax_CHTML,.MathJax_SVG,.MathJax_Display," +
  ".MathJax_SVG_Display,.mwe-math-element";

const GREEK =
  "alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi omicron pi rho sigma sigma tau upsilon phi chi psi omega".split(
    " ",
  );

const WORDS: Record<string, string> = {
  "+": "plus", "-": "minus", "−": "minus", "±": "plus or minus", "∓": "minus or plus",
  "×": "times", "·": "times", "⋅": "times", "∗": "times", "÷": "divided by", "/": "over",
  "=": "equals", "≠": "is not equal to", "≈": "is approximately", "≡": "is equivalent to",
  "∼": "is similar to", "∝": "is proportional to", "<": "is less than", ">": "is greater than",
  "≤": "is less than or equal to", "≥": "is greater than or equal to", "≪": "is much less than",
  "≫": "is much greater than", "→": "to", "↦": "maps to", "⇒": "implies", "⟹": "implies",
  "⇔": "if and only if", "⟺": "if and only if", "∈": "in", "∉": "not in", "⊂": "is a subset of",
  "⊆": "is a subset of", "∪": "union", "∩": "intersection", "∖": "minus", "∅": "the empty set",
  "∀": "for all", "∃": "there exists", "¬": "not", "∧": "and", "∨": "or", "∞": "infinity",
  "∂": "partial", "∇": "nabla", "∑": "the sum", "∏": "the product", "∫": "the integral",
  "′": "prime", "″": "double prime", "...": "dot dot dot", "⋯": "dot dot dot", "°": "degrees",
  "!": "factorial", "%": "percent", "ϵ": "epsilon", "ϑ": "theta", "ϕ": "phi",
  "ϖ": "pi", "ϱ": "rho", "ℏ": "h bar",
  // Fences and invisible operators: brackets are heard in the phrasing ("all squared"), not named.
  "(": "", ")": "", "[": "", "]": "", "{": "", "}": "", "⟨": "", "⟩": "", "|": "", "∣": "", "‖": "", "∥": "",
  "⁡": "", "⁢": "", "⁣": "", "⁤": "plus",
};
GREEK.forEach((name, i) => {
  WORDS[String.fromCharCode(0x3b1 + i)] = name;
  if (i !== 17) WORDS[String.fromCharCode(0x391 + i)] = `capital ${name}`; // U+03A2 is unassigned
});

const FUNCTIONS: Record<string, string> = {
  sin: "sine", cos: "cosine", tan: "tangent", sec: "secant", csc: "cosecant", cot: "cotangent",
  sinh: "hyperbolic sine", cosh: "hyperbolic cosine", tanh: "hyperbolic tangent",
  arcsin: "arc sine", arccos: "arc cosine", arctan: "arc tangent", ln: "natural log",
  det: "determinant", lim: "the limit",
};

/** Operators whose scripts are limits: "the sum from i equals 1 to n of". */
const BIG: Record<string, string> = {
  "∑": "the sum", "∏": "the product", "∫": "the integral", "∬": "the double integral",
  "∭": "the triple integral", "∮": "the contour integral", "⋃": "the union", "⋂": "the intersection",
  lim: "the limit", max: "the maximum", min: "the minimum", sup: "the supremum", inf: "the infimum",
};

const POWERS: Record<string, string> = {
  "2": "squared", "3": "cubed", "′": "prime", "′′": "double prime", "″": "double prime",
  "∗": "star", "*": "star", "−1": "inverse", "-1": "inverse",
};

// NFKC turns spacing accents into combining ones, so both forms are listed.
const ACCENTS: Record<string, string> = {
  "¯": "bar", "‾": "bar", "̄": "bar", "̅": "bar", "^": "hat", "ˆ": "hat", "̂": "hat",
  "~": "tilde", "˜": "tilde", "̃": "tilde", "˙": "dot", "̇": "dot", "¨": "double dot",
  "̈": "double dot", "→": "vector", "⃗": "vector",
};

/** Paired bars: `|x|` is an absolute value, `\|x\|` a norm. KaTeX writes `|` as U+2223. */
const BARS: Record<string, string> = {
  "|": "the absolute value of", "∣": "the absolute value of",
  "‖": "the norm of", "∥": "the norm of",
};

const text = (el: Element | undefined) => (el?.textContent ?? "").normalize("NFKC").replace(/\s/g, "");
const long = (el: Element | undefined) => (el?.querySelectorAll("mi,mn,mo,mtext").length ?? 0) > 1;
const join = (els: Element[], sep = " ") => els.map(speak).filter(Boolean).join(sep);

/** A bar at the start of an element: a bare `|`, or one carrying a script as in `|x|^2`. */
const barOf = (el: Element) => BARS[text(el.firstElementChild ?? el)] && text(el.firstElementChild ?? el);

/** Children of a row, with bars read as absolute values or norms when they pair up. */
function row(els: Element[]): string {
  const out: string[] = [];
  let open: string | undefined;
  els.forEach((el, i) => {
    const bar = barOf(el);
    if (bar && bar === open) {
      out.push(","); // closing bar
      open = undefined;
      if (el.children.length) out.push(speak(el)); // its script; the bar itself is silent
    } else if (bar && !open && !el.children.length && els.slice(i + 1).some((e) => barOf(e) === bar)) {
      out.push(BARS[bar]);
      open = bar;
    } else out.push(speak(el));
  });
  return out.filter(Boolean).join(" ");
}

function power(base: string, baseEl: Element, exp: Element): string {
  const all = long(baseEl) || /^[)\]}|∣‖∥]$/.test(text(baseEl)) ? ", all" : "";
  const word = POWERS[text(exp)];
  return word ? `${base}${all} ${word}` : `${base}${all} to the power of ${speak(exp)}${long(exp) ? "," : ""}`;
}

function speak(el: Element): string {
  const [a, b, c] = [...el.children];
  const big = a && !a.children.length ? BIG[text(a)] : undefined;
  switch (el.localName) {
    case "mi":
    case "mo":
    case "mn": {
      const t = text(el);
      return WORDS[t] ?? FUNCTIONS[t] ?? t;
    }
    case "mtext":
    case "ms":
      return el.textContent ?? "";
    case "annotation":
    case "annotation-xml":
    case "mphantom":
    case "mspace":
    case "mprescripts":
    case "none":
      return "";
    case "semantics":
      return a ? speak(a) : "";
    case "mfrac":
      if (el.getAttribute("linethickness") === "0") return `${speak(a)} choose ${speak(b)}`;
      return long(a) || long(b) ? `the fraction ${speak(a)}, over ${speak(b)},` : `${speak(a)} over ${speak(b)}`;
    case "msqrt":
      return `the square root of ${join([...el.children])}${long(el) ? "," : ""}`;
    case "mroot": {
      const n = text(b);
      return `the ${n === "3" ? "cube" : n === "2" ? "square" : `${speak(b)}-th`} root of ${speak(a)},`;
    }
    case "msub":
    case "munder":
      if (big === BIG.lim) return `the limit as ${speak(b).replace(/\bto\b/, "approaches")} of`;
      if (big) return `${big} over ${speak(b)} of`;
      return el.localName === "msub" ? `${speak(a)} sub ${speak(b)}` : join([a, b]);
    case "msubsup":
    case "munderover":
      if (big) return `${big} from ${speak(b)} to ${speak(c)} of`;
      return el.localName === "msubsup" ? power(`${speak(a)} sub ${speak(b)}`, a, c) : join([a, b, c]);
    case "msup":
      if (big) return `${big} to ${speak(b)} of`;
      return power(speak(a), a, b);
    case "mover": {
      const accent = ACCENTS[text(b)];
      if (accent === "vector") return `vector ${speak(a)}`;
      if (accent) return `${speak(a)} ${accent}`;
      return join([a, b]);
    }
    case "mtable":
      return join([...el.children], "; ");
    case "mtr":
    case "mlabeledtr":
      return join([...el.children], ", ");
    default:
      return row([...el.children]);
  }
}

/** Spoken form of a rendered equation (any MATH element), or "" when it has no MathML. */
export function speakMath(root: Element): string {
  const math = root.localName === "math" ? root : root.querySelector("math");
  if (!math) return "";
  return speak(math)
    .replace(/\s+/g, " ")
    .replace(/\s+,/g, ",")
    .replace(/,+/g, ",")
    .replace(/^[\s,]+|[\s,]+$/g, "");
}
