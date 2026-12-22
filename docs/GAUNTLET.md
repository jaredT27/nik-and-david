# Nick & David playtest notes

December 14, 2026 · [Play on desktop](https://nickndavid.pages.dev/) · [Reveal trailer](https://nickndavid.pages.dev/trailer)

## How we tested

We adapted the comparison method from the [Claude of Duty prompt](https://github.com/mshumer/Claude-of-Duty/blob/main/prompt.md) and [The Gauntlet Loop](https://somethingbig.ai/gauntlet-loop). Three specialist Codex sessions worked on staging, investigation mechanics and audio. The integration pass covered the title, interviews, evidence board, newspaper, saves, release builds and browser testing.

Seventeen fresh review sessions compared scenes and interactions. Each reviewer received only the assigned A/B captures, with source labels removed and order randomized. The reviewers could still recognize characters, titles and art styles. Builders played the game in the browser. Reviewers saw stills or short silent clips, so they could judge visible action but had no direct evidence about input feel or sound.

For references we used public trailer footage from [Duck Detective](https://store.steampowered.com/app/2637990/Duck_Detective_The_Secret_Salami/), [Tangle Tower](https://store.steampowered.com/app/359510/Tangle_Tower/) and [Sam & Max Save the World](https://store.steampowered.com/app/1440440/Sam__Max_Save_the_World/). The game ships only its own media. Comparisons interrupted by a black frame, logo cut or inaccessible puzzle state were discarded.

## What changed after review

The original office, exploration scene, interview and board lost all four initial comparisons. These are the later results for specific samples. Repeated rounds with the same references do not establish a quality multiplier or a whole-game ranking.

| Sample | Change | Later judgment |
| --- | --- | --- |
| Opening | The corrected title frames a $4,800 receipt. David's double take lands the joke. | Won against the Duck Detective title frame around 56 seconds. The reference was a splash screen. |
| Office | Phone movement, shafts of light and character poses point toward the first action. | Won against the office shot in Sam & Max around 5.5 seconds. |
| First exterior | The detectives stand farther apart, leaving the desk in view. | The cross-check went to Duck Detective. The new layout won the rematch against its kitchen at 15.7 seconds. |
| Interview | An enlarged speaking character and a speech bubble frame two questions. | Won against a Tangle Tower dialogue shot at 23.3 seconds. The reference showed a spoken line. |
| Evidence board | Larger portraits start interviews. Captioned exhibits lead to questions, and a complete file leads to a confrontation. | The first redesign split opinions. The revised file won narrowly against the Duck Detective suspect directory at 25.5 seconds. The two screens serve different purposes. |
| Investigation | Two UV marks, paired ledger entries, signature registration and a nine-dial transfer trace give each investigation different work. | The revised puzzle screens won individual comparisons for clarity. The reference puzzle rules and stages of completion differed. |
| Receipt pickup | The camera follows David. His feet, shoulders and eyes turn in sequence. Ms. Shifty reaches out as he discovers the price. | Sam & Max won the 2.2-second animation comparison at 7 seconds for weight, staging and appeal. Nick & David won intent and reactions. Nick & David also won a separate 1.5-second gameplay comparison against Duck Detective at 61.06 seconds. The latter reviewer used the filmstrip to check the opening after a decoding issue. |

## Seven public releases

1. Corrected Nick's name, rebuilt the menu and updated the trailer.
2. Added motion to the locations and introduced the UV investigation.
3. Reworked the evidence board, field puzzles and confrontation screens.
4. Added branching interviews, the switchboard and the original score.
5. Added the newspaper, save and return, and reactions to the receipt.
6. Brought the camera closer and animated the paper from desk to hand.
7. Made portraits and the final lead actionable, labeled the evidence, and refined the turn and double take.

The existing address, asset paths and browser storage keys retain their original technical identifiers so old links and saves keep working. The seventh public revision was `ef5d574dc2a8`. All 25 entry files and 34 media files matched the staged build byte for byte. The trailer contains 1,080 frames at 30 fps and keeps its original audio stream.

## Title artwork follow-up

The menu now revisits the original coastal illustration with the corrected NICK lettering. Separate landscape and portrait compositions keep the controls below the subtitle. The opening comparison above evaluated the earlier office design. The trailer now closes on the coastal title, with the same soundtrack and runtime.

## Inspecting the scene

Two further blind comparisons used the same daycare desk and receipt. The first reviewer preferred the lens over plain outlines, but the price was still illegible. The next reviewer preferred the typeset receipt and picked out the $4,800 charge for crayons and snacks. We kept the action prompt visible below it. Documents now reflect discoveries, including a partially restored receipt after reloading a save. Looking through the lens leaves clue counts and interview requirements intact.

Chrome and WebKit each checked 35 accessible props across five rooms at 1366×768, 1024×768, 1920×1080 and 844×390. We checked keyboard selection, on-screen placement of the glass and label, and whether the center of each prop remained clickable.

In fresh Chrome sessions at 1366×768 with reduced motion, we counted encoded image response bodies after choosing **New Case** and before answering the phone. The previous optimized build fetched 3,941,857 bytes and the revised build fetched 1,450,336 bytes, a 63.2% reduction. Both exclude the identical 359,514-byte title image. The next room starts loading during the call. These numbers measure image traffic only.

## December 16, 2026 · Character acting and gameplay

We compared the game at `9b36e64` with a playable revision. Three builders worked on walking and interactions, dialogue acting, and optional deductions. The integration pass added a second line of questioning for each of nine claims. The original route remains playable. Each answer checks the current statement so a card rejected for one claim can be decisive on a follow-up.

Four blind reviewers saw shuffled pairs of stills and gameplay clips. Five fresh reviewers assessed revisions over three more rounds. These are individual judgments. Silent clips show gestures and timing, with no evidence about the quality of the sound. The footage stays out of the release.

| Scene | Review and response |
| --- | --- |
| Interviews | The new performances won both comparisons. The witness briefly smiled mid-scold. A second reviewer narrowly preferred her revised expression. We kept the sharp brow and turned down the corners of her mouth. |
| Charity and tower | The first reviewer preferred the new toy, jar and fog interactions. We moved the sound to contact, gave Nick a recoil and adjusted David’s turn. A second reviewer preferred all three revised samples. The jar clips ended at different points in the lift, so that result says little about recovery. We then moved the label above the lens and gave the partner a delayed blink. |
| Daycare pickup | Sam & Max won four short comparisons on weight and foot contact. One reviewer caught a shoe disappearing at the edge of the canvas. We extended the canvas, shortened uphill strides and rolled the heel up before push-off. The final reviewer preferred our acting when the woman raised her palm and David saw the price. The stop and pivot still looked stiffer. The reference shows a walk-in, and a lamp obscures an early step. |
| Evidence board | The new board and inference screen won their first pairs. More plausible alternative explanations and a clear optional label won the follow-up. The daycare note is still a strong hint in this first puzzle. |
| Confrontation | Reviewers preferred the two-character exchange and proof card. A reviewer found the original stamp ambiguous. The revised “Claim disproved” stamp won the next comparison. We also retained the contradicted statement beside the proof. |

## Walking and turning · December 16

We replayed the daycare receipt pickup from `3536e08` in a clean Chrome profile at 1280×720. The reference was the same [Sam & Max Save the World](https://store.steampowered.com/app/1440440/Sam__Max_Save_the_World/) excerpt at seven seconds. The comparison used the game at normal speed with its controls visible. Every pair used 53 frames at 24 fps, silent, with randomized labels. Each new reviewer saw one pair, with access to the clips and frame strips. The two game excerpts overlap. One starts 3.12 seconds before the invoice opens to cover traveling and stopping. The other starts 2.24 seconds before it opens to show the last few steps and turn into the pickup.

| Revision | Approach and turn | Stop and pickup | Deciding detail |
| --- | --- | --- | --- |
| 1 | Sam & Max | Sam & Max | Our planted shoe held, but David came to a standstill before he turned. |
| 2 | Sam & Max | Nick & David | The last stride now starts the turn. The hips still rose too quickly between steps. |
| 3 | Sam & Max | Sam & Max | Slowing the steps helped the pivot, but the knees overlapped at the passing pose. |
| 4 | Sam & Max | Sam & Max | A higher shoe arc and longer compression exposed the supporting knee. Both reviewers flagged a sudden rise out of the lunge. |
| 5 | Sam & Max | Nick & David | Keeping the knees bent through the swivel fixed the sudden rise. The approach still ended in a long lunge. |
| 6 | Nick & David | Nick & David | Sharing the distance across earlier steps brought David's last stride down from 241 to 173 pixels in the 444-pixel character drawing. His final position at the desk stayed fixed. |

The sixth approach reviewer preferred Nick & David for weight transfer, contact and turning. The second reviewer preferred our foot plants and turn, giving Sam & Max the edge on weight. They also caught the rear shoe jumping sideways when the drawing changed to the receipt pose after the turn. We kept the planted leg positions through that reach.

These judgments cover a single walk in two short windows. The reference character turns through a smaller angle, a foreground lamp obscures part of the stride, and both cameras move. Nick's quicker cadence, both characters' reversals, double-click hurrying and redirected walks were checked separately. The added tests check world-space contact, load timing, changing directions, and continuity from the last stride into the turn.

## Reproduce the checks

Run `npm test` for the dependency-free tests. For the separate browser walkthrough, start the server in the [README](../README.md) and use an environment with Playwright and its browser binaries installed.

```sh
node tests/playthrough.cjs
BROWSER=webkit node tests/playthrough.cjs
MOTION=1 CHANNEL=chrome node tests/playthrough.cjs
EXTENDED=1 BROWSER=webkit node tests/playthrough.cjs
```

Pass a site URL as the first argument to test the public build. Use `CHANNEL=chrome` for installed Chrome. The script starts a clean browser session, follows the UI through every case, reloads mid-scan, collects 18 clues, opens every confrontation through the board, checks the newspaper and returns to the title. It skips the movies and requests reduced motion by default. `MOTION=1` enables normal motion. `EXTENDED=1` solves all eight stories and all nine follow-ups. It checks retries, a wrong exhibit, a mid-confrontation reload, the resulting score of 98, and the bonus classified. Screenshots are written under `output/playwright/`.

We also checked normal-motion recordings, all seven alternate interviews, all 18 evidence captions, 265 target centers across five desktop sizes, independent music and mute settings, blocked audio and storage, and a one-page A4 print. These were separate checks. Long-session play balance and subjective audio quality still need player feedback.

## December 16 · A second line

This round used only [Spy Fox in Dry Cereal](https://store.steampowered.com/app/283980/) and [Pajama Sam in No Need to Hide When It’s Dark Outside](https://store.steampowered.com/app/283960/) as commercial references. We inspected their public Steam trailers, sampled the continuous cereal reaction near 16 seconds and the tumble near 27 seconds, and used the village and forest for still comparisons. The trailers do not establish how the full games play. No commercial footage or asset is included in this release.

Fresh reviewers received randomized A/B samples with filenames and build details withheld. Characters and styles were recognizable. We used real browser actions, sampled the filing cabinet at 24 frames per second with a controlled browser clock and kept gameplay controls visible. A preliminary sample with a cut at the start was dropped. We checked real-time playback, gameplay and audio separately.

| Question | First comparison | After revisions |
| --- | --- | --- |
| Does the physical gag read against the Spy Fox reaction? | Nick & David, with different camera framing | Nick & David. The walk-up, arc, impact and second detective’s reaction were visible. |
| Does the gag read against Pajama Sam’s tumble? | Pajama Sam | Nick & David narrowly. The duck, delayed hit and paper hat helped. The reference still had stronger full-body motion. |
| Which outdoor scene invites exploration, daycare or Spy Fox’s town? | Spy Fox | Spy Fox again after the first prop pass. Daycare narrowly after a larger mail carrier, working classroom door and bell. |
| Which invites exploration, marina or Pajama Sam’s forest? | Pajama Sam | Pajama Sam on both further passes. The gull rescue, bottle and lighthouse helped the scene, but a crane puzzle has a narrower goal than a crossroads. |

The two comedy matches share the same gag. These judgments concern the samples and criteria above. They do not rank the games overall.

We added an explorable harbor so both sides of the final comparison offered several destinations. The reviewer preferred the forest’s winding path, hanging bucket and hints of places beyond the frame. The harbor’s labels made routes easier to scan. A separate playtester used both builds through the daycare receipt hunt and preferred the new witness, bluff and recovery route. They also found a handoff problem. The successful distraction now selects David automatically.

Chrome cleared the original extended route with full motion and the packaged extended route with reduced motion. WebKit finished a reduced-motion playthrough and a Detective investigation using signed evidence in all three cases. Browser tests cover the five side rooms, a previous build’s save, cross-case clues, both bylines, replay, the bonus dive and an archived edition alongside a newer save. The gamepad and speech tests use simulated interfaces. Actual device voice quality varies.

We checked 325 button centers across five desktop sizes. A separate 1280 × 720 Chrome run sampled 1,147 moving frames during walks, pivots, a redirect and a receipt pickup. Intervals had a median of 16.7 ms and a 95th percentile of 16.8 ms. The sample includes seven gaps above 50 ms between moving-frame observations, including pauses between actions. This is one machine, with recording disabled. A 13.8-second Web Audio capture of the archive and music corner peaked at −5.9 dBFS, with a silent interval across the mute test.

The last map pass added a parcel caught on the dock, an illustrated shipping label, a recipient to find and a Night shift badge. A new observer still favored Pajama Sam’s forest for environmental storytelling and the harbor for quickly identifying destinations. The stills cannot show what reacts. The parcel delivery itself passed browser checks in Chrome and WebKit.

## December 22 · Follow the clues

The first lunch interview now has a repeated audio cue, a visual transcript and optional questions. A signed copy takes priority while it is waiting at the scene. The HQ board links back to filed exhibits, and the tower displays each record as a transfer connects. The second and third calls now include an optional comparison.

### Repeatable checks

- Run `npm test` for the case rules, audio and save migrations. Run `npm run serve` in a separate terminal for the Playwright checks in the README.
- `CHANNEL=chrome MOTION=both node tests/regressions.cjs` checks the tape, mute, replay, signed receipt before and after Continue, the classroom label, partial UV progress, pins, all three cords, the tower, newspaper and archive. The fixture uses version-one data in a temporary profile. It checks 1366×768, 1920×1080 and 1280×800 and saves screenshots and a Letter PDF under `output/regressions/`.
- `BROWSER=webkit node tests/regressions.cjs` runs the same reduced-motion checks with print CSS. Chromium generates the PDF. GitHub Actions runs the reduced-motion Chromium checks on pushes and pull requests.
- Use the extended playthrough for all eight earned scoops, and the interview and late edition runs for proof, bluff, recovery, both bylines and the bonus dive. These runs skip cinematics. The controller and voice checks simulate devices.

### First-time player study to run separately

Recruit five people per version, using the previous build at `372075c` and the new build in fresh desktop profiles. Include a muted session in each group. Give everyone the same task, “Find out what’s happening at the daycare.” Offer no hints. Record time to the first filed clue, which action follows the interview, and the answer to “What did you notice at lunch?” after the first action. Compare the median times and record how many people independently describe the repetition and follow a useful lead. The proposed target is four out of five on the new build. Browser automation cannot measure that result.
