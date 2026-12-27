// Keytumbler 100% Client-Side CSPRNG Engine
// Uses ONLY globalThis.crypto.getRandomValues() with unbiased rejection sampling.
// ZERO insecure PRNG calls. ZERO secret persistence.

import { WORDLIST } from "./wordlist.js";

const UINT32_RANGE = 0x100000000; // 2^32

export const CHARSETS = Object.freeze({
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{}|;:,.?~",
});

export const AMBIGUOUS_RE = /[0O1lI|]/g;

export const COMMON_PASSWORDS = new Set([
  "123456", "password", "12345678", "qwerty", "123456789", "12345", "1234",
  "111111", "1234567", "dragon", "123123", "baseball", "abc123", "football",
  "monkey", "letmein", "696969", "shadow", "master", "666666", "qwertyuiop",
  "123321", "mustang", "1234567890", "michael", "654321", "superman", "1qaz2wsx",
  "7777777", "121212", "000000", "qazwsx", "123qwe", "killer", "trustno1",
  "jordan", "jennifer", "zxcvbnm", "asdfgh", "hunter", "buster", "soccer",
  "harley", "batman", "andrew", "tigger", "sunshine", "iloveyou", "2000",
  "charlie", "robert", "thomas", "hockey", "ranger", "daniel", "starwars",
  "klaster", "112233", "george", "computer", "michelle", "jessica", "pepper",
  "1111", "zxcvbn", "555555", "11111111", "131313", "freedom", "777777",
  "pass", "maggie", "159753", "aaaaaa", "ginger", "princess", "joshua",
  "cheese", "amanda", "summer", "love", "ashley", "nicole", "chelsea",
  "biteme", "matthew", "access", "yankees", "987654321", "dallas", "austin",
  "thunder", "taylor", "matrix", "admin", "welcome", "password1", "qwerty123",
  "p@ssw0rd", "passw0rd", "admin123", "root", "toor", "changeme", "default"
]);

export const DEFAULT_POLICY = Object.freeze({
  mode: "password", // "password" | "passphrase" | "pin" | "apikey" | "checker"
  length: 16,       // password (8..64) or pin (4..12)
  upper: true,
  lower: true,
  digits: true,
  symbols: true,
  noAmbiguous: false,
  words: 5,         // passphrase (3..10)
  separator: "-",   // "-" | "." | "_" | " "
  titleCase: false,
  appendDigit: false,
  apiFormat: "hex", // "hex" | "base64url"
  apiBits: 256,     // 128 | 256 | 384 | 512
});

/**
 * Unbiased cryptographically secure random integer in [0, max).
 * Uses rejection sampling on 32-bit unsigned CSPRNG values to eliminate modulo bias.
 */
export function randomInt(max) {
  if (!Number.isInteger(max) || max <= 0 || max > UINT32_RANGE) {
    throw new RangeError("max must be a positive integer <= 2^32");
  }
  if (max === 1) return 0;
  const limit = UINT32_RANGE - (UINT32_RANGE % max);
  const buf = new Uint32Array(1);
  while (true) {
    globalThis.crypto.getRandomValues(buf);
    const val = buf[0];
    if (val < limit) return val % max;
  }
}

/**
 * Cryptographic Fisher-Yates shuffle (in-place on copy).
 */
export function secureShuffle(arr) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

/**
 * Sanitize and clamp any policy object. Never accepts or retains secrets.
 */
export function sanitizePolicy(raw = {}, fallback = DEFAULT_POLICY) {
  const base = { ...DEFAULT_POLICY, ...fallback };
  const modes = ["password", "passphrase", "pin", "apikey", "checker"];
  const mode = modes.includes(raw.mode) ? raw.mode : base.mode;

  const minLen = mode === "pin" ? 4 : 8;
  const maxLen = mode === "pin" ? 12 : 64;
  let length = Number.isInteger(Number(raw.length)) ? Math.round(Number(raw.length)) : base.length;
  length = Math.max(minLen, Math.min(maxLen, length));

  let upper = typeof raw.upper === "boolean" ? raw.upper : base.upper;
  let lower = typeof raw.lower === "boolean" ? raw.lower : base.lower;
  let digits = typeof raw.digits === "boolean" ? raw.digits : base.digits;
  let symbols = typeof raw.symbols === "boolean" ? raw.symbols : base.symbols;
  if (!upper && !lower && !digits && !symbols) {
    lower = true;
  }

  const noAmbiguous = typeof raw.noAmbiguous === "boolean" ? raw.noAmbiguous : base.noAmbiguous;
  let words = Number.isInteger(Number(raw.words)) ? Math.round(Number(raw.words)) : base.words;
  words = Math.max(3, Math.min(10, words));

  const seps = ["-", ".", "_", " "];
  const separator = seps.includes(raw.separator) ? raw.separator : base.separator;
  const titleCase = typeof raw.titleCase === "boolean" ? raw.titleCase : base.titleCase;
  const appendDigit = typeof raw.appendDigit === "boolean" ? raw.appendDigit : base.appendDigit;

  const apiFormat = raw.apiFormat === "base64url" ? "base64url" : (raw.apiFormat === "hex" ? "hex" : base.apiFormat);
  const validBits = [128, 256, 384, 512];
  const apiBits = validBits.includes(Number(raw.apiBits)) ? Number(raw.apiBits) : base.apiBits;

  return {
    mode,
    length,
    upper,
    lower,
    digits,
    symbols,
    noAmbiguous,
    words,
    separator,
    titleCase,
    appendDigit,
    apiFormat,
    apiBits,
  };
}

/**
 * Build active character classes and combined pool for password mode.
 */
export function buildPasswordPool(policy) {
  const p = sanitizePolicy(policy);
  const classes = [];
  const filter = (s) => (p.noAmbiguous ? s.replace(AMBIGUOUS_RE, "") : s);

  if (p.upper) classes.push(filter(CHARSETS.upper));
  if (p.lower) classes.push(filter(CHARSETS.lower));
  if (p.digits) classes.push(filter(CHARSETS.digits));
  if (p.symbols) classes.push(filter(CHARSETS.symbols));

  const nonEmpty = classes.filter((c) => c.length > 0);
  if (nonEmpty.length === 0) {
    nonEmpty.push(filter(CHARSETS.lower));
  }
  const combined = nonEmpty.join("");
  return { classes: nonEmpty, pool: combined };
}

/**
 * Generate a single secret according to policy.
 */
export function generateSecret(policy) {
  const p = sanitizePolicy(policy);

  if (p.mode === "passphrase") {
    const picked = [];
    for (let i = 0; i < p.words; i++) {
      let w = WORDLIST[randomInt(WORDLIST.length)];
      if (p.titleCase) {
        w = w.charAt(0).toUpperCase() + w.slice(1);
      }
      picked.push(w);
    }
    let result = picked.join(p.separator);
    if (p.appendDigit) {
      result += String(randomInt(10));
    }
    return result;
  }

  if (p.mode === "pin") {
    let pin = "";
    for (let i = 0; i < p.length; i++) {
      pin += CHARSETS.digits[randomInt(10)];
    }
    return pin;
  }

  if (p.mode === "apikey") {
    const bytes = new Uint8Array(p.apiBits / 8);
    globalThis.crypto.getRandomValues(bytes);
    if (p.apiFormat === "base64url") {
      let bin = "";
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    }
    let hex = "";
    for (let i = 0; i < bytes.length; i++) {
      hex += bytes[i].toString(16).padStart(2, "0");
    }
    return hex;
  }

  // Default: password mode
  const { classes, pool } = buildPasswordPool(p);
  const chars = [];
  // Guarantee at least one character from each enabled class
  for (let i = 0; i < classes.length && chars.length < p.length; i++) {
    const cls = classes[i];
    chars.push(cls[randomInt(cls.length)]);
  }
  while (chars.length < p.length) {
    chars.push(pool[randomInt(pool.length)]);
  }
  return secureShuffle(chars).join("");
}

/**
 * Generate a batch of N independent secrets.
 */
export function generateBatch(policy, count = 5) {
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push(generateSecret(policy));
  }
  return out;
}

/**
 * Exact Shannon entropy calculation for a policy.
 */
export function computePolicyEntropy(policy) {
  const p = sanitizePolicy(policy);
  if (p.mode === "passphrase") {
    const wordBits = p.words * Math.log2(WORDLIST.length);
    const digitBits = p.appendDigit ? Math.log2(10) : 0;
    const bits = wordBits + digitBits;
    return {
      bits,
      poolSize: WORDLIST.length,
      unitLabel: `${p.words} words (${WORDLIST.length}-word list)${p.appendDigit ? " + 1 digit" : ""}`,
    };
  }
  if (p.mode === "pin") {
    return {
      bits: p.length * Math.log2(10),
      poolSize: 10,
      unitLabel: `${p.length} digits (pool 10)`,
    };
  }
  if (p.mode === "apikey") {
    const poolSize = p.apiFormat === "base64url" ? 64 : 16;
    const charLen = p.apiFormat === "base64url" ? Math.ceil((p.apiBits / 8) * 4 / 3) : p.apiBits / 4;
    return {
      bits: p.apiBits,
      poolSize,
      unitLabel: `${p.apiBits}-bit ${p.apiFormat} (${charLen} chars)`,
    };
  }
  const { pool } = buildPasswordPool(p);
  return {
    bits: p.length * Math.log2(pool.length),
    poolSize: pool.length,
    unitLabel: `${p.length} chars (pool ${pool.length})`,
  };
}

/**
 * Map entropy bits to strength tier (5-segment vault gauge).
 */
export function getEntropyTier(bits) {
  if (bits < 40) return { label: "Weak", segments: 1, color: "#B91C1C", code: "weak" };
  if (bits < 60) return { label: "Fair", segments: 2, color: "#B45309", code: "fair" };
  if (bits < 80) return { label: "Strong", segments: 3, color: "#0E7C5B", code: "strong" };
  if (bits < 120) return { label: "Vault", segments: 4, color: "#144E63", code: "vault" };
  return { label: "Vault+", segments: 5, color: "#144E63", code: "vault" };
}

/**
 * Format brute-force crack time for average 50% keyspace search: 2^(bits - 1) / guessesPerSecond.
 */
export function formatCrackTime(bits, guessesPerSecond) {
  if (!Number.isFinite(bits) || bits <= 0) return "Instant";
  const log10Seconds = (bits - 1) * Math.LOG10E * Math.LN2 - Math.log10(guessesPerSecond);
  if (log10Seconds < 0) return "< 1 second";
  if (log10Seconds > 20) return "> 1 trillion years";

  const seconds = Math.pow(10, log10Seconds);
  if (seconds < 60) return `${Math.max(1, Math.round(seconds))} sec`;
  const minutes = seconds / 60;
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const hours = minutes / 60;
  if (hours < 24) return `${Math.round(hours)} hr`;
  const days = hours / 24;
  if (days < 365.25) return `${Math.round(days)} days`;
  const years = days / 365.25;
  if (years < 1000) return `${years < 10 ? years.toFixed(1) : Math.round(years)} years`;
  if (years < 1e6) return `${(years / 1e3).toFixed(1)} thousand yrs`;
  if (years < 1e9) return `${(years / 1e6).toFixed(1)} million yrs`;
  if (years < 1e12) return `${(years / 1e9).toFixed(1)} billion yrs`;
  return "> 1 trillion years";
}

/**
 * Offline local password strength analyzer (zero network, zero storage).
 */
export function analyzePassword(input) {
  const s = typeof input === "string" ? input : "";
  if (s.length === 0) {
    return {
      length: 0,
      poolSize: 0,
      rawBits: 0,
      effectiveBits: 0,
      tier: getEntropyTier(0),
      offlineCrack: "Instant",
      onlineCrack: "Instant",
      warnings: ["Type or paste a password above to run an offline entropy check."],
      classes: { lower: false, upper: false, digits: false, symbols: false, nonAscii: false },
    };
  }

  const hasLower = /[a-z]/.test(s);
  const hasUpper = /[A-Z]/.test(s);
  const hasDigits = /[0-9]/.test(s);
  const hasSymbols = /[^a-zA-Z0-9\s]/.test(s);
  const hasSpace = /\s/.test(s);
  const hasNonAscii = /[^\x00-\x7F]/.test(s);

  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasDigits) poolSize += 10;
  if (hasSymbols) poolSize += 32;
  if (hasSpace) poolSize += 1;
  if (hasNonAscii) poolSize += 64;
  if (poolSize === 0) poolSize = 10;

  const rawBits = s.length * Math.log2(poolSize);
  let penalty = 0;
  const warnings = [];
  const lower = s.toLowerCase();

  if (COMMON_PASSWORDS.has(lower)) {
    penalty += Math.max(rawBits - 8, 40);
    warnings.push("Matches a widely leaked common password — replace immediately.");
  }

  // Repeated characters (e.g. "aaaa" or "1111")
  if (/(.)\1{2,}/.test(s)) {
    penalty += 14;
    warnings.push("Contains repeated identical characters, which sharply reduces guessing cost.");
  }

  // Sequential runs (abc, 1234, qwerty)
  const walks = ["abcdefghijklmnopqrstuvwxyz", "01234567890", "qwertyuiop", "asdfghjkl", "zxcvbnm"];
  let hasWalk = false;
  for (const walk of walks) {
    for (let i = 0; i <= walk.length - 4; i++) {
      const sub = walk.slice(i, i + 4);
      const rev = sub.split("").reverse().join("");
      if (lower.includes(sub) || lower.includes(rev)) {
        hasWalk = true;
        break;
      }
    }
    if (hasWalk) break;
  }
  if (hasWalk) {
    penalty += 16;
    warnings.push("Contains a sequential or keyboard-walk pattern (e.g., 1234 or qwerty).");
  }

  // Year pattern
  if (/(19[5-9]\d|20[0-2]\d)/.test(s) && s.length < 16) {
    penalty += 8;
    warnings.push("Includes a calendar year, which attackers test early in rule-based lists.");
  }

  if (s.length < 12) {
    warnings.push("Shorter than 12 characters; aim for 16+ random characters or 5+ Diceware words.");
  }

  // Unique character ratio check
  const uniqueChars = new Set(s).size;
  if (s.length >= 6 && uniqueChars <= Math.ceil(s.length / 3)) {
    penalty += 18;
    warnings.push("Very low character variety — too few unique characters.");
  }

  const effectiveBits = Math.max(0, rawBits - penalty);
  const tier = getEntropyTier(effectiveBits);
  if (warnings.length === 0 && effectiveBits >= 80) {
    warnings.push("No common patterns detected; entropy meets vault-grade offline resistance.");
  } else if (warnings.length === 0) {
    warnings.push("No obvious dictionary patterns detected; adding length increases margin.");
  }

  return {
    length: s.length,
    poolSize,
    rawBits,
    effectiveBits,
    tier,
    offlineCrack: formatCrackTime(effectiveBits, 1e11), // 100B guesses/sec fast GPU cluster
    onlineCrack: formatCrackTime(effectiveBits, 100),   // 100 guesses/sec online throttled
    warnings,
    classes: { lower: hasLower, upper: hasUpper, digits: hasDigits, symbols: hasSymbols, nonAscii: hasNonAscii },
  };
}

/**
 * Policy-only #s= share hash encoder.
 * Structurally excludes any password or secret.
 */
export function encodePolicyHash(policy) {
  const p = sanitizePolicy(policy);
  const compact = {
    v: 1,
    m: p.mode,
    l: p.length,
    u: p.upper ? 1 : 0,
    lo: p.lower ? 1 : 0,
    d: p.digits ? 1 : 0,
    s: p.symbols ? 1 : 0,
    na: p.noAmbiguous ? 1 : 0,
    w: p.words,
    sep: p.separator,
    tc: p.titleCase ? 1 : 0,
    ad: p.appendDigit ? 1 : 0,
    af: p.apiFormat,
    ab: p.apiBits,
  };
  const json = JSON.stringify(compact);
  const b64 = btoa(json).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return "#s=" + b64;
}

/**
 * Policy-only #s= share hash decoder with strict validation and damaged-hash detection.
 */
export function decodePolicyHash(hashStr, fallback = DEFAULT_POLICY) {
  if (!hashStr || !hashStr.startsWith("#s=")) {
    return { present: false, ok: true, policy: sanitizePolicy(fallback) };
  }
  const token = hashStr.slice(3).trim();
  if (!token || !/^[A-Za-z0-9_-]{8,400}$/.test(token)) {
    return {
      present: true,
      ok: false,
      error: "That shared policy link could not be read — left as default.",
      policy: sanitizePolicy(fallback),
    };
  }
  try {
    const pad = token.length % 4 === 0 ? "" : "=".repeat(4 - (token.length % 4));
    const json = atob(token.replace(/-/g, "+").replace(/_/g, "/") + pad);
    const obj = JSON.parse(json);
    if (!obj || typeof obj !== "object" || obj.v !== 1) {
      throw new Error("bad version");
    }
    const validModes = ["password", "passphrase", "pin", "apikey", "checker"];
    if (!validModes.includes(obj.m)) {
      throw new Error("bad mode");
    }
    const parsed = sanitizePolicy(
      {
        mode: obj.m,
        length: obj.l,
        upper: obj.u === 1,
        lower: obj.lo === 1,
        digits: obj.d === 1,
        symbols: obj.s === 1,
        noAmbiguous: obj.na === 1,
        words: obj.w,
        separator: obj.sep,
        titleCase: obj.tc === 1,
        appendDigit: obj.ad === 1,
        apiFormat: obj.af,
        apiBits: obj.ab,
      },
      fallback
    );
    return { present: true, ok: true, policy: parsed };
  } catch {
    return {
      present: true,
      ok: false,
      error: "That shared policy link could not be read — left as default.",
      policy: sanitizePolicy(fallback),
    };
  }
}

/**
 * Human-readable policy summary (contains ONLY policy rules, never any secret).
 */
export function describePolicy(policy) {
  const p = sanitizePolicy(policy);
  if (p.mode === "passphrase") {
    const sepName = p.separator === " " ? "Space" : `"${p.separator}"`;
    const parts = [`${p.words}-word Diceware`, `sep ${sepName}`];
    if (p.titleCase) parts.push("Title Case");
    if (p.appendDigit) parts.push("+1 digit");
    return parts.join(" · ");
  }
  if (p.mode === "pin") {
    return `${p.length}-digit CSPRNG PIN (0–9)`;
  }
  if (p.mode === "apikey") {
    return `${p.apiBits}-bit ${p.apiFormat.toUpperCase()} secret token`;
  }
  const pools = [];
  if (p.upper) pools.push("A–Z");
  if (p.lower) pools.push("a–z");
  if (p.digits) pools.push("0–9");
  if (p.symbols) pools.push("!@#$");
  if (p.noAmbiguous) pools.push("No 0O1lI");
  return `${p.length} chars · ${pools.join(" + ")}`;
}
