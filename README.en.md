<div align="center">

<img src="images/kinkxknow.png" width="360" alt="KinkXKnow">

# KINK X KNOW · Chinese Edition (with Fusion Extensions)

**72-question archetype quiz (24 classic + 48 deep) · 11 archetypes · 41 categories / 839 bilingual checklist items · two-player compare · pure front-end · offline-capable**

[中文 README](README.md) · [Upstream original](https://github.com/dkconnect/kinkxknow) · [Live demo](https://kinkxknow.vercel.app)

</div>

---

> ### This is NOT the official version
>
> This is an unofficial Chinese-localized and extended fork of [dkconnect/kinkxknow](https://github.com/dkconnect/kinkxknow) by **Dibyanshu Kumar "Lucifer"**. Upstream code and assets remain the property of the original author. The extension borrows **interaction ideas** from [sm-contract](https://github.com/SCLeoX/sm-contract) and [kinklist](https://github.com/adhesivecheese/kinklist); no code is copied, and the checklist expansion adapts and rewrites selected items from both with original bilingual descriptions. See [Sources & Licensing](#sources--licensing).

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
| **Preference checklist** | `kinklist.html` | 41 categories, 839 bilingual items, six preference levels, category-level baseline with per-item override, search / filter / collapse-expand, custom category selection, notes & safeword, share code, snapshots, PNG long-image export |
| **Two-player compare** | `compare.html` | Paste each other's share code and get a local report: red-line conflicts / negotiable / mutual match / not interested / unanswered, cross-pairing for two-field items, archetype pairing hint, PNG report export |
| **Glossary** | `understanding.html` | The 4 original explainer cards + an 839-entry searchable glossary (filter by category, click to jump to the checklist item) |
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

### From sm-contract (interaction ideas + play sub-items)

- **Category baseline + item inheritance**: set a whole-category attitude (e.g. "hard limit" for the whole category); unset items inherit it, and a hard-limit category collapses until you expand it and override individual items.
- **Two perspectives**: two-field items (e.g. as Dominant / as Submissive, giving / receiving) are answered separately.
- **Share code**: `KXX1:` prefix + deflate + base64url. Memo, nickname and archetype are excluded by default and opt-in.
- **Two-player compare** in the browser.

### From kinklist (product patterns + checklist topics)

- **Six preference levels**: 5 Love `#FF1493` / 4 Like `#D4AF37` / 3 Neutral `#8A8FA3` / 2 Maybe `#7B68EE` / 1 Hard limit `#E5484D` / 0 Unset `#343B4D`.
- **Bilingual UI**: `中文 | EN` switch on every page, remembered in `localStorage`.
- **Long-image export**: Canvas-rendered PNG (black-gold multi-column checklist / sectioned compare report), downloaded directly — **no image host, no upload**.

### Checklist expansion — round 1 & 2 (445 → 619 items)

- From the **kinklist full preset (351 items)** and **sm-contract's 7 play categories**, uncovered topics were re-sorted into the existing category and tier system: the checklist grows from 445 to **619 items** (+174).
- New categories: **Pairing & Gender (11)**, **Fantasy & Surreal (28)**, **Vore & Impregnation (13)**, **Urine, Scat & Vomit (14)** (the former Torture & Bloodshed category is now folded into Extreme & Edge Play); existing categories (body, vanilla, bondage, toys, sensory, pain, electricity, humiliation, roleplay, edge, fluids and more) received finer-grained items such as ebi / M-legs ties, site-specific vibrators and e-stim, anal fisting, double penetration and prolapse.
- Items semantically duplicating existing ones (orgasm denial, dildo gag, scratching, abrasion, voyeurism, etc.) were left out; illegal or non-consensual themes (minors, real non-consent, animals, necrophilia) are excluded; kinklist's meta-info (POV / length), media list (Skype, Kik, etc.) and response-time scales do not fit a checklist and were skipped.
- Every new item has a tier and intensity; extreme topics are grouped in Extreme & Edge Play and tier 3.

### Checklist expansion — round 3, from the archived "Both Sides Choose" sheet (619 → 849 items)

- Reference: a local archive compilation of the 980-record / 24-sheet "Both Sides Choose" questionnaire (17 categories, 194 topics with concrete options). After de-duplication, **230 selectable items** were added: six new categories — **Names & Titles (18)**, **Service & Rituals (18)**, **Games & Rewards (24)**, **Poses & Display (20)**, **Places & Atmosphere (23)**, **Positions & Rhythm (22)** — plus finer items in clothing, bodyart, toys, sensory, impact, bondage, vanilla, fluids, care, public, group, roleplay and edge (e.g. secretary overtime, landlord & tenant, interrogation mood, auction, service rituals, dice / card / wheel games, wrists in front, spread-eagle, chest harness).
- De-duplication: anything semantically covered by the first 619 items is left out (generic negotiation / debrief, counting, eye contact, tattoos, plain chores, generic poses, etc.); illegal or high-risk boundary-crossing themes (minors, real non-consent, incest, bestiality, necrophilia, snuff, death) are excluded; only consensual fictional scenarios (interrogation mood, captive roleplay, sober "drunk" roleplay) are kept with tier and intensity.
- Extreme content lives in one dedicated category: the old Torture & Bloodshed items were merged into **Extreme & Edge Play** (39 items, all tier 3) and supplemented with nasal hook and gag with nose clips; fantasy, vore and waste remain separate filterable categories.
- Option screen simplified: since the 18+ and consent notice is already shown at the start, the checklist no longer prints per-category safety notes or ⚠ badges; safety text remains in the data for reference elsewhere.
- All new names and descriptions are independently written in Chinese and English (the 230 items live in the `ARCHIVE_NEW_CATEGORIES` / `ARCHIVE_ADDITIONS` blocks of `data/kinks-data.js`).

### Round 4 — cross-category de-duplication & polish (849 → 839 items)

- Merged 10 duplicate base items that appeared in more than one category (tattoos, piercings, squirting, remote toy, objectification, negotiation, debrief, counting, teacher roleplay) into the best-fitting canonical item with enriched descriptions; renamed one overlapping Chinese label to "眼神接触". The checklist is now **839 items** with no duplicate Chinese or English names.
- Legacy item ids in old share codes, snapshots and local answers are remapped through `LEGACY_ITEM_ALIASES` (same-order copy, single-to-partner mapping, field swap, max), so deduplication loses no existing answers.
- PNG export now uses `canvas.toBlob` + object URL with a `toDataURL` fallback to cut peak memory for the 800+ row long image; export badges also cover the Names & Titles fields.
- Fixes: `#item=` now expands a category folded by a category-level limit; a successful `#k=` import clears the hash so a refresh cannot re-apply stale codes over later edits; the saved status is correct after reload; the copy button label resets after 1.5s; switching side A in Compare updates an auto-filled nickname without overwriting manual input; Compare rows in EN now render English field/level labels with an English colon; deleting quiz history or a snapshot asks for confirmation.

### Question banks

| Bank | Size |
|---|---|
| Quiz | 24 classic (upstream, unchanged) + 48 deep extension = **72**; deep groups: Safety 8 / Structure 10 / Control 10 / Physical 14 / Edge 6 |
| Checklist | **41 categories, 839 items** (bilingual), tiers 114 / 389 / 336 → presets Quick 114, Classic 503, Full 839 (435 original after removing 10 duplicates; 174 expanded from kinklist / sm-contract topics; 230 added from the archived Both Sides Choose compilation; all rewrites are original bilingual text) |

Heavy or extreme items (breath play, blood, piercing, electricity, body modification, etc.) are grouped under Extreme & Edge Play, marked with an intensity level only, and contain **no how-to instructions**. The checklist selection screen shows no per-category safety pop-ups — the consent notice at the start is enough.

---

## Privacy

All data lives in your browser's `localStorage` keys (`kxx_prefs_v1`, `kxx_history_v1`, `kxx_snaps_v1`, `kxx_draft_v1`, `kxx_compare_a_v1`, `kxx_lang`). Share codes, PNG export and JSON backup import/export are processed locally. Nothing is sent to any server or image host.

---

## Tests

Three dependency-free test suites ship with the repo:

```
node tests/run-unit.js       # 36 checks: data integrity, rules, codec, export, stats
node tests/check-static.js   # 18 checks: static checks, dead links, privacy/upload assertions
node tests/e2e-browser.js    # 118 checks: headless Edge via CDP, real-browser end-to-end (screenshots)
```

The E2E suite starts a local static server, drives headless Edge through all pages (quiz 24/72, draft resume, checklist, compare, history, glossary, about), asserts **zero external upload requests and zero uncaught JS errors**, and writes screenshots to `tests/screenshots/` (git-ignored).

---

## Sources & Licensing

- Upstream: [dkconnect/kinkxknow](https://github.com/dkconnect/kinkxknow) by **Dibyanshu Kumar (Lucifer)**
- Interaction ideas and some checklist topics: [SCLeoX/sm-contract](https://github.com/SCLeoX/sm-contract) (AGPL-3.0) and [adhesivecheese/kinklist](https://github.com/adhesivecheese/kinklist) — no code, UI or verbatim text copied; the 174 expanded items are re-categorised rewrites with original bilingual names and descriptions, kept in the `MERGED_NEW_CATEGORIES` / `MERGED_ADDITIONS` blocks of `data/kinks-data.js`; the third-round 230 items adapt themes from a local archive compilation with original bilingual names and descriptions, kept in the `ARCHIVE_NEW_CATEGORIES` / `ARCHIVE_ADDITIONS` blocks
- New quiz questions, UI copy and the first 445 checklist items (435 after merging 10 cross-category duplicates; legacy ids stay compatible via `LEGACY_ITEM_ALIASES`) are original bilingual content created for this edition
- Unofficial Chinese edition maintained by [@HG6chan](https://github.com/HG6chan), not reviewed or endorsed by the original author
- Upstream ships no `LICENSE` file (its README says MIT), so this repo declares no separate license; upstream code and assets belong to the original author
- Non-commercial use only. If the original author objects, please open an issue and it will be taken down immediately

## Acknowledgements

Thanks to **Dibyanshu Kumar (Lucifer)** for creating KinkXKnow and open-sourcing it, and to **SCLeoX** (sm-contract) and **adhesivecheese** (kinklist) for their ideas on negotiation and checklist interaction that inspired this fusion.