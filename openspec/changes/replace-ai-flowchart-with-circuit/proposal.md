## Why

The About page's "AI 應用實踐高效設計" band shows the six-step workflow as one static PNG behind a lightbox. A picture of a flowchart doesn't show the part that matters: which steps AI runs, where the designer steps in, and how a failed review loops back. An interactive circuit diagram, drawn in the same blue-frame language as the site's build animation, lets visitors follow a single "current" through the real workflow as they scroll.

The design was iterated in a standalone prototype (`原型_33_AI流程電路_v6.html` in the repo root) and signed off by the site owner on 2026-12-10.

## What Changes

- Replace the flowchart PNG and its lightbox with an interactive circuit (`AiFlowCircuit` component + `src/ai-flow/circuit.ts`), dark theme only.
- The circuit pins while it plays: scrolling drives a glowing dot with a short tail along the wires (scroll-scrubbed, reverses on scroll-up), and the section releases once the current reaches END.
- Six step blocks (01 Claude 釐清需求, 02 建立 Design System, 03 Claude Design 探索, 04 Claude Code 原型實作, 05 審查調整, 06 設計交付) plus a "有 Design System？" switch, a Skill 檢查 / 設計師審查 gate, and a 設計迭代 loop back to 04. AI-run steps have a neutral title bar; designer-led steps have a blue title bar. No text labels for the roles.
- Each block lights up while its mini-illustration plays (chat bubbles, type specimen, three layouts, typed code, ticking todo list, delivery docs), then returns to normal with a one-shot expanding halo. Halos and switch-blade glows are time-based and only fire when the current passes forward; they never scrub with scroll.
- A caption bar under the circuit shows the current step's number, title and a one-line description of the real workflow.
- An electrical-switch button at the circuit's lower-left jumps straight to the finished state (直接完成) or back to the start (回到起點), with no animation. On phones it sits under the circuit's viewport so it never covers the diagram.
- **BREAKING (spec)**: remove the skills band's pinned cover transition. With the circuit pinning right after it, two pins in a row made the page stall twice.
- Confirm-type elements (03 pick, 通過, 06 check) use orange `#ffc069`. Everything else stays in the build blue `#7b95ff`.

## Capabilities

### Modified Capabilities
- `about-page`: the AI workflow section shows an interactive, scroll-driven circuit instead of a flowchart image. The sticky cover transition and the lightbox requirements are removed.

## Impact

- `src/pages/about.astro`: swap the flowchart button for `<AiFlowCircuit />`; delete the lightbox markup, script and styles; delete the skills-band pin script.
- New `src/components/AiFlowCircuit.astro` and `src/ai-flow/circuit.ts`. These use the npm `gsap` + `ScrollTrigger` already in the project and never touch `gsap.globalTimeline`.
- `src/assets/illustrations/ai-workflow.png` is no longer used and is deleted.
- `src/styles/tokens.css`: the comment that reserves the build blue for the build overlay now records the circuit as a deliberate exception.
- No change to the build-animation engine. The circuit's pin is its own ScrollTrigger and is not a build-animation pin.
