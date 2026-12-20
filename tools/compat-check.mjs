// Fails the build when the course uses something the oldest browsers it
// supports can't run: Android WeChat on its Chrome 78 core and iPhones still
// on iOS 14 (TARGET in vite.config.ts). Vite rewrites newer syntax for them,
// but not newer regular-expression features or built-in functions, which
// break only when the code runs on an old phone: a lookbehind once kept the
// whole course from starting on iPhones before iOS 16.4.
// node tools/compat-check.mjs   (run by `npm run build` and `npm run build:web`)
import ts from "typescript";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Built-in functions newer than the targets, with the first versions that
// have them: methods by name when called (a method the course defines for
// itself matches too: rename it), globals and static functions in full.
const NEWER = {
  replaceAll: "Chrome 85",
  at: "Chrome 92, Safari 15.4",
  findLast: "Chrome 97, Safari 15.4",
  findLastIndex: "Chrome 97, Safari 15.4",
  toSorted: "Chrome 110, Safari 16",
  toReversed: "Chrome 110, Safari 16",
  toSpliced: "Chrome 110, Safari 16",
  hasOwn: "Chrome 93, Safari 15.4",
  groupBy: "Chrome 117, Safari 17.4",
  fromAsync: "Chrome 121, Safari 16.4",
  withResolvers: "Chrome 119, Safari 17.4",
  union: "Chrome 122, Safari 17",
  intersection: "Chrome 122, Safari 17",
  difference: "Chrome 122, Safari 17",
  symmetricDifference: "Chrome 122, Safari 17",
  isSubsetOf: "Chrome 122, Safari 17",
  isSupersetOf: "Chrome 122, Safari 17",
  isDisjointFrom: "Chrome 122, Safari 17",
  "Promise.any": "Chrome 85",
  replaceChildren: "Chrome 86",

  randomUUID: "Chrome 92, Safari 15.4",
  createConicGradient: "Chrome 99, Safari 16.1",
  roundRect: "Chrome 99, Safari 16",
  reset: "Chrome 99, Safari 18 (canvas reset)",
  showModal: "Safari 15.4",
  showPopover: "Chrome 114, Safari 17",
  hidePopover: "Chrome 114, Safari 17",
  togglePopover: "Chrome 114, Safari 17",
  checkVisibility: "Chrome 105, Safari 17.4",

  startViewTransition: "Chrome 111, Safari 18",
  "Intl.Segmenter": "Chrome 87, Safari 14.1",
  "AbortSignal.timeout": "Chrome 103, Safari 16",
  structuredClone: "Chrome 98, Safari 15.4",
  requestIdleCallback: "no Safari",
};
const GLOBALS = new Set(["structuredClone", "requestIdleCallback"]);
// Uses that are safe anyway, and why.
const ALLOWED = {
  roundRect: "src/compat.ts fills it in",
  hidePopover: "main.ts calls it only where popovers exist",
};
// Regular-expression features newer than the targets.
const REGEX = [
  [/\(\?<[=!]/, "lookbehind (Safari 16.4)"],
  [/\\p\{/, "Unicode property escape (Firefox 78 lacks some)"],
];
const FLAGS = [
  [/d/, "flag d (Chrome 90, Safari 15)"],
  [/v/, "flag v (Chrome 112, Safari 17)"],
];

const files = ["src", "src/content", "src/sims"].flatMap((dir) =>
  readdirSync(dir).filter((f) => f.endsWith(".ts")).map((f) => join(dir, f)),
);
const problems = [];

for (const file of files) {
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const report = (node, what) => {
    const { line } = source.getLineAndCharacterOfPosition(node.getStart());
    problems.push(`${file}:${line + 1}: ${what}: ${node.getText().slice(0, 80)}`);
  };
  const checkPattern = (node, pattern, flags) => {
    for (const [re, what] of REGEX) if (re.test(pattern)) report(node, what);
    for (const [re, what] of FLAGS) if (re.test(flags)) report(node, what);
  };
  const visit = (node) => {
    if (ts.isRegularExpressionLiteral(node)) {
      const text = node.getText();
      const end = text.lastIndexOf("/");
      checkPattern(node, text.slice(1, end), text.slice(end + 1));
    }
    // new RegExp("...") and RegExp(`...`) with the pattern written out.
    if ((ts.isNewExpression(node) || ts.isCallExpression(node)) && node.expression.getText() === "RegExp") {
      const [pattern, flags] = node.arguments ?? [];
      const text = (n) => (n && (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateExpression(n)) ? n.getText().slice(1, -1) : "");
      checkPattern(node, text(pattern), text(flags));
    }
    const called = node.parent && ts.isCallExpression(node.parent) && node.parent.expression === node;
    const names = ts.isPropertyAccessExpression(node)
      ? called ? [node.name.text, node.getText()] : [node.getText()]
      : ts.isIdentifier(node) && !ts.isPropertyAccessExpression(node.parent) && !isDeclaredName(node) && GLOBALS.has(node.text)
        ? [node.text]
        : [];
    for (const name of names)
      if (Object.hasOwn(NEWER, name) && !Object.hasOwn(ALLOWED, name)) report(node, `${name} needs ${NEWER[name]}`);
    ts.forEachChild(node, visit);
  };
  visit(source);
}

/** A name being declared or used as an object key, not a built-in being used. */
function isDeclaredName(node) {
  const p = node.parent;
  return (
    ((ts.isVariableDeclaration(p) || ts.isFunctionDeclaration(p) || ts.isParameter(p) || ts.isPropertyAssignment(p) || ts.isMethodDeclaration(p) || ts.isPropertySignature(p) || ts.isBindingElement(p)) && p.name === node) ||
    ts.isShorthandPropertyAssignment(p)
  );
}

if (problems.length) {
  console.error(`compat-check: ${problems.length} use(s) older browsers can't run (see tools/compat-check.mjs):\n${problems.join("\n")}`);
  process.exit(1);
}
console.log(`compat-check: ${files.length} files clean`);
