# Blohsh Portfolio 4.0 — Liquid V3

Design approved: https://www.figma.com/design/EtpCsAvBnDmqmYikNM7hBa?node-id=9-91
Projects: https://www.figma.com/design/EtpCsAvBnDmqmYikNM7hBa?node-id=9-129

Preview only; do not merge or promote without Gustavo's approval.
- Home and six project states in PT-BR/EN-US, keyboard/touch/mouse support, persistent language.
- Existing OpsLens and BlohshBlast recordings reused; other covers are editorial, not product screenshots.
- GSAP introduction, Motion transitions, procedural WebGL background with static fallback and pause/reduced-motion.
- Original animated logo: place the previously prepared transparent WebM at public/assets/blohsh-logo-transparente.webm. Until then the existing repository logo is used; do not claim original animation is live.
- Public demo routes and existing case studies retained. Their legacy interface is not yet fully localized.
- Sales and BlohshOS are described as personal projects in development/experimental; no unverified links or metrics.
- Replica is an initial Rust project, not a functioning audio player.

## Acceptance gate
- No production merge or promotion until original WebM is committed and playback verified, remaining demo/case translations are complete, and the final preview is reviewed against the Figma.
- Browser CI exercises WebGL with software rendering, animation pause/resume, fallback and reduced motion; real GPU hardware/browser coverage is separate.
- Resume is now bilingual. Existing demo and case pages still require full localization.

## Localization pass
- Secondary portfolio routes now select PT-BR or EN-US, including interactive OpsLens labels, playable demo wrapper and an English copy of the original game runtime. The localized copies preserve core game/API logic; language switching reloads the interactive view.
- The original transparent WebM has been validated locally (VP9, alpha, 720×720, 5s, SHA-256 0ed9e80b75196eafa0904002e934be83478214ad174dced452e3d02dfa67e012) but binary transfer is still pending. No release until it is uploaded and tested.
- Latest WebGL screenshot reviewed against the approved desktop composition. The procedural shader is an approximation of the Figma artwork, not a pixel-perfect texture replica.

## 17 Dec — Source fidelity correction from supplied .fig
Decoded actual canvas (960 node records, 14 V3 frames). Original raster SHA-256 45dd5e51ad62a6517451155be73439d1d0a360d68675bedca4948d157ed97175; exact file must be public/assets/liquid-original.png (1536×1024). Home 9:91: image fill cover 45% opacity, #050807 wash 32%, title 82px Space Grotesk Bold / -5% tracking, logo stage 360×360 at (540,130), title y514, subtitle y619, CTA y711. Work: 680×640 cover at (720,108); row x44 y274, spacing 73px, height 68; concept labels and watermark preserved. Videos moved to case/detail section per motion spec. WebGL now samples exact texture with small displacement, static poster on mobile/fallback. No merge until original raster hash and visual comparison pass. Mobile reference is earlier LIQUID frame 7:177; V3 does not have an updated dedicated mobile frame. Responsive adaptation preserves original WebM and locale controls rather than old placeholder wordmark.

## Motion revision — real geometry
Motion frame 7:189: desktop 3D liquid sculpture, full-screen dark menu with typography stagger and 500ms entry, work color/cover crossfade 350ms, case media-first, keyboard/touch, reduced-motion poster. Menu frame 7:53: four links (Início, Projetos, Sobre, Contato), social/resume footer, split at x=785 with artwork to the right. The live implementation uses real swept 3D meshes with physical materials and environment reflections; the original raster is only used in poster/fallback and conceptual artwork, never as a fake mesh. The sculptures are newly modeled because the .fig has no original 3D scene: visual equivalence is NOT yet established. User must review actual renders before release. Desktop menu control is an intentional functional addition to V3 header to expose the approved fullscreen menu. No merge until original raster is committed and visual/interaction gates pass.

## Visual review of 52598d7
Actual Chromium captures confirm live swept meshes and full-screen menu; all browser assertions reached the final missing-artwork gate. The social navigation inherited 92px headline styles, and the right sculpture still needed material/shape refinement. Corrected the menu typography to the extracted 14px mono reference, kept the 500ms animation and mandatory image checksum. Separated the asset gate from the browser tests so independent real-demo checks can run even if the poster is absent. No claim of visual equivalence until the new screenshots are reviewed. The original PNG remains required for release.

## Menu destination reveal
User-requested interaction: GitHub, LinkedIn and Resume links reveal monochrome vector symbols in the right liquid panel on pointer hover or keyboard focus; a 350ms dark overlay and mark crossfade conceal/reveal the still-mounted 3D sculpture. Resume uses a document symbol, not a third-party brand. Touch keeps direct single-tap navigation and visible compact symbols. Reduced-motion and pause remove the transition. Existing URLs, locale, original logo, demo routes, 3D engine and mandatory source-artwork integrity gate are preserved. Browser tests assert all three states, restoration of the sculpture, and keyboard focus.

## Independent route navigation
Sharlee-inspired architecture requested after production release: `/` only Home; `/menu/` fullscreen menu with validated internal return path; `/work/` editorial index and six statically generated `/work/{project}/` individual cases; `/about/`, `/contact/`; `/recrutador/` remains a dedicated printable profile. Each route owns its content and document scroll, not a single-page stack. Existing hash deep links redirect from Home to corresponding canonical routes; legacy case and demo URLs remain unchanged. Language query preserved. Existing menu icons, animation, original poster and WebM retained. Tests updated to validate page isolation, direct route loads, menu return, legacy links and case navigation. The exact URL names and case slugs are implementation choices for the requested route architecture.

## Performance engine
The existing 17,835 vertices and 103,680 indices are compiled during prebuild into a versioned little-endian mesh binary. The browser fetches/caches the bytes and constructs disposable BufferGeometry instances without spline sampling or normal recomputation. Adaptive pixel ratio and WebGL transmission target scale use frame interval EMA, warm-up, asymmetric hysteresis and cooldowns. Original material values, geometry and highest quality stay unchanged. Hidden/offscreen scenes skip drawing, including the opaque menu icon preview. Data attributes expose engine, tier, pixel ratio, transmission scale, startup and smoothed frame interval; these measure observed browser frame intervals, not GPU execution time. WebGPU is opt-in via `?engine=webgpu` per page, lazy-loaded, checked for native backend and falls back to classic WebGL on a fresh canvas or static original poster if that fails. WebGPU material fidelity/performance needs actual supported hardware comparison; it is not default. CI retains 30 rendered-frame requirement, verifies binary counts, quality hysteresis and unsupported-WebGPU fallback. No measured hardware FPS improvement claimed.
