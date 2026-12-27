// Generates crisp og.jpg (1200x630), icon-192.png, icon-512.png via headless Chromium
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("/workspace/site10-research/enc/node_modules/playwright");
const REPO = "/workspace/tier1-portfolio/repos/keytumbler";

const fontSpace = fs.readFileSync(path.join(REPO, "fonts/space-grotesk-latin-700-normal.woff2")).toString("base64");
const fontMono = fs.readFileSync(path.join(REPO, "fonts/jetbrains-mono-latin-600-normal.woff2")).toString("base64");
const fontSans = fs.readFileSync(path.join(REPO, "fonts/plus-jakarta-sans-latin-600-normal.woff2")).toString("base64");

const ogHtml = `<!doctype html>
<html><head><meta charset="utf-8"><style>
@font-face { font-family: "Space Grotesk"; font-weight: 700; src: url("data:font/woff2;base64,${fontSpace}") format("woff2"); }
@font-face { font-family: "JetBrains Mono"; font-weight: 600; src: url("data:font/woff2;base64,${fontMono}") format("woff2"); }
@font-face { font-family: "Plus Jakarta Sans"; font-weight: 600; src: url("data:font/woff2;base64,${fontSans}") format("woff2"); }
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  width: 1200px; height: 630px; background: #ECEEF0;
  font-family: "Plus Jakarta Sans", sans-serif;
  display: flex; align-items: center; justify-content: center;
}
.frame {
  width: 1104px; height: 540px; background: #FFFFFF;
  border: 2px solid #C8D0D8; border-radius: 20px;
  padding: 44px 48px; display: flex; flex-direction: column; justify-content: space-between;
}
.top { display: flex; align-items: center; justify-content: space-between; }
.brand { display: flex; align-items: center; gap: 14px; font-family: "Space Grotesk", sans-serif; font-size: 32px; font-weight: 700; color: #14191F; }
.pill { background: #144E63; color: #FFFFFF; padding: 10px 20px; border-radius: 999px; font-size: 17px; font-weight: 600; }
h1 { font-family: "Space Grotesk", sans-serif; font-size: 50px; font-weight: 700; color: #14191F; line-height: 1.12; letter-spacing: -0.025em; }
.barrel {
  background: #1D232A; border-radius: 16px; padding: 18px 22px;
  display: flex; align-items: center; gap: 14px;
}
.notch { width: 8px; height: 64px; border-radius: 4px; background: linear-gradient(180deg, #9E650F, #F2C15A, #9E650F); }
.win {
  flex: 1; background: #13181D; border-radius: 10px; padding: 18px 24px;
  font-family: "JetBrains Mono", monospace; font-size: 34px; font-weight: 600; letter-spacing: 0.05em;
}
.l { color: #F8FAFC; } .d { color: #F2C15A; } .s { color: #7AD7C7; }
.foot { display: flex; align-items: center; justify-content: space-between; font-size: 20px; color: #45505C; }
.url { font-family: "JetBrains Mono", monospace; color: #144E63; font-weight: 600; }
</style></head>
<body>
  <div class="frame">
    <div class="top">
      <div class="brand">
        <svg viewBox="0 0 64 64" width="44" height="44"><rect x="2" y="2" width="60" height="60" rx="14" fill="#1D232A"/><rect x="6" y="20" width="5" height="24" rx="2" fill="#B87914"/><rect x="53" y="20" width="5" height="24" rx="2" fill="#B87914"/><rect x="14" y="16" width="36" height="32" rx="6" fill="#13181D"/><rect x="20" y="24" width="12" height="5" rx="2" fill="#F8FAFC"/><rect x="35" y="24" width="9" height="5" rx="2" fill="#F2C15A"/><rect x="20" y="34" width="9" height="5" rx="2" fill="#7AD7C7"/><rect x="32" y="34" width="12" height="5" rx="2" fill="#F8FAFC"/></svg>
        Keytumbler
      </div>
      <div class="pill">100% Browser CSPRNG · Zero Storage</div>
    </div>
    <h1>Cryptographic Passwords, Diceware &amp; API Keys</h1>
    <div class="barrel">
      <div class="notch"></div>
      <div class="win"><span class="l">K</span><span class="d">7</span><span class="l">mQ</span><span class="s">#</span><span class="l">vP</span><span class="d">9</span><span class="s">@</span><span class="l">tR</span><span class="d">4</span><span class="l">xW</span><span class="s">!</span><span class="l">nB</span><span class="d">2</span><span class="l">zL</span></div>
      <div class="notch"></div>
    </div>
    <div class="foot">
      <span>103.1+ bits Shannon entropy · Passwords · Passphrases · Wi-Fi · PIN · Strength Checker</span>
      <span class="url">keytumbler.vercel.app</span>
    </div>
  </div>
</body></html>`;

const iconSvg = fs.readFileSync(path.join(REPO, "favicon.svg"), "utf8");

const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(ogHtml, { waitUntil: "networkidle" });
  await page.screenshot({ path: path.join(REPO, "og.jpg"), type: "jpeg", quality: 92 });

  for (const size of [192, 512]) {
    const p = await browser.newPage({ viewport: { width: size, height: size } });
    await p.setContent(`<!doctype html><html><body style="margin:0;width:${size}px;height:${size}px;">${iconSvg.replace("<svg ", `<svg width="${size}" height="${size}" `)}</body></html>`);
    await p.screenshot({ path: path.join(REPO, `icon-${size}.png`), type: "png" });
    await p.close();
  }
} finally {
  await browser.close();
}
console.log("Generated og.jpg (1200x630), icon-192.png, icon-512.png");
