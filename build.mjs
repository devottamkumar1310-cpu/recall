import { cpSync, copyFileSync, readFileSync, writeFileSync } from "node:fs";
cpSync("src", "dist", { recursive: true });
for (const [file, output] of Object.entries({
  "pdfjs-dist/build/pdf.min.mjs": "pdf.min.mjs",
  "pdfjs-dist/build/pdf.worker.min.mjs": "pdf.worker.min.mjs",
  "lucide/dist/umd/lucide.min.js": "lucide.min.js",
  "fflate/umd/index.js": "zip.js",
  "@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2":
    "font.woff2",
}))
  copyFileSync("node_modules/" + file, "dist/" + output);
writeFileSync(
  "dist/licenses.txt",
  [
    "@mlc-ai/web-llm",
    "pdfjs-dist",
    "lucide",
    "fflate",
    "@fontsource-variable/dm-sans",
  ]
    .map((p) => readFileSync("node_modules/" + p + "/LICENSE", "utf8"))
    .join(""),
);
import { mkdirSync, readdirSync, rmSync, existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
copyFileSync("node_modules/@mlc-ai/web-llm/lib/index.js", "dist/webllm.mjs");
const types = {
  js: "text/javascript",
  mjs: "text/javascript",
  html: "text/html; charset=utf-8",
  css: "text/css",
  txt: "text/plain",
  woff2: "font/woff2",
};
let assets = {};
for (const file of readdirSync("dist")) {
  const type = types[file.split(".").pop()];
  if (type)
    assets[file] = [
      type,
      gzipSync(readFileSync("dist/" + file), { level: 9 }).toString("base64"),
    ];
}
mkdirSync("dist/server", { recursive: true });
writeFileSync(
  "dist/server/index.js",
  readFileSync("worker.mjs", "utf8") +
    "\nconst assets=" +
    JSON.stringify(assets),
);
cpSync("drizzle", "dist/drizzle", { recursive: true });
if (existsSync(".openai/hosting.json")) {
  mkdirSync("dist/.openai", { recursive: true });
  copyFileSync(".openai/hosting.json", "dist/.openai/hosting.json");
}
