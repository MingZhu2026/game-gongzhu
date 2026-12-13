# Gongzhu · 拱猪

**[▶ 在线玩拱猪 · Play GongZhu](https://mingzhu2026.github.io/game-gongzhu/)** · [中文规则](BRIEF.zh-CN.md) · [English rules](BRIEF.md)

v1.0.0 · Card Game Factory v0.3.0 · RUN-0004

Open **index.html** in a modern browser. The single file contains the complete game, original vector artwork and synthesized audio. It makes no network requests. Use the same browser and file location with local storage enabled for saved history. Some browsers restrict storage on local files or in private browsing.

## Play

- Choose each opponent’s level beneath their portrait. Match setup lets you change the seed, positive score limit, exposure, Grand Collection and animation speed. Start match plays the displayed hand. Simulate plays a full match with all seats automated.
- If exposure is enabled, select any eligible cards and confirm, or pass. Follow the led suit by tapping a bright card. A single tap plays it. The book explains every rule. Hint offers advice without committing a move.
- Tap a player or the list icon to inspect public moves, captured scoring cards, exposure choices and cumulative scores. The highlighted card won the trick. Scores at deal end show the subtotal and any multiplier.
- The clock icon opens completed matches. Use the arrows, play button, slider or deal selector to review the recorded decisions. Choose Repeat deal at the end of a deal or in settings to restore its opening leader, entering scores and exact hands for a new human attempt. Reuse the seed and settings to repeat the whole match.
- A completed match can be downloaded as a JSON record for analysis. In-game playback reads the browser’s saved history. Clearing browser storage removes that history. Match records are local, unencrypted, and separate from the public moves panel.
- 中 / EN switches between Simplified Chinese and English. The speaker toggles synthesized sounds.

## Source and verification

Run `node build.js` to regenerate index.html from the shell, stylesheet and scripts. No build is needed to play the supplied file.

- `node test.js` exercises all eight scoring examples, follow-suit and first-lead restrictions, invalid actions, match termination, reproducibility and recorded replay across 24 simulated matches.
- `node browser.test.js` uses Playwright and Chromium (set CHROMIUM to the executable path if needed). It serves the single HTML document from a local test route, then plays through the UI in English at 1366×768 and Chinese at 375×812. It checks persistence after reload, replay without strategy calls, restarting a deal, and fully automated play. Set SHOTS=1 for screenshots.
- The engine deals from a seeded shuffle. A strategy receives a copy of one hand and public information. Easy chooses random legal plays. Medium uses card and trick heuristics with some exploration. Hard estimates outcomes from possible remaining hands constrained by public evidence and uses match standings in its utility calculation. The specified difficulty targets have not been calibrated against human players.

Opponents react to the change in their captured score after a trick. Reduced motion keeps the expressions still. Run `node reactions.test.js` with Playwright to check these reactions.
