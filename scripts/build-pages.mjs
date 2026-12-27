// Keytumbler Static Site Builder — generates 12 pages + 404.html + sitemap/robots/manifest/sw/vercel.json
import fs from "node:fs";
import path from "node:path";

const REPO = "/workspace/tier1-portfolio/repos/keytumbler";
const ORIGIN = "https://keytumbler.vercel.app";
const SW_CACHE = "keytumbler-v2-20261227";
const INDEXNOW_KEY = "0ea3fda9c352e52d9ecc119c1f45024a";
const GSC_META = "tOJptyvaE9GlFDanRX7YAf15_Y9Ti-y9KfUM5iKymT0";
const TODAY = "2026-12-27";

const NAV_LINKS = [
  { href: "/", label: "Password" },
  { href: "/passphrase-generator", label: "Passphrase" },
  { href: "/wifi-password-generator", label: "Wi-Fi" },
  { href: "/pin-generator", label: "PIN" },
  { href: "/api-key-generator", label: "API Key" },
  { href: "/password-strength-checker", label: "Strength" },
];

const TOOL_PAGES = [
  {
    file: "index.html",
    route: "/",
    title: "Keytumbler — Free CSPRNG Password Generator",
    description: "Generate cryptographically random passwords, Diceware passphrases, Wi-Fi keys, PINs, and API tokens locally with window.crypto.getRandomValues(). Zero storage.",
    h1: "Free CSPRNG Password Generator",
    sub: "Generated locally with window.crypto.getRandomValues() — zero server calls.",
    policyTitle: "16-Char Full-Pool Password Policy",
    ctaLabel: "Copy password",
    barrelBadge: "CIPHER TUMBLER · 16-CHAR CSPRNG",
    dataset: { mode: "password", length: 16, upper: true, lower: true, digits: true, symbols: true, noAmbiguous: false },
    aeoHeading: "How Keytumbler generates unbiased cryptographic passwords",
    aeoAnswer: "Keytumbler builds every password directly in your browser using window.crypto.getRandomValues() with rejection sampling so every character in the selected pool has an exact, equal probability. A 16-character full-pool password draws from 87 symbols, letters, and digits for 103.1 bits of Shannon entropy—never transmitted over a network and never saved to storage.",
    tableHeading: "Password length vs. Shannon entropy (87-character full pool)",
    tableRows: [
      ["12 characters", "77.3 bits", "Strong", "Everyday low-risk accounts"],
      ["16 characters (default)", "103.1 bits", "Vault", "Email, banking, primary logins"],
      ["20 characters", "128.9 bits", "Vault+", "Password manager master keys"],
      ["24 characters", "154.6 bits", "Vault+", "Wi-Fi WPA3 & shared infrastructure"],
      ["32 characters", "206.2 bits", "Vault+", "High-value admin & backup vaults"],
    ],
    faqs: [
      ["Does Keytumbler ever send or store generated passwords?", "No. Generation runs 100% inside your browser using the Web Crypto API. Keytumbler never logs, transmits, or saves generated passwords in localStorage, cookies, URL hashes, or exported PNG cards."],
      ["Why use rejection sampling instead of modulo (%)?", "Using randomUint32 % poolSize introduces slight modulo bias when poolSize does not evenly divide 2^32. Rejection sampling discards out-of-range draws so every character is strictly uniform."],
      ["Why are letters, digits, and symbols color-coded?", "Color-coding letters in white, digits in brass-gold, and symbols in mint-teal—paired with JetBrains Mono's slashed zero—makes 0/O and 1/l/I unmistakable when reading or transcribing a key."],
      ["What does the #s= Share Policy link include?", "It encodes only your policy recipe (mode, length, and character pools) so a teammate can open the same rule set. It never contains any generated password."],
    ],
    related: [
      { href: "/strong-password-generator", label: "Strong 20-Char Password" },
      { href: "/passphrase-generator", label: "Diceware Passphrase" },
      { href: "/wifi-password-generator", label: "Wi-Fi WPA3 Key" },
      { href: "/password-strength-checker", label: "Offline Strength Checker" },
    ],
  },
  {
    file: "strong-password-generator.html",
    route: "/strong-password-generator",
    title: "Strong Password Generator (20-Char CSPRNG) — Keytumbler",
    description: "Create 20-character vault-grade passwords with 128+ bits of Shannon entropy using browser CSPRNG rejection sampling. Includes 5-pack batch mode and zero storage.",
    h1: "Strong Password Generator",
    sub: "Preloaded at 20 characters (128.9 bits) with window.crypto.getRandomValues().",
    policyTitle: "20-Char Strong Vault Policy",
    ctaLabel: "Copy strong password",
    barrelBadge: "CIPHER TUMBLER · 20-CHAR VAULT",
    dataset: { mode: "password", length: 20, upper: true, lower: true, digits: true, symbols: true, noAmbiguous: false },
    aeoHeading: "What makes a password vault-grade against offline GPU cracking?",
    aeoAnswer: "A strong password resists both online credential stuffing and offline GPU hash-cracking clusters by combining true cryptographic randomness with at least 16 to 20 characters across uppercase, lowercase, digits, and symbols. At 20 characters from an 87-character pool, Keytumbler delivers 128.9 bits of Shannon entropy—equivalent to a 128-bit symmetric key.",
    tableHeading: "Entropy comparison for high-security accounts",
    tableRows: [
      ["16 chars · full pool", "103.1 bits", "Vault", "Primary email & banking"],
      ["20 chars · full pool", "128.9 bits", "Vault+", "Password vaults & cloud root"],
      ["24 chars · no ambiguous", "147.8 bits", "Vault+", "Manual entry on servers/routers"],
      ["32 chars · full pool", "206.2 bits", "Vault+", "Disk encryption & recovery keys"],
    ],
    faqs: [
      ["Is 20 characters strong enough for a password manager master key?", "Yes. Twenty truly random characters from all four classes provide 128.9 bits of entropy, far beyond the reach of modern GPU clusters."],
      ["Does requiring at least one character per class weaken randomness?", "Only negligibly (less than 0.2 bits at length 20), while guaranteeing compatibility with strict site password policies."],
      ["Can I rotate five accounts at once?", "Yes. Use the 5-Pack Batch Tray on the right to copy five independent CSPRNG credentials generated locally in one roll."],
      ["Will refreshing the page save my password anywhere?", "Never. Refreshing clears the current password from memory and rolls a brand-new one."],
    ],
    related: [
      { href: "/", label: "16-Char Password" },
      { href: "/passphrase-generator", label: "5-Word Passphrase" },
      { href: "/api-key-generator", label: "256-Bit API Token" },
      { href: "/password-strength-checker", label: "Audit Existing Password" },
    ],
  },
  {
    file: "passphrase-generator.html",
    route: "/passphrase-generator",
    title: "Diceware Passphrase Generator (5 Words) — Keytumbler",
    description: "Generate random multi-word Diceware passphrases offline from a curated 1,024-word list using CSPRNG rejection sampling. Choose 4 to 7 words and custom separators.",
    h1: "Diceware Passphrase Generator",
    sub: "Curated 1,024-word offline list (10.0 bits/word) rolled with Web Crypto CSPRNG.",
    policyTitle: "5-Word Diceware Passphrase Policy",
    ctaLabel: "Copy passphrase",
    barrelBadge: "CIPHER TUMBLER · 5-WORD DICEWARE",
    dataset: { mode: "passphrase", words: 5, separator: "-", titleCase: false, appendDigit: false },
    aeoHeading: "Why Diceware passphrases are easier to type and hard to crack",
    aeoAnswer: "A Diceware passphrase selects independent words uniformly at random from a fixed dictionary rather than relying on human-chosen phrases. Keytumbler bundles a clean 1,024-word offline dictionary (exact 10.0 bits per word), so 5 words deliver 50.0 bits and 6 to 7 words deliver 60 to 70 bits while staying quick to type on phones and laptops.",
    tableHeading: "Word count vs. exact Shannon entropy (1,024-word list)",
    tableRows: [
      ["4 words", "40.0 bits", "Fair", "Low-risk logins (add +1 digit for 43.3 bits)"],
      ["5 words (default)", "50.0 bits", "Fair / Online Strong", "Daily accounts with rate-limited login"],
      ["6 words", "60.0 bits", "Strong", "Email, laptop unlock & work SSO"],
      ["7 words + 1 digit", "73.3 bits", "Strong+", "Offline-encrypted archives & vaults"],
    ],
    faqs: [
      ["Does the word list load from an external server?", "No. All 1,024 curated words are bundled directly in Keytumbler's local JavaScript so passphrase generation works offline with zero network calls."],
      ["Does enabling Title Case increase entropy?", "No—deterministic Title Case makes words easier to read and satisfies uppercase rules without adding secret entropy, so Keytumbler honestly counts 0 extra bits for Title Case."],
      ["How many extra bits does appending 1 random digit add?", "Appending one uniformly chosen digit (0–9) adds log2(10) ≈ 3.32 bits of entropy and satisfies numeric character requirements."],
      ["Which separator should I pick?", "Hyphens (-) work on nearly every website and mobile keyboard, while spaces or periods work well for device passphrases."],
    ],
    related: [
      { href: "/memorable-password-generator", label: "Memorable 4-Word Key" },
      { href: "/strong-password-generator", label: "20-Char Random Key" },
      { href: "/wifi-password-generator", label: "Wi-Fi Password" },
      { href: "/password-strength-checker", label: "Check Passphrase Strength" },
    ],
  },
  {
    file: "memorable-password-generator.html",
    route: "/memorable-password-generator",
    title: "Memorable Password Generator (4 Words) — Keytumbler",
    description: "Create memorable Title-Case word passwords with a random digit using local CSPRNG randomness. Easy to type on phones, zero external calls, zero storage.",
    h1: "Memorable Password Generator",
    sub: "Preloaded with 4 Title-Case words + 1 random digit rolled locally via Web Crypto.",
    policyTitle: "4-Word Memorable Title-Case + Digit Policy",
    ctaLabel: "Copy memorable password",
    barrelBadge: "CIPHER TUMBLER · MEMORABLE 4-WORD",
    dataset: { mode: "passphrase", words: 4, separator: "-", titleCase: true, appendDigit: true },
    aeoHeading: "How memorable passwords balance human recall and site rules",
    aeoAnswer: "Memorable passwords combine four randomly selected everyday words in Title Case with a hyphen separator and a random digit. Because words are chosen uniformly from Keytumbler's 1,024-word offline list rather than guessed by a human, you satisfy uppercase, lowercase, digit, and symbol rules automatically while keeping the password easy to enter on TVs or phones.",
    tableHeading: "Memorable recipe options (1,024-word list)",
    tableRows: [
      ["4 words · Title Case · +1 digit", "43.3 bits", "Fair", "TV apps, guest accounts, frequent manual typing"],
      ["5 words · Title Case · +1 digit", "53.3 bits", "Fair+", "Daily web accounts & work portals"],
      ["6 words · Title Case · +1 digit", "63.3 bits", "Strong", "Device login & primary email"],
      ["7 words · Title Case · +1 digit", "73.3 bits", "Strong+", "Long-term backup encryption"],
    ],
    faqs: [
      ["Why use random words instead of a sentence I invent?", "Human-invented phrases follow predictable grammar and common topics that attackers model easily. Independent CSPRNG word draws eliminate linguistic bias."],
      ["Can I switch from 4 words to 5 or 6 words?", "Yes. Tap the 5, 6, or 7 word chips above to raise entropy immediately while keeping Title Case and the appended digit."],
      ["Are confusing or obscure words excluded?", "Yes. Keytumbler's 1,024-word list uses short, clear 4–7 letter English words with simple spelling."],
      ["Is my memorable password saved anywhere?", "Never. Neither the words nor the generated string are saved to disk, storage, or URL hashes."],
    ],
    related: [
      { href: "/passphrase-generator", label: "5-Word Diceware" },
      { href: "/", label: "16-Char Random Password" },
      { href: "/wifi-password-generator", label: "Wi-Fi Key" },
      { href: "/pin-generator", label: "Random PIN" },
    ],
  },
  {
    file: "wifi-password-generator.html",
    route: "/wifi-password-generator",
    title: "Wi-Fi Password Generator (24-Char WPA3) — Keytumbler",
    description: "Generate 24-character WPA2/WPA3 Wi-Fi passwords locally with ambiguous characters (0, O, 1, l, I) removed so guests can type them without mistakes.",
    h1: "Wi-Fi Password Generator",
    sub: "Preloaded for WPA2/WPA3: 24 characters with ambiguous 0, O, 1, l, I excluded.",
    policyTitle: "24-Char WPA3 Wi-Fi Policy (No Ambiguous)",
    ctaLabel: "Copy Wi-Fi password",
    barrelBadge: "CIPHER TUMBLER · WPA3 24-CHAR",
    dataset: { mode: "password", length: 24, upper: true, lower: true, digits: true, symbols: false, noAmbiguous: true },
    aeoHeading: "Why WPA2 and WPA3 routers benefit from 24-character unambiguous keys",
    aeoAnswer: "WPA2-PSK and WPA3-SAE accept passphrases from 8 to 63 printable ASCII characters, and offline handshake capture makes short Wi-Fi passwords risky. Keytumbler preloads a 24-character alphanumeric key with 0, O, 1, l, and I removed (57 unambiguous characters, 140.0 bits of entropy) so it is rock-solid against GPU cracking yet easy to read off a router label.",
    tableHeading: "WPA2 / WPA3 Wi-Fi key recommendations",
    tableRows: [
      ["16 chars · unambiguous alphanumeric", "93.3 bits", "Vault", "Guest Wi-Fi networks"],
      ["24 chars · unambiguous alphanumeric", "140.0 bits", "Vault+", "Home & office WPA3 primary SSID"],
      ["24 chars · full pool with symbols", "154.6 bits", "Vault+", "High-security lab or studio LAN"],
      ["32 chars · unambiguous alphanumeric", "186.7 bits", "Vault+", "Enterprise pre-shared key"],
    ],
    faqs: [
      ["Why are symbols turned off by default for Wi-Fi keys?", "Some IoT devices, printers, and smart TVs struggle with punctuation on on-screen keyboards. Twenty-four unambiguous letters and digits already deliver 140.0 bits of entropy, and you can toggle !@#$ on anytime."],
      ["Which ambiguous characters are excluded?", "Keytumbler removes 0, O, 1, l, I, and | whenever 'No ambiguous 0O1lI' is active."],
      ["Does this work for both WPA2 and WPA3?", "Yes. Both standards support 8–63 ASCII characters; 24 characters fits comfortably inside every router's passphrase field."],
      ["Can I share my Wi-Fi policy with an IT team without leaking the key?", "Yes. Click Share policy link to copy a #s= URL encoding only the 24-char unambiguous rule set."],
    ],
    related: [
      { href: "/strong-password-generator", label: "20-Char Strong Password" },
      { href: "/api-key-generator", label: "256-Bit Hex / Base64url" },
      { href: "/passphrase-generator", label: "Memorable Wi-Fi Words" },
      { href: "/pin-generator", label: "Router / Device PIN" },
    ],
  },
  {
    file: "pin-generator.html",
    route: "/pin-generator",
    title: "Random PIN Generator (4, 6 & 8 Digits) — Keytumbler",
    description: "Generate unbiased 4, 6, 8, or 10-digit cryptographic PIN codes in your browser using window.crypto.getRandomValues(). Zero storage and 5-pack batch mode.",
    h1: "Random PIN Generator",
    sub: "Unbiased 0–9 cryptographic PINs via rejection sampling — zero predictable patterns.",
    policyTitle: "6-Digit CSPRNG PIN Policy",
    ctaLabel: "Copy PIN",
    barrelBadge: "CIPHER TUMBLER · 6-DIGIT PIN",
    dataset: { mode: "pin", length: 6 },
    aeoHeading: "Why human-picked PINs fail and CSPRNG PINs matter",
    aeoAnswer: "Studies of leaked PIN databases show that over 25% of 4-digit PINs fall into just 20 predictable choices such as 1234, 0000, or birth years. Keytumbler generates each digit independently with window.crypto.getRandomValues() so every 4-digit (10,000 combinations), 6-digit (1,000,000), or 8-digit (100,000,000) PIN is equally likely and free of human bias.",
    tableHeading: "PIN length vs. keyspace and Shannon entropy",
    tableRows: [
      ["4 digits", "10,000 combinations", "13.3 bits", "ATM cards & rate-limited hardware locks"],
      ["6 digits (default)", "1,000,000 combinations", "19.9 bits", "Phone passcodes & authenticator PINs"],
      ["8 digits", "100,000,000 combinations", "26.6 bits", "Hardware security keys & safe locks"],
      ["10 digits", "10,000,000,000 combinations", "33.2 bits", "High-security numeric vaults"],
    ],
    faqs: [
      ["Can a cryptographic PIN start with 0?", "Yes. Leading zeros are valid and keeping them preserves the full keyspace (e.g., all 1,000,000 6-digit codes)."],
      ["Are PINs safe without rate limiting?", "No. Numeric PINs rely on device lockout or server throttling (such as 5–10 attempts). Use a 16+ char password or Diceware passphrase whenever offline cracking is possible."],
      ["Can I generate 5 PINs at once for team access badges?", "Yes. The 5-Pack Batch Tray generates five independent CSPRNG PINs locally with one-tap copy."],
      ["Does Keytumbler save generated PINs?", "Never. Zero PINs are written to localStorage, sessionStorage, cookies, or URLs."],
    ],
    related: [
      { href: "/", label: "16-Char Password" },
      { href: "/12-character-password", label: "12-Char Password" },
      { href: "/wifi-password-generator", label: "Wi-Fi Password" },
      { href: "/password-strength-checker", label: "Strength Checker" },
    ],
  },
  {
    file: "12-character-password.html",
    route: "/12-character-password",
    title: "12-Character Password Generator — Keytumbler",
    description: "Generate random 12-character passwords locally with 77.3 bits of Shannon entropy using Web Crypto CSPRNG. Includes color-coded glyphs and 5-pack batch mode.",
    h1: "12-Character Password Generator",
    sub: "Preloaded at 12 characters (77.3 bits full pool) using browser CSPRNG.",
    policyTitle: "12-Character Full-Pool Password Policy",
    ctaLabel: "Copy 12-char password",
    barrelBadge: "CIPHER TUMBLER · 12-CHAR CSPRNG",
    dataset: { mode: "password", length: 12, upper: true, lower: true, digits: true, symbols: true, noAmbiguous: false },
    aeoHeading: "When a 12-character random password is the right fit",
    aeoAnswer: "A truly random 12-character password drawn from all 87 letters, digits, and symbols provides 77.3 bits of Shannon entropy—roughly 1.9 × 10^23 combinations. It is ideal for websites that enforce shorter maximum lengths or require frequent manual typing, while 16 to 20 characters remains preferable for primary email and banking.",
    tableHeading: "12-character entropy by enabled character pools",
    tableRows: [
      ["Lowercase only (26)", "56.4 bits", "Fair", "Legacy lowercase-only inputs"],
      ["Alphanumeric (62)", "71.4 bits", "Strong", "Sites that block punctuation"],
      ["Unambiguous full pool (81)", "76.1 bits", "Strong", "Manual transcription without 0/O/1/l/I"],
      ["Full 4-class pool (87)", "77.3 bits", "Strong", "Recommended 12-char baseline"],
    ],
    faqs: [
      ["Is a 12-character random password strong enough?", "At 77.3 bits of true CSPRNG entropy, a 12-character full-pool password resists online brute force indefinitely and takes centuries against typical offline hash attacks, though 16+ characters gives extra long-term margin."],
      ["What if a website forbids symbols?", "Tap the !@#$ chip to turn symbols off; Keytumbler recalculates entropy live (71.4 bits for 12 alphanumeric chars) and rolls a fresh key."],
      ["Can I step up to 14 or 16 characters?", "Yes. Tap +2 or the 16 chip to increase length instantly."],
      ["Are 12-character passwords saved in my browser?", "No. Zero generated passwords are ever saved."],
    ],
    related: [
      { href: "/16-character-password", label: "16-Char Password" },
      { href: "/strong-password-generator", label: "20-Char Strong Password" },
      { href: "/memorable-password-generator", label: "Memorable 4-Word" },
      { href: "/password-strength-checker", label: "Check Password Strength" },
    ],
  },
  {
    file: "16-character-password.html",
    route: "/16-character-password",
    title: "16-Character Password Generator — Keytumbler",
    description: "Generate random 16-character passwords with 103.1 bits of Shannon entropy in your browser. Zero server calls, unambiguous glyph colors, and instant 5-pack batch.",
    h1: "16-Character Password Generator",
    sub: "Preloaded at 16 characters (103.1 bits) — the modern vault-grade sweet spot.",
    policyTitle: "16-Character Vault Password Policy",
    ctaLabel: "Copy 16-char password",
    barrelBadge: "CIPHER TUMBLER · 16-CHAR VAULT",
    dataset: { mode: "password", length: 16, upper: true, lower: true, digits: true, symbols: true, noAmbiguous: false },
    aeoHeading: "Why 16 random characters is the modern security sweet spot",
    aeoAnswer: "Sixteen cryptographically random characters from an 87-character pool yield 103.1 bits of Shannon entropy—exceeding 100 bits of security while remaining short enough to fit almost every website's password input limit. Keytumbler generates each character locally via unbiased rejection sampling on window.crypto.getRandomValues().",
    tableHeading: "16-character entropy across character pools",
    tableRows: [
      ["Digits only (10)", "53.2 bits", "Fair", "Numeric-only systems"],
      ["Alphanumeric (62)", "95.3 bits", "Vault", "Websites restricting symbols"],
      ["Unambiguous full pool (81)", "101.4 bits", "Vault", "Easy human reading (no 0O1lI)"],
      ["Full 4-class pool (87)", "103.1 bits", "Vault", "Default for email, banking & SaaS"],
    ],
    faqs: [
      ["How long would it take to brute-force a 16-character full-pool password?", "At 103.1 bits of entropy, even a 100-billion-guesses-per-second offline GPU cluster needs over a trillion years on average."],
      ["Should I enable 'No ambiguous 0O1lI'?", "Enable it whenever you expect to read or type the password manually; at 16 characters you still keep 101.4 bits of Vault-tier entropy."],
      ["How do I export a policy spec for my security docs?", "Click Policy Card PNG to download a 1200×630 audit card listing only your policy parameters and entropy—never an actual password."],
      ["Does Keytumbler work offline?", "Yes. After first load, Keytumbler's service worker caches all fonts and scripts locally."],
    ],
    related: [
      { href: "/12-character-password", label: "12-Char Password" },
      { href: "/strong-password-generator", label: "20-Char Strong Password" },
      { href: "/passphrase-generator", label: "Diceware Passphrase" },
      { href: "/api-key-generator", label: "256-Bit API Key" },
    ],
  },
  {
    file: "api-key-generator.html",
    route: "/api-key-generator",
    title: "API Key & Secret Token Generator (256-Bit) — Keytumbler",
    description: "Generate 128-bit, 256-bit, 384-bit, and 512-bit Hex or Base64url API keys, webhook secrets, and JWT signing keys locally via Web Crypto. Zero network calls.",
    h1: "API Key & Secret Token Generator",
    sub: "Raw cryptographic bytes from window.crypto.getRandomValues() encoded as Hex or Base64url.",
    policyTitle: "256-Bit Hex / Base64url API Token Policy",
    ctaLabel: "Copy API key",
    barrelBadge: "CIPHER TUMBLER · 256-BIT TOKEN",
    dataset: { mode: "apikey", apiFormat: "hex", apiBits: 256 },
    aeoHeading: "How Keytumbler builds 256-bit API keys and webhook secrets",
    aeoAnswer: "API keys, HMAC webhook secrets, and session signing keys should be drawn directly from raw cryptographic bytes rather than human passwords. Keytumbler requests exact byte arrays (16, 32, 48, or 64 bytes) from window.crypto.getRandomValues() and encodes them cleanly as lowercase Hex or URL-safe Base64url without padding—100% locally in your browser.",
    tableHeading: "Byte length vs. output length for Hex and Base64url",
    tableRows: [
      ["128-bit (16 bytes)", "32 hex chars", "22 base64url chars", "Session IDs & short API tokens"],
      ["256-bit (32 bytes, default)", "64 hex chars", "43 base64url chars", "HMAC-SHA256, JWT HS256 & API keys"],
      ["384-bit (48 bytes)", "96 hex chars", "64 base64url chars", "HS384 secrets & high-margin keys"],
      ["512-bit (64 bytes)", "128 hex chars", "86 base64url chars", "HMAC-SHA512 & master signing salts"],
    ],
    faqs: [
      ["Should I choose Hex or Base64url for an API key?", "Both carry identical cryptographic entropy for the same bit size. Hex uses only 0–9 and a–f (easy to double-click select), while Base64url is 33% shorter and safe in URLs and HTTP headers."],
      ["Does Base64url omit '=' padding?", "Yes. Keytumbler uses RFC 4648 Section 5 URL-safe characters (- and _) with trailing '=' padding stripped."],
      ["Are generated API tokens logged or sent anywhere?", "Never. Zero network requests are made when rolling tokens, and nothing is written to localStorage or URLs."],
      ["Can I generate 5 environment secrets at once?", "Yes. Use the 5-Pack Batch Tray to roll five independent 256-bit tokens for staging, production, and webhook secrets."],
    ],
    related: [
      { href: "/strong-password-generator", label: "20-Char Strong Password" },
      { href: "/wifi-password-generator", label: "Wi-Fi WPA3 Key" },
      { href: "/", label: "16-Char Password" },
      { href: "/password-strength-checker", label: "Strength Checker" },
    ],
  },
  {
    file: "password-strength-checker.html",
    route: "/password-strength-checker",
    title: "Offline Password Strength Checker — Keytumbler",
    description: "Test password strength and Shannon entropy 100% offline in your browser. Detects common leaked patterns, keyboard walks, and repeated characters with zero network calls.",
    h1: "Offline Password Strength Checker",
    sub: "Local entropy and pattern audit in your browser — zero network requests, zero storage.",
    policyTitle: "Offline Password Strength Audit",
    ctaLabel: "Generate strong replacement",
    barrelBadge: "OFFLINE AUDITOR · ZERO NETWORK",
    dataset: { mode: "checker", length: 20, upper: true, lower: true, digits: true, symbols: true, noAmbiguous: false },
    aeoHeading: "How this offline strength checker estimates real crack resistance",
    aeoAnswer: "Keytumbler's strength checker evaluates your password strictly inside local browser memory—never transmitting a single keystroke or saving your input. It computes raw Shannon entropy from character pool size and length, then subtracts honest penalties for common leaked passwords, repeated characters, keyboard walks (like qwerty), and calendar years before estimating offline GPU and online crack times.",
    tableHeading: "Effective entropy tiers and recommended action",
    tableRows: [
      ["< 40 bits", "Weak", "< 1 minute (offline GPU)", "Replace immediately with 16+ random chars"],
      ["40 – 59 bits", "Fair", "Hours to months (offline)", "Upgrade for email, finance, or work logins"],
      ["60 – 79 bits", "Strong", "Centuries (offline GPU)", "Solid for everyday accounts & 6-word Diceware"],
      ["80+ bits", "Vault / Vault+", "Millions to trillions of yrs", "Gold standard for primary vaults & keys"],
    ],
    faqs: [
      ["Is it safe to type a real password here?", "Keytumbler runs 100% locally with a strict Content-Security-Policy and never sends or stores your input. Even so, security best practice is to test a similar-structure dummy password or click 'Generate strong replacement' for a fresh CSPRNG key."],
      ["Why did my 12-character password score Weak or Fair?", "If a password matches a common leaked word, repeats characters (like aaaa), or contains a keyboard sequence (1234, qwerty), attackers test it far earlier than raw character length suggests."],
      ["What GPU speed does the offline crack estimate assume?", "Keytumbler models a fast offline GPU cracking cluster at 100 billion guesses per second (1e11/s) against an unsalted or fast hash, alongside an online throttled rate of 100 guesses per second."],
      ["Does anything I type get saved to localStorage?", "No. Typed or pasted checker input lives only in the DOM input field and disappears as soon as you clear or leave the page."],
    ],
    related: [
      { href: "/", label: "16-Char Password Generator" },
      { href: "/strong-password-generator", label: "20-Char Strong Password" },
      { href: "/passphrase-generator", label: "Diceware Passphrase" },
      { href: "/privacy", label: "Zero-Storage Privacy" },
    ],
  },
];

const ALL_URLS = [
  ...TOOL_PAGES.map((p) => p.route),
  "/about",
  "/privacy",
];

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function brandMarkSvg() {
  return `<svg class="brand-mark" viewBox="0 0 64 64" width="30" height="30" aria-hidden="true">
        <rect x="2" y="2" width="60" height="60" rx="14" fill="#1D232A"/>
        <rect x="6" y="20" width="5" height="24" rx="2" fill="#B87914"/>
        <rect x="53" y="20" width="5" height="24" rx="2" fill="#B87914"/>
        <rect x="14" y="16" width="36" height="32" rx="6" fill="#13181D"/>
        <rect x="20" y="24" width="12" height="5" rx="2" fill="#F8FAFC"/>
        <rect x="35" y="24" width="9" height="5" rx="2" fill="#F2C15A"/>
        <rect x="20" y="34" width="9" height="5" rx="2" fill="#7AD7C7"/>
        <rect x="32" y="34" width="12" height="5" rx="2" fill="#F8FAFC"/>
      </svg>`;
}

function renderHeader(activeRoute) {
  const navHtml = NAV_LINKS.map(
    (l) => `<a href="${l.href}"${l.href === activeRoute ? ' aria-current="page"' : ""}>${esc(l.label)}</a>`
  ).join("");
  return `<a class="skip-link" href="#main-content">Skip to tool</a>
<header class="site-header">
  <div class="header-inner">
    <a class="brand-link" href="/">
      ${brandMarkSvg()}
      <span>Keytumbler</span>
    </a>
    <button type="button" id="nav-toggle" class="nav-toggle" aria-expanded="false" aria-controls="site-nav">Menu</button>
    <nav id="site-nav" class="site-nav" aria-label="Primary">${navHtml}</nav>
  </div>
</header>`;
}

function renderFooter() {
  return `<footer class="site-footer">
  <div class="footer-inner">
    <p class="footer-copy">Keytumbler · 100% browser-side CSPRNG · Zero secrets stored or transmitted.</p>
    <nav class="footer-links" aria-label="Footer">
      <a href="/">Password</a>
      <a href="/strong-password-generator">Strong 20-Char</a>
      <a href="/passphrase-generator">Passphrase</a>
      <a href="/wifi-password-generator">Wi-Fi</a>
      <a href="/api-key-generator">API Key</a>
      <a href="/password-strength-checker">Strength</a>
      <a href="/about">About</a>
      <a href="/privacy">Privacy</a>
    </nav>
  </div>
</footer>`;
}

function renderHead({ route, title, description, ldJson, noindex = false }) {
  const canonical = route === "/404" ? `${ORIGIN}/` : `${ORIGIN}${route}`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  ${noindex ? '<meta name="robots" content="noindex" />' : ""}
  <meta name="google-site-verification" content="${GSC_META}" />
  <link rel="canonical" href="${canonical}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Keytumbler" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="${ORIGIN}/og.jpg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${ORIGIN}/og.jpg" />
  <meta name="theme-color" content="#1D232A" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="manifest" href="/manifest.webmanifest" />
  <link rel="preload" href="/fonts/space-grotesk-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="preload" href="/fonts/jetbrains-mono-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="preload" href="/fonts/plus-jakarta-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="stylesheet" href="/assets/styles.css" />
  ${ldJson ? `<script type="application/ld+json">${JSON.stringify(ldJson)}</script>` : ""}
  <script defer src="/_vercel/insights/script.js"></script>
</head>`;
}

function buildToolLdJson(page) {
  const url = `${ORIGIN}${page.route}`;
  const crumbs =
    page.route === "/"
      ? [{ "@type": "ListItem", position: 1, name: "Keytumbler", item: `${ORIGIN}/` }]
      : [
          { "@type": "ListItem", position: 1, name: "Keytumbler", item: `${ORIGIN}/` },
          { "@type": "ListItem", position: 2, name: page.h1, item: url },
        ];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${ORIGIN}/#website`,
        url: `${ORIGIN}/`,
        name: "Keytumbler",
        description: "100% browser-side cryptographic password, Diceware passphrase, Wi-Fi key, PIN, API token, and offline strength checker powered by window.crypto.getRandomValues().",
      },
      {
        "@type": "WebApplication",
        "@id": `${url}#app`,
        name: page.h1,
        url,
        applicationCategory: "SecurityApplication",
        operatingSystem: "Any (Web Browser)",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        description: page.description,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs,
      },
      {
        "@type": "FAQPage",
        mainEntity: page.faqs.map(([q, a]) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
    ],
  };
}

function renderToolPage(page) {
  const d = page.dataset;
  const isChecker = d.mode === "checker";
  const dataAttrs = [
    `data-mode="${d.mode}"`,
    d.length !== undefined ? `data-length="${d.length}"` : "",
    d.upper !== undefined ? `data-upper="${d.upper}"` : "",
    d.lower !== undefined ? `data-lower="${d.lower}"` : "",
    d.digits !== undefined ? `data-digits="${d.digits}"` : "",
    d.symbols !== undefined ? `data-symbols="${d.symbols}"` : "",
    d.noAmbiguous !== undefined ? `data-no-ambiguous="${d.noAmbiguous}"` : "",
    d.words !== undefined ? `data-words="${d.words}"` : "",
    d.separator !== undefined ? `data-separator="${esc(d.separator)}"` : "",
    d.titleCase !== undefined ? `data-title-case="${d.titleCase}"` : "",
    d.appendDigit !== undefined ? `data-append-digit="${d.appendDigit}"` : "",
    d.apiFormat !== undefined ? `data-api-format="${d.apiFormat}"` : "",
    d.apiBits !== undefined ? `data-api-bits="${d.apiBits}"` : "",
    `data-policy-title="${esc(page.policyTitle)}"`,
  ]
    .filter(Boolean)
    .join(" ");

  const barrelBody = isChecker
    ? `<div class="tumbler-window-wrap">
            <span class="brass-notch" aria-hidden="true"></span>
            <label for="checker-input" class="sr-only">Enter a password to audit locally</label>
            <input id="checker-input" class="checker-input" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type or paste a password to audit locally…" />
            <span class="brass-notch" aria-hidden="true"></span>
          </div>`
    : `<div class="tumbler-window-wrap">
            <span class="brass-notch" aria-hidden="true"></span>
            <div id="tumbler-readout" class="tumbler-readout" aria-live="polite" aria-label="Generated credential">Rolling CSPRNG…</div>
            <span class="brass-notch" aria-hidden="true"></span>
          </div>`;

  const actionRow = isChecker
    ? `<div class="action-row">
            <button type="button" id="btn-checker-replace" class="btn btn-primary">${esc(page.ctaLabel)}</button>
            <button type="button" id="btn-checker-toggle" class="btn btn-secondary" aria-pressed="false">Show text</button>
            <button type="button" id="btn-checker-clear" class="btn btn-brass">Clear</button>
          </div>`
    : `<div class="action-row">
            <button type="button" id="btn-copy" class="btn btn-primary">${esc(page.ctaLabel)}</button>
            <button type="button" id="btn-roll" class="btn btn-secondary">Roll new</button>
            <button type="button" id="btn-batch-toggle" class="btn btn-brass" aria-pressed="true">5-pack batch</button>
          </div>`;

  const controlPanel = isChecker
    ? `<div class="control-panel">
            <div class="control-group">
              <div class="control-label"><span>Offline audit guarantees</span><span class="control-value">0 bytes sent</span></div>
              <p class="privacy-note" >Everything typed above stays in temporary browser memory. Keytumbler checks length, pool size, leaked common words, repeated characters, keyboard walks, and year patterns completely offline.</p>
            </div>
            <div class="control-group">
              <div class="control-label"><span>Need a fresh credential instead?</span></div>
              <div class="chip-row">
                <a class="chip" href="/">16-char password</a>
                <a class="chip" href="/strong-password-generator">20-char strong</a>
                <a class="chip" href="/passphrase-generator">5-word Diceware</a>
                <a class="chip" href="/wifi-password-generator">24-char Wi-Fi</a>
              </div>
            </div>
          </div>`
    : `<div class="control-panel">
            <div class="control-group">
              <div class="control-label"><span>Generator mode</span></div>
              <div class="chip-row">
                <button type="button" class="chip" data-set-mode="password" aria-pressed="false">Password</button>
                <button type="button" class="chip" data-set-mode="passphrase" aria-pressed="false">Passphrase</button>
                <button type="button" class="chip" data-set-mode="pin" aria-pressed="false">PIN</button>
                <button type="button" class="chip" data-set-mode="apikey" aria-pressed="false">API Key</button>
              </div>
            </div>

            <div data-mode-panel="password">
              <div class="control-group">
                <div class="control-label"><span>Length</span><span id="len-readout" class="control-value">16 chars</span></div>
                <div class="chip-row">
                  <button type="button" class="chip chip-step" data-len-step="-2" aria-label="Decrease length by 2">-2</button>
                  <button type="button" class="chip" data-len="12" aria-pressed="false">12</button>
                  <button type="button" class="chip" data-len="16" aria-pressed="false">16</button>
                  <button type="button" class="chip" data-len="20" aria-pressed="false">20</button>
                  <button type="button" class="chip" data-len="24" aria-pressed="false">24</button>
                  <button type="button" class="chip" data-len="32" aria-pressed="false">32</button>
                  <button type="button" class="chip chip-step" data-len-step="2" aria-label="Increase length by 2">+2</button>
                </div>
              </div>
              <div class="control-group">
                <div class="control-label"><span>Character pools</span></div>
                <div class="chip-row">
                  <button type="button" class="chip" data-toggle="upper" aria-pressed="true">A–Z</button>
                  <button type="button" class="chip" data-toggle="lower" aria-pressed="true">a–z</button>
                  <button type="button" class="chip" data-toggle="digits" aria-pressed="true">0–9</button>
                  <button type="button" class="chip" data-toggle="symbols" aria-pressed="true">!@#$</button>
                  <button type="button" class="chip" data-toggle="noAmbiguous" aria-pressed="false">No ambiguous 0O1lI</button>
                </div>
              </div>
            </div>

            <div data-mode-panel="passphrase" hidden>
              <div class="control-group">
                <div class="control-label"><span>Word count</span><span id="words-readout" class="control-value">5 words</span></div>
                <div class="chip-row">
                  <button type="button" class="chip chip-step" data-words-step="-1" aria-label="Decrease words by 1">-1</button>
                  <button type="button" class="chip" data-words="4" aria-pressed="false">4 words</button>
                  <button type="button" class="chip" data-words="5" aria-pressed="false">5 words</button>
                  <button type="button" class="chip" data-words="6" aria-pressed="false">6 words</button>
                  <button type="button" class="chip" data-words="7" aria-pressed="false">7 words</button>
                  <button type="button" class="chip chip-step" data-words-step="1" aria-label="Increase words by 1">+1</button>
                </div>
              </div>
              <div class="control-group">
                <div class="control-label"><span>Separator &amp; format</span></div>
                <div class="chip-row">
                  <button type="button" class="chip" data-sep="-" aria-pressed="true">-</button>
                  <button type="button" class="chip" data-sep="." aria-pressed="false">.</button>
                  <button type="button" class="chip" data-sep="_" aria-pressed="false">_</button>
                  <button type="button" class="chip" data-sep=" " aria-pressed="false">Space</button>
                  <button type="button" class="chip" data-toggle="titleCase" aria-pressed="false">Title Case</button>
                  <button type="button" class="chip" data-toggle="appendDigit" aria-pressed="false">+1 digit</button>
                </div>
              </div>
            </div>

            <div data-mode-panel="pin" hidden>
              <div class="control-group">
                <div class="control-label"><span>PIN digits (0–9)</span></div>
                <div class="chip-row">
                  <button type="button" class="chip" data-len="4" aria-pressed="false">4 digits</button>
                  <button type="button" class="chip" data-len="6" aria-pressed="false">6 digits</button>
                  <button type="button" class="chip" data-len="8" aria-pressed="false">8 digits</button>
                  <button type="button" class="chip" data-len="10" aria-pressed="false">10 digits</button>
                </div>
              </div>
            </div>

            <div data-mode-panel="apikey" hidden>
              <div class="control-group">
                <div class="control-label"><span>Encoding format</span></div>
                <div class="chip-row">
                  <button type="button" class="chip" data-api-format="hex" aria-pressed="true">Hex</button>
                  <button type="button" class="chip" data-api-format="base64url" aria-pressed="false">Base64url</button>
                </div>
              </div>
              <div class="control-group">
                <div class="control-label"><span>Entropy bit length</span></div>
                <div class="chip-row">
                  <button type="button" class="chip" data-api-bits="128" aria-pressed="false">128-bit</button>
                  <button type="button" class="chip" data-api-bits="256" aria-pressed="true">256-bit</button>
                  <button type="button" class="chip" data-api-bits="384" aria-pressed="false">384-bit</button>
                  <button type="button" class="chip" data-api-bits="512" aria-pressed="false">512-bit</button>
                </div>
              </div>
            </div>
          </div>`;

  const rightColumn = `<aside class="gauge-stage" aria-label="Entropy and batch tools">
        <div class="gauge-card">
          <div class="gauge-head">
            <h2 class="gauge-title">Shannon Entropy Vault Gauge</h2>
            <span id="tier-pill" class="tier-pill">Vault</span>
          </div>
          <div class="entropy-bits-row">
            <span id="entropy-bits" class="entropy-bits">103.1 bits</span>
            <span id="entropy-pool" class="entropy-pool">16 chars (pool 87)</span>
          </div>
          <div class="vault-bars" aria-hidden="true">
            <span class="vault-seg"></span>
            <span class="vault-seg"></span>
            <span class="vault-seg"></span>
            <span class="vault-seg"></span>
            <span class="vault-seg"></span>
          </div>
          <div class="crack-grid">
            <div class="crack-box">
              <span class="crack-label">Offline GPU (100B/s)</span>
              <span id="crack-offline" class="crack-val">&gt; 1 trillion years</span>
            </div>
            <div class="crack-box">
              <span class="crack-label">Online throttled (100/s)</span>
              <span id="crack-online" class="crack-val">&gt; 1 trillion years</span>
            </div>
          </div>
          ${isChecker ? '<ul id="checker-findings" class="checker-findings"></ul>' : `<div class="policy-actions">
            <button type="button" id="btn-share-policy" class="btn btn-quiet">Share policy link</button>
            <button type="button" id="btn-save-policy" class="btn btn-quiet">Save default policy</button>
            <button type="button" id="btn-download-card" class="btn btn-quiet">Policy Card PNG</button>
          </div>`}
          <p class="privacy-note">Zero passwords stored. Policy links (#s=) and PNG audit cards include only rules and entropy — never a secret.</p>
        </div>

        ${isChecker ? "" : `<div id="batch-card" class="batch-card">
          <div class="batch-head">
            <h2 class="batch-title">5-Pack Batch Tray</h2>
            <button type="button" id="btn-batch-roll" class="btn btn-quiet">Roll 5 new</button>
          </div>
          <ul id="batch-list" class="batch-list"></ul>
        </div>`}
      </aside>`;

  const tableRowsHtml = page.tableRows
    .map(
      (r) =>
        `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`
    )
    .join("");

  const faqHtml = page.faqs
    .map(
      ([q, a]) =>
        `<div class="faq-item"><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`
    )
    .join("");

  const relatedHtml = page.related
    .map((r) => `<a class="related-link" href="${r.href}">${esc(r.label)}</a>`)
    .join("");

  return `${renderHead({
    route: page.route,
    title: page.title,
    description: page.description,
    ldJson: buildToolLdJson(page),
  })}
<body>
${renderHeader(page.route)}
<main id="main-content" class="page-main">
  <section id="keytumbler-app" class="workbench-grid" ${dataAttrs}>
    <div class="primary-stage">
      <div class="hero-head">
        <h1>${esc(page.h1)}</h1>
        <p class="hero-sub">${esc(page.sub)}</p>
      </div>

      <div class="tumbler-barrel">
        <div class="tumbler-header">
          <span class="tumbler-badge"><span class="brass-dot" aria-hidden="true"></span>${esc(page.barrelBadge)}</span>
          ${isChecker ? '<span class="tumbler-legend">Local memory only</span>' : '<span class="tumbler-legend"><span class="leg-letter">Letters</span> <span class="leg-digit">Digits</span> <span class="leg-symbol">Symbols</span></span>'}
        </div>
        ${barrelBody}
      </div>

      ${actionRow}
      <div id="status-banner" class="status-banner" role="status" hidden></div>
      <div id="sr-live" class="sr-only" aria-live="polite"></div>
      ${controlPanel}
    </div>

    ${rightColumn}
  </section>

  <div class="below-fold">
    <section class="content-section">
      <h2>${esc(page.aeoHeading)}</h2>
      <p class="aeo-answer">${esc(page.aeoAnswer)}</p>
      <h3>${esc(page.tableHeading)}</h3>
      <div class="table-wrap">
        <table class="spec-table">
          <thead>
            <tr><th>Configuration</th><th>Entropy / Size</th><th>Rating / Format</th><th>Best Fit</th></tr>
          </thead>
          <tbody>${tableRowsHtml}</tbody>
        </table>
      </div>
    </section>

    <section class="content-section">
      <h2>Frequently Asked Questions</h2>
      <div class="faq-list">${faqHtml}</div>
    </section>

    <section class="content-section">
      <h2>Related Security Tools</h2>
      <div class="related-row">${relatedHtml}</div>
    </section>
  </div>
</main>
${renderFooter()}
<script type="module" src="/src/app.js"></script>
</body>
</html>`;
}

function renderAboutPage() {
  const title = "About Keytumbler — Browser CSPRNG Methodology";
  const description = "How Keytumbler generates unbiased cryptographic passwords, Diceware passphrases, Wi-Fi keys, PINs, and API tokens 100% locally in your browser.";
  const ldJson = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${ORIGIN}/#website`, url: `${ORIGIN}/`, name: "Keytumbler" },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Keytumbler", item: `${ORIGIN}/` },
          { "@type": "ListItem", position: 2, name: "About", item: `${ORIGIN}/about` },
        ],
      },
    ],
  };
  return `${renderHead({ route: "/about", title, description, ldJson })}
<body>
${renderHeader("/about")}
<main id="main-content" class="page-main">
  <article class="prose-card">
    <h1>About Keytumbler</h1>
    <p>Keytumbler is a fast, 100% browser-side cryptographic credential workbench built for people and teams who want verifiable randomness with zero sign-up, zero ads, and zero server transmission.</p>

    <h2>Unbiased CSPRNG &amp; Rejection Sampling</h2>
    <p>Every password, passphrase, PIN, and API token is generated exclusively with <code>window.crypto.getRandomValues()</code>—your operating system's cryptographically secure pseudorandom number generator. Keytumbler never calls <code>Math.random()</code>.</p>
    <p>When selecting from a character pool of size <em>N</em>, naive modulo arithmetic (<code>uint32 % N</code>) introduces slight statistical bias whenever <em>N</em> does not divide 2<sup>32</sup> evenly. Keytumbler uses strict rejection sampling (discarding draws above <code>2^32 - (2^32 % N)</code>) followed by a cryptographic Fisher-Yates shuffle.</p>

    <h2>Curated 1,024-Word Offline Diceware List</h2>
    <p>Passphrase and memorable modes draw from a self-hosted, curated list of 1,024 clean, unambiguous 4–7 letter English words (exact 10.00 bits of entropy per word). Because the list is bundled locally, passphrase generation works completely offline.</p>

    <h2>Transparent Shannon Entropy Math</h2>
    <ul>
      <li><strong>Passwords &amp; PINs:</strong> <code>H = L × log2(poolSize)</code></li>
      <li><strong>Diceware Passphrases:</strong> <code>H = W × log2(1024)</code> (+ <code>log2(10)</code> when "+1 digit" is enabled; deterministic Title Case adds 0 bits)</li>
      <li><strong>API Tokens:</strong> Direct raw CSPRNG bytes (128, 256, 384, or 512 bits) encoded as Hex or URL-safe Base64url</li>
    </ul>

    <h2>Zero-Secret-Storage Design</h2>
    <p>Keytumbler never stores generated passwords in <code>localStorage</code>, <code>sessionStorage</code>, cookies, URL hashes, or exported PNG Policy Audit Cards. Only your non-secret policy settings (such as length and enabled character pools) are saved if you explicitly change a setting or click Save default policy.</p>
  </article>
</main>
${renderFooter()}
<script type="module" src="/src/app.js"></script>
</body>
</html>`;
}

function renderPrivacyPage() {
  const title = "Privacy & Zero-Storage Security — Keytumbler";
  const description = "Keytumbler generates and audits passwords 100% locally in your browser. Zero secrets are transmitted, logged, or stored in localStorage, cookies, or URL hashes.";
  const ldJson = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${ORIGIN}/#website`, url: `${ORIGIN}/`, name: "Keytumbler" },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Keytumbler", item: `${ORIGIN}/` },
          { "@type": "ListItem", position: 2, name: "Privacy", item: `${ORIGIN}/privacy` },
        ],
      },
    ],
  };
  return `${renderHead({ route: "/privacy", title, description, ldJson })}
<body>
${renderHeader("/privacy")}
<main id="main-content" class="page-main">
  <article class="prose-card">
    <h1>Privacy &amp; Zero-Storage Security</h1>
    <p>Keytumbler is engineered so that no password, passphrase, PIN, Wi-Fi key, API token, or strength-checker input ever leaves your device or persists on disk.</p>

    <h2>1. Local-Only Execution</h2>
    <p>All generation and offline strength analysis run entirely inside your browser via <code>window.crypto.getRandomValues()</code>. All fonts (Space Grotesk, JetBrains Mono, Plus Jakarta Sans) and the 1,024-word Diceware dictionary are self-hosted—zero third-party font CDNs or ad trackers are loaded.</p>

    <h2>2. Zero Secret Persistence</h2>
    <ul>
      <li><strong>Untouched page load:</strong> Writes <code>0</code> keys to <code>localStorage</code>.</li>
      <li><strong>Saved policy preferences:</strong> When you toggle a rule or click <em>Save default policy</em>, only non-secret rule metadata (mode, length, pool flags) is saved under <code>keytumbler_policy_v1</code>.</li>
      <li><strong>Policy links (<code>#s=</code>):</strong> Encode only policy settings—never a generated credential.</li>
      <li><strong>Policy Audit Card PNG:</strong> Exports only policy parameters, Shannon entropy, and crack-time estimates—never an actual password.</li>
    </ul>

    <h2>3. Privacy-Respecting Page Analytics</h2>
    <p>Keytumbler uses cookie-free Vercel Web Analytics solely to measure aggregate page traffic (page views and referrers). It does not read form inputs, clipboard contents, or generated credentials.</p>
  </article>
</main>
${renderFooter()}
<script type="module" src="/src/app.js"></script>
</body>
</html>`;
}

function render404Page() {
  return `${renderHead({
    route: "/404",
    title: "Page Not Found — Keytumbler",
    description: "The requested Keytumbler page could not be found. Return to the browser CSPRNG password generator.",
    noindex: true,
  })}
<body>
${renderHeader("")}
<main id="main-content" class="page-main">
  <section class="prose-card">
    <h1>Page not found (404)</h1>
    <p>That URL does not exist on Keytumbler. Jump straight to a cryptographic generator below:</p>
    <div class="related-row">
      <a class="btn btn-primary" href="/">Password Generator</a>
      <a class="related-link" href="/passphrase-generator">Diceware Passphrase</a>
      <a class="related-link" href="/wifi-password-generator">Wi-Fi Password</a>
      <a class="related-link" href="/password-strength-checker">Strength Checker</a>
    </div>
  </section>
</main>
${renderFooter()}
<script type="module" src="/src/app.js"></script>
</body>
</html>`;
}

// Write all 12 pages + 404.html
for (const page of TOOL_PAGES) {
  fs.writeFileSync(path.join(REPO, page.file), renderToolPage(page), "utf8");
}
fs.writeFileSync(path.join(REPO, "about.html"), renderAboutPage(), "utf8");
fs.writeFileSync(path.join(REPO, "privacy.html"), renderPrivacyPage(), "utf8");
fs.writeFileSync(path.join(REPO, "404.html"), render404Page(), "utf8");

// favicon.svg
const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect x="2" y="2" width="60" height="60" rx="14" fill="#1D232A"/>
  <rect x="6" y="20" width="5" height="24" rx="2" fill="#B87914"/>
  <rect x="53" y="20" width="5" height="24" rx="2" fill="#B87914"/>
  <rect x="14" y="16" width="36" height="32" rx="6" fill="#13181D"/>
  <rect x="20" y="24" width="12" height="5" rx="2" fill="#F8FAFC"/>
  <rect x="35" y="24" width="9" height="5" rx="2" fill="#F2C15A"/>
  <rect x="20" y="34" width="9" height="5" rx="2" fill="#7AD7C7"/>
  <rect x="32" y="34" width="12" height="5" rx="2" fill="#F8FAFC"/>
</svg>`;
fs.writeFileSync(path.join(REPO, "favicon.svg"), faviconSvg, "utf8");

// manifest.webmanifest
const manifest = {
  name: "Keytumbler — CSPRNG Password Generator",
  short_name: "Keytumbler",
  description: "100% browser-side cryptographic password, Diceware passphrase, Wi-Fi key, PIN, API token, and offline strength checker.",
  start_url: "/",
  display: "standalone",
  background_color: "#ECEEF0",
  theme_color: "#1D232A",
  icons: [
    { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
  ],
};
fs.writeFileSync(path.join(REPO, "manifest.webmanifest"), JSON.stringify(manifest, null, 2) + "\n", "utf8");

// robots.txt
const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${ORIGIN}/sitemap.xml
`;
fs.writeFileSync(path.join(REPO, "robots.txt"), robotsTxt, "utf8");

// sitemap.xml (12 URLs)
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${ALL_URLS.map(
  (r) => `  <url>
    <loc>${ORIGIN}${r}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${r === "/" ? "1.0" : r === "/about" || r === "/privacy" ? "0.5" : "0.9"}</priority>
  </url>`
).join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(REPO, "sitemap.xml"), sitemapXml, "utf8");

// IndexNow key file
fs.writeFileSync(path.join(REPO, `${INDEXNOW_KEY}.txt`), INDEXNOW_KEY, "utf8");

// sw.js
const swJs = `const CACHE_NAME = "${SW_CACHE}";
const PRECACHE = [
  "/",
  "/strong-password-generator",
  "/passphrase-generator",
  "/memorable-password-generator",
  "/wifi-password-generator",
  "/pin-generator",
  "/12-character-password",
  "/16-character-password",
  "/api-key-generator",
  "/password-strength-checker",
  "/about",
  "/privacy",
  "/assets/styles.css",
  "/src/app.js",
  "/src/crypto.js",
  "/src/wordlist.js",
  "/src/card.js",
  "/favicon.svg",
  "/manifest.webmanifest",
  "/fonts/space-grotesk-latin-700-normal.woff2",
  "/fonts/jetbrains-mono-latin-600-normal.woff2",
  "/fonts/plus-jakarta-sans-latin-400-normal.woff2",
  "/fonts/plus-jakarta-sans-latin-500-normal.woff2",
  "/fonts/plus-jakarta-sans-latin-600-normal.woff2",
  "/fonts/plus-jakarta-sans-latin-700-normal.woff2"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/_vercel/")) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((resp) => {
        if (resp && resp.status === 200 && resp.type === "basic") {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return resp;
      });
    })
  );
});
`;
fs.writeFileSync(path.join(REPO, "sw.js"), swJs, "utf8");

// vercel.json (proven strict CSP + security headers + cleanUrls + trailingSlash:false)
const vercelJson = {
  outputDirectory: ".",
  cleanUrls: true,
  trailingSlash: false,
  headers: [
    {
      source: "/(.*)",
      headers: [
        {
          key: "Content-Security-Policy",
          value: "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob: data:; font-src 'self'; connect-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'",
        },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    },
    { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
    { source: "/fonts/(.*)", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
  ],
};
// Note: Wait — let's remove 'unsafe-inline' from style-src! We had style="margin-top:0" on one p tag in checker panel — let's avoid inline style attributes completely so style-src 'self' is 100% strict!
fs.writeFileSync(path.join(REPO, "vercel.json"), JSON.stringify(vercelJson, null, 2) + "\n", "utf8");

// .vercelignore (keeps DESIGN.md & scripts unpublished -> /DESIGN.md returns HTTP 404!)
const vercelIgnore = `DESIGN.md
scripts/
*.mjs
README.md
.git
.gitignore
test-output/
`;
fs.writeFileSync(path.join(REPO, ".vercelignore"), vercelIgnore, "utf8");

const gitIgnore = `node_modules/
test-output/
.DS_Store
`;
fs.writeFileSync(path.join(REPO, ".gitignore"), gitIgnore, "utf8");

console.log("Built 12 pages + 404.html + manifest + sitemap + robots + sw.js + vercel.json + IndexNow key.");
