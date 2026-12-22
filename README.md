# Nick & David: The Fraud Legacy

A point-and-click comedy mystery about three fake businesses. Follow Nick and David from the hotline desk to Swindlah Tower, poke around five hidden rooms and decide which story makes the front page.

[Play the desktop game](https://nickndavid.pages.dev/) or [watch The First Call trailer](https://nickndavid.pages.dev/trailer).

The game uses plain HTML, CSS, and JavaScript with local media. The browser synthesizes the music and most sound effects as you play. The lunch tape uses an original prerecorded sound cue. Saves, partial puzzles, best results, and audio preferences stay in local storage.

## Follow the clues

- Ask Mrs. Busybody who delivered lunch. Replay the sound or read both strips, then ask who brought the juice. The notebook keeps the leads. Listening alone files no evidence.
- Check the squeaky toy at the rescue and lift the bingo cage at Sunny Days. Each has a visible reaction with audio off.
- At HQ, select a paper pinned to the corkboard to reopen that case. Filed documents, signed admissions and earned headlines carry through. Follow the three transfers at the tower to see the exhibits.
- Connect the second Line 2 pair to inspect both registers. Trace all three calls to request a blank sample or go directly to the original tip. Both editorial choices remain available.
- Log all 15 observations to earn a commendation in the screen and print editions.

## Play locally

Install Python 3, then run from this directory:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open <http://127.0.0.1:4173/>. Use a current browser; the layout is best on desktop. Serve the files over HTTP so media and browser storage behave consistently. There is no `npm install` step.

## Things to try

- At HQ, try the filing cabinet twice. Look for a courier with a sealed envelope at each of the five stops.
- Enter the archive, classroom, marina, kitchen or rooftop. Each has its own puzzle and souvenir. Your first souvenir unlocks undercover outfits.
- Ask the witness a follow-up as Nick. Test a suspect’s story with something you saw at the scene or try a bluff. If you get caught, bring more proof. Signed statements can help in a confrontation. David can still solve each case with his field kit.
- Open **Line 2** with **L** or the phone icon. Match clues from different cases on the switchboard, visit unlocked rooms on the city map, or view badges and outfits under **Souvenirs**. Three connections unlock an editorial decision.
- Select **Dive in** on the newspaper for a bonus investigation. Reopen the last edition from **Case Notes** without overwriting another investigation. The bonus case has a separate checkpoint.

## Controls

- Click a person or object to walk over and interact.
- Press **1** for Nick's conversations or **2** for David's gadgets.
- Select a gadget, then click its target. Select a filed clue, then click a person to ask about it.
- Press **H** or click the magnifying glass to show objects. Hover or use **←** and **→** to inspect one. Click or press **Enter** to investigate.
- Press **Escape** to close the lens or put away the selected tool or clue. Press **Space** to finish or advance dialogue.
- Open the evidence board with **B** to review exhibits, prepare a question, or save and return to the title.
- Choose **Link clues** on the board. Drag one photo to another or select two photos in sequence. Pick the conclusion that fits both. Each case has two optional stories for the newspaper. You can retry without losing points.
- In a confrontation, challenge the first statement as Nick or choose **Ask** to have David press for details. Each statement needs different proof. Switching is free. A wrong exhibit costs two points and stays crossed out for that statement.
- Press **F** for full screen where supported. The music and master sound buttons have separate settings.
- Use the button below **New Case** to switch between **Classic** and **Detective** for a new investigation. Detective removes the lens, automatic opening leads and hint buttons. There is no time limit.
- On a standard gamepad, use the stick or D-pad to focus a button. Triggers step through controls in order. A selects, B backs out or advances dialogue, bumpers swap detectives, X opens the evidence board and Y opens Line 2. Browser focus and gamepad support are required.
- **Device voices** in Line 2 optionally reads dialogue with installed English speech voices. Availability and voice quality vary by device. Captions remain visible and the master mute stops speech.

The title screen includes **New Case**, **Case Notes**, and the trailer for *The First Call*. **Continue** appears after a save exists. Cutscenes support captions, pause, skip, replay, and reduced motion. After the final confrontation you can print your edition of *The Hotline Herald*.

## Tests

Install Node.js 20 or newer. No npm dependencies are required:

```sh
npm test
```

Or run `node --test tests/*.test.cjs` directly. The tests cover puzzle logic, save migration, walking and cancellation, confrontation sequencing, cutscenes, audio, and local asset references. See the [playtest notes](docs/GAUNTLET.md) for browser coverage and comparison results.

With Playwright and Chrome installed, run these optional browser tests against the server started above. The last test simulates controller and speech inputs.

```sh
CHANNEL=chrome MOTION=both node tests/regressions.cjs
CHANNEL=chrome EXTENDED=1 node tests/playthrough.cjs
HARD=1 CASE_VARIANT=proof node tests/inquiry-play.cjs
node tests/late-edition.cjs
node tests/controls.cjs
```

## Optional optimized build

The unbuilt source is playable as-is. The Cloudflare staging script requires Python 3.10+, Pillow, and FFmpeg with the `libx264` encoder. Install FFmpeg using your system's package manager, then:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements-build.txt
.venv/bin/python build-cloudflare.py
python3 -m http.server 4174 --bind 127.0.0.1 --directory output/cloudflare-site
```

Open <http://127.0.0.1:4174/> to review the staged site. The script converts PNGs to fingerprinted WebP images, checks character transparency, recompresses the trailer only if it exceeds the file limit, rewrites social sharing URLs, and rejects files above 25 MiB. Output is generated under `output/cloudflare-site/` and is ignored by Git.

The main site is [nickndavid.pages.dev](https://nickndavid.pages.dev/). Publish the contents of the staged directory to the existing Cloudflare Pages project `nickndavid` using Direct Upload or `wrangler pages deploy output/cloudflare-site --project-name nickndavid --branch main` with Pages access. For a different canonical hostname, pass `--origin` to the build script.

Keep the original [Workers address](https://nik-david.jared-4be.workers.dev/) up to date with the same build via `wrangler deploy` using `wrangler.jsonc`. It forwards new players to the main site. Browsers with saved progress on the original address can keep playing there. Progress is stored locally and stays on the site where it was earned.

## Source map

| Files | Purpose |
| --- | --- |
| `index.html`, `game.js`, `game.css`, `desktop.css` | Main interface, story, inventory, dialogue, saves, and layout |
| `marquee.css`, `casebook.js`, `casebook.css` | Title, interviews, evidence board, and newspaper |
| `deductions.js`, `deductions.css` | Clue pairings, reasoning puzzles, and optional stories |
| `life.*`, `excursions.*` | Prop animation, courier, outfits and interactive side rooms |
| `wire.*`, `city-map.*` | Hotline, cross-case deductions, travel, badges and archived editions |
| `afterhours.*`, `controls.js` | Submarine case, controller navigation and local speech |
| `inquiry.*` | Alternate interviews, bluffs, physical originals and remembered answers |
| `showdown.js`, `showdown.css` | Cross-examination, exhibits, and verdicts |
| `stage.js`, `stage.css`, `audio.js` | Character performance, room animation, music, and sound effects |
| `first-case*` | First investigation and scanner puzzle |
| `adventure*`, `field-kit.js`, `lens.js` | Later document puzzles, evidence topics, interactions, and magnified clues |
| `walking*`, `walk-model.js`, `portraits.js`, `acting.css` | Walking targets, movement, character artwork, and facial animation |
| `cutscenes.js`, `cutscenes.css`, `trailer.html` | Cinematics and reveal screening room |
| `assets/` | 37 active media files and two retired title images |
| `tests/` | Dependency-free Node test suite |

## License and publication status

Source code and documentation are licensed under [MIT](LICENSE). **Artwork, video, and audio files are excluded from that license**; see [ASSET_LICENSE.md](ASSET_LICENSE.md).

The owner confirmed ownership of and permission to publish the original artwork, videos, and embedded audio on November 17, 2026. The assets are included so the game remains playable; they retain their copyright and have no separate open-content license. The [asset ledger](docs/ASSET_PROVENANCE.csv) records the 39 included files, their hashes and the provenance of the new landscape and portrait title art. See [the release review](docs/OPEN_SOURCE_REVIEW.md) for the checks performed before publication.

The cleanup preserved the complete original folder in a separate private archive. See [cleanup notes](docs/CLEANUP.md).
