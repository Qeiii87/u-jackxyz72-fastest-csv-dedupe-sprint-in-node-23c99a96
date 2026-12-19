// Writes /output/entry.txt: the main.mjs CSV dedupe program being judged.
// One read, one Set pass over whole lines, one write. The header is the
// first row kept, so it is printed once unchanged and any later row equal
// to it is dropped as a duplicate; first occurrences keep original order.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const entry = `// main.mjs - CSV dedupe: one read, one Set pass, one write.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";

const id = process.argv[2];
const name = id ? id + ".in" : readdirSync("/input").find((f) => f.endsWith(".in"));
if (!name) throw new Error("no .in file in /input");

const lines = readFileSync("/input/" + name, "utf8").split("\\n");
if (lines.at(-1) === "") lines.pop(); // final-newline artifact
const tail = lines.at(-1);
if (lines.length > 1 && (tail === "" || tail === "\\r")) lines.pop(); // trailing empty line

// Header enters the Set first, so it prints once; size-after-add
// is one hash lookup per row, not has() + add().
const seen = new Set();
const out = [];
for (const row of lines) {
  const before = seen.size;
  seen.add(row);
  if (seen.size !== before) out.push(row);
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/" + name.slice(0, -3) + ".out",
  out.length ? out.join("\\n") + "\\n" : "");
`;

try {
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", entry);
} catch {
  const local = join(dirname(fileURLToPath(import.meta.url)), "output");
  mkdirSync(local, { recursive: true });
  writeFileSync(join(local, "entry.txt"), entry);
}
