---
target: critica la pagina de sploder
total_score: 24
max_score: 36
na_heuristics: 7
p0_count: 0
p1_count: 3
target_identity: "file:/Users/fmartin/Documents/GIT/fr4nc15co/sploder/index.html"
target_fingerprint: "sha256:5b0a8d207cc728ae1b7b3adb3a21256584985182e52b93f44a241fe4a916f8d4"
target_path: /Users/fmartin/Documents/GIT/fr4nc15co/sploder/index.html
timestamp: 2026-12-18T07-54-00Z
slug: sploder-index-html
---
# Critique: sploder/index.html

Method: dual-agent (A: design review · B: detector). Browser inspection skipped: no browser tool available.

## Design Health Score

| # | Heuristic | Score | Key issue |
|---|---|---|---|
| 1 | Visibility of system status | 2 | Sticky TOC never sticks; no scroll-spy |
| 2 | Match system / real world | 3 | CAPEX, OPEX, firmeza, reserva secundaria, O&M unexplained |
| 3 | User control and freedom | 3 | Anchors, theme toggle, crumb work |
| 4 | Consistency and standards | 3 | Two identical CTAs with different copy voices |
| 5 | Error prevention | 3 | Mailto CTA has no visible address fallback |
| 6 | Recognition rather than recall | 3 | Month labels hidden on mobile week ticks |
| 7 | Flexibility and efficiency | n/a | Read-only sub-page, single action |
| 8 | Aesthetic and minimalist design | 3 | ~30 I/O bullets at once; hero curves lack scale |
| 9 | Error recovery | 2 | No visible address near hero CTA |
| 10 | Help and documentation | 2 | No glossary or worked example |

Total: 24/36 (67%), Acceptable.

## Design Specificity Verdict

Partly authored, partly interchangeable. Hero year-sweep, I/O diagram and scope disclosures are specific; feature cards and CTA pattern are generic.

Deterministic scan: 11 findings, no line locations.
- 8 low-contrast: false positives (detector paired #f2b632 with #ffffff, not rendered; hover pair ignores .btn color var(--paper), which gives about 7.8:1).
- 1 cramped-padding on .seg toggle: real, minor.
- 1 tight-leading: probably intentional display h1 (line-height .92); element not confirmed.

## Overall Impression

Credible, honest record. Biggest opportunity: the hero figure makes claims its data does not support.

## What's Working

1. Scope honesty for a regulatory reader (line 275, caption line 224).
2. Publication list works as evidence (.list, lines 122–130).
3. Disciplined tokens and motion handling (reduced-motion respected, lines 230–239).

## Priority Issues

- [P1] Hero figure and lead copy overclaim. Equal-width blocks (line 207) vs weights 13/17/17/4 (lines 215–218); no scale; "garantiza" (line 258) vs imposed constraint (line 276). Fix: weight the blocks, add units, soften claim. Command: /impeccable clarify.
- [P1] English visitors routed to Spanish-only page. en/index.html:1614 and :2603 link to /sploder/; no hreflang; sploder/ untracked. Fix: English sibling with hreflang and switch. Command: /impeccable clarify.
- [P1] I/O diagram loses in/out meaning for screen readers. Duplicate h3s (lines 289, 300, 311, 318, 327, 336); direction only in divs or CSS ::after. Fix: visually hidden direction labels; remove dead .io-core and .io figcaption rules. Command: /impeccable harden.
- [P2] Sticky TOC never sticks (nav.toc, line 88, last child of header .container). Fix: move outside container; add aria-current. Command: /impeccable layout.
- [P2] Mobile week ticks hide months (line 86). Fix: 2x2 grid, keep months. Command: /impeccable adapt.

## Persona Red Flags

- Jordan: unexplained jargon (lines 267–341); hero curves have no unit.
- Casey: theme buttons 28px (line 50), TOC links unpadded; no visible address for failed mail client.
- Regulatory analyst: no output example, no link to assumptions or data.

## Minor Observations

- Duplicate CTAs (lines 199, 400); footer address (line 409).
- stop-color presentation attribute (line 205).
- scroll-behavior smooth not disabled under reduced motion (line 34).
- TOC has six items (line 242).
- Absolute crumb href (line 187).
- No og:image; description mismatch; thin JSON-LD.

## Questions to Consider

- If the curves are schematic, why are they the hero?
- Who sets the firmeza coefficients, and would a regulator accept "garantiza"?
- Would one worked example beat 30 bullets?
