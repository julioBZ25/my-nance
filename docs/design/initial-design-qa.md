# Archivo: revisión visual inicial

Este registro corresponde a la primera demo, anterior a los flujos actuales. Las capturas citadas no forman parte del repositorio. Su estado final es histórico; las comprobaciones actuales se describen en [Verificación](../development/testing.md).

# My-nance design QA

Source: reference-mobile.png (selected generated image 3, original 853 x 1844).
Implementation: implementation-final.png; comparison-final.png contains both views.
Browser viewport: 1363 x 936. Logical phone viewport 393 x 852, rendered at 360.52 x 781.59. Normalized crop to 393 x 852 for preliminary comparison.
State: October 2026, home, demonstration records, no keyboard.

## Findings and comparison history

- Initial P2: category and savings summaries pushed below the first viewport. Reduced vertical gaps, transaction heights and category padding. Final capture shows all three category bars and the savings summary above fixed navigation.
- Initial P2: fallback font and placeholder category icons differed from the source. Bundled Outfit locally and used Phosphor ForkKnife, Bus and Martini icons.
- Fonts: Outfit 400/600/700/800, bold display hierarchy preserved. Minor glyph and weight differences remain P3.
- Layout: reference hierarchy retained. Live status bar and home area are required runtime chrome; category rows compressed to accommodate them. Remaining exact spacing review requires unscaled capture.
- Colors: white, charcoal and violet; green below 75%, amber from 75% through 100%, red above 100%. Savings violet.
- Assets: no raster illustrations in source. Standard Phosphor and Radix icons; no handcrafted SVG assets.
- Copy: Spanish, soles, fixed October 25 2026 demo anchor. Initial income is illustrative (3006.86) so source hero 468.36 reconciles. Demo status disclosed in account and footer.

## Functional verification

Browser-tested: create S/25 food movement, available 468.36 to 443.36, daily total 35 to 60, food 300 to 325 and 81%; reload retains record; open edit; delete confirmation and deletion; copy November budget with zero movements; onboarding net income, editable commitments and automatic fallback proposal; restore demo.
Build and protected runtime checks passed. Vite import overlay encountered while installing local fonts, fixed by self-hosting font files in public/assets/fonts. Final browser view renders with no error overlay.
Console errors: direct console collection unavailable in the exposed browser controls, so no claim of a clean console.

## Blocking verification gaps

- Browser viewport controls do not expose resizing. Exact 1:1 393 x 852 content capture could not be obtained; normalized screenshot is preliminary evidence only.
- Client console collection remains unverified.

## Follow-up polish

- P3: full versus outline active home icon; savings icon differs from reference.
- Google login, cloud persistence, synchronization, invitation limits and production hosting are not connected in this local prototype.
- Automatic classification is a prototype default; allow needs/wants classification per fixed item before production.

final result: blocked
