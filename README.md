# Dummy Fight

You and a bot are loose gray dummies with swords. Run into the bot, swing your arm, and cut it before it cuts you! Each win pays coins you can spend on new weapons and body colors.

There are 50+ stages and a boss every tenth one. Your progress and coins are saved in the browser you used for the app.

## Play

Open `index.html`. If your browser blocks anything when opening the file directly, run `python -m http.server` in your folder and open the address it prints. The Fredoka font comes from Google Fonts when you're online, and if you're offline, a system font is used.

## Controls

- Phone: hold it sideways and use the stick at the bottom left.
- Keyboard: `A` `D` or the arrow keys to move, `W` or `Space` to jump, `S` to crouch.

In the air, press W, D, S, A one after another (or circle the stick) and the dummy does a **flip**! And to know: There is **no attack button**. Moving toward the bot swings your arm, and the speed of the swing decides how hard it hits.

## Files

- `js/physics.js` points, sticks and gravity,
- `js/dummy.js` the dummy body, hits, cutting, and drawing,
- `js/bot.js` what the bot does,
- `js/stages.js` weapons, colors, and how stages get harder,
- `js/shop.js` saving and the shop,
- `js/main.js` the loop, screens and the stick.

## Changing things

How fast the dummies walk is `WALK` at the top of `js/dummy.js`. Weapons and colors are lists at the top of `js/stages.js`. Add anything you want there and it shows up in the shop. Stage difficulty is the `stageInfo` function in the same file.

## License

MIT
