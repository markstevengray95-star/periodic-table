# ELEMENT — Interactive 3D Chemistry Explorer

## Windows: generate the Blender specimen library
1. Open this repository in GitHub Desktop, fetch and pull origin.
2. Repository > Show in Explorer.
3. Double-click **Generate-Blender-Assets.bat**. It locates Blender or asks for the executable path. Blender 4.2+ recommended.
4. The script exports editable .blend and browser .glb files into assets/ and writes assets/manifest.js.
5. Double-click **Start-Local-Preview.bat** (Python 3 required), then open http://localhost:8000. Alternatively deploy this static folder.
6. Select an element, choose Material sample, then orbit the Blender specimen. Carbon offers diamond and graphite.
7. In GitHub Desktop review generated files, commit and push origin. Do not commit Blender backup files; .gitignore excludes them.

The original table runs by opening index.html directly. The optional GLB viewer requires HTTP(S), WebGL and an internet connection for the pinned Google model-viewer module; no account or paid service. If unavailable, the original canvas illustration remains usable. Generated assets are hosted locally with the application. No server-side Blender rendering.

## Windows: generate laboratory equipment
Pull the latest main branch and run **Generate-Lab-Assets.bat**. The script writes assets/lab/laboratory.blend, laboratory.glb and manifest.js. Preview through Start-Local-Preview.bat, open Reaction laboratory, and expand Inspect 3D laboratory equipment. Review, commit and push the generated files. This separate generator does not overwrite element specimens.

## Windows: generate crystal models
Pull main, run **Generate-Crystal-Assets.bat**, then commit and push the generated assets/crystals/ files. The crystal explorer works without these optional GLBs. Open Crystal structures and expand Inspect Blender-rendered model after export.

## Progress
- Phase 1: existing standalone prototype with all 118 element tiles, search, filters, perspective controls, comparison and quiz.
- Phase 2: Blender batch generator for 22 illustrative specimens across 21 elements, including metals, carbon allotropes, crystals, sealed mercury/bromine/chlorine vessels and noble gas discharge illustrations. All 22 planned specimens across 21 elements now listed in the uploaded manifest; browser visual validation pending. The generator now publishes the manifest after each successful GLB export.
- Phase 3: dedicated exhibition layout for every element, eight interactive topic controls, previous/next navigation, and curated context for 23 common elements. Full walkable 3D rooms, prop hotspots, comprehensive element content and visual validation remain outstanding.
- Phase 4: neutral configuration model for all 118 elements (superheavy predictions flagged), shell totals, noble gas shorthand, Hund-style orbital boxes, rotatable hydrogen-like 1s/2p/3d/4f probability-density samples. Electron edits remain a charge-counting model, not ion configuration predictions. Electron-count and capacity tests passed for 118 elements; independent data and browser audit remain pending. Successive ionisation-energy visualisations, decay animations and Blender orbital meshes remain outstanding.
- Phase 5: seven property views, linked bar/line graphs, group/period/comparison scopes, animated traversal, numerical data and qualitative shell comparisons. Added selected PubChem density (48), melting (46), boiling (47) and numeric atomic weights (84). Conductivity, wider coverage and full browser audit remain pending.
- Phase 6: ten interactive family galleries, custom comparisons of up to four members, neutral shell schematics, optional side-by-side GLB specimens, property bar charts, links to individual exhibitions and the periodic table, and ten original feedback questions. Family membership and default selections checked against the bundled dataset; browser testing and full walkable family environments remain pending.
- Phase 7: nine virtual reaction investigations, sixteen selectable scenarios, qualitative animated observations, adjustable playback and progress scrubbing, predictions with feedback, word/symbol equations and symbolic atom bookkeeping. All sixteen scenarios pass atom conservation checks. Separate Blender equipment generator and optional GLB viewer added; desktop export and live browser tests pending. Reaction animations are SVG schematics rather than integrated real-time 3D chemistry simulations.
- Phase 8: ionic electron-count transfer models (5 compounds), schematic alternating ionic lattices (NaCl/MgO), rotatable covalent molecule models (10), stepwise bonding pairs, shape and angle information, metallic lattice demonstrations (3 metals), electron drift and layer displacement, and feedback questions. All 15 introductory ionic/covalent examples pass charge or electron-count checks. Browser tests, full dot-and-cross diagrams with lone pairs and further giant covalent structures remain pending.
- Phase 9: eight rotatable crystal fragments, three sizes, ball-and-stick and space-filling views, complete interior coordination highlighting, cubic unit cell outlines, keyboard rotation, property comparisons and feedback questions. Medium-fragment nearest-neighbour counts validated for all eight structures. Silica is an idealised tetrahedral connectivity network, not an experimentally accurate quartz crystal. Optional Blender exports use the same geometry; all eight crystal models are now listed in the uploaded manifest. Live browser testing remains pending.
- Phase 10: six original interactive schematic object cutaways, 36 clickable material hotspots, searchable application index, six feedback questions, exploration progress, and links to individual element exhibitions. Element references and hotspot data validated. Fully rotatable object cutaways and live browser tests remain pending.
- Phase 11: expanded shared comparison workspace, six presets, ten numerical properties, neutral shell and relative-radius diagrams, optional Blender specimens, bar/scatter charts, sorting, data coverage and min/max/range analysis, dynamic interpretation questions, CSV export and print layout. Browser, print and export verification remain pending.
- Phase 12: interactive chronological timeline with 15 milestones, 40 curated discovery/isolation/naming entries displayed on a modern periodic table, source links to RSC and IUPAC, triads and octaves examples, atomic-number ordering explanation, Mendeleev prediction comparison and six reasoning questions. Dates are selected milestones, not an exhaustive discovery chronology; original historical table reproductions and browser testing remain pending.
- Phase 13: structured learning centre with 122 original/generated questions (98 GCSE, 24 A-level), six task types and six topics, adaptive topic weighting, typed answers, interactive shell construction, orbital filling, equation balancing, session feedback and browser-local progress. All generated IDs and accepted answers validated; full curriculum coverage, browser tests and cross-device progress sync remain pending.
- Phase 14: four educational games (element detective, periodic-table hunt, optional timed chemistry sprint, five-module research station mission), 145 unique generated questions, streak/time scoring, feedback and model links, six achievements and browser-local best scores. Question references, answer options and scoring checked; browser playthrough, shared multiplayer and cross-device records remain pending.
- Phase 15: teacher workspace with six GCSE/A-level lesson pathways and 30 steps, model answer reveals, demonstration shortcuts with return-to-lesson navigation, smartboard text scaling, fullscreen, adjustable timer, teacher-led quiz presentation, and separate printable question/answer sheets and lesson plans. Lesson timings and destination references checked; live browser and printer output tests, multi-device classroom participation and full specification mapping remain pending.
- Phase 16: museum-inspired dark/light visual system, four grouped navigation areas, responsive page layout, improved periodic table and stage presentation, persistent theme, specimen background/exposure controls, and a fix for the silicon material tuple that stopped the Blender specimen generator partway through. Desktop specimen generation subsequently completed; 22 models are registered. Full photorealistic walkable rooms and real-device visual testing remain pending.
- Phase 17: viewport-aware atomic animation scheduling (offscreen, hidden or paused canvases stop scheduling frames), cached projection depth for sorting, graphics pixel-ratio settings, explicit zoom/rotation buttons, keyboard navigation on the table and atomic canvas, skip link, page heading focus, persistent larger-text and reduced-motion preferences, and mobile touch-target adjustments. Static syntax and integration checks performed; real-device performance benchmarks, screen-reader audit and complete WCAG review remain pending.
- Phase 18: 84 standard atomic weights aligned with CIAAW 2024 (45 display entries changed); bracketed legacy reference isotope numbers explicitly distinguished from standard weights. Selected ground-state exceptions and Period 3 ionisation trends cross-checked against reference sources. Corrected diatomic angle wording and full-configuration lesson answers. Thirteen data/logic validation groups passed in connector-side checks. Added dependency-free Node regression suite (including GLB header and linked-file checks) and a GitHub Actions Chromium smoke-test job. Actual workflow results, live model rendering, comprehensive property/discovery source review, classroom-device and accessibility testing remain unverified. Not a full scientific or production-readiness sign-off.

## Scientific and technical limitations
Models are educational illustrations, not photographs or exact crystal habit, emission spectra, or molecular scale. Gas containers are stylised; no unknown synthetic-element specimens are fabricated. Abridged standard atomic weights follow CIAAW 2024; remaining dataset is based on legacy RDKit and selected rounded introductory property data. Reference isotope mass numbers are not claimed to be current longest-lived-isotope recommendations. Complete property/source/licence audit remains pending. Current main application uses CSS and canvas; model-viewer adds real WebGL GLB inspection without changing existing functionality. Full React/Three.js migration is still outstanding. Blender has not been executed in the assistant environment; verify assets and browser display on desktop. The script intentionally does not provide real hazardous experiment procedures.

## Regression checks
- `node tests/audit.cjs`: local dataset, model manifest, GLB header, question and code-link checks.
- GitHub Actions: ELEMENT regression checks runs the Node suite and Chromium smoke tests on pushes and pull requests. A green deployment alone is not a passing test result.
- Scientific references: https://ciaaw.org/abridged-atomic-weights.htm ; https://physics.nist.gov/PhysRefData/ASD/ionEnergy.html ; https://iupac.org/what-we-do/periodic-table-of-elements/ .

## Files
- index.html: standalone prototype and optional specimen integration entry point.
- exhibition.js / exhibition.css: interactive museum-style exhibition mode.
- accessibility.js / accessibility.css: graphics settings, keyboard controls and accessibility preferences.
- museum-theme.css / museum-navigation.js: grouped navigation, visual system and studio lighting.
- classroom-data.js / classroom-tools.js / classroom-tools.css: lesson pathways and classroom resources.
- games-data.js / games-centre.js / games-centre.css: educational games and local achievements.
- learning-data.js / learning-centre.js / learning-centre.css: question bank, adaptive learning and local progress.
- history-data.js / history-gallery.js / history-gallery.css: historical milestones and inquiry.
- advanced-comparison.js / advanced-comparison.css: visual comparison workspace.
- applications-data.js / applications-gallery.js / applications-gallery.css: real-world material gallery.
- crystal-data.js / crystal-lab.js / crystal-lab.css: crystal explorer.
- crystal-geometry.json / blender_crystals.py / Generate-Crystal-Assets.bat: shared geometry and optional Blender export.
- bonding-data.js / bonding-lab.js / bonding-lab.css: interactive bonding models.
- reaction-data.js / reaction-lab.js / reaction-lab.css: reaction simulations and feedback.
- blender_lab.py / Generate-Lab-Assets.bat: separate equipment generator.
- family-data.js / family-gallery.js / family-gallery.css: family galleries and learning checks.
- trend-data.js / trend-lab.js / trend-lab.css: trend properties and interactive analysis.
- atomic-config.js / atomic-advanced.js / atomic-advanced.css: neutral configuration and orbital visualisation tools.
- blender_assets.py: automated asset generator.
- specimen-viewer.js: optional GLB integration.
- assets/manifest.js: generated model index (initially empty).
- Generate-Blender-Assets.bat: Windows runner.
- Start-Local-Preview.bat: local static preview.


## Phase 20 — AQA curriculum guide
The independent curriculum browser maps 37 Combined Science (8464), 40 separate Chemistry (8462) and 19 selected A-level (7405) sections/topics. It shows available resources, partial support and explicit gaps, and links to the official AQA specifications and existing activities. Mapping entries vary in breadth; counts are not a measure of syllabus completion. GCSE tier selection stores a preference only: full Foundation/Higher separation remains pending. A-level mapping is limited to atomic structure, bonding, amount of substance and inorganic topics; it is not a whole-course map. Required practical work is not replaced by simulations.

## Phase 21 — refined Blender specimen library
The separate `blender_refined.py` generator targets the same 22 specimens as the original, using higher-detail geometry, UV roughness textures on selected opaque materials, faceted cut diamond geometry, irregular graphite flakes, vessel detail and a Blender-only Cycles camera/three-softbox studio. Exported GLBs use portable PBR materials and do not include the Blender camera or lights. Samples remain illustrative rather than calibrated physical replicas.

1. Pull the latest main branch in GitHub Desktop.
2. Run `Generate-Refined-Assets.bat` from the repository root (Blender 4.2+).
3. Confirm completion reports 21 elements and 22 models; inspect several refined .blend files and the web preview. The generator writes to `assets/refined/` without changing the original library. Temporary export files are ignored; valid GLBs are registered incrementally.
4. Commit the new `assets/refined/` models and manifest using the summary `Generate refined Blender specimen library`, then push. Both versions are selectable in the specimen viewer; refined versions are preferred where registered.

The optional registry starts empty and the website keeps using the original assets until refined exports are uploaded. CI checks Python syntax, registry merging and headers of any committed refined GLBs. Blender execution, visual quality, browser PBR rendering and measured asset sizes still require verification. No claim of photorealism or complete physical accuracy is made.

## Phase 22 — walkable chemistry museum
Four connected WebGL halls contain twelve illustrative display stations, with first-person WASD/arrow controls, drag-to-look, touch movement buttons, collision boundaries, an interactive floor plan and station directory. Station links open the existing interactive element, reaction, bonding, crystal, history, application and learning resources. A guided alternative requires no 3D navigation and remains available if WebGL is unsupported. Visit history stays in the browser. The walkable space is built from lightweight procedural geometry, not a photorealistic Blender building; detailed specimen GLBs remain in their existing interactive viewer. The refined specimen manifest now registers all 22 models; their binary headers are checked by CI, while rendering realism still requires visual inspection.

## Phase 23 — component-level object explorer
Four schematic 3D assemblies (smartphone, electric vehicle drivetrain, solar panel and MRI scanner) include 28 selectable material components. Canvas-projected 3D geometry supports rotation, zoom, adjustable exploded views, cover-removal cutaways, isolation, labels, related element links and four knowledge checks. These are original educational models, not product-specific engineering drawings, physically accurate sections or Blender exports. Component materials are representative, not universal. No extra Blender generation is required.

## Phase 24 — live classroom (backend activation required)
A same-origin Vercel endpoint and separate database bootstrap provide teacher-key protected hosting, anonymous numbered players, eight-character room codes, eight randomized questions, a 40-player room limit, server-side scoring, room locks, answer reveal, teacher deletion and two-hour expiry. Clients poll every four seconds while the live page is open. No names, emails or chat. Expired rooms become inaccessible and are deleted on the next room creation; set up scheduled purging before school deployment. Shared teacher key is a pilot access mechanism, not institutional identity or full abuse protection. No secret is included in the repository.

Activation requires explicitly selecting a Supabase project, applying `database/element-live.sql` there, verifying RPC access restrictions and setting server-only Vercel environment variables `ELEMENT_DB_URL`, `ELEMENT_DB_SERVER_KEY` (a server secret/service-role key), `ELEMENT_TEACHER_KEY` (random secret at least 16 characters). Do not prefix secrets with NEXT_PUBLIC or share them in chat. Prefer a dedicated project. Redeploy and test two separate browsers, unauthorised access, join attempts, rate limits, concurrent answers and deletion before student use. Existing Classroom and Games remain functional without the backend. No production database has been modified.

## Phase 25 — release readiness
The account-free core is a classroom trial candidate, not a certified or complete curriculum. The Help & privacy page explains local progress, optional server rooms, external library loading, scientific limitations and scoped local-data reset. Baseline response headers restrict camera/microphone/location access, prevent MIME sniffing and disable room response caching. The multiplayer endpoint additionally requires server-only `ELEMENT_LIVE_ENABLED=true`; leave it unset until production activation gates are met. Polling stops in hidden tabs.

### Release checks
- Run `node tests/audit.cjs`, `node tests/live-api.cjs`, `node tests/release-budget.cjs` and `python3 -m py_compile blender_refined.py`. CI also runs Chromium and disposable PostgreSQL tests. The release budget is 2 MiB raw initial HTML/JS/CSS and 25 MiB per registered GLB; files above 8 MiB are reported for review. Size estimates are not measured school-network latency.
- Before classroom trial: verify live site URL, exercise actual refined GLB rendering on a school laptop and smartboard, check keyboard-only and screen-reader operation, test printouts and school network/CDN restrictions. Record browser/device versions and any failures.
- Before broad release: finish independent scientific property/discovery/source and licence review; complete required AQA tier differentiation and accessible alternatives; perform real-device performance/accessibility review, and review privacy information with the school. No claim of full WCAG compliance, photorealism or complete AQA coverage.
- Multiplayer separately blocked: select database, deploy private schema, verify grants/RLS, configure server-only variables, implement scheduled expiry purging and production rate limits, test concurrent users and teacher-key protection, and enable only after review. No database changes or payment required for the standalone core.
- Keep a previous tested deployment available for rollback; use the GitHub test logs and Vercel deployment status to verify each update. A ready build alone is not a classroom usability or security sign-off.

## Phase 26 — targeted chemistry content expansion
Eight short guided lessons (five GCSE and three A-level), 32 original independent-practice questions, conceptual diagrams, worked examples, a rounded two-isotope weighted-mean calculator and charge-neutral formula builder. Nineteen qualification-specific curriculum entries link directly to lessons. Seven previously unmapped resource gaps now have introductory support across the three qualifications; the map still identifies 15 gaps, and many entries remain partial. Lessons are a first expansion rather than a comprehensive chemistry course. GCSE tier differentiation, full separation animations, mass spectrometry, broader quantitative chemistry and further reaction content remain outstanding. Sources: AQA official 8462 atomic structure and bonding sections and 7405 physical chemistry section.

## Phase 27 — museum visual upgrade
The procedural walkthrough now has recessed wall panels, timber and brass trim, stone tile seams, ceiling coffers, luminous fixtures, layered specimen plinths, open display frames and improved schematic specimen shapes. A lightweight WebGL shader adds local ceiling illumination, directional fill, surface grain and metal-like specular highlights. This is not physically based Blender lighting, glass refraction or a photorealistic building. The original detailed Blender specimens remain available through exhibit links. Four hall shortcuts, labelled floor plan zones, lighting levels, rendering resolution controls and optional exhibit labels complement the guided fallback. Geometry is generated locally without extra 3D downloads. CI checks vertex bounds, normals, material classes, triangle budget and observable rendering changes when graphics controls are used. Real-device visual review remains outstanding.

## Phase 28 — time-of-flight mass spectrometry
The Investigate menu includes a five-stage TOF demonstration, six rounded isotope datasets, adjustable relative amounts, percentage and base-peak-normalised spectra, charge-state extension, variable accelerating voltage and drift distance, six-step worked flight-time calculations and 12 original practice questions. The model assumes ideal acceleration from rest, a field-free drift region and mononuclear positive ions; the animation is slowed for teaching. The data are rounded illustrative values rather than certified isotope abundances. This is aligned to the AQA 7405 section 3.1.1.2, with direct curriculum routing. Molecular fragmentation and detailed instrument calibration are outside the scope. Source: https://www.aqa.org.uk/subjects/chemistry/a-level/chemistry-7405/specification/subject-content/physical-chemistry
