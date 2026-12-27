// Keytumbler Unit Tests — CSPRNG, Entropy, Diceware, Strength Checker, #s= Policy & Zero-Secret Invariant
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { WORDLIST } from "../src/wordlist.js";
import {
  DEFAULT_POLICY,
  randomInt,
  buildPasswordPool,
  generateSecret,
  generateBatch,
  computePolicyEntropy,
  getEntropyTier,
  analyzePassword,
  encodePolicyHash,
  decodePolicyHash,
  AMBIGUOUS_RE,
} from "../src/crypto.js";

const REPO = "/workspace/tier1-portfolio/repos/keytumbler";
let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log("PASS:", name);
}

test("Zero Math.random() anywhere in src/", () => {
  for (const file of ["crypto.js", "wordlist.js", "card.js", "app.js"]) {
    const content = fs.readFileSync(path.join(REPO, "src", file), "utf8");
    assert.equal(/Math\.random\s*\(/.test(content), false, `Found Math.random in ${file}`);
  }
});

test("randomInt() bounds and near-uniform distribution (rejection sampling)", () => {
  const buckets = new Array(10).fill(0);
  const N = 10000;
  for (let i = 0; i < N; i++) {
    const v = randomInt(10);
    assert.ok(Number.isInteger(v) && v >= 0 && v < 10);
    buckets[v]++;
  }
  for (const count of buckets) {
    assert.ok(count > 850 && count < 1150, `Skewed bucket: ${count}`);
  }
});

test("WORDLIST has >= 1024 unique clean English words", () => {
  assert.ok(WORDLIST.length >= 1024);
  assert.equal(new Set(WORDLIST).size, WORDLIST.length);
  for (const w of WORDLIST) {
    assert.match(w, /^[a-z]{4,7}$/);
  }
});

test("Password mode guarantees all enabled classes across 200 rolls", () => {
  for (let i = 0; i < 200; i++) {
    const pw = generateSecret({ ...DEFAULT_POLICY, mode: "password", length: 16, upper: true, lower: true, digits: true, symbols: true });
    assert.equal(pw.length, 16);
    assert.match(pw, /[A-Z]/);
    assert.match(pw, /[a-z]/);
    assert.match(pw, /[0-9]/);
    assert.match(pw, /[^A-Za-z0-9]/);
  }
});

test("Ambiguous character exclusion (0O1lI|) works across 200 Wi-Fi rolls", () => {
  for (let i = 0; i < 200; i++) {
    const pw = generateSecret({ ...DEFAULT_POLICY, mode: "password", length: 24, upper: true, lower: true, digits: true, symbols: true, noAmbiguous: true });
    assert.equal(pw.length, 24);
    assert.equal(AMBIGUOUS_RE.test(pw), false, `Found ambiguous char in ${pw}`);
    AMBIGUOUS_RE.lastIndex = 0;
  }
});

test("Diceware passphrase generation (5 words, Title Case, +1 digit, exact entropy)", () => {
  const pol = { ...DEFAULT_POLICY, mode: "passphrase", words: 5, separator: "-", titleCase: true, appendDigit: true };
  const phrase = generateSecret(pol);
  assert.match(phrase, /^[A-Z][a-z]+(-[A-Z][a-z]+){4}[0-9]$/);
  const ent = computePolicyEntropy(pol);
  const expected = 5 * Math.log2(WORDLIST.length) + Math.log2(10);
  assert.ok(Math.abs(ent.bits - expected) < 1e-9);
});

test("PIN mode & API key mode (hex & base64url) exact length & entropy", () => {
  const pin = generateSecret({ ...DEFAULT_POLICY, mode: "pin", length: 6 });
  assert.match(pin, /^[0-9]{6}$/);
  assert.ok(Math.abs(computePolicyEntropy({ mode: "pin", length: 6 }).bits - 6 * Math.log2(10)) < 1e-9);

  const hex = generateSecret({ ...DEFAULT_POLICY, mode: "apikey", apiFormat: "hex", apiBits: 256 });
  assert.match(hex, /^[0-9a-f]{64}$/);
  assert.equal(computePolicyEntropy({ mode: "apikey", apiFormat: "hex", apiBits: 256 }).bits, 256);

  const b64 = generateSecret({ ...DEFAULT_POLICY, mode: "apikey", apiFormat: "base64url", apiBits: 256 });
  assert.match(b64, /^[A-Za-z0-9_-]{43}$/);
});

test("Batch 5-pack produces 5 unique secrets", () => {
  const batch = generateBatch({ ...DEFAULT_POLICY, mode: "password", length: 16 }, 5);
  assert.equal(batch.length, 5);
  assert.equal(new Set(batch).size, 5);
});

test("Exact Shannon entropy for 16-char full pool (87 chars = 103.08 bits)", () => {
  const { pool } = buildPasswordPool(DEFAULT_POLICY);
  assert.equal(pool.length, 87);
  const ent = computePolicyEntropy(DEFAULT_POLICY);
  assert.ok(Math.abs(ent.bits - 16 * Math.log2(87)) < 1e-9);
  assert.equal(getEntropyTier(ent.bits).label, "Vault");
});

test("Offline strength checker penalizes weak/leaked patterns and rewards 20-char CSPRNG", () => {
  const weak = analyzePassword("password");
  assert.equal(weak.tier.label, "Weak");
  assert.ok(weak.warnings.some((w) => w.includes("leaked common password")));

  const walk = analyzePassword("qwerty1234");
  assert.ok(walk.warnings.some((w) => w.includes("keyboard-walk")));

  const strongKey = generateSecret({ ...DEFAULT_POLICY, mode: "password", length: 20 });
  const strong = analyzePassword(strongKey);
  assert.ok(strong.effectiveBits >= 80, `Expected >= 80 bits, got ${strong.effectiveBits}`);
});

test("Policy-only #s= hash encode/decode + damaged-hash fallback + zero secret leakage", () => {
  const pol = { ...DEFAULT_POLICY, mode: "password", length: 24, noAmbiguous: true, symbols: false, secret: "SHOULD_NEVER_ENCODE" };
  const hash = encodePolicyHash(pol);
  assert.ok(hash.startsWith("#s="));
  assert.equal(hash.includes("SHOULD_NEVER_ENCODE"), false);

  const decoded = decodePolicyHash(hash, DEFAULT_POLICY);
  assert.equal(decoded.ok, true);
  assert.equal(decoded.policy.length, 24);
  assert.equal(decoded.policy.noAmbiguous, true);
  assert.equal(decoded.policy.symbols, false);
  assert.equal("secret" in decoded.policy, false);

  const damaged = decodePolicyHash("#s=%%%broken_hash!!!", DEFAULT_POLICY);
  assert.equal(damaged.present, true);
  assert.equal(damaged.ok, false);
  assert.equal(damaged.error, "That shared policy link could not be read — left as default.");
  assert.equal(damaged.policy.length, DEFAULT_POLICY.length);
});

console.log(`ALL ${passed} UNIT TESTS PASSED.`);
