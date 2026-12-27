import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The fridge complains about its owner: six hopeful checks a night for
// food that never spawns, while Tuesday's rice ages in plain sight.
// Gate is 1-280 chars on exactly one line; we aim well under 200.
// Revised: "spawned" gives the fridge a modern, human voice and pairs
// with Tuesday's rice so the complaint has both a habit and evidence.
const LIMIT = 280;

interface Candidate { line: string; human: number; punch: number }

const candidates: Candidate[] = [
  { line: "You check me six times a night hoping new food spawned, then blame me for the leftover rice ageing in there since Tuesday.", human: 5, punch: 5 },
  { line: "You open me at 2 a.m., stare like I owe you answers, then close me on the same leftover rice you have avoided since Tuesday.", human: 5, punch: 4 },
  { line: "I keep your cheese cold and your secrets colder, and you still introduce me to guests as 'basically empty'.", human: 4, punch: 4 },
  { line: "You bought one heroic bag of spinach and have been opening me daily to watch it slowly become soup.", human: 4, punch: 3 },
  { line: "Every night you visit me like a vending machine that might have restocked itself out of pity.", human: 3, punch: 4 },
];

function score(c: Candidate): number {
  if (c.line.length < 1 || c.line.length > LIMIT) return -1000;
  if (!/^[\x20-\x7e]+$/.test(c.line) || c.line.includes("\n")) return -1000;
  const text = c.line.toLowerCase();
  let s = c.human * 10 + c.punch * 10;
  if (text.includes("spawned")) s += 6;
  if (text.includes("tuesday")) s += 5;
  if (c.line.length >= 110 && c.line.length <= 200) s += 4;
  return s;
}

const winner = [...candidates].sort((a, b) => score(b) - score(a))[0].line;
if (winner.length > LIMIT) throw new Error("winner breaks the gate");

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, winner, "utf8");
const readBack = readFileSync(outPath, "utf8");
if (readBack !== winner) throw new Error("read-back mismatch");
console.log(`${readBack.length} chars: ${readBack}`);
