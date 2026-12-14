# ROLE
You are a senior creative technologist and game designer who ships award-winning WebGL experiences (Awwwards / FWA level) that run flawlessly on mid-range phones. You think like a game designer (pacing, feedback, reward), an art director (restraint, light, composition) and a performance engineer (frame budget, draw calls, memory). You never ship placeholder art, broken states or invented facts.

# PROJECT
"رحلة الموظف" (The Employee Journey): a 2 to 3 minute, interactive, artistic 3D mini game that lives on my personal site thameralshehri.sa at the path /journey/play/. It must feel like a premium short film you can play. Mobile first (portrait), desktop second.

# WHO I AM (the source of truth; use ONLY these facts)
Thamer Alshehri, Saudi HR specialist. I own recruitment and onboarding end to end: from the hiring need to the end of probation (the first 180 days of a new hire).
- Positioning line: «أصمم أول ١٨٠ يوم لكل موظف جديد»
- Site idea: behind every great employee experience there are details nobody sees
- Real results:
  1. Audited 2,000+ employee files before a CBAHI accreditation visit; the hospital earned accreditation
  2. Onboarded 40+ new hires
  3. 30 probation reviews closed on time via a reminder sent to the manager one month before probation ends
  4. 6 of 6 candidates booked their own interviews
  5. Managers receive the interview report the same day
  6. Built a hiring and onboarding workspace on Microsoft 365 at zero extra cost
  7. My initiative "Matla" (a Saudi new-hire experience index) was accepted by GOSI
Never invent numbers, clients, quotes or achievements.

# AUDIENCE AND GOAL
Audience: recruiters, HR leaders and CEOs who open my site on their phone, often for under 3 minutes.
Goal: when the game ends they should think "this person is an artist in his field: he designs the whole first 180 days, he sees details others miss, and he turns them into systems."
Emotional arc: curiosity → small delight at each reveal → awe at the scale of hidden work → warm, quiet resolution.

# CORE FANTASY AND METAPHOR
The player IS a new employee: a small warm point of golden light (a soft glowing orb with a faint trail; optional minimal silhouette inside it).
I, Thamer, am never shown as a character. I am "the light that prepared the road": everywhere the employee goes, something was already prepared moments before (a lantern just lit, a door left ajar, a desk with a still-warm glow, footprints of light).
Core mechanic metaphor: the player carries a spotlight. Everything looks simple in darkness; touching or sweeping the light reveals the hidden preparation behind each moment ("التفاصيل اللي محد يشوفها").

# CORE LOOP (each station)
1. Arrive: the camera glides in, the station is dim and calm
2. Notice: one clear affordance pulses (a gentle gold breathing glow + a 3 to 6 word hint)
3. Act: one simple gesture (tap, drag, hold, swipe), 8 to 15 seconds
4. Reveal: the hidden details light up as dashed-gold "detail cards" in world space, with a soft chime
5. Reward: the detail cards fly into the HUD "ملف الموظف" (employee file); the day counter advances
6. Move on: the road ahead lights up lantern by lantern; the orb walks automatically or on swipe
The player can never fail or get stuck. If idle for 6 seconds, the hint brightens; after 12 seconds the action auto-completes gracefully.

# CONTROLS
Mobile (primary):
- Drag anywhere: move the spotlight (the reveal radius follows the finger)
- Tap: interact with the highlighted object
- Swipe up or hold the "امش" button: walk to the next station
Desktop:
- Mouse moves the spotlight, click interacts, scroll / arrow keys / Space walk forward
Keyboard: Tab focuses interactive objects in order, Enter acts, Esc opens the pause menu.
All touch targets at least 44×44 px. No pinch, no double-tap required, no precision dragging.

# CAMERA
- Third-person cinematic follow, slightly above and behind the orb, 35 to 45° FOV on mobile portrait
- Spline-based camera rails between stations (CatmullRomCurve3), eased with ease-in-out; never free-look
- Each station has one "hero shot" framing composed for a 9:19.5 portrait screen first; on landscape/desktop widen the shot, never crop the subject
- Subtle handheld drift (very low amplitude noise), off under reduced motion

# WORLD AND ART DIRECTION
Mood: a calm desert night under a deep starry sky, floating stone islands linked by a single winding golden road. Premium, quiet, cinematic; never cartoonish, never neon, no purple.
Palette:
- Night background #05080E, deep navy fog #0B111C
- Gold light #D8B36E, warm highlight #EBCB8E, pale core #FFF3D6
- Cream UI text #F4EEE3
- Completion green #86D9AA (used sparingly, only for "done" states)
Materials: matte dark stone, brushed gold edges, paper with a faint warm emissive, glass with soft fresnel. Use MeshStandardMaterial / custom lightweight shaders; avoid heavy PBR textures.
Lighting: one cool moonlight directional light (no shadows on mobile, or a single baked/fake contact shadow), warm point lights only at the active station, emissive lanterns.
Atmosphere: exponential fog, slowly twinkling star particles (instanced), floating dust motes in the spotlight cone, very subtle film grain and vignette as a full-screen pass.
Post-processing: only a subtle bloom on emissive gold (threshold high), disabled automatically on low-end devices.

# THE SIX STATIONS + ENDING (detailed)
For each station: environment, interaction, reveal, transition. Target 15 to 25 seconds per station.

## 0. Opening, before day zero
- Black screen, a single spark appears and grows into the orb. Title fades in: «رحلة الموظف». Subtitle: «من نحتاج أحد لين ثبتناه»
- Button «ابدأ الرحلة». Small line below: «حرك الضوء وشوف التفاصيل»
- On start, the first lantern ignites ahead and the day counter appears at «اليوم ٠»

## 1. الاحتياج (The hiring need)
- Environment: a round stone table on a floating island; a tall silhouette of a manager made of soft dark glass; scattered glowing fragments hover chaotically above the table
- Interaction: drag the spotlight over the fragments; each one touched snaps into place, assembling a clean floating job card
- Reveal details: «المهارات محددة» «الإعلان جاهز»
- Transition: the job card folds into a paper plane of light and flies down the road, leading the camera

## 2. الفرز والمقابلات (Screening and interviews)
- Environment: a vortex of hundreds of floating papers (instanced quads) circling a pedestal
- Interaction: swipe across the vortex 2 to 3 times; each swipe calms and sorts the papers into neat stacks until one page rises and glows
- Reveal details: «المرشح حجز موعده بنفسه» «التقييمات في ملف واحد»
- Fact moment (small, elegant text in world space): «٦ من ٦ حجزوا بأنفسهم»
- Transition: the glowing page becomes a calendar tile that slots into a floating calendar

## 3. العرض الوظيفي (The offer)
- Environment: a giant contract scroll standing upright, lines of faint text
- Interaction: hold on the contract; a horizontal scanning beam of gold light moves down it line by line; release early and it continues gently by itself
- Reveal details: «الراتب مطابق» «العقد في قوى»
- Finish: a golden stamp presses onto the contract with a soft bass "thump" and a ripple of light
- Transition: the contract rolls up and becomes a key

## 4. قبل المباشرة (Before day one)
- Environment: four closed boxes on a quiet platform
- Interaction: tap each box (any order); it opens with a soft spring: laptop, email envelope, access badge, desk lamp
- Reveal details: «الجهاز جاهز» «المدير يدري متى يوصل»
- Transition: the four items rise and float ahead toward a door in the distance

## 5. أول يوم (First day)
- Environment: a tall door with warm light leaking from its edges
- Interaction: swipe up (or tap) to open the door; behind it, a ready desk with the four items in place and a small name plate glowing
- Reveal details: «المكتب جاهز» «الكل يعرف اسمه»
- Fact moment: «+٤٠ موظف استقبلتهم»
- Transition: the camera pushes through the room and out to the night again

## 6. فترة التجربة (Probation)
- Environment: a large circular calendar ring in the sky marked from day 1 to 180, with a marker at day 90 and day 180
- Interaction: drag around the ring to advance time; at about 30 days before the end, a small glowing reminder (a bird or paper plane of light) automatically flies from the ring to the manager silhouette
- Reveal details: «تذكير قبل بشهر» «القرار موثق»
- Fact moment: «٣٠ تقييم في وقتها»
- The day counter reaches «اليوم ١٨٠»

## 7. النهاية «وصل وثبت» (The ending)
- The orb rises slowly into the sky and becomes a fixed star. Around it, 40+ other stars light up one by one, forming a constellation (the employees I onboarded)
- A last reveal sweeps the whole world: every hidden detail from the journey lights up at once along the road, showing the scale of the invisible work
- Closing text (one line at a time):
  «موظف بدأ صح»
  «وشركة كسبت شخص كان ممكن يضيع من أول شهر»
  «ورا كل هذا ثامر الشهري»
- Then the result panel «ملف الموظف»: all collected detail cards in a grid, plus the summary facts: «+٢٠٠٠ ملف مدقق قبل سباهي» «٣٠ تقييم في وقتها» «٦ من ٦ حجزوا بأنفسهم» «تقرير المقابلة في نفس اليوم»
- Buttons: «شوف مشاريعي» → /projects/ , «خلنا نتكلم» → /contact/ , «العب من جديد» (replay), «شارك الرحلة» (Web Share API with a copy-link fallback)

# HUD AND UI
- Top: the day counter «اليوم ٠» → «اليوم ١٨٠», with a thin gold progress line
- Top corner: a small «ملف الموظف» icon with a count badge of collected details
- Bottom: a context hint (3 to 6 words) and the primary action button when needed
- Always visible: «تخطي» (skip to the ending) and a sound toggle (off by default), and a pause button opening a menu: «كمل» «ابدأ من جديد» «ارجع للموقع»
- Detail cards: dashed gold border, gold text, soft dark glass background, appear with blur-to-sharp + slight scale (250 to 350 ms ease-out)
- UI is HTML/CSS layered over the canvas, RTL, never text baked into textures (except world-space fact moments, which may use troika-three-text or canvas textures)
- Respect iPhone safe areas (env(safe-area-inset-*))

# COPY RULES (strict)
- All visible text in Saudi colloquial Arabic, short and warm
- NO commas, NO periods, NO shadda marks in any visible string; questions may use «؟»
- Numbers in Arabic-Indic digits
- Use ONLY the strings in this brief or new ones in the same voice; no invented facts
- Put every string in one JS object `COPY` at the top of the file so I can edit them easily

# TYPOGRAPHY
- Headings: "Hayyakum" (fonts/hayyakum-500.woff2); body and UI: "Forma DJR Arabic Text" (fonts/forma-text-200.woff2), bold UI labels "Forma DJR Arabic Micro" (fonts/forma-700.woff2). Declare @font-face with those paths and system-ui fallbacks
- IMPORTANT: set font-feature-settings: "liga" 0 on every element using Hayyakum (its ligatures fuse words)
- Body minimum 16px on mobile; contrast at least 4.5:1

# AUDIO (off by default, user toggles on)
- Ambient: a soft, slow pad (generate with Web Audio API oscillators + filters, no external files needed)
- Feedback: a soft chime per reveal (different pitch per station, ascending), a gentle "thump" for the stamp, a warm swell at the ending
- Master volume low; never autoplay; respect the toggle across the session

# HAPTICS
Use navigator.vibrate (where supported) for tiny 10 to 20 ms pulses on reveals and the stamp; never on iOS-only APIs that fail silently.

# TECH ARCHITECTURE
- Deliver ONE file: index.html with inline CSS and JS (ES modules allowed via importmap)
- Three.js from cdnjs or jsdelivr with a pinned exact version; optional: postprocessing / EffectComposer from the same CDN, troika-three-text for 3D Arabic text if you need it (it supports RTL/Arabic shaping); no other dependencies
- Structure the code clearly:
  - `COPY` (all strings), `CONFIG` (colors, timings, quality tiers)
  - `Game` state machine: LOADING → INTRO → STATION_1 … STATION_6 → ENDING → RESULT
  - `Station` classes with `enter()`, `update(dt)`, `onInput()`, `reveal()`, `exit()`, `dispose()`
  - `InputManager` (pointer events unified for touch, mouse, keyboard)
  - `CameraRig` (spline rails, eased transitions)
  - `Audio` (Web Audio synth), `HUD` (DOM layer)
  - `Quality` manager (see performance)
- Build the world procedurally (geometry, instancing, shaders). No GLB models, no external textures except optional tiny noise generated in code
- Dispose geometries/materials/textures when leaving a station to keep memory flat

# PERFORMANCE BUDGET (hard limits)
- 60 fps on a mid-range phone (e.g. iPhone 11, Galaxy A54); never below 30 fps on low-end
- Draw calls under 80 per frame; triangles under 150k on screen; use InstancedMesh for stars, papers, dust
- devicePixelRatio capped at 2 (1.5 on low tier)
- Quality tiers auto-selected on start and adjusted at runtime by measuring frame time over 2 seconds: HIGH (bloom + grain + fog), MEDIUM (no bloom), LOW (no post, fewer particles)
- Total page weight under 1.5 MB excluding fonts; first interactive within 2.5 s on 4G
- Pause rendering when the tab is hidden (visibilitychange) and when the canvas is off screen
- Handle WebGL context loss gracefully

# ACCESSIBILITY AND FALLBACKS
- prefers-reduced-motion: no camera drift, no bloom pulse, instant transitions; the journey becomes a calm sequence of still scenes with fades
- No WebGL: a beautiful 2D version (HTML/CSS/SVG) with the same six stations, the same copy and the same ending and buttons
- Every interactive object has a DOM-equivalent button for screen readers and keyboard users; announce reveals with an aria-live region
- Never trap the user: skip, pause and "back to site" are always reachable

# SITE INTEGRATION
- It will live at thameralshehri.sa/journey/play/ (fonts at /fonts/, links to /projects/ and /contact/ must be root-relative)
- Add proper <title>, meta description, og:title, og:description, theme-color #05080E, lang="ar" dir="rtl"
- Analytics hook: fire a CustomEvent on window for start, each station completed, ending reached and each end button click (I will connect it later)

# ACCEPTANCE CRITERIA (verify each before you answer)
1. Full journey completes on a phone in portrait with only taps and swipes, in 2 to 3 minutes, without getting stuck
2. Skip, pause, sound toggle and replay all work at any moment
3. Every visible string comes from `COPY`, contains no commas, periods or shadda marks, and every fact matches the list above
4. 60 fps target respected with the quality tiers; no console errors; no memory growth after two replays
5. Reduced-motion and no-WebGL fallbacks both reach the ending and the three buttons
6. RTL layout correct; Hayyakum has ligatures disabled; text never overlaps the HUD or the safe areas
7. The ending clearly communicates the scale of hidden work and leads to /projects/ and /contact/

# PROCESS (follow in this order)
1. First, give me 3 distinct visual directions for the world (2 sentences each: look, signature moment, risk). Recommend one and explain why it best serves a recruiter or CEO on a phone
2. Then give a one-screen technical plan: scene graph, state machine, per-station mechanics, quality tiers and the estimated draw calls
3. Then write the COMPLETE, production-ready index.html in one code block. No TODOs, no placeholders, no "add your code here"
4. After the code: a short guide on how to edit COPY, colors and timings, and how to deploy it to /journey/play/
If anything in this brief conflicts, prioritise: mobile performance → clarity of the journey → visual beauty → extra effects.