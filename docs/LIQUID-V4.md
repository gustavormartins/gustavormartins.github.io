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
