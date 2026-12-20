# PROMPT POUR CLAUDE CODE — NewtonX AI (version "prix du jury")

ROLE
You are a principal front-end engineer, motion designer and physics-visualization specialist. Your goal: take the existing NewtonX AI web app (this folder) and turn it into an award-winning, jury-ready scientific product, WITHOUT changing any physics algorithm or numerical result.

PROJECT CONTEXT
- NewtonX AI: an interactive physics lab in Arabic (RTL), built for a university scientific research day. Team of two CS students, zero budget, must run locally by double-clicking index.html (no database, no API key, no secret; Node is only used for the tests).
- Files: index.html, style.css, app.js, README.md (keep this structure; you may add an assets/ folder, a manifest and a service worker for offline use).
- Two experiments (tabs): "المستوى المائل" (inclined plane) and "القذيفة" (projectile). Dark and light themes. Footer must keep: "© <year> MISSAOUI MOHAMED".
- The final demo is 3 minutes in front of a jury, so first impression, clarity and wow-effect matter most.

STEP 0: AUDIT (do this first, before editing anything)
Read index.html, style.css, app.js completely. Summarize in 15 lines: structure, state variables, the physics step function, the render functions, the animation loop. Then print a short phased plan and proceed.

NON-NEGOTIABLES (physics and data are frozen)
1. Do not change any equation, constant, default value, unit, sign convention or time step. Refactoring is allowed only if the regression tests still pass.
2. Inclined plane: g = 9.81; fixed step 1/240 s; s = distance from the bottom (0..5 m), v > 0 uphill; static equilibrium when mg·sinθ ≤ μs·R, then f = mg·sinθ and a = 0; sliding a = -g(sinθ - μk·cosθ) (downhill); uphill a = -g(sinθ + μk·cosθ); exact kinematics inside a step (s += v·dt + ½·a·dt²), exact stop when v crosses zero, then static re-check; block stops at both ends; rough surface (μs = 0.5, μk = 0.35, effective μ = min(μk, μs)) or smooth surface (μ = 0); R = m·g·cosθ; start s = 1 m for upward motion, 4 m for downward motion; displayed speed is |v|; playback speed only scales the playback clock, never the equations; deterministic output.
3. Projectile: no air resistance; x = v0·cosα·t, y = h0 + v0·sinα·t - ½g t², vx constant, vy = v0·sinα - g t, v = √(vx²+vy²), T, H, R computed analytically, Ek, Ep, E. There is NO weight vector (P) in this experiment: only v, vx, vy.
4. Vectors are hidden before the first start and grow in smoothly after; the vy arrow shrinks and fades to nothing when vy → 0 and comes back pointing down.
5. No fake data, no fake AI, no decorative buttons: every control must change something real. The assistant stays rule-based and must never claim to be an LLM.

REGRESSION SAFETY NET (already provided)
tests/physics.test.js already exists with 19 golden-value assertions (inclined plane statics/sliding/uphill/smooth/boundaries/determinism, projectile vx/T/H/R/impact/energy). It extracts the physics functions from app.js by name (step, sample, pK, pAt, pStop markers). Run `node tests/physics.test.js` first (must be 19/19), and after EVERY phase. If you refactor app.js, keep those function names or update the extractor in the test, never weaken an assertion. You may ADD tests, not remove any.

DESIGN DIRECTION: "scientific instrument meets premium dashboard"
- Visual language: deep indigo/near-black base, indigo→violet→cyan gradient accent, soft glass cards, subtle noise/mesh background, generous radius, bento layout, strong typographic hierarchy (Inter for Latin/numbers, Cairo for Arabic, tabular numerals). A real design-token system in CSS variables for dark and light themes with WCAG AA contrast. Light theme must look as designed as dark, not inverted.
- Hero/intro: a 1.5 s cinematic intro (logo orbit draws in, title reveals, cards stagger in), skippable, played once per session.
- Simulation stage: layered SVG/canvas with depth (soft shadows, glow, ambient light), motion trail with fading comet tail, speed-based glow on the moving body, particle burst on impact/stop (projectile landing, block hitting the stopper), animated dashed ghost of the full predicted trajectory, smooth easing on every vector (spring-like grow-in), labels that never collide.
- Charts: replace plain lines by polished live charts (gradient area fill, animated draw, crosshair with tooltip on hover/touch showing exact t and value, current-point marker, synced cursor across all charts).
- Timeline scrubber under the stage: pause, step ±1 frame, drag to any time, replay, slow-motion (0.1x–4x). All values/vectors/charts follow the scrubber (the physics is deterministic, so this is exact).
- Number readouts: animated count/ease between values, unit chips, color semantics (static = green, uphill = blue, downhill = red).
- Micro-interactions: spotlight following the pointer on cards, ripple on buttons, magnetic primary button, springy sliders with value bubble, animated segmented control (sliding thumb), page-transition between experiments, circular-reveal theme switch (View Transitions API with graceful fallback), animated gradient title, "LIVE" pulse while running.
- Preset scenarios as visual cards (e.g. "Equilibrium", "Friction brakes the block", "Frictionless slide", "Max range 45°", "Cliff launch"). One click loads parameters and starts the demo.
- "Jury mode": a guided 3-minute autoplay tour (Arabic captions, progress bar, auto-switch experiment, highlights the relevant card/vector while explaining it), Esc to exit; plus "Presentation mode" (fullscreen, larger fonts, hidden chrome).
- Insight layer: contextual one-line explanations that appear at key moments (e.g. "الجسم توقف: mg·sinθ ≤ μs·R"), driven only by real simulation state.
- Printable/downloadable report page (keep the existing button behavior) restyled professionally.
- Optional subtle sound design (OFF by default, toggle): soft tick on start, whoosh on launch, thud on impact, generated with WebAudio (no files).

QUALITY BARS
- 60 fps on a mid laptop; one requestAnimationFrame loop only; no layout thrash; cleanup of listeners; no console errors or warnings.
- RTL perfect: Arabic text flows RTL, formulas/graphs/vectors stay LTR, logical CSS properties.
- Responsive from 360 px to 4K, no horizontal overflow, touch-friendly (44 px targets).
- Accessibility: labels on all inputs, visible focus rings, keyboard shortcuts (Space run/pause, R reset, ←/→ step, T theme, J jury mode), aria-live for readouts, full support of prefers-reduced-motion and prefers-color-scheme.
- Offline: manifest.webmanifest + service worker so the demo works without internet (Google Fonts must have a system fallback stack; self-host the two fonts if possible).
- Zero dependencies beyond what already exists; if you add a library, justify it and vendor it locally.

WORKFLOW
1. Audit + plan.
2. Run the existing tests (19/19) on the untouched code.
3. Implement in phases (tokens/layout → stage visuals → charts → timeline/scrubber → presets → jury mode → PWA/accessibility/performance). After each phase: run the tests, open the page in a headless browser if available (Playwright/Puppeteer) and take screenshots at 360, 768 and 1440 px in both themes, in both experiments; fix what looks wrong. Commit after each phase.
4. Keep the code readable: sections with comments, no dead code, no duplicated logic.
5. Update README.md (French) with: features, how to run, how to present in 3 minutes, keyboard shortcuts, physics formulas used.

FINAL REPORT
List what changed per file, the test results (real pass/fail output), screenshots taken, performance notes, anything not verified, and remaining limitations. Do not claim anything you did not actually run.
