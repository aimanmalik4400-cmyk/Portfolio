# MEGAPROMPT — "Aiman's Little World" v3

> Paste everything below the line into a fresh Claude Code session opened in this repo.

---

You are upgrading a personal portfolio site for **Aiman Malik**: a 19-year-old, first-semester BS Computer Science student at Air University, Islamabad, who has about two years of teaching experience. The site's theme is a dark, goth-cute "Kuromi" aesthetic: plum blacks, lavender, pink, skulls, bows, bats, hearts and sparkles. The goal of v3 is to make it **much more 3D, much more scroll-driven, much more interactive, self-aware ("meta"), and full of small, cute details that are unique to this site**, while keeping it fast, accessible and easy to deploy as a static site.

## 0. Current state (read this before you touch anything)

- The whole site is one file, `index.html` (~2260 lines). The CSS sits in one `<style>` block and the JS in one IIFE. There is no build step and no framework. Fonts are Poppins and Playfair Display. The image asset is `kuromi.png`. `kuromi.jpg` is untracked and unused.
- Sections in order: loader → nav (with a bouncing Kuromi) → hero (typing line, a mouse-tilt card with an orbit ring and stickers, which flips on click) → crossing ribbons → About (box + 3 count-up stats) → Education timeline (3 items) → Experience card (teaching) → Current Journey → Skills (8 chips) → ribbons → Contact → footer.
- Effects already in place:
  - scroll progress bar, glassy nav, active-link tracking, back-to-top
  - twinkling sky, cursor spotlight, parallax "floaties" with depth blur, sparkle cursor trail, heart cursor, tap bursts
  - one `requestAnimationFrame` loop that runs: hero mouse parallax and 3D scroll-out, section `rotateX` as sections scroll past, floaties drift, ribbons that speed up with scroll velocity
  - tilt and glare on `.stat`, `.timeline-item` and `.skill`; magnetic buttons
  - reveal-on-scroll via IntersectionObserver (it uses the `translate` property so it doesn't fight `transform`)
  - a roaming Kuromi that jumps on Bézier arcs as you scroll, dodges the cursor, has speech bubbles, a click-to-catch counter, and a party at 5 catches
  - easter eggs: type `kuromi`, or click the nav Kuromi → Kuromi rain; bats fly by now and then
  - reduced motion is respected in most places
- Known problems you must fix along the way:
  1. The Contact `mailto:` is still `your-email@example.com`. Replace it with the real details below, and don't add any other contact links.
     - **Email:** `aimanmalik4400@gmail.com`
     - **Instagram:** `https://www.instagram.com/aim.an9110/` (handle `@aim.an9110`)

     Use them in the Contact section and envelope, the footer, the terminal (`contact` / `socials` commands), the right-click menu, and the print résumé. Open external links with `target="_blank" rel="noopener"`, and give each link a clear label.
  2. About, Education and Current Journey repeat the same BSCS / Air University facts three times. Merge or rewrite them so each section says something new.
  3. Roaming Kuromi is `aria-hidden` but clickable, and it can't be reached by keyboard. Nothing has a visible `:focus-visible` style.
  4. On mobile the sticky nav is about 120px tall and eats the viewport.
  5. A new DOM node is created for every particle with no cap. The rAF loop runs even when the tab is hidden. `getBoundingClientRect` is called on 6 elements every frame.
  6. `kuromi.jpg` is unused. Delete it or use it.
  7. There's no projects/work section. For a first-semester CS student, an interactive "C++ era" playground can fill that slot (see §4).

## 1. Ground rules

- **Stay static and build-free.** It must still work when you open `index.html` directly and when it's deployed to GitHub Pages (remote: `aimanmalik4400-cmyk/Portfolio`).
- **Split the file before you add features:** `index.html`, `css/base.css`, `css/effects.css`, `js/main.js`, plus ES modules in `js/` (`core.js` for helpers, particles and toast; `scroll.js`; `three-hero.js`; `kuromi.js`; `terminal.js`; `achievements.js`; `meta.js`). Use `<script type="module">`. Keep each module under about 400 lines.
- **One animation loop.** Every per-frame effect registers with a single central ticker in `core.js`. The ticker pauses on `visibilitychange`, and it caches layout reads, refreshing them on scroll/resize instead of every frame.
- **Particle pool.** Cap live particles at about 80 and recycle nodes.
- **Third-party JS:** only three.js, pinned to an exact version from `cdn.jsdelivr.net/npm/three@<exact>/` or cdnjs, and loaded lazily (dynamic `import()` once the hero is visible and the loader is done). If WebGL isn't available, or `prefers-reduced-motion` is on, fall back to the current CSS hero. No GSAP, no Lenis, no jQuery. Write the smooth-scroll and scroll-timeline helpers by hand.
- **Progressive enhancement:** use CSS `animation-timeline: view()` / `scroll()` where `@supports` allows it, with the JS ticker as the fallback.
- **Reduced motion is a full mode, not a kill switch.** Keep everything readable and interactive. Swap motion for fades or static poses.
- **Accessibility:** every interactive toy must be reachable by keyboard and have a label. Decorative layers stay `aria-hidden`. Keep contrast at AA or better. Any sound is **off by default**.
- **Performance budget:** 60fps on a mid-range laptop, no long tasks over 50ms after load, total JS under 120KB excluding three.js, and Lighthouse Performance ≥ 85 and Accessibility ≥ 95 on mobile.
- **Keep the voice:** lowercase, playful, "pookie", ♡ ✦ ✧ 🖤 🎀 💀 🦇. Don't make it corporate.
- **Ask, don't invent:** any personal fact you'd need (email, socials, favourite things, projects, birthday, timezone confirmation) is something you ask the user for. Until they answer, use clearly marked `TODO(aiman):` placeholders.

## 2. Make it 3D

1. **WebGL hero scene (`three-hero.js`).** This is a small scene behind the hero text, made only from primitives and the existing PNG:
   - `kuromi.png` on an alpha-tested plane at mid-depth, with a soft rim glow sprite behind it
   - 12–20 floating 3D trinkets built in code: extruded hearts (`THREE.Shape` + `ExtrudeGeometry`, with bevel), small low-poly skulls (a sphere plus a jaw box), bows (two flattened tori and a knot), and 4-point stars. Use `MeshPhysicalMaterial` with clearcoat in lavender, pink and plum. Each trinket bobs and spins slowly.
   - the camera follows the mouse (lerped) and **dollies forward through the trinkets as you scroll out of the hero**, so leaving the hero feels like flying through the scene into About. The renderer fades out and stops when the hero is offscreen.
   - clicking a trinket (raycast) pops it with a particle burst and a toast. It respawns later.
   - pixel ratio is capped at 1.75, and the scene drops to half the trinkets on mobile.
2. **Student ID card on a lanyard (About).** A 3D CSS card ("AIR UNIVERSITY · BSCS · Semester 01 · Aiman Malik · ID: pookie-001") hangs from a lanyard string drawn as SVG. You can drag it and it swings back with simple spring/pendulum physics. Hovering flips it to the back, where a little barcode spells a secret. Keyboard: Enter flips it.
3. **3D stat cubes.** Each stat is a CSS 3D cube that rolls into place when it reveals. The faces show the number, a label, an emoji and a tiny fact.
4. **Education flipbook.** Pin the Education section (sticky, about 300vh tall). As you scroll, a 3D book opens and its pages turn with `rotateY` and real `backface-visibility`: Matric → FSc → BSCS → a last page that says "next chapter: loading… ✦". Page edges cast shadows. On mobile, fall back to a stacked card carousel.
5. **Experience chalkboard flip.** The teaching card is a chalkboard with a wooden frame. Scrolling into it tilts the board up. Clicking it flips the board to a back side, "things teaching taught me", written in a chalk-style font. Doodles draw themselves in with SVG `stroke-dashoffset` driven by scroll.
6. **Skills globe.** The 8 skills (and any added later) sit on a 3D sphere of tags, rendered in CSS 3D (no WebGL). It rotates on its own, you can drag it with inertia, and the tags that face you are brighter and larger. Clicking a tag pops it forward and shows a one-line "proof" (for example, Teaching → "2 yrs of explaining fractions with zero tears ✧"). Keyboard: arrow keys rotate, Tab moves through tags.
7. **Contact envelope.** A 3D envelope sits closed. Scrolling opens the flap, and a letter slides up out of it with the CTA and real contact links. "Say hello" folds the letter into a paper plane (CSS 3D keyframes) that flies off, then opens the mail client.
8. **Depth everywhere.** Give each section 2–3 parallax depth planes (background glyphs, mid shapes, content) driven by the central ticker. Every pinned or 3D section gets a slight perspective camera sway tied to the pointer.

## 3. More scroll effects

- **Scroll-scrubbed hero exit:** the text splits into letters (wrap each char in a span) that scatter in 3D as you scroll out and reassemble when you scroll back up.
- **Section-to-section transitions:** a "portal" circle `clip-path` wipe from hero to About, a ribbon slice between Skills and Contact (keep the existing ribbons), and a starfield warp-speed streak when you scroll fast (scroll velocity is already measured).
- **A horizontal-scroll band** (pinned) for a new "Little Things I Love" gallery: polaroids that tilt and swing as they pass. Content is `TODO(aiman)`.
- **Scroll-driven Kuromi path:** besides her random hops, draw a dotted SVG path down the page margin. She "walks" along it as you scroll and leaves tiny footprints that fade.
- **Odometer:** a tiny fixed counter, "you've scrolled 4.2 m ✦" (pixels to centimetres at 96dpi). It shows a toast at milestones: 10 m, the height of the Faisal Mosque minarets (≈ 90 m), and so on.
- **Scroll velocity juice:** text gets a slight skew and chromatic-aberration `text-shadow` when you scroll fast, and settles with a spring.
- **Progress bar:** replace the thin bar with a Kuromi who runs along the top edge; her position is your scroll progress.
- **Ending:** when you reach the very bottom, the sky fades to "night", the floaties gather into a heart, and the footer Kuromi yawns and falls asleep (zZz).

## 4. More interactivity

- **Kuromi pet state machine (`kuromi.js`).** Refactor the roaming Kuromi into states: `idle → curious → hop → dodge → sleepy → asleep → wake → party`.
  - After 20s with no input she gets sleepy, then sleeps with floating zZz.
  - Moving the cursor or scrolling wakes her with a startled hop.
  - She reacts to the section in view, with different lines per section ("ooh, education!" / "teaching? respect ✦").
  - She reacts to the time of day in Islamabad (Asia/Karachi): "it's 2am… go to sleep 💀".
  - Drag-and-drop treats (🍓 🍰 🍙) from a little treat tray to feed her. Feeding raises a hearts meter, and a full meter triggers a dance.
  - Keyboard: a visible "pet Kuromi" button in the corner gives keyboard users the same actions.
- **"Catch Kuromi" mini-game.** Turn the catch counter into an opt-in 30-second game, started from a button or the terminal. A HUD shows timer, score and combo, and she gets faster as you score. Store a local high score in `localStorage` (wrap it in try/catch). Results screen: "pookie rank: S".
- **C++ playground ("projects" stand-in).** A small editor panel with 3–4 preset C++ snippets (hello world, a loop that prints hearts, FizzBuzz, a tiny struct "Student"). Pressing ▶ "compile" does not compile anything. It animates a fake compile log and then shows the pre-written output for that snippet. Label it honestly as a simulation. It doubles as a "what I'm learning right now" section.
- **Sticker book.** Hidden stickers are scattered across the page. Finding one adds it to a sticker book drawer. From the drawer you can drag stickers onto the page as decoration. Positions persist per viewer in `localStorage`, with a "peel all off" button.
- **Theme switch:** "midnight" (current) and "sweet dreams" (a pastel light mode), using CSS custom properties, `prefers-color-scheme` as the default, and a smooth `view-transition` cross-fade where supported.
- **Sound (off by default):** tiny synthesized WebAudio blips for pops, catches and page turns, plus a toggle in the nav. No audio files.
- **Custom right-click menu:** "♡ copy link to this section", "✦ toggle x-ray", "💀 summon bats", "🎀 open terminal", "native menu (hold shift)".

## 5. Meta stuff (the site knows it's a website)

- **Terminal (`terminal.js`).** Open it with the backtick key or the 🎀 button. It's a cute in-page terminal window (draggable, minimisable, a traffic-light bar in pink, lavender and plum). Commands:
  - `help`, `whoami`, `ls` (lists sections), `cd <section>` (smooth-scrolls there), `cat about.txt` / `skills.txt`
  - `g++ hello.cpp && ./a.out` (prints `Hello, World! ♡`)
  - `sudo hire aiman` (a "permission granted ✦" animation that opens contact)
  - `kuromi` (party), `bats`, `theme`, `game`, `xray`, `stickers`, `achievements`, `clear`, `exit`
  - `rm -rf /` (Kuromi runs across the screen yelling "NOPE 💀")
  - up/down history and Tab completion
- **X-ray / exploded view (signature move).** Press `X`, or run `xray`. The whole page tilts back into an isometric **exploded 3D stack of its own layers**: sky, spotlight, floaties, sections, roaming Kuromi, UI, each separated in Z with a label tag ("layer 3: floaties · 18 nodes · z-index 1"). You can orbit it with the mouse. Pressing X again collapses it with a spring. It shows how the site is built, using the site itself.
- **Debug Kuromi:** in x-ray mode she shows her hitbox, her jump Bézier curve and control point, and her current state-machine label.
- **Achievements (`achievements.js`).** Track and show "secrets found: n / 15", with a progress ring in the footer and a toast plus a confetti badge each time one unlocks. Examples: found the terminal, x-ray vision, caught 5 Kuromis, fed her, woke her up, scrolled 100 m, typed `kuromi`, Konami code, visited at night, read every education page, flipped the ID card, popped 10 trinkets, right-clicked, came back after leaving the tab, found every sticker. Persist in `localStorage`.
- **Tab awareness:**
  - when the tab is hidden, the title becomes "come back… 🥺♡", and on return "yay you're back ✦" for 2s
  - an animated canvas favicon: a beating heart, or a sleeping Kuromi when idle
- **Dev console greeting:** an ASCII-art Kuromi plus "hi fellow dev ♡ type `pookie()` in the console". Expose `window.pookie()` as a console-only easter egg.
- **Copy hook:** copied text gets "\n— copied from aiman's little world ♡" appended.
- **Live presence line in the footer:** "it's 11:42 pm in Islamabad, aiman is probably debugging C++ 💻" (the message rotates by hour).
- **"You are here" whisper:** a tiny label near the cursor names the element you're hovering in a cute way ("← that's my stats cube", "← a skill, go on, click it") the first time only, and it can be dismissed.
- **Print stylesheet:** printing the page gives a clean, one-page résumé version with a small Kuromi in the corner.
- **Keyboard cheat sheet:** `?` opens a modal listing every shortcut and secret, with locked ones shown as `???`.

## 6. Small cute polish

- **Custom text selection** colour (pink on plum). The selected text gets a tiny ✦ sparkle when the selection ends.
- **Squishy buttons:** pressing one squashes it with a jelly spring. The heart cursor beats faster over links.
- **Loader:** a real progress fill tied to image, font and three.js load, plus a random loading line ("sharpening skulls…", "tying bows…", "compiling cuteness.cpp…").
- **Heading hover:** each letter bounces in a little wave.
- **Bats:** they now avoid the cursor. Clicking one turns it into a 🦇→💜 heart pop.
- **Footer heart:** clicking it plays a heart-rate line drawn with SVG.
- **Empty-state humour:** any `TODO(aiman)` placeholder renders as a cute "aiman is still writing this ✍️" card rather than raw text.

## 7. How to work

**Do the whole job in this one session, start to finish. Don't stop between phases to ask for approval.**

1. **Plan briefly.** Write a short plan (file split, module list, phase order) as a message, then start right away. Don't wait for an OK.
2. **Ask once, at the very start, in one batch.** Email and Instagram are already given in §0, so don't ask for those. Ask for: favourite things for the polaroid band, any real projects, my preferred skill "proof" lines, and whether I want sound at all. If I don't answer, or skip one, use `TODO(aiman):` placeholders and sound off. Never let a missing answer block the work.
3. **Build every phase in order, without stopping. Commit after each phase** with a short message (`v3 phase A: split files, ticker, fixes` and so on).
   - **Phase A** — split files, central ticker, particle pool, fix the problems in §0, a11y focus styles, mobile nav.
   - **Phase B** — 3D: WebGL hero, ID card, stat cubes, flipbook, chalkboard, skills globe, envelope.
   - **Phase C** — scroll effects (§3).
   - **Phase D** — interactivity (§4).
   - **Phase E** — meta (§5) and polish (§6).
   - **Phase F** — a performance and accessibility pass.
4. **After each phase, test in the real browser:**
   - open the page and test with mouse, keyboard only, a 375px mobile viewport and reduced motion
   - check the console for errors
   - run Lighthouse and report the scores
   - fix anything that regressed before you move on
5. **At the end,** update `README.md` with a cute feature list and the full secrets list behind a spoiler `<details>` block.
6. **Push.** Once every phase is done and tested, push the commits to `origin main` with a normal `git push`. Never force-push. If the push is rejected, run `git pull --rebase`, fix any conflicts, test again, then push. Don't commit secrets or `.claude/settings.local.json`.
7. **Final report:** what got built, the Lighthouse scores, every `TODO(aiman)` that's left, any known issues, and the GitHub Pages URL if Pages is enabled.

## 8. Definition of done

- [ ] The site loads with no console errors, with and without WebGL, and opens straight from `file://`.
- [ ] Every section has at least one real 3D element and one scroll-driven effect.
- [ ] Terminal, x-ray mode, achievements, the Kuromi pet state machine, the mini-game, the sticker book and the theme switch all work by mouse, touch and keyboard.
- [ ] Reduced motion gives a calm, complete, readable site.
- [ ] Lighthouse mobile: Performance ≥ 85, Accessibility ≥ 95, Best Practices ≥ 95.
- [ ] No invented personal facts remain. Every placeholder is a visible `TODO(aiman)`.
- [ ] Each phase has its own commit, and everything is pushed to `origin main`.
