## Context

The circuit was designed in a standalone HTML prototype over several review rounds. This change ports it into the Astro site without changing how it looks or moves.

## Decisions

- **Rendering.** SVG is built at runtime from two fixed layouts: desktop (viewBox 1200×650) and mobile below 720px (360×940, vertical). The mobile layout uses a "camera": the viewport has a fixed height and follows the current. The layout rebuilds only when the width crosses 720px.
- **Motion model.** One paused GSAP timeline is driven by a pinned ScrollTrigger (`scrub: 1`). The scroll length is 3.4× the viewport height, or 1.2× that on mobile. Desktop pins with the circuit centred in the space below the fixed nav; mobile pins under the nav. One-shot effects are `tl.call`s guarded by `st.direction > 0`. They start their own short tweens (~0.55s), so they never scrub, never freeze half-way and never fire on scroll-up.
- **Scoping.** Styles are `is:global` but every selector sits under `.af`, because Astro's scoped class hash can't reach JS-created SVG nodes. The halo filter gets a per-instance id that is passed in through `--af-halo`.
- **Fallbacks.** With no JS, the circuit area is hidden and an ordered-list text version of the workflow is shown. With JS, the same list is visually hidden but still read by screen readers, and the SVG and caption bar are `aria-hidden`. With `prefers-reduced-motion`, the finished diagram is shown with no pin and no motion.
- **Build animation.** The heading and summary keep their build-animation groups. The circuit is not a `data-build` element: the build engine reveals elements with `clip-path`, and an ancestor with `clip-path` would break the pin's fixed positioning.
- **Skills pin removed.** It existed for the single-image version, so the dark band could slide over the skills band. Keeping it would mean two pins back to back.

## Risks

- Very short viewports shrink the desktop circuit, because its width is limited by height. Text in the blocks stays legible down to about 700px of viewport height.
- The site-wide floating buttons (年度回顧, back-to-top) can overlap the right end of the caption bar on phones. This is the same as everywhere else on the site.
