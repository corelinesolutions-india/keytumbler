// Keytumbler 1200x630 PNG Policy & Entropy Audit Card Renderer
// SECURITY INVARIANT: Never renders or accepts any generated password/secret!
// Only renders policy parameters, entropy bits, crack-time estimate, and site URL.

import { computePolicyEntropy, getEntropyTier, formatCrackTime, describePolicy } from "./crypto.js";

export function renderPolicyCardCanvas(policy, pageTitle = "Keytumbler Password Policy") {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext("2d");

  const ent = computePolicyEntropy(policy);
  const tier = getEntropyTier(ent.bits);
  const offlineCrack = formatCrackTime(ent.bits, 1e11);
  const onlineCrack = formatCrackTime(ent.bits, 100);
  const summary = describePolicy(policy);

  // Desk background (#ECEEF0)
  ctx.fillStyle = "#ECEEF0";
  ctx.fillRect(0, 0, 1200, 630);

  // Subtle machined grid hairline
  ctx.strokeStyle = "#D5DCE2";
  ctx.lineWidth = 1;
  for (let x = 40; x < 1200; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 630);
    ctx.stroke();
  }

  // Outer card frame (#FFFFFF)
  roundRect(ctx, 48, 44, 1104, 542, 18);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = "#C8D0D8";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Header brand mark + title
  roundRect(ctx, 88, 82, 44, 44, 10);
  ctx.fillStyle = "#1D232A";
  ctx.fill();
  ctx.fillStyle = "#F2C15A";
  ctx.fillRect(98, 97, 24, 5);
  ctx.fillStyle = "#7AD7C7";
  ctx.fillRect(98, 107, 16, 5);

  ctx.fillStyle = "#14191F";
  ctx.font = '700 28px "Space Grotesk", sans-serif';
  ctx.fillText("Keytumbler", 148, 113);

  // Zero-secrets badge on top right
  roundRect(ctx, 804, 82, 308, 42, 21);
  ctx.fillStyle = "#E6F4F1";
  ctx.fill();
  ctx.strokeStyle = "#0E7C5B";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = "#0B5D44";
  ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText("ZERO PASSWORDS STORED", 846, 109);

  // Policy heading
  ctx.fillStyle = "#14191F";
  ctx.font = '700 38px "Space Grotesk", sans-serif';
  ctx.fillText(truncateText(pageTitle, 44), 88, 186);

  // Gunmetal Cipher Policy Barrel (shows POLICY SPEC only — never a secret!)
  roundRect(ctx, 88, 214, 1024, 118, 14);
  ctx.fillStyle = "#1D232A";
  ctx.fill();

  // Brass alignment notches
  ctx.fillStyle = "#B87914";
  ctx.fillRect(88, 246, 8, 54);
  ctx.fillRect(1104, 246, 8, 54);

  // Recessed spec window
  roundRect(ctx, 116, 232, 968, 82, 8);
  ctx.fillStyle = "#13181D";
  ctx.fill();

  ctx.fillStyle = "#F2C15A";
  ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText("ACTIVE POLICY RECIPE (NO SECRET PRINTED)", 140, 260);

  ctx.fillStyle = "#F8FAFC";
  ctx.font = '600 26px "JetBrains Mono", monospace';
  ctx.fillText(truncateText(summary, 56), 140, 297);

  // 3 metric tiles below barrel
  const tiles = [
    { label: "SHANNON ENTROPY", value: `${ent.bits.toFixed(1)} bits`, sub: `${tier.label} tier · ${ent.unitLabel}`, accent: tier.color },
    { label: "OFFLINE GPU (100B/s)", value: offlineCrack, sub: "Average 50% keyspace search", accent: "#144E63" },
    { label: "ONLINE THROTTLED", value: onlineCrack, sub: "100 guesses/sec rate limit", accent: "#0E7C5B" },
  ];

  tiles.forEach((t, i) => {
    const x = 88 + i * 352;
    const y = 362;
    roundRect(ctx, x, y, 320, 134, 12);
    ctx.fillStyle = "#F8FAFC";
    ctx.fill();
    ctx.strokeStyle = "#C8D0D8";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#45505C";
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(t.label, x + 20, y + 32);

    ctx.fillStyle = t.accent;
    ctx.font = '700 32px "Space Grotesk", sans-serif';
    ctx.fillText(truncateText(t.value, 18), x + 20, y + 78);

    ctx.fillStyle = "#45505C";
    ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(truncateText(t.sub, 34), x + 20, y + 110);
  });

  // 5-segment vault bar + footer URL
  for (let s = 0; s < 5; s++) {
    roundRect(ctx, 88 + s * 66, 526, 58, 12, 6);
    ctx.fillStyle = s < tier.segments ? tier.color : "#D5DCE2";
    ctx.fill();
  }

  ctx.fillStyle = "#45505C";
  ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText("CSPRNG window.crypto.getRandomValues()", 440, 538);

  ctx.fillStyle = "#144E63";
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText("keytumbler.vercel.app", 880, 538);

  return canvas;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function truncateText(str, max) {
  const s = String(str || "");
  return s.length > max ? s.slice(0, max - 1) + "…" : s;
}
