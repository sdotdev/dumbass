# Motion and interaction lens

An operational companion to the required UX principles. It turns 39 motion, feedback, input, and loading heuristics into screen-only questions an evaluator can answer, and into concrete targets a remediation can propose. Apply the checks that fit the encountered states. Most screens need four or five, not all of them. Do not invent a finding to fill a category.

The numbers below are starting values drawn from platform guidance (Apple, Material, Nielsen Norman, W3C, Google) and widely used library defaults. They are design targets for remediation. They are not validated pass/fail thresholds, and an audit never reports "below target" from a number alone.

## Evidence classes

A still screenshot cannot show duration, easing, or whether something was interruptible. Every check below carries one class that says what evidence can support a claim.

| Class | Meaning | Audit handling |
| --- | --- | --- |
| `S` | Visible in a single captured frame. | May support a finding. |
| `F` | Visible only across two or more ordered frames of one session, joined by the action event between them (before and after, or mid-transition). Interactive mode only. | May support a finding when both frame IDs are recorded. Static mode marks it `not-observable`. |
| `T` | Needs timestamps from a host recording. Tool execution time and screenshot cadence are not human-perceived timing. | Mark `not-observable` and name the follow-up method. A host-supplied recording may be recorded afterward as a diagnostic with separate provenance, like code or DOM diagnostics. |
| `E` | Needs an operating-system or emulation setting, such as reduced motion. | Mark `not-observable` unless the host ran a configured variant as a separate run. |
| `P` | Polish: aesthetic craft with no direct task consequence. | Never a finding on its own. Record at most a `low` severity finding when a visible task consequence is also recorded. Mainly remediation and build guidance. |

## Reporting rules

- Describe the visible symptom, the frames, and the task consequence. Do not write "violates principle 14".
- Never say an animation is too slow or too fast from tool timing. Say what the frames show, for example "no visible response in the frame captured immediately after the click".
- Missing animation is not a defect. Animation that hides state, blocks input, repeats on a frequent path, or moves content under the pointer is.
- When a check needs `T` or `E` evidence the run lacks, record `not-observable` in coverage instead of a pass.
- For remediation and fixing, treat the target column as a proposal. Verify the result with a fresh screenshot-only evaluation plus engineering checks. Persona frames cannot verify timing or reduced-motion behavior, so those need engineering evidence.
- Respect `prefers-reduced-motion` in every recommendation: swap movement for a quick fade or no animation.

## visual-stability

| Check | Screen-only question | Class | Remediation target |
| --- | --- | --- | --- |
| Visual stability | Does content jump, or does a control move, between frames while the user is aiming at it? | `F` | Reserve space for late content with fixed width and height, `aspect-ratio`, or `min-height`. Never insert content above something about to be tapped. Animate with `transform` and `opacity`, not `top`, `height`, or `margin`. Cumulative Layout Shift 0.1 or less is good and over 0.25 is poor (engineering check). |
| Skeleton screens | Does a full-page load show the layout's shape, and does content arrive without shifting? | `F` | Size skeletons like the real layout. Fade content into its slots in about 160ms with ease-out. Run one linear shimmer across all shapes. Under about 1 second show nothing. Use a skeleton for a full page and a spinner for one small module up to about 10 seconds. Use a progress bar beyond that. Drop the shimmer for reduced motion. |

## affordance-and-status

| Check | Screen-only question | Class | Remediation target |
| --- | --- | --- | --- |
| Visibility of system status | Past a few seconds, are progress, amount done, an estimate, and cancel visible? Does progress move backwards? | `S` `F` | Nielsen limits: 0.1s feels instant, 1s keeps flow, 10s is the limit of focus. A spinner is fine for a few seconds. Past about 10s show a progress bar with percent, amount done, an estimate ("about 5s left"), and cancel. Round estimates and update them in steps. Progress never moves backwards. Progress that speeds up near the end feels shorter. |
| Doherty threshold | Does the frame captured right after an action show a visible response? | `F` (response), `T` (timing) | Show feedback within 100ms and respond within 400ms. When the work takes longer, update the UI at once (optimistic update), show a skeleton, or show progress. Never leave a click with no visible response. |
| Change blindness | When a result lands away from where the user acted, such as a cart count in a corner, is there a cue where they are looking? | `F` | Fly a small copy from the control to the target in about 400ms, speeding up and shrinking to about 0.4. Give the target one pop (1 to 1.16 and back in about 200ms). If the eye cannot be carried, put feedback at the tap point. Announce with an `aria-live` region. |
| Odometer effect | When a visible number changes, can the viewer tell the direction and which digits changed, without jitter? | `F` | One fixed-width column per digit with `overflow: hidden` and tabular figures. Roll only the digits that changed, up when the value rises and down when it falls. About 300ms per digit with a small overshoot, offset about 30ms starting from the right. Skip it for constantly refreshing tables. Swap the number under reduced motion. |
| Toast stacking | Do stacked toasts cover the page, the main action, or each other? | `S` `F` | Follow Sonner defaults: at most 3 visible, newest in front, each older toast up 14px and scaled down 5% with its text hidden. Expand on hover with 14px gaps and pause timers. About 4 seconds, 356px wide, `aria-live="polite"`. Never over the main action. |
| Peak-end rule | Does a flow end with a clear completion state? Is the most frustrating step handled? | `S` `F` | Give the end of a flow a real moment: a drawn checkmark, a short success animation, or a clear summary. Fix the most frustrating step first, because people remember it. |
| Shape morphing | Does the control show busy and done states in place? Can it be submitted twice? | `F` | On press, fade the label, shrink width to the button height and radius to half height (about 200ms ease-in-out) with a spinner inside. On completion, spring back to full width with a small overshoot, draw the check with `stroke-dashoffset` in about 180ms, and bring in the new label. Keep the center fixed. Block double submits and set `aria-busy`. If the work finishes in under about 1 second, skip the spinner. |
| Scrim | Is everything behind a blocking dialog dimmed so there is one place to look? Is a scrim wrongly placed behind a non-blocking layer? | `S` | Material uses black at 32%. Dark interfaces need about 60 to 75%. Fade in with the dialog (about 200ms) and out faster. Clicking the scrim may close a dialog with no unsaved work. Lock page scroll. No scrim behind menus, popovers, or toasts. |
| Illusion of completeness | Does a row or page end exactly at an edge so it looks finished when more exists? | `S` | Size items so the last one is cut off with about half showing (3.5 cards across, not 3). No fade over it. Snap to item starts with `scroll-snap-type: x mandatory` and `scroll-snap-align: start`. Do not end a section exactly at the fold. |

## motion-and-transitions

| Check | Screen-only question | Class | Remediation target |
| --- | --- | --- | --- |
| Origin awareness | Do menus, popovers, and modals visibly grow from the control or card that opened them? | `F` | Set `transform-origin` to the trigger: a dropdown from its button, a popover from its anchor, a modal from its card. Radix exposes `--radix-popover-content-transform-origin`. Do not scale from the screen center. |
| Shared element transition | Does the tapped element become the next screen's element, or does a second copy appear? | `F` | Move one element's bounds and corner radius from card to destination. Re-crop with `object-fit: cover` every frame so the image never stretches. A full-screen zoom can run 400 to 500ms with `cubic-bezier(0.32, 0.72, 0, 1)`. Closing reverses into the same card. Use View Transitions (`view-transition-name`), Motion `layoutId`, or the iOS 18 zoom transition. Crossfade under reduced motion. |
| Slow in, slow out | Does anything that should decelerate or accelerate move linearly? | `T` | Entering: `cubic-bezier(0.16, 1, 0.3, 1)`. Leaving: `cubic-bezier(0.7, 0, 0.84, 0)`. Moving between spots on screen: `cubic-bezier(0.65, 0, 0.35, 1)`. Linear only for spinners, progress bars, and marquees. |
| Snappy timing | Does an interaction feel slow because of its motion? | `T` | Hover and press feedback: 100 to 150ms. Most transitions: 150 to 300ms. Large panels and full-screen moves: up to about 400ms. Over 500ms feels slow unless it is a one-time moment such as onboarding. |
| Fast closing | Is dismissal slower than, or as slow as, opening? | `F` `T` | Close in about half to a third of the entry time. Open in 250ms with ease-out, close in 100 to 150ms with ease-in. A shared-element reverse may keep its longer duration but should not be slower than its open. |
| Interruptible motion | When the user acts mid-transition, does the interface keep up, or does input stall or restart? | `F` when the adapter can act mid-transition, otherwise `T` | Animate from the current value, never from the start. Never block input during motion. Use CSS transitions and springs (Motion, React Spring), which retarget. Avoid CSS keyframes for anything reversible such as menus, drawers, and toggles. |
| Frequency of use | Does a frequent action carry animation or waiting that repeats on every use? | `F` (repetition), `T` (duration), `E` (reduced motion) | The more often something is used, the less it animates. A command palette used 50 times a day should appear almost instantly. Onboarding, first success, and rare celebrations may take more time. Honor `prefers-reduced-motion`. |
| Stagger | Does a long list make people wait for it to finish entering? | `T` | 30 to 60ms between items, whole cascade under about 300ms. After the first 6 to 8 items, show the rest together. Stagger is for lists entering, never for things the user moves as one. |

## direct-manipulation-and-targets

| Check | Screen-only question | Class | Remediation target |
| --- | --- | --- | --- |
| Fitts's law | Are frequent or important targets large enough and near where the pointer or thumb already is? | `S` | At least 44 by 44pt (Apple) or 48 by 48dp (Material), padding the hit area instead of the icon. Place frequent actions near the pointer or thumb. On desktop, screen edges and corners are the easiest targets. Screenshot pixels are not physical size, so state the viewport and scale. |
| Direct manipulation | While dragging, does the element stay under the pointer at the grabbed point? Is there a non-drag alternative? | `F` | Move by exactly the pointer delta every frame, 1 to 1, with no easing, spring, or lerp. Keep the grabbed point under the pointer. Use pointer events with `setPointerCapture` and `transform`. Springs and momentum start only on release from release velocity. Every drag needs a single-tap or keyboard alternative (WCAG 2.2 SC 2.5.7). |
| Common fate | When several items are dragged together, do they move as one? | `F` | Move the group on the same path, speed, and frame, keeping layout, with no stagger or lag. Everything outside the group stays still. |
| Elevation | Does a picked-up item look lifted, with a visible drop target? | `F` | On grab, scale about 1.03 to 1.06 (past 1.08 reads as a zoom), tilt 2 to 4 degrees, grow the shadow (for example `0 24px 40px rgba(0,0,0,.6), 0 8px 14px rgba(0,0,0,.4)`), landing in about 150ms. Show a gap or placeholder. Reverse on release in about 160ms. On dark interfaces also lighten the lifted surface. |
| Rubber banding | Does dragging past an edge hit a dead wall? | `F` | Move content by a shrinking fraction of the drag: `offset = (1 - 1 / (drag * 0.55 / size + 1)) * size`, then spring back on release. |
| Inertial scrolling | Does a custom flick surface stop dead on release? | `F` `T` | Native scrolling already does this, so build it only for custom surfaces such as maps, canvases, and carousels. Keep release velocity measured over the last 50 to 100ms and decay it exponentially with no ease-in. Apple rates: 0.998 per ms normal, 0.99 per ms fast. Landing distance is `velocity / 1000 * rate / (1 - rate)`. Motion inertia defaults: power 0.8, timeConstant 700. Add rubber banding at the edges. |
| Menu aim | Does a diagonal move toward a submenu close or swap it? | `F` | Do not switch submenus while the cursor is inside the triangle toward the submenu. If it stops or leaves, switch after a short delay (about 300ms). Floating UI's `safePolygon` does this. On touch, open submenus on tap. |

## cognitive-load, information-scent, and progressive-disclosure-and-efficiency

| Check | Screen-only question | Class | Principle ID | Remediation target |
| --- | --- | --- | --- | --- |
| Hick's law | Are there more equally weighted choices than the decision needs? | `S` | `cognitive-load` | Cut options, group the rest, hide advanced settings behind "More" or a second step, and mark one recommended option. |
| Chunking | Are long numbers shown as an unbroken string? Do inserted separators disturb typing? | `S` `F` | `cognitive-load` | Card numbers 4 4 4 4 (Amex 4 6 5). Phone numbers follow the local format. Codes in groups of 3 or 4. Insert spaces as people type, keep the caret in place, accept paste with or without spaces, strip spaces before validating, and use `font-variant-numeric: tabular-nums`. |
| Von Restorff effect | Does exactly one control stand out as the primary action or recommendation? | `S` | `information-scent` | Give the main action or recommended plan a distinct color, size, or treatment. One per view. Two highlighted items cancel each other. |
| Progressive disclosure | Do essentials appear first, with the rest behind a labeled, counted entry? Is anything used every time hidden? | `S` | `progressive-disclosure-and-efficiency` | About 3 basics up front, the rest behind one row that says what it holds and how many ("Advanced · 11 more"). Right defaults. At most two levels. Never hide what people use every time. |

## error-prevention-and-recovery

| Check | Screen-only question | Class | Remediation target |
| --- | --- | --- | --- |
| Inline validation | Are the rules visible before typing and ticked off as they are met? Does red appear while someone is still typing for the first time? | `F` | Show rules up front (8+ characters, a number, a symbol) and mark each when met with a small spring pop (0.6 to 1.15 to 1 in about 260ms). Validate on leaving the field, then live so the error clears when fixed. Use space already reserved so nothing shifts. Never clear typed input. Link the message with `aria-describedby`. |
| User control and freedom | Is a reversible action behind an "are you sure?" dialog? Does an irreversible one name its action? | `S` `F` | Do reversible actions at once and show an Undo snackbar with one action for 4 to 10 seconds (Material). Keep the real delete pending until the snackbar closes. Confirm only irreversible actions and name the action on the button ("Delete 3 files", not "OK"). |

## Polish (class `P`)

Principle ID for all rows: `motion-and-transitions`. Use these when building or remediating. An audit records one only with a visible task consequence, at `low` severity.

| Check | Remediation target |
| --- | --- |
| Squash and stretch | On bounce or press, squash one axis and stretch the other to keep area (`scaleX` 1.1 with `scaleY` 0.9) for 80 to 150ms. Physical, playful elements only. Never squash text, numbers, or data. |
| Anticipation | A small opposite move 60 to 200ms before the main move, about 5 to 25 percent of its travel. For launches and big moves, not plain buttons. |
| Follow through | Children lag the parent by 20 to 60ms, or use a spring with damping ratio about 0.7 to 0.85. |
| Moving in arcs | Animate x and y with different easings so diagonal moves curve. Moves under about 40px can stay straight. |
| Secondary action | A smaller, quieter motion backing the main one (heart fills while the count ticks). If it competes for attention, cut it. |
| Exaggerated feedback | Pop a like to 1.2x before settling. Shake a wrong password 3 times over about 300ms. Short, for moments that matter. |
| Solid drawing in 3D | Layered shadows, a top-edge highlight, and `rotateX` or `rotateY` up to about 10 to 15 degrees with `perspective` about 800 to 1200px. |

## Quick checks before shipping a remediation

- Does every animation have a reason: feedback, orientation, or emphasis?
- Does every popover, menu, and modal grow from its trigger, and does closing run faster than opening?
- Can a user interrupt or reverse anything that moves?
- Does every click or tap get a visible response, and does every wait over about 10 seconds show real progress?
- Does anything move or jump after first load?
- Does every drag stay 1 to 1 under the pointer and have a tap or keyboard alternative?
- Does it still work with `prefers-reduced-motion` turned on?
