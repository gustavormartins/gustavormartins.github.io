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
