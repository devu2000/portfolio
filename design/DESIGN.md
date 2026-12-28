# Hung up to dry

The rules for anything a visitor to Devanshu Yadav's site can see. Read this before touching the front end.

`reference/` holds the same design working in a browser. Start with `reference/home.html`.
If this file and a reference page disagree, this file is right.
If Devanshu and this file disagree, Devanshu is right, and this file changes in the same commit.

## The idea

A lime-washed turquoise wall in a house in Pune. Whatever Devanshu is making hangs on strings to dry, held by safety pins, so the ceiling fan stays on.

- **The fan regulator** decides how much of him you get. 0 stops the wind and leaves one still sheet, the CV. 5 is a gale.
- **Every project is its own kind of paper.** You can tell them apart across the room, before reading a word.
- **Pintu**, a safety pin with a marigold cap, is the helper. He has a real job: he holds up a corner of the first note.

## The rule for motion

If it moves by itself, the wind moved it. Everything else moves because the visitor touched it.

That rules out entrance animations, scroll reveals, tickers, and hover wobble. It also means one engine: papers, strings and the blade shadow all read the same `wind` number.

- Fan speeds 0 to 5 map to wind 0, 0.24, 0.52, 0.95, 1.55, 2.3. The wall starts at 2. Wind eases towards the new speed, never jumps.
- Reduced motion: start at 1 with still air. Turning the fan up by hand is consent, and the wind starts. Hops, drops and tears become instant changes.
- Sound only ever answers a press. Nothing plays by itself.

## Never

These are what make a site look generated. Remove them where they exist and don't add them back.

- Near-black page with one neon accent. Gradient text, glass, glow blobs, grain.
- Tiny all-caps tracked labels above headings. Monospace used to look technical.
- Sections numbered 01, 02, 03. Headings whose second half changes colour or goes italic.
- Rows of identical rounded cards. Stat rows. Logo walls. Testimonials.
- Arrows stuck to links and buttons. Emoji or sparkles as icons. An icon beside every line.
- A chat bubble that opens itself or says hello first. A splash screen. A loader for its own sake.
- Slogans in pairs ("Curious by default. Intentional by design."). Lists of exactly three for rhythm.

## Colour

| Name | Hex | Used for |
|---|---|---|
| wall | `#8ac4b9` | upper wall |
| dado | `#1b585c` | lower wall, from "Making" down |
| stripe | `#f3efe4` | the painted line between them |
| oxide | `#93402f` | the floor (footer) |
| ink | `#0f2e2f` | all plain text on wall and paper |
| biro | `#1d3da6` | anything handwritten |
| stamp | `#5a379c` | rubber stamps |
| red | `#c5352a` | sign-painter's red: name, date pad, warnings |
| cap | `#f5a200` | Pintu, and only Pintu |
| bond, lilac, passbook, taxi, chart, pink, inland | `#fbfbf8` `#e2d9f3` `#e4f0d8` `#ffc61a` `#f2edd8` `#f7bfcb` `#b9d9ec` | paper stock |
| twine | `#f4ead0` | string |

White lettering on the turquoise wall always carries a red or dado outline (`-webkit-text-stroke` with `paint-order: stroke fill`). Without it the contrast is 1.9 to 1.

## Type

How a thing was printed decides its face. Never pick a face for mood.

| Printed by | Face | Where |
|---|---|---|
| A sign painter | Anek Latin, weight 800, width 125% | name, section headings, project names |
| A sign painter | Anek Devanagari (cut down to his name) | देवांशु यादव |
| An offset press | Anek Latin, 400 to 700, width 100% | body text, labels, buttons |
| A typewriter | Courier Prime | bio-data, letters, the leave application |
| A passbook printer | Doto, 900 | ledger rows and amounts, nothing else |
| His own hand | Kalam for now, his own font later | the note, chits, signatures |

Body text is 17px (16px on phones), 1.45 line height. Nothing is smaller than 14px, except the second line of a rubber stamp and ledger rows on a phone, at 13px. Sentence case everywhere.

## Paper

| What | Paper | What it does |
|---|---|---|
| Hello note | ruled notebook page, biro | Pintu holds its left corner |
| Date pad | red-topped tear-off calendar | always a day behind until torn; one developer forecast a day |
| Bio-data | typed form, self attested | who he is |
| Self-study time-table | lilac exam notice | what he's studying |
| Sentinel | bank passbook, dot matrix | one row is stamped "Ask a human" |
| Wheelie | taxi-yellow fare card | the chosen fare is ringed in biro |
| Social Map | folded road map | pins are things people posted |
| Eva | white sheet over a pink carbon copy | strong wind lifts the white one; pink is what she made up |
| Leave Application Office | typed application | gets refused |
| Letter | blue inland letter | contact form |
| Chit | small yellow slip | guestbook, shown only after Devanshu approves it |
| Tiffin (metal, not paper) | four steel boxes | the stack: salad Angular, rice Java, dal Postgres, roti Docker and cloud |

Every project says how wet it is: **Wet** is an idea, **Tacky** runs mostly, **Dry** is out. Never call a wet thing finished.

A new project gets a paper that exists in real life and that nothing else on the wall uses.

## Layout

- Under 700px: one paper per string, one column. 700 to 999: two columns. From 1000 the first screen becomes the full composition. From 1240 the whole wall does, with one long string per row. Content stops at 1560px wide.
- The name's size comes from the window's height as well as its width, so the first screen fits on a 720px-high laptop.
- The switchboard is fixed: bottom centre on phones, bottom right on big screens, bottom left when the window is narrower than 1400px or shorter than 820px. On anything bigger than a phone it must not cover the sentence about the CV.
- Papers may hang unevenly. Text inside a paper never tilts away from it.

## The switchboard

| Control | What it does |
|---|---|
| Light | the tube light flickers and dies; glow stars show; the cursor becomes a torch. Text must stay readable with the light off |
| Fan, 0 to 5 | a real `<input type="range">` under a painted dial. 0 shows the CV and nothing else |
| Bell | calls Pintu |
| Fourth switch, no label | does nothing, and says something different each time |
| Four screws | take all four out and the cover hangs loose, with a link to "Behind the switchboard" |

## Pintu

He is the only thing on the wall that is somebody. Everything else is a thing.

- He never starts a conversation. The visitor rings, or presses him. If he's already out and a paper gets dropped, he may mention it.
- One or two sentences, then up to four choices. The last choice always sends him away, and it works the first time.
- When he's called he really lets go: the note swings from its other pin until he's back.
- He knows what is in Devanshu's notes. When it isn't there he says so and offers to post the question.
- He says "he" for Devanshu, never "we". He is dry, slightly overworked, and on the visitor's side.
- His eyes follow the cursor. That is the only hint he gives that he can be pressed.

Everything he can do to the page is in one list, and nothing else: `goTo`, `point`, `setFan`, `setLight`, `openTiffin`, `rehang`, `bye`. Scripted lines use it now. The model gets the same list later. He never types into a form and never sends anything.

## Words

Write the way Devanshu would explain it to a friend who also codes: short, concrete, a bit dry.

- Say what the thing does. "Pays a company's bills, and knows when it has to ask first."
- The joke comes from the object, one per paper, and never costs the reader the meaning.
- Words from home are welcome when they're the real word: chit, tiffin, bio-data, viva, "kindly". Never as decoration.
- Errors say what to do next: "Add your email so I can reply."
- No em dashes, no exclamation marks, no "passionate", "crafted", "seamless", "journey", "elevate".
- **Never invent a fact about him.** No employer, date, number, user count or client that isn't in `src/app/data/me.ts`. If something is missing, write it as `check('…')` so it shows up yellow, and say so in your summary.
- Sample data is labelled as sample data, on the paper itself.

## Things that will bite you

Learned while building the reference. Keep these when you port it.

1. A paper is one to four nested `.band` elements, each hinged to the one above with `rotateX`. The text stays real text. `.hang > .shadow, .pin, .sheet > .band > .face + .band`.
2. Hinge boxes swallow clicks: `.band { pointer-events: none }`, `.face { pointer-events: auto }`.
3. No transforms inside a paper, not even on hover. Chrome's hit-testing flickers between the layers and half the clicks are lost. Animate a clone outside, or change colour.
4. Perspective grows with height, `max(880px, height * 2.1)`, or tall papers bulge.
5. Big papers barely lift, small ones flap. Scale by height, or everything looks like tissue.
6. Each frame: read positions first, then write styles. Reading Pintu's position every 45 ms is plenty.
7. Physics runs at a fixed 1/120 s step, whatever the screen does. Stop the loop in a hidden tab, and skip strings that are off screen.
8. No `filter` and no `box-shadow` animation on anything that moves. Shadows are separate elements that change opacity.
9. A string with loads on it hangs in straight runs between the pins. Solve that rest shape once per change, then add a damped wave on top.
10. Playwright waits for things to stop moving, and these never do. Run tests with `reducedMotion: 'reduce'`, or click by coordinates.
11. The whole page is in the HTML. With JavaScript off, every paper is there, still and readable.
12. No `style="…"` attributes in the HTML. The reference uses them for positions, but the site's security policy (in `public/_headers`) blocks them and the wall collapses. Give each paper its own class. Setting styles from JavaScript is fine.
13. Weak phones: if frames average over 28 ms for two seconds, drop the far shadows and the blade shadow, then update papers every second frame. Never ask the visitor about it.

## Floor

Below this nothing ships.

- Keyboard reaches everything, in reading order, with a visible focus ring. The fan works with arrow keys.
- Text contrast 4.5 to 1, large lettering 3 to 1, light on and light off.
- Touch targets 44px, except the four screws, which are meant to be fiddly. No sideways scroll at 360px.
- No page errors, no axe violations at 390, 820, 1366 and 1440 wide.
- Home page: under 110 KB of JavaScript, compressed, and 180 KB of fonts over the network. No third-party requests.
- The wall works with every server except Cloudflare switched off.

## Reference files

| File | Shows |
|---|---|
| `reference/home.html`, `wall.css`, `wall.js` | the whole wall. `wall.js` is the behaviour, in parts, commented |
| `reference/sentinel.html` | a project page: open passbook, a demo you can press, how it's built, what isn't solved |
| `reference/leave-office.html` | a toy with an async job: three whistles are three events |
| `reference/wiring.html` | the architecture page, drawn as an open switchboard, at one fixed width. Laptops need it scaled, phones need it redrawn |
| `reference/pintu.html` | his eight moods |
| `fonts/` | the six font files the site needs, with their licences |

Yellow highlighting in the reference marks facts Devanshu still has to fill in. Letters, bills, fares and log lines there are samples.
