<div align="center">

<img src="images/kinkxknow.png" width="360" alt="KinkXKnow">

# KINK X KNOW · Chinese Edition (with Fusion Extensions)

**72-question archetype quiz (24 classic + 48 deep) · 11 archetypes · 31 categories / 445 bilingual checklist items · two-player compare · pure front-end · offline-capable**

[中文 README](README.md) · [Upstream original](https://github.com/dkconnect/kinkxknow) · [Live demo](https://kinkxknow.vercel.app)

</div>

---

> ### This is NOT the official version
>
> This is an unofficial Chinese-localized and extended fork of [dkconnect/kinkxknow](https://github.com/dkconnect/kinkxknow) by **Dibyanshu Kumar "Lucifer"**. Upstream code and assets remain the property of the original author. The extension borrows **interaction ideas** from [sm-contract](https://github.com/SCLeoX/sm-contract) and [kinklist](https://github.com/adhesivecheese/kinklist); none of their code or question/checklist text is copied. See [Sources & Licensing](#sources--licensing).

> ### Content notice
>
> This project discusses BDSM, power exchange and sexual preferences. **Adults 18+ only.** It is for self-reflection and education, not medical, psychological or relationship advice. Any practice must be built on **informed consent, safewords and thorough communication**.

---

## What it is

A pure front-end BDSM self-assessment web app, expanded from "24 questions + glossary" into six modules:

| Module | Page | What it does |
|---|---|---|
| **Home** | `index.html` | Six feature cards, all with local images |
| **Archetype quiz** | `calculator.html` | Classic 24 questions (same scoring matrix as upstream) + Deep 72 questions (24 classic + 48 new, 5 dimensions × 11 archetypes). Auto-saved draft, resume bar, in-place retake |
| **Preference checklist** | `kinklist.html` | 31 categories, 445 bilingual items, six preference levels, category-level baseline with per-item override, search / filter / collapse-expand, custom category selection, notes & safeword, share code, snapshots, PNG long-image export |
| **Two-player compare** | `compare.html` | Paste each other's share code and get a local report: red-line conflicts / negotiable / mutual match / not interested / unanswered, cross-pairing for two-field items, archetype pairing hint, PNG report export |
| **Glossary** | `understanding.html` | The 4 original explainer cards + a 445-entry searchable glossary (filter by category, click to jump to the checklist item) |
| **History & backup** | `past.html` | Quiz history (last 20, with mode badges and expandable answers), snapshot management (restore / rename / send to compare / delete), JSON backup export & import, clear local data |
| **About** | `about.html` | Manifesto, privacy notes, fusion notes, links to four repositories |

Dimensions: **Safety / Structure / Control / Physical / Edge**. Archetypes: **Submissive, Brat, Little, Pet, Rope Bunny, Dominant, Nurturer, Master, Rigger, Caretaker, Disciplinarian**.

Everything runs in your browser's memory and `localStorage` — **no backend, no uploads**.

---

## Quick start

### Windows (recommended)

Double-click **`启动.bat`**. A console window opens, prints the address and launches your browser.

- The server runs in that console: **close the window and it stops**, no leftover process, no background service, no auto-start entry.
- Binds `127.0.0.1` only; tries ports 8911–8920 and picks the first free one.
- Run `powershell -ExecutionPolicy Bypass -File serve.ps1 -NoBrowser` to skip opening the browser.

### Other platforms

Any static server works:

```
python -m http.server 8000
# open http://localhost:8000
```

---

## What was added on top of upstream

### From sm-contract (interaction ideas only)

- **Category baseline + item inheritance**: set a whole-category attitude (e.g. "hard limit" for the whole category); unset items inherit it, and a hard-limit category collapses until you expand it and override individual items.
- **Two perspectives**: two-field items (e.g. as Dominant / as Submissive, giving / receiving) are answered separately.
- **Share code**: `KXX1:` prefix + deflate + base64url. Memo, nickname and archetype are excluded by default and opt-in.
- **Two-player compare** in the browser.

### From kinklist (product patterns only)

- **Six preference levels**: 5 Love `#FF1493` / 4 Like `#D4AF37` / 3 Neutral `#8A8FA3` / 2 Maybe `#7B68EE` / 1 Hard limit `#E5484D` / 0 Unset `#343B4D`.
- **Bilingual UI**: `中文 | EN` switch on every page, remembered in `localStorage`.
- **Long-image export**: Canvas-rendered PNG (black-gold multi-column checklist / sectioned compare report), downloaded directly — **no image host, no upload**.

### Question banks (all independently written)

| Bank | Size |
|---|---|
| Quiz | 24 classic (upstream, unchanged) + 48 deep extension = **72**; deep groups: Safety 8 / Structure 10 / Control 10 / Physical 14 / Edge 6 |
| Checklist | **31 categories, 445 items** (bilingual), tiers 61 / 238 / 146 → presets Quick 61, Classic 299, Full 445 |

Heavy or extreme items (breath play, blood, piercing, electricity, body modification, etc.) are only marked with an intensity level and safety notice; the project contains **no how-to instructions**.

---

## Privacy

All data lives in your browser's `localStorage` keys (`kxx_prefs_v1`, `kxx_history_v1`, `kxx_snaps_v1`, `kxx_draft_v1`, `kxx_compare_a_v1`, `kxx_lang`). Share codes, PNG export and JSON backup import/export are processed locally. Nothing is sent to any server or image host.

---

## Tests

Three dependency-free test suites ship with the repo:

```
node tests/run-unit.js       # 34 checks: data integrity, rules, codec, export, stats
node tests/check-static.js   # 18 checks: static checks, dead links, privacy/upload assertions
node tests/e2e-browser.js    # 106 checks: headless Edge via CDP, real-browser end-to-end (screenshots)
```

The E2E suite starts a local static server, drives headless Edge through all pages (quiz 24/72, draft resume, checklist, compare, history, glossary, about), asserts **zero external upload requests and zero uncaught JS errors**, and writes screenshots to `tests/screenshots/` (git-ignored).

---

## Sources & Licensing

- Upstream: [dkconnect/kinkxknow](https://github.com/dkconnect/kinkxknow) by **Dibyanshu Kumar (Lucifer)**
- Inspiration only: [SCLeoX/sm-contract](https://github.com/SCLeoX/sm-contract) (AGPL-3.0) and [adhesivecheese/kinklist](https://github.com/adhesivecheese/kinklist) — no code, translation or question text copied
- New quiz questions, checklist items and UI copy are original bilingual content created for this edition
- Unofficial Chinese edition maintained by [@HG6chan](https://github.com/HG6chan), not reviewed or endorsed by the original author
- Upstream ships no `LICENSE` file (its README says MIT), so this repo declares no separate license; upstream code and assets belong to the original author
- Non-commercial use only. If the original author objects, please open an issue and it will be taken down immediately

## Acknowledgements

Thanks to **Dibyanshu Kumar (Lucifer)** for creating KinkXKnow and open-sourcing it, and to **SCLeoX** (sm-contract) and **adhesivecheese** (kinklist) for their ideas on negotiation and checklist interaction that inspired this fusion.