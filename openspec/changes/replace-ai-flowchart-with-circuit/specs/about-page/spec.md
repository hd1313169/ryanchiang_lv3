## MODIFIED Requirements

### Requirement: AI workflow section placement and content
The About page SHALL display an "AI 應用實踐高效設計" section immediately after the "我擅長的事" skills section, with no visual gap between the two sections. The section SHALL show a heading, a summary paragraph, and an interactive flow circuit depicting the workflow's six steps (01 Claude 釐清需求, 02 建立 Design System, 03 Claude Design 探索, 04 Claude Code 原型實作, 05 審查調整, 06 設計交付), including the "有 Design System？" branch, the Skill 檢查 / 設計師審查 gate, and the 設計迭代 loop.

#### Scenario: Section appears in document order
- **WHEN** a visitor scrolls through the About page
- **THEN** the "AI 應用實踐高效設計" section renders directly after the "我擅長的事" section, with no other section or empty space between them

#### Scenario: Section renders on a dark background
- **WHEN** the "AI 應用實踐高效設計" section is visible
- **THEN** its heading, summary paragraph, and flow circuit are shown against a dark, full-bleed background

### Requirement: Viewport-responsive section and card spacing
Vertical spacing between and within About page sections — page-level section gaps, section top padding, full-bleed band padding, experience item padding, grid gaps for the skills and side-project lists, the gap between a section heading and the content below it (我擅長的事/工作經歷/個人專案 alike), the gap between the AI workflow section's heading/summary/flow circuit, and the internal spacing within a skill card (icon-to-title, title-to-description) — SHALL scale with viewport size rather than using a single fixed spacing value across all breakpoints. Spacing on narrow viewports SHALL be visibly reduced relative to the value used on wide viewports.

#### Scenario: Mobile viewport uses reduced spacing
- **WHEN** the About page is viewed on a narrow (mobile-width) viewport
- **THEN** the vertical spacing between sections, around cards, between a section heading and its content, within the AI workflow section, and within each skill card is smaller than the spacing rendered on a wide desktop viewport for the same regions

#### Scenario: Desktop viewport uses full spacing
- **WHEN** the About page is viewed on a wide desktop viewport
- **THEN** the vertical spacing between sections, around cards, between a section heading and its content, within the AI workflow section, and within each skill card renders at its full (largest) value

#### Scenario: Tablet viewport gives the skills band noticeably larger top/bottom padding
- **WHEN** the skills band (我擅長的事) is viewed on a tablet-width viewport
- **THEN** its top and bottom padding is noticeably larger than at mobile width, not just marginally larger

#### Scenario: Mobile section-level spacing stays substantial, not collapsed
- **WHEN** the About page's section-to-section and band padding is viewed on a mobile-width viewport
- **THEN** it is reduced from the desktop value but still reads as deliberate section separation, not a near-collapse down to the page's smallest spacing values

## ADDED Requirements

### Requirement: Scroll-driven flow circuit
The flow circuit SHALL pin in the viewport (below the fixed navigation) while visitors scroll through it. Scrolling forward SHALL move a single glowing dot with a short trailing tail along the circuit's wires, step by step from START to END. Scrolling back SHALL move it backward. Once the dot reaches END, further scrolling SHALL release the pin and continue to the next section. A caption bar under the circuit SHALL show the current step's number, title, and a one-line description.

#### Scenario: Scrolling through the circuit
- **WHEN** a visitor scrolls down into the AI workflow section
- **THEN** the circuit stays fixed in view while the dot advances through the steps in order, the caption bar updates to each step, and the page continues scrolling normally only after the dot reaches END

#### Scenario: Scrolling back
- **WHEN** a visitor scrolls back up while the circuit is pinned
- **THEN** the dot moves backward along the path it came from

#### Scenario: Pinned circuit fits the viewport
- **WHEN** the circuit is pinned on a 1440×900 desktop viewport or a 390×844 phone viewport
- **THEN** the circuit and its caption bar are fully visible below the navigation bar

### Requirement: Step blocks light up while they run
When the dot reaches a step block, that block SHALL light up while its mini-illustration plays, then return to its normal style once the illustration finishes, followed by a single expanding halo. Halos and the glow on the review switches SHALL play on their own fixed timing (each under one second), only when the dot passes forward, and SHALL NOT be scrubbed by scroll. Text SHALL NOT flash.

#### Scenario: Passing a step block
- **WHEN** the dot reaches step 04 while scrolling forward
- **THEN** block 04 lights up, its code illustration types out, the block returns to normal, and a halo expands from it once

#### Scenario: Scrolling back over a step
- **WHEN** the visitor scrolls back past a step block
- **THEN** no halo or glow plays for it

### Requirement: Step roles shown by block styling
AI-run steps SHALL have a neutral title bar, and designer-led steps (02 建立 Design System, 05 審查調整) SHALL have a blue title bar. No text label SHALL name either role.

#### Scenario: Telling AI and designer steps apart
- **WHEN** a visitor looks at the finished circuit
- **THEN** blocks 02 and 05 have blue title bars, the other blocks have neutral title bars, and no "AI" or "我" label appears

### Requirement: Jump-to-end switch
An electrical-switch button at the circuit's lower-left SHALL let visitors jump straight to the circuit's finished state without scrolling through it. When the circuit is finished, the same button SHALL return it to the start. The jump SHALL happen instantly, without playing the animation. Its labels SHALL be at most four characters (直接完成 / 回到起點). On phone-width viewports, the button SHALL NOT cover the circuit.

#### Scenario: Jumping to the end
- **WHEN** a visitor activates 直接完成 while the circuit is part-way through
- **THEN** the page moves to the end of the pinned range and the circuit shows its finished state immediately

#### Scenario: Returning to the start
- **WHEN** a visitor activates 回到起點 on the finished circuit
- **THEN** the page moves to the start of the pinned range and the circuit shows its initial state

### Requirement: Flow circuit fallbacks
With JavaScript disabled, the AI workflow section SHALL show a readable text list of the workflow steps in place of the circuit. Screen readers SHALL get the same text list, and the drawn circuit SHALL be hidden from them. With reduced motion requested, the circuit SHALL show its finished state, with no pin and no animation.

#### Scenario: JavaScript disabled
- **WHEN** a visitor has JavaScript disabled
- **THEN** the AI workflow section shows the text list of steps and nothing is pinned

#### Scenario: Reduced motion
- **WHEN** a visitor has `prefers-reduced-motion: reduce` set
- **THEN** the finished circuit is shown and scrolling through the section is not pinned

## REMOVED Requirements

### Requirement: Sticky cover-scroll transition
**Reason**: The cover transition was designed for a single static image. The AI section now pins for its own circuit, and two pins back to back made the page stall twice.
**Migration**: None. The skills section now scrolls normally on every viewport.

### Requirement: Flowchart lightbox
**Reason**: There is no image to enlarge any more. The circuit is drawn at full width and is readable inline.
**Migration**: None. The lightbox markup, script and styles are deleted along with the flowchart PNG.
