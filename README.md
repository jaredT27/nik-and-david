# Nick & David: The Fraud Legacy

A short point-and-click comedy mystery about suspicious paperwork. Explore five locations, interview witnesses, collect evidence, solve document puzzles, and confront the people behind three fake businesses.

[Play the desktop game](https://nik-david.jared-4be.workers.dev/) or [watch the reveal](https://nik-david.jared-4be.workers.dev/trailer).

The game uses plain HTML, CSS, and JavaScript with local media. The browser synthesizes the music and sound effects as you play. Saves, partial puzzles, best results, and audio preferences stay in local storage.

## Play locally

Install Python 3, then run from this directory:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open <http://127.0.0.1:4173/>. Use a current browser; the layout is best on desktop. Serve the files over HTTP so media and browser storage behave consistently. There is no `npm install` step.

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
- Use the on-screen hints whenever needed. There is no time limit.

The title screen includes **New Case**, **Case Notes**, and the reveal trailer. **Continue** appears after a save exists. Cutscenes support captions, pause, skip, replay, and reduced motion. After the final confrontation you can print your edition of *The Hotline Herald*.

## Tests

Install Node.js 20 or newer. No npm dependencies are required:

```sh
npm test
```

Or run `node --test tests/*.test.cjs` directly. The tests cover puzzle logic, save migration, walking and cancellation, confrontation sequencing, cutscenes, audio, and local asset references. See the [playtest notes](docs/GAUNTLET.md) for browser coverage and comparison results.

## Optional optimized build

The unbuilt source is playable as-is. The Cloudflare staging script requires Python 3.10+, Pillow, and FFmpeg with the `libx264` encoder. Install FFmpeg using your system's package manager, then:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements-build.txt
.venv/bin/python build-cloudflare.py --origin https://your-game.example
python3 -m http.server 4174 --bind 127.0.0.1 --directory output/cloudflare-site
```

Open <http://127.0.0.1:4174/> to review the staged site. The script converts PNGs to fingerprinted WebP images, checks character transparency, recompresses the reveal trailer, rewrites social sharing URLs, and rejects files above 25 MiB. Output is generated under `output/cloudflare-site/` and is ignored by Git.

For Cloudflare, `wrangler.jsonc` points at that staged directory. Run Wrangler separately using your own authenticated account after reviewing the build. Vercel or any static host can also serve the original entry files and `assets/`. The source HTML retains the existing preview's sharing URLs; update them for another host or use the build's `--origin` argument.

## Source map

| Files | Purpose |
| --- | --- |
| `index.html`, `game.js`, `game.css`, `desktop.css` | Main interface, story, inventory, dialogue, saves, and layout |
| `marquee.css`, `casebook.js`, `casebook.css` | Title, interviews, evidence board, and newspaper |
| `deductions.js`, `deductions.css` | Clue pairings, reasoning puzzles, and optional stories |
| `showdown.js`, `showdown.css` | Cross-examination, exhibits, and verdicts |
| `stage.js`, `stage.css`, `audio.js` | Character performance, room animation, music, and sound effects |
| `first-case*` | First investigation and scanner puzzle |
| `adventure*`, `field-kit.js`, `lens.js` | Later document puzzles, evidence topics, interactions, and magnified clues |
| `walking*`, `walk-model.js`, `portraits.js`, `acting.css` | Walking targets, movement, character artwork, and facial animation |
| `cutscenes.js`, `cutscenes.css`, `trailer.html` | Cinematics and reveal screening room |
| `assets/` | 36 active media files and two retired title images |
| `tests/` | Dependency-free Node test suite |

## License and publication status

Source code and documentation are licensed under [MIT](LICENSE). **Artwork, video, and embedded audio are excluded from that license**; see [ASSET_LICENSE.md](ASSET_LICENSE.md).

The owner confirmed ownership of and permission to publish the original artwork, videos, and embedded audio on November 17, 2026. The assets are included so the game remains playable; they retain their copyright and have no separate open-content license. The [asset ledger](docs/ASSET_PROVENANCE.csv) records the 38 included files, their hashes and the provenance of the new landscape and portrait title art. See [the release review](docs/OPEN_SOURCE_REVIEW.md) for the checks performed before publication.

The cleanup preserved the complete original folder in a separate private archive. See [cleanup notes](docs/CLEANUP.md).
