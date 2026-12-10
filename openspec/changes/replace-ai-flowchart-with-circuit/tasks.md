## 1. Circuit component

- [x] 1.1 Port the approved prototype (`原型_33_AI流程電路_v6.html`) into `src/ai-flow/circuit.ts`, using the npm `gsap`/`ScrollTrigger`, scoped to one root element, and without touching `gsap.globalTimeline`
- [x] 1.2 Create `src/components/AiFlowCircuit.astro` with the pin wrapper, camera, caption bar, the 直接完成/回到起點 switch and a text version of the workflow; put all styles under `.af`
- [x] 1.3 Pin under the fixed nav: centred below the nav on desktop, top-aligned under the nav on mobile; verify the whole pinned block fits a 1440×900 and a 390×844 viewport
- [x] 1.4 On mobile, place the switch under the circuit's viewport instead of over it, so it never covers END

## 2. About page

- [x] 2.1 Replace the flowchart button with `<AiFlowCircuit />` and delete the lightbox markup, script and styles
- [x] 2.2 Remove the skills-band pin cover transition and the now-unused GSAP imports
- [x] 2.3 Delete `src/assets/illustrations/ai-workflow.png`
- [x] 2.4 Update the `tokens.css` comment to record the circuit as a deliberate use of the build blue in page content

## 3. Verification

- [x] 3.1 `npm run build` passes
- [x] 3.2 On desktop and mobile, scroll through the band: it pins, the current advances step by step, the caption updates, and the page releases after END, with no console errors
- [x] 3.3 The switch jumps to the finished state and back with no animation
- [ ] 3.4 Owner review on a real phone (iPhone Safari) before release
