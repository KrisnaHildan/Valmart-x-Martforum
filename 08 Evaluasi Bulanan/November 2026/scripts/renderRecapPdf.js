const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const chromeCandidates = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
];
const browserBin = chromeCandidates.find((p) => fs.existsSync(p));
if (!browserBin) {
  console.error("ERROR: Chrome or Edge executable not found.");
  process.exit(1);
}

const novDir = path.join(__dirname, "..");
const htmlPath = path.join(novDir, "Recap Evaluasi Event dan Konten November 2026.html");
const tempPdf = path.join(process.env.TEMP, "recap_nov_2026_temp.pdf");
const destPdf = path.join(novDir, "Recap Evaluasi Event dan Konten November 2026.pdf");

if (!fs.existsSync(htmlPath)) {
  console.error("ERROR: HTML source not found at:", htmlPath);
  process.exit(1);
}

if (fs.existsSync(tempPdf)) {
  try {
    fs.unlinkSync(tempPdf);
  } catch (e) {}
}

const EXPECTED_SLIDES = 11;
const fileUrl = "file:///" + htmlPath.replace(/\\/g, "/").replace(/ /g, "%20");
const cmd = `"${browserBin}" --headless --disable-gpu --disable-software-rasterizer --disable-extensions --no-sandbox --disable-dev-shm-usage --run-all-compositor-stages-before-draw --virtual-time-budget=5000 --print-to-pdf="${tempPdf}" --print-to-pdf-no-header "${fileUrl}"`;

console.log(`Rendering ${EXPECTED_SLIDES}-slide presentation PDF using:`, browserBin);
execSync(cmd, { stdio: "inherit" });

if (!fs.existsSync(tempPdf)) {
  console.error("ERROR: Temporary PDF was not generated.");
  process.exit(1);
}

fs.copyFileSync(tempPdf, destPdf);
const size = fs.statSync(destPdf).size;
const pdfContent = fs.readFileSync(destPdf, "latin1");
const pageMatches = pdfContent.match(/\/Type\s*\/Page\b/g) || [];
const pageCount = pageMatches.length;

console.log("PDF generated:", destPdf);
console.log("File size:", size, "bytes");
console.log("TOTAL VERIFIED SLIDES IN PDF:", pageCount);

if (size <= 0 || pageCount !== EXPECTED_SLIDES) {
  console.error(`ERROR: Expected exactly ${EXPECTED_SLIDES} pages in PDF, got:`, pageCount);
  process.exit(1);
}
