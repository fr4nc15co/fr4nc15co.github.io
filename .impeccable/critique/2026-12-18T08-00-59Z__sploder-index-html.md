---
target_identity: "file:/Users/fmartin/Documents/GIT/fr4nc15co/sploder/index.html"
target_fingerprint: "sha256:45cb8f0760068b3ae937edccffe8974b2b8afce46e4257c7449ea1ea91d477af"
target_path: /Users/fmartin/Documents/GIT/fr4nc15co/sploder/index.html
timestamp: 2026-12-18T08-00-59Z
slug: sploder-index-html
---
# Critique: sploder/index.html

Method: dual-agent (A: design review, B: detector and mechanical checks; isolated sub-agents). No browser available; nothing rendered.

## Design Health Score
| # | Heuristic | Score | Key Issue |
|---|---|---|---|
| 1 | Visibility of System Status | 1 | Sticky nav.toc does not stick; no current-section indicator |
| 2 | Match System / Real World | 3 | Jargon (firmeza, O&M, CO2, mix) unexplained |
| 3 | User Control and Freedom | 3 | Theme toggle, back link; no traps |
| 4 | Consistency and Standards | 2 | No ES/EN switcher or hreflang; homepage has both |
| 5 | Error Prevention | n/a | No inputs |
| 6 | Recognition Rather Than Recall | 3 | ToC does not follow reader |
| 7 | Flexibility and Efficiency | 2 | Broken sticky ToC, no skip link |
| 8 | Aesthetic and Minimalist Design | 2 | #datos ~40 abbreviated bullets |
| 9 | Error Recovery | n/a | No error states |
| 10 | Help and Documentation | n/a | Read-only page |
Total 16/28 (Acceptable, 57%). Applicable max 28; n/a: 5, 9, 10.

## Design Specificity Verdict
Specific to the product; tokens match the homepage. Divergence is in navigation and language.
Deterministic scan: 12 findings (side-tab x1, low-contrast x9, cramped-padding x1, tight-leading x1). Line numbers not provided by detector; side-tab likely false positive (legend swatch). Contrast findings may be light-theme only; unverified.

## Priority Issues
- [P1] Sticky ToC does not stick: nav.toc is inside header. Fix: move before main. Command: layout.
- [P1] CTA promises unverified adaptation service (.cta p). Fix: neutral invitation. Command: clarify.
- [P1] Google Fonts loaded without consent gating (IP to Google). Fix: self-host or gate. Command: harden.
- [P2] No bilingual path (no switcher, no hreflang). Fix: add switcher or state unavailability. Command: harden.
- [P2] #datos too dense; unexplained abbreviations. Fix: trim to lead items, details, or glossary. Command: distill.

## Persona Red Flags
- Jordan: undefined jargon; ToC unusable on long scroll.
- Sam: list-style:none on ul (VoiceOver); smooth scroll not gated by reduced motion; .seg buttons 28px; duplicate "Escríbeme" links.

## Minor Observations
Light-theme contrast of #f2b632 on white (1.8:1) to verify; mobile H1 nowrap may overflow at 320px (unverified); zones fractions misaligned with SVG; SVG illegible on phones; dead CSS .io-core; inconsistent aria labelling pattern.

## Questions to Consider
- Primary reader: student, regulator or peer?
- Is the adaptation service real?
- Why no route to the English version?
