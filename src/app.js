// Keytumbler Interactive Workbench Controller
// Zero-Secret-Storage Invariant: Never writes generated secrets or checker inputs
// to localStorage, sessionStorage, cookies, URL hashes, or PNG cards.

import {
  DEFAULT_POLICY,
  sanitizePolicy,
  generateSecret,
  generateBatch,
  computePolicyEntropy,
  getEntropyTier,
  formatCrackTime,
  analyzePassword,
  encodePolicyHash,
  decodePolicyHash,
} from "./crypto.js";
import { renderPolicyCardCanvas } from "./card.js";

const STORAGE_KEY = "keytumbler_policy_v1";

// Mobile nav toggle (runs on all pages including About/Privacy/404)
(function initNav() {
  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
})();

// Service worker registration (offline PWA)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

// Workbench initialization (only on tool pages)
const root = document.getElementById("keytumbler-app");
if (root) {
  initWorkbench(root);
}

function readRoutePolicy(el) {
  const d = el.dataset;
  return sanitizePolicy({
    mode: d.mode || "password",
    length: d.length ? Number(d.length) : DEFAULT_POLICY.length,
    upper: d.upper !== undefined ? d.upper === "true" : DEFAULT_POLICY.upper,
    lower: d.lower !== undefined ? d.lower === "true" : DEFAULT_POLICY.lower,
    digits: d.digits !== undefined ? d.digits === "true" : DEFAULT_POLICY.digits,
    symbols: d.symbols !== undefined ? d.symbols === "true" : DEFAULT_POLICY.symbols,
    noAmbiguous: d.noAmbiguous === "true",
    words: d.words ? Number(d.words) : DEFAULT_POLICY.words,
    separator: d.separator !== undefined ? d.separator : DEFAULT_POLICY.separator,
    titleCase: d.titleCase === "true",
    appendDigit: d.appendDigit === "true",
    apiFormat: d.apiFormat || DEFAULT_POLICY.apiFormat,
    apiBits: d.apiBits ? Number(d.apiBits) : DEFAULT_POLICY.apiBits,
  });
}

function readSavedPolicy(fallback) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const obj = JSON.parse(raw);
    return sanitizePolicy(obj, fallback);
  } catch {
    return null;
  }
}

function savePolicyOnly(policy) {
  // Explicitly whitelist ONLY policy fields — structurally impossible to store secrets.
  const clean = sanitizePolicy(policy);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    return true;
  } catch {
    return false;
  }
}

function renderColorizedSecret(container, secret) {
  container.textContent = "";
  const frag = document.createDocumentFragment();
  for (const ch of secret) {
    const span = document.createElement("span");
    if (/[A-Za-z]/.test(ch)) {
      span.className = "g-letter";
    } else if (/[0-9]/.test(ch)) {
      span.className = "g-digit";
    } else if (ch === " ") {
      span.className = "g-space";
    } else {
      span.className = "g-symbol";
    }
    span.textContent = ch;
    frag.appendChild(span);
  }
  container.appendChild(frag);
}

async function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.left = "-9999px";
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(ta);
  return ok;
}

function initWorkbench(el) {
  const routeDefault = readRoutePolicy(el);
  const pageTitle = el.dataset.policyTitle || "Keytumbler Password Policy";

  let policy = { ...routeDefault };
  let isSharedView = false;
  let currentSecret = "";
  let batchOpen = true;
  let currentBatch = [];

  const statusBanner = document.getElementById("status-banner");
  const liveRegion = document.getElementById("sr-live");
  const readoutEl = document.getElementById("tumbler-readout");
  const copyBtn = document.getElementById("btn-copy");
  const rollBtn = document.getElementById("btn-roll");
  const batchToggleBtn = document.getElementById("btn-batch-toggle");
  const batchCard = document.getElementById("batch-card");
  const batchList = document.getElementById("batch-list");
  const batchRollBtn = document.getElementById("btn-batch-roll");
  const shareBtn = document.getElementById("btn-share-policy");
  const saveBtn = document.getElementById("btn-save-policy");
  const cardBtn = document.getElementById("btn-download-card");

  const entropyBitsEl = document.getElementById("entropy-bits");
  const entropyPoolEl = document.getElementById("entropy-pool");
  const tierPillEl = document.getElementById("tier-pill");
  const vaultBars = Array.from(document.querySelectorAll(".vault-seg"));
  const offlineCrackEl = document.getElementById("crack-offline");
  const onlineCrackEl = document.getElementById("crack-online");

  const lenReadout = document.getElementById("len-readout");
  const wordsReadout = document.getElementById("words-readout");

  // Checker-specific elements
  const checkerInput = document.getElementById("checker-input");
  const checkerToggleBtn = document.getElementById("btn-checker-toggle");
  const checkerClearBtn = document.getElementById("btn-checker-clear");
  const checkerReplaceBtn = document.getElementById("btn-checker-replace");
  const checkerFindingsEl = document.getElementById("checker-findings");

  function announce(msg, isOk = false) {
    if (liveRegion) liveRegion.textContent = msg;
    if (statusBanner) {
      statusBanner.textContent = msg;
      statusBanner.classList.toggle("ok", isOk);
      statusBanner.hidden = false;
    }
  }

  function clearBanner() {
    if (statusBanner) statusBanner.hidden = true;
  }

  // Check #s= policy hash FIRST (never writes to localStorage!)
  function applyHashIfPresent() {
    if (window.location.hash && window.location.hash.startsWith("#s=")) {
      const res = decodePolicyHash(window.location.hash, routeDefault);
      if (res.ok) {
        policy = res.policy;
        isSharedView = true;
        announce("Loaded shared policy settings from link (your saved default was not overwritten).", true);
      } else {
        policy = { ...routeDefault };
        isSharedView = false;
        announce(res.error, false);
      }
      return true;
    }
    return false;
  }

  // On fresh untouched load: NEVER write to localStorage!
  // Only read saved policy on homepage "/" if no #s= hash and saved policy exists
  const hadHash = applyHashIfPresent();
  if (!hadHash && window.location.pathname === "/") {
    const saved = readSavedPolicy(routeDefault);
    if (saved) {
      policy = saved;
    }
  }

  function syncModePanels() {
    const panels = el.querySelectorAll("[data-mode-panel]");
    panels.forEach((p) => {
      p.hidden = p.dataset.modePanel !== policy.mode;
    });
    el.querySelectorAll("[data-set-mode]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.setMode === policy.mode));
    });
  }

  function syncControls() {
    syncModePanels();
    if (lenReadout) lenReadout.textContent = `${policy.length} ${policy.mode === "pin" ? "digits" : "chars"}`;
    if (wordsReadout) wordsReadout.textContent = `${policy.words} words`;

    el.querySelectorAll("[data-len]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(Number(btn.dataset.len) === policy.length));
    });
    el.querySelectorAll("[data-words]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(Number(btn.dataset.words) === policy.words));
    });
    el.querySelectorAll("[data-sep]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.sep === policy.separator));
    });
    el.querySelectorAll("[data-toggle]").forEach((btn) => {
      const key = btn.dataset.toggle;
      btn.setAttribute("aria-pressed", String(Boolean(policy[key])));
    });
    el.querySelectorAll("[data-api-format]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.apiFormat === policy.apiFormat));
    });
    el.querySelectorAll("[data-api-bits]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(Number(btn.dataset.apiBits) === policy.apiBits));
    });
  }

  function updateGaugeFromBits(bits, poolText, offlineText, onlineText) {
    const tier = getEntropyTier(bits);
    if (entropyBitsEl) entropyBitsEl.textContent = `${bits.toFixed(1)} bits`;
    if (entropyPoolEl) entropyPoolEl.textContent = poolText;
    if (tierPillEl) {
      tierPillEl.textContent = tier.label;
      tierPillEl.style.background = tier.color;
    }
    vaultBars.forEach((seg, idx) => {
      seg.style.background = idx < tier.segments ? tier.color : "#DCE2E8";
    });
    if (offlineCrackEl) offlineCrackEl.textContent = offlineText;
    if (onlineCrackEl) onlineCrackEl.textContent = onlineText;
  }

  function renderBatch() {
    if (!batchList) return;
    currentBatch = generateBatch(policy, 5);
    batchList.textContent = "";
    currentBatch.forEach((item, idx) => {
      const li = document.createElement("li");
      li.className = "batch-item";
      const code = document.createElement("span");
      code.className = "batch-code";
      renderColorizedSecret(code, item);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "batch-copy";
      btn.textContent = "Copy";
      btn.setAttribute("aria-label", `Copy batch key ${idx + 1}`);
      btn.addEventListener("click", async () => {
        const ok = await copyText(item);
        btn.textContent = ok ? "Copied" : "Copy";
        if (liveRegion) liveRegion.textContent = `Copied batch key ${idx + 1} to clipboard.`;
        setTimeout(() => { btn.textContent = "Copy"; }, 1400);
      });
      li.appendChild(code);
      li.appendChild(btn);
      batchList.appendChild(li);
    });
  }

  function rollAndRender() {
    if (policy.mode === "checker") {
      updateChecker();
      return;
    }
    currentSecret = generateSecret(policy);
    if (readoutEl) {
      renderColorizedSecret(readoutEl, currentSecret);
    }
    const ent = computePolicyEntropy(policy);
    updateGaugeFromBits(
      ent.bits,
      ent.unitLabel,
      formatCrackTime(ent.bits, 1e11),
      formatCrackTime(ent.bits, 100)
    );
    if (batchOpen) {
      renderBatch();
    }
    syncControls();
  }

  function updateChecker() {
    if (!checkerInput) return;
    const val = checkerInput.value || "";
    const res = analyzePassword(val);
    updateGaugeFromBits(
      res.effectiveBits,
      res.length > 0 ? `${res.length} chars · pool ${res.poolSize}` : "0 chars · waiting for input",
      res.offlineCrack,
      res.onlineCrack
    );
    if (checkerFindingsEl) {
      checkerFindingsEl.textContent = "";
      res.warnings.forEach((w) => {
        const li = document.createElement("li");
        li.textContent = w;
        checkerFindingsEl.appendChild(li);
      });
    }
  }

  function onPolicyMutated() {
    isSharedView = false;
    clearBanner();
    // Save ONLY the policy recipe once the user actively interacts (never on untouched load)
    savePolicyOnly(policy);
    rollAndRender();
  }

  // Bind generator controls
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      if (!currentSecret) return;
      const ok = await copyText(currentSecret);
      const orig = copyBtn.dataset.origLabel || copyBtn.textContent;
      copyBtn.dataset.origLabel = orig;
      copyBtn.textContent = ok ? "Copied" : "Copy failed";
      if (liveRegion) liveRegion.textContent = ok ? "Copied credential to clipboard." : "Copy failed.";
      setTimeout(() => { copyBtn.textContent = orig; }, 1500);
    });
  }

  if (rollBtn) {
    rollBtn.addEventListener("click", () => {
      rollAndRender();
      if (liveRegion) liveRegion.textContent = "Generated fresh cryptographic credential.";
    });
  }

  if (batchToggleBtn && batchCard) {
    batchToggleBtn.addEventListener("click", () => {
      batchOpen = !batchOpen;
      batchCard.hidden = !batchOpen;
      batchToggleBtn.setAttribute("aria-pressed", String(batchOpen));
      if (batchOpen) renderBatch();
    });
  }

  if (batchRollBtn) {
    batchRollBtn.addEventListener("click", () => {
      renderBatch();
      if (liveRegion) liveRegion.textContent = "Generated 5 fresh keys.";
    });
  }

  // Mode switcher chips
  el.querySelectorAll("[data-set-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      policy = sanitizePolicy({ ...policy, mode: btn.dataset.setMode });
      onPolicyMutated();
    });
  });

  // Length preset chips
  el.querySelectorAll("[data-len]").forEach((btn) => {
    btn.addEventListener("click", () => {
      policy = sanitizePolicy({ ...policy, length: Number(btn.dataset.len) });
      onPolicyMutated();
    });
  });

  // Length step chips (-2 / +2)
  el.querySelectorAll("[data-len-step]").forEach((btn) => {
    btn.addEventListener("click", () => {
      policy = sanitizePolicy({ ...policy, length: policy.length + Number(btn.dataset.lenStep) });
      onPolicyMutated();
    });
  });

  // Word count chips
  el.querySelectorAll("[data-words]").forEach((btn) => {
    btn.addEventListener("click", () => {
      policy = sanitizePolicy({ ...policy, words: Number(btn.dataset.words) });
      onPolicyMutated();
    });
  });

  el.querySelectorAll("[data-words-step]").forEach((btn) => {
    btn.addEventListener("click", () => {
      policy = sanitizePolicy({ ...policy, words: policy.words + Number(btn.dataset.wordsStep) });
      onPolicyMutated();
    });
  });

  // Separator chips
  el.querySelectorAll("[data-sep]").forEach((btn) => {
    btn.addEventListener("click", () => {
      policy = sanitizePolicy({ ...policy, separator: btn.dataset.sep });
      onPolicyMutated();
    });
  });

  // Character-pool & passphrase boolean toggles
  el.querySelectorAll("[data-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.toggle;
      const next = { ...policy, [key]: !policy[key] };
      // Prevent disabling all 4 character pools in password mode
      if (!next.upper && !next.lower && !next.digits && !next.symbols) {
        announce("At least one character pool must remain enabled.", false);
        return;
      }
      policy = sanitizePolicy(next);
      onPolicyMutated();
    });
  });

  // API key format & bit-length chips
  el.querySelectorAll("[data-api-format]").forEach((btn) => {
    btn.addEventListener("click", () => {
      policy = sanitizePolicy({ ...policy, apiFormat: btn.dataset.apiFormat });
      onPolicyMutated();
    });
  });

  el.querySelectorAll("[data-api-bits]").forEach((btn) => {
    btn.addEventListener("click", () => {
      policy = sanitizePolicy({ ...policy, apiBits: Number(btn.dataset.apiBits) });
      onPolicyMutated();
    });
  });

  // Share policy-only #s= link (NEVER includes any password!)
  if (shareBtn) {
    shareBtn.addEventListener("click", async () => {
      const hash = encodePolicyHash(policy);
      const url = `${window.location.origin}${window.location.pathname}${hash}`;
      const ok = await copyText(url);
      announce(
        ok
          ? "Copied policy-only link (#s=). Contains only rules — zero passwords."
          : "Policy link ready in address bar.",
        true
      );
    });
  }

  // Explicit Save default policy
  if (saveBtn) {
    saveBtn.addEventListener("click", () => {
      const ok = savePolicyOnly(policy);
      announce(
        ok
          ? "Saved default policy settings locally (zero passwords stored)."
          : "Could not access localStorage in this browser context.",
        ok
      );
    });
  }

  // Download 1200x630 PNG Policy & Entropy Audit Card (ZERO secret printed!)
  if (cardBtn) {
    cardBtn.addEventListener("click", () => {
      const context = window.location.pathname.includes("wifi") ? "wifi" : "";
      const canvas = renderPolicyCardCanvas(policy, pageTitle, context);
      const link = document.createElement("a");
      link.download = `keytumbler-policy-${policy.mode}.png`;
      link.href = canvas.toDataURL("image/png");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      announce("Downloaded 1200×630 PNG Policy Audit Card (zero passwords included).", true);
    });
  }

  // Offline strength checker bindings
  if (checkerInput) {
    checkerInput.addEventListener("input", () => {
      clearBanner();
      updateChecker();
    });
  }

  if (checkerToggleBtn && checkerInput) {
    checkerToggleBtn.addEventListener("click", () => {
      const hidden = checkerInput.type === "password";
      checkerInput.type = hidden ? "text" : "password";
      checkerToggleBtn.textContent = hidden ? "Hide text" : "Show text";
      checkerToggleBtn.setAttribute("aria-pressed", String(hidden));
    });
  }

  if (checkerClearBtn && checkerInput) {
    checkerClearBtn.addEventListener("click", () => {
      checkerInput.value = "";
      updateChecker();
      checkerInput.focus();
    });
  }

  if (checkerReplaceBtn && checkerInput) {
    checkerReplaceBtn.addEventListener("click", async () => {
      const strong = generateSecret({ ...DEFAULT_POLICY, mode: "password", length: 20, upper: true, lower: true, digits: true, symbols: true });
      checkerInput.type = "text";
      checkerInput.value = strong;
      if (checkerToggleBtn) {
        checkerToggleBtn.textContent = "Hide text";
        checkerToggleBtn.setAttribute("aria-pressed", "true");
      }
      updateChecker();
      const ok = await copyText(strong);
      announce(ok ? "Generated & copied a 20-char replacement (nothing stored)." : "Generated a 20-char replacement locally.", true);
    });
  }

  // Keyboard shortcut: Space rolls a fresh secret when not typing in an input/button
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" && policy.mode !== "checker") {
      const tag = document.activeElement ? document.activeElement.tagName : "";
      if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "BUTTON" && tag !== "A") {
        e.preventDefault();
        rollAndRender();
      }
    }
  });

  window.addEventListener("hashchange", () => {
    if (applyHashIfPresent()) {
      rollAndRender();
    }
  });

  // Initial render (ZERO localStorage writes!)
  if (policy.mode === "checker") {
    syncControls();
    updateChecker();
  } else {
    rollAndRender();
  }
}
