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
  ["pdfjs-dist", "lucide", "fflate", "@fontsource-variable/dm-sans"]
    .map((p) => readFileSync("node_modules/" + p + "/LICENSE", "utf8"))
    .join(""),
);
