// Fails the build when template code would reach the reader as text.
// Episode text is written in template strings, so a `${term()}` copied into
// a plain "..." or '...' string is shown literally instead of being filled in.
// Hover notes (`t(word, note)`) are shown as plain text, so markup in a note
// is shown literally too.
// node tools/content-check.mjs   (run by `npm run build` and `npm run build:web`)
import ts from "typescript";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const files = ["src/content", "src/sims", "src"].flatMap((dir) =>
  readdirSync(dir).filter((f) => f.endsWith(".ts")).map((f) => join(dir, f)),
);
const problems = [];

for (const file of files) {
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const report = (node, what) => {
    const { line } = source.getLineAndCharacterOfPosition(node.getStart());
    problems.push(`${file}:${line + 1}: ${what}: ${node.getText().slice(0, 80)}`);
  };
  const visit = (node) => {
    if (ts.isStringLiteral(node) && node.text.includes("${")) report(node, "template code in a plain string");
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "t" && node.arguments.length === 2) {
      const note = node.arguments[1];
      if (/<[a-z/]/i.test(note.getText())) report(note, "markup in a hover note (shown as plain text)");
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
}

if (problems.length) {
  console.error(`content-check: ${problems.length} problem(s)\n${problems.join("\n")}`);
  process.exit(1);
}
console.log(`content-check: ${files.length} files clean`);
