# Keytumbler — Design Direction (`https://keytumbler.vercel.app`)

> **Unpublished design artifact.** Excluded from Vercel deployment via `.vercelignore` so `/DESIGN.md` returns HTTP `404`.

## 1. Subject, Audience, and Job
- **Subject:** Keytumbler is a 100% browser-side cryptographic password, Diceware passphrase, WPA3 Wi-Fi key, PIN, API token, and offline strength-checker workbench powered exclusively by `window.crypto.getRandomValues()`.
- **Audience:** Everyday internet users, IT admins, software developers, and security-conscious teams worldwide who need instant, verifiable, zero-server credentials on desktop or phone.
- **Single Job:** Generate an unambiguous, cryptographically random credential (or locally audit an existing one) within 3 seconds, copy it in one tap, and verify its exact Shannon entropy without ever transmitting or storing a secret.

## 2. Best-in-Class Peer Study (Relationship, Never Look)
1. **Bitwarden Password Generator:** Immediate live password box + copy/regenerate buttons above controls, with length and character toggles right underneath. Weakness: generic SaaS card look, native range sliders that are fussy on mobile, and no color-coded glyph syntax for `0/O` and `1/l/I`.
2. **1Password Strong Password Generator:** Clear passphrase vs random mode switch and clean readability. Weakness: promotional banners and sign-up upsells crowd mobile viewports.
3. **EFF Diceware / zxcvbn testers:** Strong cryptographic honesty and transparent entropy math. Weakness: academic plain-text UX that lacks tactile feedback, batch generation, and shareable team policy links.
- **How Keytumbler beats them:** Zero sign-up, zero ads, tactile machined cipher tumbler barrel with color-coded glyph differentiation, unbiased rejection sampling, 5-pack batch roller, policy-only `#s=` links, offline strength checker, and downloadable 1200×630 PNG Policy Audit Card (which never prints an actual password).

## 3. Modes per Surface
- **Operate (Primary Workbench):** Precision, tactile clarity, high contrast, zero distractions. Every control is a >= 44 px custom tactile pill button (zero native `<select>`, `<input type="range">`, or `<input type="color">`).
- **Read (Methodology, Reference Table, FAQ, About, Privacy):** Calm 65ch measure below the workbench with crisp tabular specs and scannable answers.

## 4. Token Plan
### Color Tokens
- Desk surface (`--desk`): `#ECEEF0` (pale cool machined-pearl aluminum)
- Cipher tumbler barrel (`--barrel`): `#1D232A` (machined gunmetal)
- Engraved tumbler recess (`--recess`): `#13181D` (deep slate window)
- Recessed card & batch tray (`--surface`): `#FFFFFF` with `#C8D0D8` crisp hairline borders
- Primary CTA (`--cta`): `#144E63` (deep indigo-teal; `#FFFFFF` ink, 8.9:1 AAA)
- Primary CTA hover (`--cta-hover`): `#0F3D4E`
- Brass alignment notch & active accent (`--brass`): `#B87914` (on dark barrel: `#F2C15A` burnished brass-gold)
- Glyph syntax inside dark tumbler window:
  - Letters: `#F8FAFC` (crisp white)
  - Digits: `#F2C15A` (burnished brass-gold)
  - Symbols: `#7AD7C7` (cool mint-teal)
- Primary ink (`--ink`): `#14191F` · Secondary ink (`--ink-muted`): `#45505C` (>= 7:1 on white & desk)
- Entropy gauge tiers: Weak `#B91C1C`, Fair `#B45309`, Strong `#0E7C5B`, Vault `#144E63`

### Typography (Self-Hosted WOFF2 Only)
- Display & Section Headings: **Space Grotesk 700**
- Cipher Tumbler Readout & Batch Keys: **JetBrains Mono 600** (slashed zero `0`, unmistakable `1/l/I`)
- UI & Body: **Plus Jakarta Sans 400, 500, 600, 700**
- Scale: H1 `clamp(1.45rem, 2.2vw, 1.85rem)`, body `16px`, strict `>= 12px` rendered floor everywhere (HTML, SVG, Canvas).

### Layout & Wireframes
- **Desktop (1440×900):** Lean 1-row header (`Keytumbler` mark + 6 nav links) → 2-column workbench (`minmax(0, 1.15fr) minmax(0, 0.85fr)`):
  - Left column: Compact `h1` + 1-line CSPRNG proof → Machined Cipher Tumbler Barrel (color-coded JetBrains Mono readout + brass alignment notches) → Primary action row (`Copy password` `#144E63` + `Roll new` + `5-pack batch`) → Length / Word-count / Format chips → Character-pool / Separator toggle chips.
  - Right column: Shannon Entropy & Crack-Time Vault Gauge (5-segment meter, exact bits, pool size `N`, offline-GPU & online-throttled estimates) → 5-Pack Batch Tray (5 independent CSPRNG keys with one-tap Copy) → Policy Actions (`Share policy link #s=`, `Save default policy`, `Download Policy Card PNG`).
- **Mobile (375×812 & 320×640):** Single column, left-aligned:
  - Compact header with 44px `Menu` toggle → `h1` + 1-line subtitle → Machined Cipher Tumbler Barrel → Primary action row (`Copy password` CTA bottom <= 360px at 375 and <= 360px at 320) → Wrapping chip rows (`display: flex; flex-wrap: wrap; overflow-x: visible; gap: 8px`) → Entropy Vault Gauge → Batch Tray → Below-the-fold AEO methodology, reference table, and 4 FAQs.

## 5. Signature Physical Element
- **Swiss Machined Combination Tumbler / Brushed-Brass Cipher Barrel:** A dark gunmetal housing (`#1D232A`) featuring machined knurled end-caps, brass alignment notches (`#B87914` / `#F2C15A`) framing the recessed `#13181D` character window, live color-coded `JetBrains Mono 600` glyphs, and a crisp 5-segment Shannon Entropy Vault Gauge.

## 6. Portfolio Uniqueness Check
- Sites #1–#14 cover PDFs, calendars, classroom pickers, audio trimming, invoices, resumes, typing tests, and Pomodoro timers across warm cream, olive, powder-blue, concrete-mist, and periwinkle worlds.
- Keytumbler introduces a **machined-pearl aluminum (`#ECEEF0`) + gunmetal cipher barrel (`#1D232A`) + brushed-brass (`#B87914`) + deep indigo-teal (`#144E63`)** precision security workbench with **Space Grotesk + JetBrains Mono + Plus Jakarta Sans** — 100% visually and functionally distinct from Sites #1–#14.

## 7. Security & Privacy Invariants
- 100% `window.crypto.getRandomValues()` with unbiased rejection sampling (zero `Math.random()`).
- **Zero-Secret-Storage:** Generated passwords, passphrases, PINs, Wi-Fi keys, API tokens, and user-typed strength-checker inputs are NEVER written to `localStorage`, `sessionStorage`, cookies, `#s=` URL hashes, or the `1200×630` PNG Policy Audit Card.
- Untouched page load writes `0` `localStorage` keys.
